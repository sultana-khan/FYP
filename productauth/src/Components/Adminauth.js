// frontend/adminAuth.js
import axios from 'axios';
import { ethers } from 'ethers';

export async function adminLoginWithMetaMask() {
  if (!window.ethereum) throw new Error('Install MetaMask');
  await window.ethereum.request({ method: 'eth_requestAccounts' });
  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  const addr = await signer.getAddress();

  // 1) get nonce from backend
  const { data } = await axios.get(`${process.env.REACT_APP_API_URL}/api/admin/nonce/${addr}`);
  const nonce = data.nonce;

  const message = `Admin login nonce:${nonce}`;
  // sign with personal_sign (MetaMask)
  const signature = await window.ethereum.request({
    method: 'personal_sign',
    params: [message, addr]
  });

  // 2) send to backend
  const res = await axios.post(`${process.env.REACT_APP_API_URL}/api/admin/login`, { address: addr, signature });
  const token = res.data.token;
  // store token for admin routes
  axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  return token;
}
