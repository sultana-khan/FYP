// src/components/RoleRequest.js
import React, { useState } from 'react';
import { ethers } from 'ethers';

const RoleRequest = ({ account, contract }) => {
  const [requestedRole, setRequestedRole] = useState('');
  const [status, setStatus] = useState('');

  const handleRequest = async () => {
    if (!requestedRole) {
      alert('Please select a role to request.');
      return;
    }

    try {
      // Here you can emit an event or log to notify admin (simplified for now)
      setStatus(`Role request for '${requestedRole}' submitted. Please contact the admin to approve.`);

      // Optionally, you can store these requests in a separate smart contract or off-chain for admin to view
    } catch (err) {
      console.error(err);
      alert('Something went wrong while requesting the role.');
    }
  };

  return (
    <div style={{ padding: "20px", border: "1px solid #ccc", marginTop: "20px", borderRadius: "8px" }}>
      <h3>Request Role Access</h3>
      <p>Your wallet address <strong>{account}</strong> is not registered with any role.</p>

      <label>Select the role you want to request:</label><br />
      <select value={requestedRole} onChange={(e) => setRequestedRole(e.target.value)} style={{ padding: "6px", margin: "10px 0" }}>
        <option value="">-- Select Role --</option>
        <option value="Manufacturer">Manufacturer</option>
        <option value="Consumer">Consumer</option>
      </select>
      <br />

      <button onClick={handleRequest} style={{ padding: "8px 16px" }}>
        Request Role
      </button>

      {status && <p style={{ color: "green", marginTop: "10px" }}>{status}</p>}
    </div>
  );
};

export default RoleRequest;
