// SPDX-License-Identifier: BUSL-1.1
pragma solidity ^0.8.26;

import {AggregatorV3Interface} from "../interfaces/AggregatorV3Interface.sol";

interface IIndexPeggedBook {
    function tickSpacing() external view returns (int24);
    function rateAt(int24 tick) external view returns (uint256);
    function requote(uint256 positionId, int24 newLower, int24 newUpper, uint128 newLiquidity) external;
    function requoteBid(uint256 positionId, int24 newLower, int24 newUpper, uint128 newLiquidity) external;

    function positions(uint256 positionId)
        external
        view
        returns (
            address owner,
            int24 lower,
            int24 upper,
            uint128 liquidity,
            uint64 depositClock,
            int24 claimedUpper,
            bool live,
            bool isBid
        );
}

/// @title IndexPegger
/// @notice Design-A oracle pegger: stores spread offsets and rewrites absolute
/// book quotes by calling the existing delegated maker-management surface.
contract IndexPegger {
    enum Side {
        Ask,
        Bid
    }

    struct Registration {
        uint256 positionId;
        address maker;
        Side side;
        uint24 spreadTicks;
        bool live;
    }

    struct MakerQuote {
        bool hasBid;
        uint24 bidSpreadTicks;
        bool hasAsk;
        uint24 askSpreadTicks;
    }

    error StaleOracle();
    error InvalidOracleAnswer();
    error TickOutOfRange();
    error PositionNotLive();
    error NotPositionOwner();
    error WrongSide();
    error AlreadyRegistered();
    error NotRegistered();
    error BadSpread();

    event Registered(uint256 indexed positionId, address indexed maker, Side side, uint24 spreadTicks);
    event Unregistered(uint256 indexed positionId, address indexed maker);
    event IndexSynced(int24 indexed indexTick, uint256 registrations);

    int24 private constant MIN_TICK = -200_000;
    int24 private constant MAX_TICK = 200_000;
    int24 private constant NO_BID = type(int24).min;
    int24 private constant NO_ASK = type(int24).max;
    uint24 private constant MAX_INT24_AS_UINT24 = 8_388_607;

    IIndexPeggedBook public immutable book;
    AggregatorV3Interface public immutable aggregator;
    uint256 public immutable maxStaleness;

    int24 public indexTick;
    Registration[] internal _registrations;
    mapping(uint256 => uint256) public registrationIndexPlusOne;
    mapping(address => MakerQuote) internal _makerQuotes;

    constructor(address _book, address _aggregator, uint256 _maxStaleness) {
        book = IIndexPeggedBook(_book);
        aggregator = AggregatorV3Interface(_aggregator);
        maxStaleness = _maxStaleness;
        indexTick = _readFreshIndexTick();
    }

    function registrationCount() external view returns (uint256) {
        return _registrations.length;
    }

    function registration(uint256 i) external view returns (Registration memory) {
        return _registrations[i];
    }

    /// @notice Register an existing unfilled book position as an index-spread quote.
    /// The maker must grant this contract the matching book selector before sync.
    function register(uint256 positionId, Side side, uint24 spreadTicks) external returns (uint256 registrationId) {
        if (registrationIndexPlusOne[positionId] != 0) revert AlreadyRegistered();
        _checkSpread(spreadTicks);

        (address owner,,,,,, bool live, bool isBid) = book.positions(positionId);
        if (!live) revert PositionNotLive();
        if (owner != msg.sender) revert NotPositionOwner();
        if (isBid != (side == Side.Bid)) revert WrongSide();

        _registrations.push(Registration(positionId, owner, side, spreadTicks, true));
        registrationId = _registrations.length - 1;
        registrationIndexPlusOne[positionId] = registrationId + 1;
        _recordMakerQuote(owner, side, spreadTicks);

        emit Registered(positionId, owner, side, spreadTicks);
    }

    function unregister(uint256 positionId) external {
        uint256 indexPlusOne = registrationIndexPlusOne[positionId];
        if (indexPlusOne == 0) revert NotRegistered();

        Registration storage r = _registrations[indexPlusOne - 1];
        if (msg.sender != r.maker) revert NotPositionOwner();
        r.live = false;
        delete registrationIndexPlusOne[positionId];

        emit Unregistered(positionId, r.maker);
    }

    /// @notice Current absolute top-of-book quote for a maker. Missing sides
    /// return sentinel ticks: type(int24).min for bid, type(int24).max for ask.
    function effectiveQuote(address maker) external view returns (int24 bidTick, int24 askTick) {
        MakerQuote storage q = _makerQuotes[maker];
        bidTick = q.hasBid ? _quoteTick(Side.Bid, q.bidSpreadTicks) : NO_BID;
        askTick = q.hasAsk ? _quoteTick(Side.Ask, q.askSpreadTicks) : NO_ASK;
    }

    function effectiveQuoteStatus(address maker)
        external
        view
        returns (bool hasBid, int24 bidTick, bool hasAsk, int24 askTick)
    {
        MakerQuote storage q = _makerQuotes[maker];
        hasBid = q.hasBid;
        hasAsk = q.hasAsk;
        bidTick = q.hasBid ? _quoteTick(Side.Bid, q.bidSpreadTicks) : NO_BID;
        askTick = q.hasAsk ? _quoteTick(Side.Ask, q.askSpreadTicks) : NO_ASK;
    }

    /// @notice Permissionless oracle poke. Requotes every live registration in
    /// O(N) through the book's existing PermissionRegistry authorization path.
    function syncIndex() external returns (int24 newIndexTick) {
        newIndexTick = _readFreshIndexTick();
        indexTick = newIndexTick;

        uint256 length = _registrations.length;
        for (uint256 i; i < length; ++i) {
            Registration storage r = _registrations[i];
            if (!r.live) continue;

            (, int24 lower, int24 upper, uint128 liquidity,,, bool live, bool isBid) = book.positions(r.positionId);
            if (!live) continue;
            if (isBid != (r.side == Side.Bid)) revert WrongSide();

            int24 width = upper - lower;
            int24 quote = _quoteTick(r.side, r.spreadTicks);
            if (r.side == Side.Ask) {
                int24 newLower = quote;
                int24 newUpper = _checkedTick(int256(newLower) + int256(width));
                if (newLower != lower || newUpper != upper) {
                    book.requote(r.positionId, newLower, newUpper, liquidity);
                }
            } else {
                int24 newUpper = quote;
                int24 newLower = _checkedTick(int256(newUpper) - int256(width));
                if (newLower != lower || newUpper != upper) {
                    book.requoteBid(r.positionId, newLower, newUpper, liquidity);
                }
            }
        }

        emit IndexSynced(newIndexTick, length);
    }

    function _recordMakerQuote(address maker, Side side, uint24 spreadTicks) private {
        MakerQuote storage q = _makerQuotes[maker];
        if (side == Side.Ask) {
            q.hasAsk = true;
            q.askSpreadTicks = spreadTicks;
        } else {
            q.hasBid = true;
            q.bidSpreadTicks = spreadTicks;
        }
    }

    function _checkSpread(uint24 spreadTicks) private view {
        if (spreadTicks > MAX_INT24_AS_UINT24) revert BadSpread();
        int24 spacing = book.tickSpacing();
        if (spreadTicks % uint24(spacing) != 0) revert BadSpread();
    }

    function _readFreshIndexTick() private view returns (int24) {
        (, int256 answer,, uint256 updatedAt,) = aggregator.latestRoundData();
        if (updatedAt == 0 || (block.timestamp > updatedAt && block.timestamp - updatedAt > maxStaleness)) {
            revert StaleOracle();
        }
        if (answer <= 0) revert InvalidOracleAnswer();
        return _priceToTick(uint256(answer));
    }

    function _priceToTick(uint256 priceX18) private view returns (int24) {
        int24 spacing = book.tickSpacing();
        int24 loTick = _ceilToSpacing(MIN_TICK, spacing);
        int24 hiTick = _floorToSpacing(MAX_TICK, spacing);
        if (book.rateAt(loTick) > priceX18 || book.rateAt(hiTick) < priceX18) revert TickOutOfRange();

        uint256 lo;
        uint256 hi = uint256(uint24(hiTick - loTick)) / uint256(uint24(spacing));
        while (lo < hi) {
            uint256 mid = (lo + hi + 1) / 2;
            int24 tick = _checkedTick(int256(loTick) + int256(mid) * int256(spacing));
            if (book.rateAt(tick) <= priceX18) lo = mid;
            else hi = mid - 1;
        }
        return _checkedTick(int256(loTick) + int256(lo) * int256(spacing));
    }

    function _quoteTick(Side side, uint24 spreadTicks) private view returns (int24) {
        int256 spread = int256(uint256(spreadTicks));
        return side == Side.Ask ? _checkedTick(int256(indexTick) + spread) : _checkedTick(int256(indexTick) - spread);
    }

    function _floorToSpacing(int24 tick, int24 spacing) private pure returns (int24) {
        int24 q = tick / spacing;
        if (tick < 0 && tick % spacing != 0) q -= 1;
        return q * spacing;
    }

    function _ceilToSpacing(int24 tick, int24 spacing) private pure returns (int24) {
        int24 q = tick / spacing;
        if (tick > 0 && tick % spacing != 0) q += 1;
        return q * spacing;
    }

    function _checkedTick(int256 tick) private pure returns (int24) {
        if (tick < int256(type(int24).min) || tick > int256(type(int24).max)) revert TickOutOfRange();
        return int24(tick);
    }
}
