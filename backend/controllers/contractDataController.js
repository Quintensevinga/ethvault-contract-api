const { ethers } = require("ethers");
const asyncErrorHandler = require("../middlewares/helpers/asyncErrorHandler");
const ErrorHandler = require("../utils/errorHandler");

const CHAINLINK_ABI = [
  {
    inputs: [],
    name: "latestRoundData",
    outputs: [
      { internalType: "uint80", name: "roundId", type: "uint80" },
      { internalType: "int256", name: "answer", type: "int256" },
      { internalType: "uint256", name: "startedAt", type: "uint256" },
      { internalType: "uint256", name: "updatedAt", type: "uint256" },
      { internalType: "uint80", name: "answeredInRound", type: "uint80" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "decimals",
    outputs: [{ internalType: "uint8", name: "", type: "uint8" }],
    stateMutability: "view",
    type: "function",
  },
];

const CHAINLINK_ETH_USD_ADDRESS = "0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419";

exports.getEthMarketData = asyncErrorHandler(async (req, res, next) => {
  console.log("\nFetching ETH market data from Chainlink oracle...");

  const provider = new ethers.JsonRpcProvider(process.env.ETH_RPC_URL);
  const chainlinkContract = new ethers.Contract(
    CHAINLINK_ETH_USD_ADDRESS,
    CHAINLINK_ABI,
    provider
  );

  try {
    const [roundId, answer, startedAt, updatedAt, answeredInRound] =
      await chainlinkContract.latestRoundData();

    const decimals = await chainlinkContract.decimals();
    const ethPriceUSD = Number(answer) / Math.pow(10, Number(decimals));
    const lastUpdate = new Date(Number(updatedAt) * 1000).toISOString();

    const responseData = {
      success: true,
      data: {
        ethPrice: {
          usd: ethPriceUSD.toFixed(2),
          raw: answer.toString(),
          decimals: Number(decimals),
        },
        oracle: {
          contract: CHAINLINK_ETH_USD_ADDRESS,
          network: "Ethereum Mainnet",
          provider: "Chainlink",
          roundId: roundId.toString(),
          lastUpdate: lastUpdate,
        },
        timestamp: new Date().toISOString(),
      },
    };

    console.log("\nSmart Contract Data Retrieved:");
    console.log("ETH Price:", `$${ethPriceUSD.toFixed(2)}`);
    console.log("Contract:", CHAINLINK_ETH_USD_ADDRESS);
    console.log("Network:", "Ethereum Mainnet");
    console.log("Last Updated:", lastUpdate);
    console.log("");

    res.status(200).json(responseData);
  } catch (error) {
    console.error("Error fetching from Chainlink:", error.message);
    return next(
      new ErrorHandler(
        `Failed to fetch data from Chainlink oracle: ${error.message}`,
        500
      )
    );
  }
});