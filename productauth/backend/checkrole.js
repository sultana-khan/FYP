// checkRole.js
require("dotenv").config();
const { ethers } = require("ethers");

// --- Load env ---
const RPC_URL = process.env.RPC_URL;
const PRIVATE_KEY = process.env.PRIVATE_KEY;
const CONTRACT_ADDRESS = process.env.PRODUCT_CONTRACT_ADDRESS;

// --- Contract ABI (only what we need) ---
const CONTRACT_ABI = [
  "function userRoles(address) view returns (uint8)"
];

(async () => {
  try {
    const provider = new ethers.JsonRpcProvider(RPC_URL);
    const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
    const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, wallet);

    const addr = await wallet.getAddress();
    const roleNum = await contract.userRoles(addr);

    let role = "None";
    if (roleNum == 1) role = "Admin";
    else if (roleNum == 2) role = "Manufacturer";
    else if (roleNum == 3) role = "Consumer";

    console.log("🔑 Signer address:", addr);
    console.log("📌 Role number:", roleNum.toString());
    console.log("🎭 Role:", role);
  } catch (err) {
    console.error("❌ Error checking role:", err);
  }
})();
