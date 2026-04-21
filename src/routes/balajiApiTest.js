const express = require('express');
const { ethers } = require('ethers');
const router = express.Router();

// USDC stablecoin contract on Ethereum mainnet
const CONTRACT_ADDRESS = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48';
const ABI = [
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function totalSupply() view returns (uint256)',
  'function decimals() view returns (uint8)'
];

/**
 * @route    GET /api/balajiApiTest
 * @desc     Fetches live data from the USDC smart contract on Ethereum mainnet
 * @author   Balaji
 * @access   public
 * @param    {Request}  req  - Express request object
 * @param    {Response} res  - Express response object
 * @returns  {JSON}     Contract name, symbol, decimals, and total supply
 * @throws   500 on RPC or contract call failure
 *
 * @example
 * curl http://localhost:3001/api/balajiApiTest
 *
 * {
 *   "success": true,
 *   "data": {
 *     "contractAddress": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
 *     "name": "USD Coin",
 *     "symbol": "USDC",
 *     "decimals": 6,
 *     "totalSupply": "26,000,000,000 USDC"
 *   }
 * }
 */
router.get('/', async (req, res) => {
  try {
    // PublicNode free Ethereum RPC — no API key required
    const provider = new ethers.JsonRpcProvider('https://ethereum.publicnode.com');
    const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);

    const [name, symbol, totalSupply, decimals] = await Promise.all([
      contract.name(),
      contract.symbol(),
      contract.totalSupply(),
      contract.decimals()
    ]);

    const divisor = 10 ** Number(decimals);
    const formattedSupply = (Number(totalSupply) / divisor).toLocaleString('en-US');

    const result = {
      contractAddress: CONTRACT_ADDRESS,
      name,
      symbol,
      decimals: Number(decimals),
      totalSupply: `${formattedSupply} ${symbol}`,
      rawTotalSupply: totalSupply.toString()
    };

    console.log('=== [balajiApiTest] Smart Contract Data Fetched ===');
    console.log(JSON.stringify(result, null, 2));
    console.log('====================================================');

    res.json({ success: true, data: result });
  } catch (err) {
    console.error('[balajiApiTest] Contract fetch error:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
