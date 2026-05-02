import React, { useEffect, useState } from 'react';

const statusLabels = [
  "Registered", 
  "Manufactured", 
  "Packed", 
  "Shipped", 
  "Delivered", 
  "Purchased", 
  "VerifiedByConsumer"
];

const StatusHistory = ({ contract, productId }) => {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const fetchHistory = async () => {
      if (!productId || !contract) return;
      try {
        const result = await contract.methods.getProductStatusHistoryById(productId).call();
        setHistory(result.map(entry => ({
          status: parseInt(entry.status),
          timestamp: parseInt(entry.timestamp),
        })));
      } catch (error) {
        console.error("Error fetching status history:", error);
      }
    };
    fetchHistory();
  }, [contract, productId]);

  return (
    <div className="p-4 rounded-xl shadow-md bg-white mt-4">
      <h2 className="text-lg font-semibold mb-2">Product Status History</h2>
      {history.length === 0 ? (
        <p>No status updates found.</p>
      ) : (
        <ul className="space-y-2">
          {history.map((item, idx) => (
            <li key={idx} className="flex justify-between border-b pb-1">
              <span className="font-medium">{statusLabels[item.status]}</span>
              <span className="text-sm text-gray-600">
                {new Date(item.timestamp * 1000).toLocaleString()}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default StatusHistory;
