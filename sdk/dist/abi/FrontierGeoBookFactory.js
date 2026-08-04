export const frontierGeoBookFactoryAbi = [
    {
        "type": "constructor",
        "inputs": [
            {
                "name": "_permissionRegistry",
                "type": "address",
                "internalType": "address"
            },
            {
                "name": "_geoBookDeployer",
                "type": "address",
                "internalType": "contract GeometricBookDeployer"
            },
            {
                "name": "_geoOpsDeployer",
                "type": "address",
                "internalType": "contract GeometricOpsDeployer"
            }
        ],
        "stateMutability": "nonpayable"
    },
    {
        "type": "function",
        "name": "bookCount",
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
        "name": "books",
        "inputs": [
            {
                "name": "",
                "type": "uint256",
                "internalType": "uint256"
            }
        ],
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
        "name": "createGeoBook",
        "inputs": [
            {
                "name": "token0",
                "type": "address",
                "internalType": "address"
            },
            {
                "name": "token1",
                "type": "address",
                "internalType": "address"
            },
            {
                "name": "tickSpacing",
                "type": "int24",
                "internalType": "int24"
            },
            {
                "name": "startTick",
                "type": "int24",
                "internalType": "int24"
            }
        ],
        "outputs": [
            {
                "name": "book",
                "type": "address",
                "internalType": "address"
            }
        ],
        "stateMutability": "nonpayable"
    },
    {
        "type": "function",
        "name": "createGeoBookWithFees",
        "inputs": [
            {
                "name": "token0",
                "type": "address",
                "internalType": "address"
            },
            {
                "name": "token1",
                "type": "address",
                "internalType": "address"
            },
            {
                "name": "tickSpacing",
                "type": "int24",
                "internalType": "int24"
            },
            {
                "name": "startTick",
                "type": "int24",
                "internalType": "int24"
            },
            {
                "name": "feeRecipient",
                "type": "address",
                "internalType": "address"
            },
            {
                "name": "makerFeeBps",
                "type": "uint16",
                "internalType": "uint16"
            },
            {
                "name": "takerFeeBps",
                "type": "uint16",
                "internalType": "uint16"
            }
        ],
        "outputs": [
            {
                "name": "book",
                "type": "address",
                "internalType": "address"
            }
        ],
        "stateMutability": "nonpayable"
    },
    {
        "type": "function",
        "name": "createGeoBookWithHooks",
        "inputs": [
            {
                "name": "token0",
                "type": "address",
                "internalType": "address"
            },
            {
                "name": "token1",
                "type": "address",
                "internalType": "address"
            },
            {
                "name": "tickSpacing",
                "type": "int24",
                "internalType": "int24"
            },
            {
                "name": "startTick",
                "type": "int24",
                "internalType": "int24"
            },
            {
                "name": "hooks",
                "type": "address",
                "internalType": "address"
            }
        ],
        "outputs": [
            {
                "name": "book",
                "type": "address",
                "internalType": "address"
            }
        ],
        "stateMutability": "nonpayable"
    },
    {
        "type": "function",
        "name": "createGeoBookWithHooksAndFees",
        "inputs": [
            {
                "name": "token0",
                "type": "address",
                "internalType": "address"
            },
            {
                "name": "token1",
                "type": "address",
                "internalType": "address"
            },
            {
                "name": "tickSpacing",
                "type": "int24",
                "internalType": "int24"
            },
            {
                "name": "startTick",
                "type": "int24",
                "internalType": "int24"
            },
            {
                "name": "hooks",
                "type": "address",
                "internalType": "address"
            },
            {
                "name": "feeRecipient",
                "type": "address",
                "internalType": "address"
            },
            {
                "name": "makerFeeBps",
                "type": "uint16",
                "internalType": "uint16"
            },
            {
                "name": "takerFeeBps",
                "type": "uint16",
                "internalType": "uint16"
            }
        ],
        "outputs": [
            {
                "name": "book",
                "type": "address",
                "internalType": "address"
            }
        ],
        "stateMutability": "nonpayable"
    },
    {
        "type": "function",
        "name": "defaultBook",
        "inputs": [
            {
                "name": "",
                "type": "address",
                "internalType": "address"
            },
            {
                "name": "",
                "type": "address",
                "internalType": "address"
            }
        ],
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
        "name": "geoBookDeployer",
        "inputs": [],
        "outputs": [
            {
                "name": "",
                "type": "address",
                "internalType": "contract GeometricBookDeployer"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "geoOpsDeployer",
        "inputs": [],
        "outputs": [
            {
                "name": "",
                "type": "address",
                "internalType": "contract GeometricOpsDeployer"
            }
        ],
        "stateMutability": "view"
    },
    {
        "type": "function",
        "name": "getBook",
        "inputs": [
            {
                "name": "",
                "type": "address",
                "internalType": "address"
            },
            {
                "name": "",
                "type": "address",
                "internalType": "address"
            },
            {
                "name": "",
                "type": "int24",
                "internalType": "int24"
            }
        ],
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
        "name": "makerOpsFor",
        "inputs": [
            {
                "name": "",
                "type": "bytes32",
                "internalType": "bytes32"
            }
        ],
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
        "name": "permissionRegistry",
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
        "type": "event",
        "name": "BookCreated",
        "inputs": [
            {
                "name": "book",
                "type": "address",
                "indexed": true,
                "internalType": "address"
            },
            {
                "name": "token0",
                "type": "address",
                "indexed": true,
                "internalType": "address"
            },
            {
                "name": "token1",
                "type": "address",
                "indexed": true,
                "internalType": "address"
            },
            {
                "name": "tickSpacing",
                "type": "int24",
                "indexed": false,
                "internalType": "int24"
            },
            {
                "name": "startTick",
                "type": "int24",
                "indexed": false,
                "internalType": "int24"
            },
            {
                "name": "creator",
                "type": "address",
                "indexed": false,
                "internalType": "address"
            },
            {
                "name": "hooks",
                "type": "address",
                "indexed": false,
                "internalType": "address"
            },
            {
                "name": "feeRecipient",
                "type": "address",
                "indexed": false,
                "internalType": "address"
            },
            {
                "name": "makerFeeBps",
                "type": "uint16",
                "indexed": false,
                "internalType": "uint16"
            },
            {
                "name": "takerFeeBps",
                "type": "uint16",
                "indexed": false,
                "internalType": "uint16"
            }
        ],
        "anonymous": false
    }
];
//# sourceMappingURL=FrontierGeoBookFactory.js.map