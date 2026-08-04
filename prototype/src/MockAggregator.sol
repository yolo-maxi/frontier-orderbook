// SPDX-License-Identifier: BUSL-1.1
pragma solidity ^0.8.26;

import {AggregatorV3Interface} from "./interfaces/AggregatorV3Interface.sol";

/// @notice Minimal Chainlink-style feed for indexed-book tests.
contract MockAggregator is AggregatorV3Interface {
    uint80 public roundId;
    int256 public answer;
    uint256 public startedAt;
    uint256 public updatedAt;
    uint80 public answeredInRound;

    constructor(int256 initialAnswer, uint256 initialUpdatedAt) {
        set(initialAnswer, initialUpdatedAt);
    }

    function set(int256 newAnswer, uint256 newUpdatedAt) public {
        roundId++;
        answer = newAnswer;
        startedAt = newUpdatedAt;
        updatedAt = newUpdatedAt;
        answeredInRound = roundId;
    }

    function latestRoundData() external view returns (uint80, int256, uint256, uint256, uint80) {
        return (roundId, answer, startedAt, updatedAt, answeredInRound);
    }
}
