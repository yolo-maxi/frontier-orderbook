export const geometricFrontierBookAbi = [
    {
        "type": "constructor",
        "inputs": [
            {
                "name": "_token0",
                "type": "address",
                "internalType": "address"
            },
            {
                "name": "_token1",
                "type": "address",
                "internalType": "address"
            },
            {
                "name": "_tickSpacing",
                "type": "int24",
                "internalType": "int24"
            },
            {
                "name": "_initialTick",
                "type": "int24",
                "internalType": "int24"
            },
            {
                "name": "_hooks",
                "type": "address",
                "internalType": "address"
            },
            {
                "name": "_permissions",
                "type": "address",
                "internalType": "address"
            },
            {
                "name": "_makerOps",
                "type": "address",
                "internalType": "address"
            },
            {
                "name": "_feeRecipient",
                "type": "address",
                "internalType": "address"
            },
            {
                "name": "_makerFeeBps",
                "type": "uint16",
                "internalType": "uint16"
            },
            {
                "name": "_takerFeeBps",
                "type": "uint16",
                "internalType": "uint16"
            }
        ],
        "stateMutability": "nonpayable"
    },
    {
        "type": "function",
        "name": "FEE_BPS_DENOMINATOR",
        "inputs": [],
        "outputs": [
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "MAX_FEE_BPS",
        "inputs": [],
        "outputs": [
            {
                "name": "",
                "type": "uint16",
                "internalType": "uint16"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "SHADOW_FEE_BPS",
        "inputs": [],
        "outputs": [
            {
                "name": "",
                "type": "uint16",
                "internalType": "uint16"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "activeLiquidity",
        "inputs": [
            {
                "name": "lowerTick",
                "type": "int24",
                "internalType": "int24"
            }
        ],
        "outputs": [
            {
                "name": "",
                "type": "uint128",
                "internalType": "uint128"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "bidBitmap",
        "inputs": [
            {
                "name": "",
                "type": "int16",
                "internalType": "int16"
            }
        ],
        "outputs": [
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "bidClaimable",
        "inputs": [
            {
                "name": "positionId",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "outputs": [
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "bidDelta",
        "inputs": [
            {
                "name": "",
                "type": "int24",
                "internalType": "int24"
            }
        ],
        "outputs": [
            {
                "name": "",
                "type": "int256",
                "internalType": "int256"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "bidFrontierOf",
        "inputs": [
            {
                "name": "positionId",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "outputs": [
            {
                "name": "",
                "type": "int24",
                "internalType": "int24"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "bidLiquidity",
        "inputs": [
            {
                "name": "lowerTick",
                "type": "int24",
                "internalType": "int24"
            }
        ],
        "outputs": [
            {
                "name": "",
                "type": "uint128",
                "internalType": "uint128"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "bidRefundable",
        "inputs": [
            {
                "name": "positionId",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "outputs": [
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "cancel",
        "inputs": [
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "outputs": [
            {
                "name": "proceeds1",
                "type": "uint256",
                "internalType": "uint256"
            },
            {
                "name": "principal0",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "stateMutability": "nonpayable"
    },
    {
        "type": "function",
        "name": "cancelBid",
        "inputs": [
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "outputs": [
            {
                "name": "proceeds0",
                "type": "uint256",
                "internalType": "uint256"
            },
            {
                "name": "refund1",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "stateMutability": "nonpayable"
    },
    {
        "type": "function",
        "name": "cancelBidWithWitness",
        "inputs": [
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            },
            {
                "name": "",
                "type": "int24",
                "internalType": "int24"
            }
        ],
        "outputs": [
            {
                "name": "proceeds0",
                "type": "uint256",
                "internalType": "uint256"
            },
            {
                "name": "refund1",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "stateMutability": "nonpayable"
    },
    {
        "type": "function",
        "name": "cancelWithWitness",
        "inputs": [
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            },
            {
                "name": "",
                "type": "int24",
                "internalType": "int24"
            }
        ],
        "outputs": [
            {
                "name": "proceeds1",
                "type": "uint256",
                "internalType": "uint256"
            },
            {
                "name": "principal0",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "stateMutability": "nonpayable"
    },
    {
        "type": "function",
        "name": "claim",
        "inputs": [
            {
                "name": "positionId",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "outputs": [
            {
                "name": "proceeds1",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "stateMutability": "nonpayable"
    },
    {
        "type": "function",
        "name": "claimAuto",
        "inputs": [
            {
                "name": "positionId",
                "type": "uint256",
                "internalType": "uint256"
            },
            {
                "name": "minProceeds",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "outputs": [
            {
                "name": "proceeds1",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "stateMutability": "nonpayable"
    },
    {
        "type": "function",
        "name": "claimBid",
        "inputs": [
            {
                "name": "positionId",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "outputs": [
            {
                "name": "proceeds0",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "stateMutability": "nonpayable"
    },
    {
        "type": "function",
        "name": "claimBidAuto",
        "inputs": [
            {
                "name": "positionId",
                "type": "uint256",
                "internalType": "uint256"
            },
            {
                "name": "minProceeds",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "outputs": [
            {
                "name": "proceeds0",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "stateMutability": "nonpayable"
    },
    {
        "type": "function",
        "name": "claimBidTo",
        "inputs": [
            {
                "name": "positionId",
                "type": "uint256",
                "internalType": "uint256"
            },
            {
                "name": "target",
                "type": "int24",
                "internalType": "int24"
            }
        ],
        "outputs": [
            {
                "name": "proceeds0",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "stateMutability": "nonpayable"
    },
    {
        "type": "function",
        "name": "claimTo",
        "inputs": [
            {
                "name": "positionId",
                "type": "uint256",
                "internalType": "uint256"
            },
            {
                "name": "target",
                "type": "int24",
                "internalType": "int24"
            }
        ],
        "outputs": [
            {
                "name": "proceeds1",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "stateMutability": "nonpayable"
    },
    {
        "type": "function",
        "name": "claimable",
        "inputs": [
            {
                "name": "positionId",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "outputs": [
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "currentTick",
        "inputs": [],
        "outputs": [
            {
                "name": "",
                "type": "int24",
                "internalType": "int24"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "deposit",
        "inputs": [
            {
                "name": "lower",
                "type": "int24",
                "internalType": "int24"
            },
            {
                "name": "upper",
                "type": "int24",
                "internalType": "int24"
            },
            {
                "name": "liquidity",
                "type": "uint128",
                "internalType": "uint128"
            }
        ],
        "outputs": [
            {
                "name": "positionId",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "stateMutability": "nonpayable"
    },
    {
        "type": "function",
        "name": "depositBid",
        "inputs": [
            {
                "name": "lower",
                "type": "int24",
                "internalType": "int24"
            },
            {
                "name": "upper",
                "type": "int24",
                "internalType": "int24"
            },
            {
                "name": "liquidity",
                "type": "uint128",
                "internalType": "uint128"
            }
        ],
        "outputs": [
            {
                "name": "positionId",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "stateMutability": "nonpayable"
    },
    {
        "type": "function",
        "name": "depositShadow",
        "inputs": [
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            },
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            },
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "outputs": [
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            },
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            },
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "stateMutability": "nonpayable"
    },
    {
        "type": "function",
        "name": "feeRecipient",
        "inputs": [],
        "outputs": [
            {
                "name": "",
                "type": "address",
                "internalType": "address"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "fillClock",
        "inputs": [],
        "outputs": [
            {
                "name": "",
                "type": "uint64",
                "internalType": "uint64"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "frontierDelta",
        "inputs": [
            {
                "name": "",
                "type": "int24",
                "internalType": "int24"
            }
        ],
        "outputs": [
            {
                "name": "",
                "type": "int256",
                "internalType": "int256"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "frontierOf",
        "inputs": [
            {
                "name": "positionId",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "outputs": [
            {
                "name": "",
                "type": "int24",
                "internalType": "int24"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "geoD",
        "inputs": [],
        "outputs": [
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "hooks",
        "inputs": [],
        "outputs": [
            {
                "name": "",
                "type": "address",
                "internalType": "contract IFrontierHooks"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "isConsumedFor",
        "inputs": [
            {
                "name": "positionId",
                "type": "uint256",
                "internalType": "uint256"
            },
            {
                "name": "lowerTick",
                "type": "int24",
                "internalType": "int24"
            }
        ],
        "outputs": [
            {
                "name": "",
                "type": "bool",
                "internalType": "bool"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "makerFeeBps",
        "inputs": [],
        "outputs": [
            {
                "name": "",
                "type": "uint16",
                "internalType": "uint16"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "makerOps",
        "inputs": [],
        "outputs": [
            {
                "name": "",
                "type": "address",
                "internalType": "address"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "moveTickTo",
        "inputs": [
            {
                "name": "newTick",
                "type": "int24",
                "internalType": "int24"
            }
        ],
        "outputs": [],
        "stateMutability": "nonpayable"
    },
    {
        "type": "function",
        "name": "nextPositionId",
        "inputs": [],
        "outputs": [
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "permissions",
        "inputs": [],
        "outputs": [
            {
                "name": "",
                "type": "address",
                "internalType": "contract IPermissionRegistry"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "positions",
        "inputs": [
            {
                "name": "positionId",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "outputs": [
            {
                "name": "owner",
                "type": "address",
                "internalType": "address"
            },
            {
                "name": "lower",
                "type": "int24",
                "internalType": "int24"
            },
            {
                "name": "upper",
                "type": "int24",
                "internalType": "int24"
            },
            {
                "name": "liquidity",
                "type": "uint128",
                "internalType": "uint128"
            },
            {
                "name": "depositClock",
                "type": "uint64",
                "internalType": "uint64"
            },
            {
                "name": "claimedUpper",
                "type": "int24",
                "internalType": "int24"
            },
            {
                "name": "live",
                "type": "bool",
                "internalType": "bool"
            },
            {
                "name": "isBid",
                "type": "bool",
                "internalType": "bool"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "rateAt",
        "inputs": [
            {
                "name": "t",
                "type": "int24",
                "internalType": "int24"
            }
        ],
        "outputs": [
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "requote",
        "inputs": [
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            },
            {
                "name": "",
                "type": "int24",
                "internalType": "int24"
            },
            {
                "name": "",
                "type": "int24",
                "internalType": "int24"
            },
            {
                "name": "",
                "type": "uint128",
                "internalType": "uint128"
            }
        ],
        "outputs": [],
        "stateMutability": "nonpayable"
    },
    {
        "type": "function",
        "name": "requoteBid",
        "inputs": [
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            },
            {
                "name": "",
                "type": "int24",
                "internalType": "int24"
            },
            {
                "name": "",
                "type": "int24",
                "internalType": "int24"
            },
            {
                "name": "",
                "type": "uint128",
                "internalType": "uint128"
            }
        ],
        "outputs": [],
        "stateMutability": "nonpayable"
    },
    {
        "type": "function",
        "name": "shadowReserves",
        "inputs": [],
        "outputs": [
            {
                "name": "reserve0",
                "type": "uint256",
                "internalType": "uint256"
            },
            {
                "name": "reserve1",
                "type": "uint256",
                "internalType": "uint256"
            },
            {
                "name": "totalShares",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "shadowSharesOf",
        "inputs": [
            {
                "name": "user",
                "type": "address",
                "internalType": "address"
            }
        ],
        "outputs": [
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "sweep",
        "inputs": [
            {
                "name": "target",
                "type": "int24",
                "internalType": "int24"
            },
            {
                "name": "maxFills",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "outputs": [
            {
                "name": "reached",
                "type": "int24",
                "internalType": "int24"
            }
        ],
        "stateMutability": "nonpayable"
    },
    {
        "type": "function",
        "name": "sweepWithLimits",
        "inputs": [
            {
                "name": "target",
                "type": "int24",
                "internalType": "int24"
            },
            {
                "name": "maxFills",
                "type": "uint256",
                "internalType": "uint256"
            },
            {
                "name": "maxPay",
                "type": "uint256",
                "internalType": "uint256"
            },
            {
                "name": "minOut",
                "type": "uint256",
                "internalType": "uint256"
            },
            {
                "name": "deadline",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "outputs": [
            {
                "name": "reached",
                "type": "int24",
                "internalType": "int24"
            },
            {
                "name": "paid",
                "type": "uint256",
                "internalType": "uint256"
            },
            {
                "name": "received",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "stateMutability": "nonpayable"
    },
    {
        "type": "function",
        "name": "takerFeeBps",
        "inputs": [],
        "outputs": [
            {
                "name": "",
                "type": "uint16",
                "internalType": "uint16"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "tickBitmap",
        "inputs": [
            {
                "name": "",
                "type": "int16",
                "internalType": "int16"
            }
        ],
        "outputs": [
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "tickSpacing",
        "inputs": [],
        "outputs": [
            {
                "name": "",
                "type": "int24",
                "internalType": "int24"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "token0",
        "inputs": [],
        "outputs": [
            {
                "name": "",
                "type": "address",
                "internalType": "contract IERC20Minimal"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "token1",
        "inputs": [],
        "outputs": [
            {
                "name": "",
                "type": "address",
                "internalType": "contract IERC20Minimal"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "transferPosition",
        "inputs": [
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            },
            {
                "name": "",
                "type": "address",
                "internalType": "address"
            }
        ],
        "outputs": [],
        "stateMutability": "nonpayable"
    },
    {
        "type": "function",
        "name": "unfilledPrincipal",
        "inputs": [
            {
                "name": "positionId",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "outputs": [
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "withdrawShadow",
        "inputs": [
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            },
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            },
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "outputs": [
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            },
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
        "stateMutability": "nonpayable"
    },
    {
        "type": "event",
        "name": "Cancel",
        "inputs": [
            {
                "name": "positionId",
                "type": "uint256",
                "indexed": true,
                "internalType": "uint256"
            },
            {
                "name": "proceeds1",
                "type": "uint256",
                "indexed": false,
                "internalType": "uint256"
            },
            {
                "name": "principal0",
                "type": "uint256",
                "indexed": false,
                "internalType": "uint256"
            }
        ],
        "anonymous": false
    },
    {
        "type": "event",
        "name": "Claim",
        "inputs": [
            {
                "name": "positionId",
                "type": "uint256",
                "indexed": true,
                "internalType": "uint256"
            },
            {
                "name": "proceeds1",
                "type": "uint256",
                "indexed": false,
                "internalType": "uint256"
            }
        ],
        "anonymous": false
    },
    {
        "type": "event",
        "name": "Deposit",
        "inputs": [
            {
                "name": "positionId",
                "type": "uint256",
                "indexed": true,
                "internalType": "uint256"
            },
            {
                "name": "owner",
                "type": "address",
                "indexed": true,
                "internalType": "address"
            },
            {
                "name": "lower",
                "type": "int24",
                "indexed": false,
                "internalType": "int24"
            },
            {
                "name": "upper",
                "type": "int24",
                "indexed": false,
                "internalType": "int24"
            },
            {
                "name": "liquidity",
                "type": "uint128",
                "indexed": false,
                "internalType": "uint128"
            }
        ],
        "anonymous": false
    },
    {
        "type": "event",
        "name": "IntervalFilled",
        "inputs": [
            {
                "name": "lowerTick",
                "type": "int24",
                "indexed": true,
                "internalType": "int24"
            },
            {
                "name": "liquidity",
                "type": "uint128",
                "indexed": false,
                "internalType": "uint128"
            },
            {
                "name": "proceeds1",
                "type": "uint256",
                "indexed": false,
                "internalType": "uint256"
            },
            {
                "name": "clock",
                "type": "uint64",
                "indexed": false,
                "internalType": "uint64"
            }
        ],
        "anonymous": false
    },
    {
        "type": "event",
        "name": "MakerFee",
        "inputs": [
            {
                "name": "positionId",
                "type": "uint256",
                "indexed": true,
                "internalType": "uint256"
            },
            {
                "name": "token",
                "type": "address",
                "indexed": true,
                "internalType": "address"
            },
            {
                "name": "grossProceeds",
                "type": "uint256",
                "indexed": false,
                "internalType": "uint256"
            },
            {
                "name": "fee",
                "type": "uint256",
                "indexed": false,
                "internalType": "uint256"
            },
            {
                "name": "netProceeds",
                "type": "uint256",
                "indexed": false,
                "internalType": "uint256"
            },
            {
                "name": "recipient",
                "type": "address",
                "indexed": false,
                "internalType": "address"
            }
        ],
        "anonymous": false
    },
    {
        "type": "event",
        "name": "PositionTransferred",
        "inputs": [
            {
                "name": "positionId",
                "type": "uint256",
                "indexed": true,
                "internalType": "uint256"
            },
            {
                "name": "from",
                "type": "address",
                "indexed": true,
                "internalType": "address"
            },
            {
                "name": "to",
                "type": "address",
                "indexed": true,
                "internalType": "address"
            }
        ],
        "anonymous": false
    },
    {
        "type": "event",
        "name": "Requote",
        "inputs": [
            {
                "name": "positionId",
                "type": "uint256",
                "indexed": true,
                "internalType": "uint256"
            },
            {
                "name": "lower",
                "type": "int24",
                "indexed": false,
                "internalType": "int24"
            },
            {
                "name": "upper",
                "type": "int24",
                "indexed": false,
                "internalType": "int24"
            },
            {
                "name": "liquidity",
                "type": "uint128",
                "indexed": false,
                "internalType": "uint128"
            }
        ],
        "anonymous": false
    },
    {
        "type": "event",
        "name": "RunFilled",
        "inputs": [
            {
                "name": "fromLevel",
                "type": "int24",
                "indexed": true,
                "internalType": "int24"
            },
            {
                "name": "toBoundary",
                "type": "int24",
                "indexed": false,
                "internalType": "int24"
            },
            {
                "name": "startSize",
                "type": "uint256",
                "indexed": false,
                "internalType": "uint256"
            },
            {
                "name": "clock",
                "type": "uint64",
                "indexed": false,
                "internalType": "uint64"
            }
        ],
        "anonymous": false
    },
    {
        "type": "event",
        "name": "ShadowDeposit",
        "inputs": [
            {
                "name": "user",
                "type": "address",
                "indexed": true,
                "internalType": "address"
            },
            {
                "name": "amount0",
                "type": "uint256",
                "indexed": false,
                "internalType": "uint256"
            },
            {
                "name": "amount1",
                "type": "uint256",
                "indexed": false,
                "internalType": "uint256"
            },
            {
                "name": "shares",
                "type": "uint256",
                "indexed": false,
                "internalType": "uint256"
            }
        ],
        "anonymous": false
    },
    {
        "type": "event",
        "name": "ShadowFee",
        "inputs": [
            {
                "name": "token",
                "type": "address",
                "indexed": true,
                "internalType": "address"
            },
            {
                "name": "fee",
                "type": "uint256",
                "indexed": false,
                "internalType": "uint256"
            },
            {
                "name": "recipient",
                "type": "address",
                "indexed": false,
                "internalType": "address"
            }
        ],
        "anonymous": false
    },
    {
        "type": "event",
        "name": "ShadowWithdraw",
        "inputs": [
            {
                "name": "user",
                "type": "address",
                "indexed": true,
                "internalType": "address"
            },
            {
                "name": "amount0",
                "type": "uint256",
                "indexed": false,
                "internalType": "uint256"
            },
            {
                "name": "amount1",
                "type": "uint256",
                "indexed": false,
                "internalType": "uint256"
            },
            {
                "name": "shares",
                "type": "uint256",
                "indexed": false,
                "internalType": "uint256"
            }
        ],
        "anonymous": false
    },
    {
        "type": "event",
        "name": "TakerFee",
        "inputs": [
            {
                "name": "payer",
                "type": "address",
                "indexed": true,
                "internalType": "address"
            },
            {
                "name": "token",
                "type": "address",
                "indexed": true,
                "internalType": "address"
            },
            {
                "name": "grossInput",
                "type": "uint256",
                "indexed": false,
                "internalType": "uint256"
            },
            {
                "name": "fee",
                "type": "uint256",
                "indexed": false,
                "internalType": "uint256"
            },
            {
                "name": "totalPaid",
                "type": "uint256",
                "indexed": false,
                "internalType": "uint256"
            },
            {
                "name": "recipient",
                "type": "address",
                "indexed": false,
                "internalType": "address"
            }
        ],
        "anonymous": false
    },
    {
        "type": "error",
        "name": "BadSpacing",
        "inputs": []
    },
    {
        "type": "error",
        "name": "BadTarget",
        "inputs": []
    },
    {
        "type": "error",
        "name": "BelowMinProceeds",
        "inputs": []
    },
    {
        "type": "error",
        "name": "EmptyRange",
        "inputs": []
    },
    {
        "type": "error",
        "name": "Expired",
        "inputs": []
    },
    {
        "type": "error",
        "name": "FeeRecipientRequired",
        "inputs": []
    },
    {
        "type": "error",
        "name": "FeeTooHigh",
        "inputs": []
    },
    {
        "type": "error",
        "name": "FeeTransferFailed",
        "inputs": []
    },
    {
        "type": "error",
        "name": "FillPayoutFailed",
        "inputs": []
    },
    {
        "type": "error",
        "name": "HookRejected",
        "inputs": []
    },
    {
        "type": "error",
        "name": "InsufficientOutput",
        "inputs": []
    },
    {
        "type": "error",
        "name": "NegativeActive",
        "inputs": []
    },
    {
        "type": "error",
        "name": "NegativeRun",
        "inputs": []
    },
    {
        "type": "error",
        "name": "NonExactTransfer",
        "inputs": []
    },
    {
        "type": "error",
        "name": "NotABid",
        "inputs": []
    },
    {
        "type": "error",
        "name": "NotALiveAsk",
        "inputs": []
    },
    {
        "type": "error",
        "name": "NotALiveBid",
        "inputs": []
    },
    {
        "type": "error",
        "name": "NotFilled",
        "inputs": []
    },
    {
        "type": "error",
        "name": "NotLive",
        "inputs": []
    },
    {
        "type": "error",
        "name": "NotOwner",
        "inputs": []
    },
    {
        "type": "error",
        "name": "NothingToClaim",
        "inputs": []
    },
    {
        "type": "error",
        "name": "RangeNotAbovePrice",
        "inputs": []
    },
    {
        "type": "error",
        "name": "RangeNotBelowPrice",
        "inputs": []
    },
    {
        "type": "error",
        "name": "ShadowFeeTransferFailed",
        "inputs": []
    },
    {
        "type": "error",
        "name": "TransferInFailed",
        "inputs": []
    },
    {
        "type": "error",
        "name": "TransferOutFailed",
        "inputs": []
    },
    {
        "type": "error",
        "name": "Unaligned",
        "inputs": []
    },
    {
        "type": "error",
        "name": "UnalignedTarget",
        "inputs": []
    },
    {
        "type": "error",
        "name": "UseBidMethods",
        "inputs": []
    },
    {
        "type": "error",
        "name": "ZeroLiquidity",
        "inputs": []
    }
];
//# sourceMappingURL=GeometricFrontierBook.js.map