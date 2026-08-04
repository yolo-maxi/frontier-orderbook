export declare const frontierLensAbi: readonly [{
    readonly type: "function";
    readonly name: "bestPrices";
    readonly inputs: readonly [{
        readonly name: "book";
        readonly type: "address";
        readonly internalType: "contract FrontierBookBase";
    }, {
        readonly name: "scanWindow";
        readonly type: "int24";
        readonly internalType: "int24";
    }];
    readonly outputs: readonly [{
        readonly name: "out";
        readonly type: "tuple";
        readonly internalType: "struct FrontierLens.TopOfBook";
        readonly components: readonly [{
            readonly name: "currentTick";
            readonly type: "int24";
            readonly internalType: "int24";
        }, {
            readonly name: "bestAsk";
            readonly type: "int24";
            readonly internalType: "int24";
        }, {
            readonly name: "bestAskSize";
            readonly type: "uint128";
            readonly internalType: "uint128";
        }, {
            readonly name: "bestAskRate";
            readonly type: "uint256";
            readonly internalType: "uint256";
        }, {
            readonly name: "bestBid";
            readonly type: "int24";
            readonly internalType: "int24";
        }, {
            readonly name: "bestBidSize";
            readonly type: "uint128";
            readonly internalType: "uint128";
        }, {
            readonly name: "bestBidRate";
            readonly type: "uint256";
            readonly internalType: "uint256";
        }, {
            readonly name: "spreadTicks";
            readonly type: "int24";
            readonly internalType: "int24";
        }];
    }];
    readonly stateMutability: "view";
}, {
    readonly type: "function";
    readonly name: "curveOf";
    readonly inputs: readonly [{
        readonly name: "book";
        readonly type: "address";
        readonly internalType: "contract FrontierBookBase";
    }];
    readonly outputs: readonly [{
        readonly name: "c";
        readonly type: "tuple";
        readonly internalType: "struct FrontierLens.Curve";
        readonly components: readonly [{
            readonly name: "geo";
            readonly type: "bool";
            readonly internalType: "bool";
        }, {
            readonly name: "d";
            readonly type: "uint256";
            readonly internalType: "uint256";
        }];
    }];
    readonly stateMutability: "view";
}, {
    readonly type: "function";
    readonly name: "depth";
    readonly inputs: readonly [{
        readonly name: "book";
        readonly type: "address";
        readonly internalType: "contract FrontierBookBase";
    }, {
        readonly name: "fromTick";
        readonly type: "int24";
        readonly internalType: "int24";
    }, {
        readonly name: "toTick";
        readonly type: "int24";
        readonly internalType: "int24";
    }, {
        readonly name: "maxLevels";
        readonly type: "uint256";
        readonly internalType: "uint256";
    }];
    readonly outputs: readonly [{
        readonly name: "levels";
        readonly type: "tuple[]";
        readonly internalType: "struct FrontierLens.Level[]";
        readonly components: readonly [{
            readonly name: "tick";
            readonly type: "int24";
            readonly internalType: "int24";
        }, {
            readonly name: "askSize";
            readonly type: "uint128";
            readonly internalType: "uint128";
        }, {
            readonly name: "bidSize";
            readonly type: "uint128";
            readonly internalType: "uint128";
        }];
    }];
    readonly stateMutability: "view";
}, {
    readonly type: "function";
    readonly name: "positionView";
    readonly inputs: readonly [{
        readonly name: "book";
        readonly type: "address";
        readonly internalType: "contract FrontierBookBase";
    }, {
        readonly name: "positionId";
        readonly type: "uint256";
        readonly internalType: "uint256";
    }];
    readonly outputs: readonly [{
        readonly name: "v";
        readonly type: "tuple";
        readonly internalType: "struct FrontierLens.PositionView";
        readonly components: readonly [{
            readonly name: "positionId";
            readonly type: "uint256";
            readonly internalType: "uint256";
        }, {
            readonly name: "owner";
            readonly type: "address";
            readonly internalType: "address";
        }, {
            readonly name: "lower";
            readonly type: "int24";
            readonly internalType: "int24";
        }, {
            readonly name: "upper";
            readonly type: "int24";
            readonly internalType: "int24";
        }, {
            readonly name: "liquidity";
            readonly type: "uint128";
            readonly internalType: "uint128";
        }, {
            readonly name: "claimedUpper";
            readonly type: "int24";
            readonly internalType: "int24";
        }, {
            readonly name: "live";
            readonly type: "bool";
            readonly internalType: "bool";
        }, {
            readonly name: "isBid";
            readonly type: "bool";
            readonly internalType: "bool";
        }, {
            readonly name: "frontier";
            readonly type: "int24";
            readonly internalType: "int24";
        }, {
            readonly name: "claimable";
            readonly type: "uint256";
            readonly internalType: "uint256";
        }, {
            readonly name: "unfilled";
            readonly type: "uint256";
            readonly internalType: "uint256";
        }];
    }];
    readonly stateMutability: "view";
}, {
    readonly type: "function";
    readonly name: "positionViews";
    readonly inputs: readonly [{
        readonly name: "book";
        readonly type: "address";
        readonly internalType: "contract FrontierBookBase";
    }, {
        readonly name: "positionIds";
        readonly type: "uint256[]";
        readonly internalType: "uint256[]";
    }];
    readonly outputs: readonly [{
        readonly name: "views";
        readonly type: "tuple[]";
        readonly internalType: "struct FrontierLens.PositionView[]";
        readonly components: readonly [{
            readonly name: "positionId";
            readonly type: "uint256";
            readonly internalType: "uint256";
        }, {
            readonly name: "owner";
            readonly type: "address";
            readonly internalType: "address";
        }, {
            readonly name: "lower";
            readonly type: "int24";
            readonly internalType: "int24";
        }, {
            readonly name: "upper";
            readonly type: "int24";
            readonly internalType: "int24";
        }, {
            readonly name: "liquidity";
            readonly type: "uint128";
            readonly internalType: "uint128";
        }, {
            readonly name: "claimedUpper";
            readonly type: "int24";
            readonly internalType: "int24";
        }, {
            readonly name: "live";
            readonly type: "bool";
            readonly internalType: "bool";
        }, {
            readonly name: "isBid";
            readonly type: "bool";
            readonly internalType: "bool";
        }, {
            readonly name: "frontier";
            readonly type: "int24";
            readonly internalType: "int24";
        }, {
            readonly name: "claimable";
            readonly type: "uint256";
            readonly internalType: "uint256";
        }, {
            readonly name: "unfilled";
            readonly type: "uint256";
            readonly internalType: "uint256";
        }];
    }];
    readonly stateMutability: "view";
}, {
    readonly type: "function";
    readonly name: "positionsOf";
    readonly inputs: readonly [{
        readonly name: "book";
        readonly type: "address";
        readonly internalType: "contract FrontierBookBase";
    }, {
        readonly name: "owner";
        readonly type: "address";
        readonly internalType: "address";
    }, {
        readonly name: "fromId";
        readonly type: "uint256";
        readonly internalType: "uint256";
    }, {
        readonly name: "toId";
        readonly type: "uint256";
        readonly internalType: "uint256";
    }];
    readonly outputs: readonly [{
        readonly name: "views";
        readonly type: "tuple[]";
        readonly internalType: "struct FrontierLens.PositionView[]";
        readonly components: readonly [{
            readonly name: "positionId";
            readonly type: "uint256";
            readonly internalType: "uint256";
        }, {
            readonly name: "owner";
            readonly type: "address";
            readonly internalType: "address";
        }, {
            readonly name: "lower";
            readonly type: "int24";
            readonly internalType: "int24";
        }, {
            readonly name: "upper";
            readonly type: "int24";
            readonly internalType: "int24";
        }, {
            readonly name: "liquidity";
            readonly type: "uint128";
            readonly internalType: "uint128";
        }, {
            readonly name: "claimedUpper";
            readonly type: "int24";
            readonly internalType: "int24";
        }, {
            readonly name: "live";
            readonly type: "bool";
            readonly internalType: "bool";
        }, {
            readonly name: "isBid";
            readonly type: "bool";
            readonly internalType: "bool";
        }, {
            readonly name: "frontier";
            readonly type: "int24";
            readonly internalType: "int24";
        }, {
            readonly name: "claimable";
            readonly type: "uint256";
            readonly internalType: "uint256";
        }, {
            readonly name: "unfilled";
            readonly type: "uint256";
            readonly internalType: "uint256";
        }];
    }];
    readonly stateMutability: "view";
}, {
    readonly type: "function";
    readonly name: "quoteBuy";
    readonly inputs: readonly [{
        readonly name: "book";
        readonly type: "address";
        readonly internalType: "contract FrontierBookBase";
    }, {
        readonly name: "amount1In";
        readonly type: "uint256";
        readonly internalType: "uint256";
    }];
    readonly outputs: readonly [{
        readonly name: "amount0Out";
        readonly type: "uint256";
        readonly internalType: "uint256";
    }, {
        readonly name: "amount1Spent";
        readonly type: "uint256";
        readonly internalType: "uint256";
    }, {
        readonly name: "endTick";
        readonly type: "int24";
        readonly internalType: "int24";
    }];
    readonly stateMutability: "view";
}, {
    readonly type: "function";
    readonly name: "quoteSell";
    readonly inputs: readonly [{
        readonly name: "book";
        readonly type: "address";
        readonly internalType: "contract FrontierBookBase";
    }, {
        readonly name: "amount0In";
        readonly type: "uint256";
        readonly internalType: "uint256";
    }, {
        readonly name: "maxRuns";
        readonly type: "uint256";
        readonly internalType: "uint256";
    }];
    readonly outputs: readonly [{
        readonly name: "amount1Out";
        readonly type: "uint256";
        readonly internalType: "uint256";
    }, {
        readonly name: "amount0Spent";
        readonly type: "uint256";
        readonly internalType: "uint256";
    }, {
        readonly name: "endTick";
        readonly type: "int24";
        readonly internalType: "int24";
    }];
    readonly stateMutability: "view";
}, {
    readonly type: "function";
    readonly name: "summary";
    readonly inputs: readonly [{
        readonly name: "book";
        readonly type: "address";
        readonly internalType: "contract FrontierBookBase";
    }, {
        readonly name: "scanWindow";
        readonly type: "int24";
        readonly internalType: "int24";
    }];
    readonly outputs: readonly [{
        readonly name: "out";
        readonly type: "tuple";
        readonly internalType: "struct FrontierLens.BookSummary";
        readonly components: readonly [{
            readonly name: "currentTick";
            readonly type: "int24";
            readonly internalType: "int24";
        }, {
            readonly name: "tickSpacing";
            readonly type: "int24";
            readonly internalType: "int24";
        }, {
            readonly name: "token0";
            readonly type: "address";
            readonly internalType: "address";
        }, {
            readonly name: "token1";
            readonly type: "address";
            readonly internalType: "address";
        }, {
            readonly name: "bestAsk";
            readonly type: "int24";
            readonly internalType: "int24";
        }, {
            readonly name: "bestBid";
            readonly type: "int24";
            readonly internalType: "int24";
        }];
    }];
    readonly stateMutability: "view";
}];
//# sourceMappingURL=FrontierLens.d.ts.map