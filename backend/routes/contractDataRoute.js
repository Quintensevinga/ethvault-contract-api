const express = require("express");
const { getEthMarketData } = require("../controllers/contractDataController");

const router = express.Router();

// ETH market data from Chainlink oracle
router.route("/eth-market-data").get(getEthMarketData);

module.exports = router;