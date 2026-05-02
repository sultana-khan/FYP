// backend/server.js

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const { ethers } = require('ethers');
const axios = require('axios');
const path = require('path');
const crypto = require('crypto');
const rateLimit = require('express-rate-limit');
const multer = require('multer');
const fs = require('fs');
const helmet = require('helmet');

// ---------- Environment ----------
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGO_URI;
const JWT_SECRET = process.env.JWT_SECRET;
const DATA_KEY = process.env.DATA_KEY;
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;
const RPC_URL = process.env.RPC_URL;
const PRIVATE_KEY = process.env.PRIVATE_KEY;
const PINATA_JWT = process.env.PINATA_JWT;
const SUPERADMIN_ADDRESS = process.env.SUPERADMIN_ADDRESS;

// ---------- Env Checks ----------
if (!MONGODB_URI) throw new Error('MONGO_URI missing in .env');
if (!JWT_SECRET) throw new Error('JWT_SECRET missing in .env');
if (!DATA_KEY || DATA_KEY.length !== 32) throw new Error('DATA_KEY missing or invalid');
if (!CONTRACT_ADDRESS) throw new Error('CONTRACT_ADDRESS missing in .env');
if (!RPC_URL) throw new Error('RPC_URL missing in .env');
if (!PRIVATE_KEY) throw new Error('PRIVATE_KEY missing in .env');
if (!PINATA_JWT) throw new Error('PINATA_JWT missing in .env');
if (!SUPERADMIN_ADDRESS) throw new Error('SUPERADMIN_ADDRESS missing in .env');

// ---------- Express Setup ----------
const app = express();
app.use(helmet());
app.use(express.json({ limit: '10mb' }));
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

// ==================== FIXED: Socket.IO Setup ====================
// Create HTTP server from Express app
const server = http.createServer(app);

// Create Socket.IO instance
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:3000", "http://localhost:3001"],
    methods: ["GET", "POST"],
    credentials: true
  },
  transports: ['websocket', 'polling']
});

const adminSockets = {}; // Store admin connections

// Socket.IO connection handler
io.on('connection', (socket) => {
  console.log('🔌 New WebSocket connection:', socket.id);
  
  // ============ ADMIN ROOM ============
  socket.on('join-admin-room', () => {
    socket.join('admin-room');
    console.log(`✅ Socket ${socket.id} joined admin room`);
    
    // Send welcome to admin
    socket.emit('admin-welcome', {
      message: 'Connected to admin notification system',
      timestamp: new Date().toISOString()
    });
  });
  
  // ============ ADMIN CONNECTION ============
  socket.on('admin-connected', (data) => {
    console.log('👑 Admin connected:', data.adminId);
    adminSockets[socket.id] = data;
    
    socket.emit('admin-welcome', {
      message: 'Admin dashboard connected successfully',
      connectedAt: new Date().toISOString(),
      adminCount: Object.keys(adminSockets).length
    });
  });
  
  // ============ CONSUMER VERIFICATION (From Frontend) ============
  socket.on('PRODUCT_VERIFICATION', async (data) => {
    console.log('📢 REAL-TIME: Consumer verification received:', {
      productId: data.productId,
      productName: data.productName,
      isVerified: data.isVerified
    });
    
    try {
      // IMPORTANT: Make sure VerificationHistory and Notification models are defined
      // Save to database
      const verificationRecord = await VerificationHistory.create({
        productId: data.productId,
        productName: data.productName,
        manufacturerName: data.manufacturerName,
        isVerified: data.isVerified,
        verificationMethod: data.verificationMethod || 'WebSocket',
        walletConnected: data.walletConnected || false,
        blockchain: data.blockchain || 'Ethereum',
        userAgent: data.userAgent || 'WebSocket',
        ipAddress: socket.handshake.address || 'unknown',
        currentStatus: data.currentStatus || 'Unknown',
        movementCount: data.movementCount || 0
      });

      // Create notification for admin dashboard
      const notification = await Notification.create({
        title: data.isVerified ? '✅ Product Verified' : '❌ Verification Failed',
        message: data.isVerified 
          ? `Consumer verified "${data.productName}" from ${data.manufacturerName}`
          : `Product "${data.productName}" verification failed`,
        type: 'consumer_verification',
        priority: 'high',
        data: {
          ...data,
          verificationId: verificationRecord._id,
          timestamp: new Date().toISOString(),
          via: 'WebSocket Real-time'
        },
        adminOnly: true
      });

      // ====== CRITICAL: Send to ALL admins ======
      io.to('admin-room').emit('consumer-verification', {
        ...notification.toJSON(),
        id: notification._id,
        timestamp: new Date(),
        realTime: true
      });
      
      // Also send to product-verified channel (for backup)
      io.to('admin-room').emit('product-verified', {
        ...data,
        notificationId: notification._id,
        timestamp: new Date().toISOString()
      });

      console.log(`✅ Notification sent to admin room. Clients in room:`, 
        io.sockets.adapter.rooms.get('admin-room')?.size || 0);

      // Confirm to sender
      socket.emit('NOTIFICATION_RECEIVED', {
        success: true,
        message: 'Admin notified in real-time',
        notificationId: notification._id,
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ WebSocket verification error:', error);
      socket.emit('notification-error', {
        success: false,
        error: error.message
      });
    }
  });
  
  // ============ TEST NOTIFICATIONS ============
  socket.on('test-notification', (data) => {
    console.log('🧪 Test notification:', data);
    
    io.to('admin-room').emit('test-notification', {
      ...data,
      fromSocket: socket.id,
      timestamp: new Date(),
      message: 'This is a test notification from consumer'
    });
  });
  
  // ============ DISCONNECT ============
  socket.on('disconnect', () => {
    console.log('❌ WebSocket disconnected:', socket.id);
    delete adminSockets[socket.id];
    
    // Log remaining admins
    console.log('Remaining admin connections:', Object.keys(adminSockets).length);
  });
  
  // ============ DEBUG ENDPOINT ============
  socket.on('get-admin-info', () => {
    const adminRoom = io.sockets.adapter.rooms.get('admin-room');
    socket.emit('admin-info', {
      adminCount: adminRoom ? adminRoom.size : 0,
      totalConnections: io.engine.clientsCount,
      adminSockets: Object.keys(adminSockets)
    });
  });
});
// ==================== END Socket.IO SETUP ====================
// ---------- Rate Limiting ----------
console.log("⚠️  Rate limiting disabled for development");
//const authLimiter = rateLimit({
 // windowMs: 15 * 60 * 1000,
  //max: 10,
  //message: 'Too many requests, please try again later.'
//});

//const generalLimiter = rateLimit({
 // windowMs: 15 * 60 * 1000,
  //max: 100,
 // message: 'Too many requests'
//});

//app.use('/api/auth/', authLimiter);
//app.use('/api/admin/', authLimiter);
//app.use('/api/', generalLimiter);

// ---------- MongoDB ----------
mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

// ---------- Encryption Utils ----------
const IV_LENGTH = 16;
function encrypt(text) {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(DATA_KEY), iv);
  let encrypted = cipher.update(JSON.stringify(text));
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString('hex') + ':' + encrypted.toString('hex');
}

function decrypt(text) {
  const parts = text.split(':');
  const iv = Buffer.from(parts.shift(), 'hex');
  const encryptedText = Buffer.from(parts.join(':'), 'hex');
  const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(DATA_KEY), iv);
  let decrypted = decipher.update(encryptedText);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return JSON.parse(decrypted.toString());
}

// ---------- Validation Utils ----------


function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function sanitizeFilename(filename) {
  return filename.replace(/[^a-zA-Z0-9.\-_]/g, '');

}


const validateEthereumAddress = (address) => {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
};

// ADD THIS MISSING FUNCTION
const fixEthereumAddress = (address) => {
  if (!address) return address;
  
  // Ensure the address starts with 0x and is 42 characters long
  if (address.startsWith('0x') && address.length === 42) {
    return address.toLowerCase();
  }
  
  // If it's missing 0x prefix but has the right length, add it
  if (!address.startsWith('0x') && address.length === 40) {
    return '0x' + address.toLowerCase();
  }
  
  // If it has 0x prefix but wrong length, try to fix
  if (address.startsWith('0x') && address.length !== 42) {
    const cleanAddress = address.replace('0x', '');
    if (cleanAddress.length === 40) {
      return '0x' + cleanAddress.toLowerCase();
    }
  }
  
  return address.toLowerCase();
};
//---
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

//----

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('✅ Created uploads directory');
}


// ---------- Secure Multer Configuration ----------
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const userDir = `uploads/${req.user?.id || 'anonymous'}/`;
    if (!fs.existsSync(userDir)) {
      fs.mkdirSync(userDir, { recursive: true });
    }
    cb(null, userDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const safeName = sanitizeFilename(file.originalname);
    cb(null, uniqueSuffix + '-' + safeName);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedMimes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, and PDF files are allowed!'), false);
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024
  }
});

app.use('/uploads', express.static('uploads'));

// ---------- Pinata Upload ----------
async function uploadToIPFS(content) {
  try {
    const res = await axios.post(
      "https://api.pinata.cloud/pinning/pinJSONToIPFS",
      content,
      { headers: { Authorization: `Bearer ${PINATA_JWT}` } }
    );
    return res.data.IpfsHash;
  } catch (err) {
    console.error("❌ IPFS upload failed:", err.response?.data || err.message);
    throw new Error("IPFS upload failed");
  }
}

// ---------- Contract Setup ----------
const CONTRACT_ABI = [
    {
      "inputs": [],
      "stateMutability": "nonpayable",
      "type": "constructor"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "address",
          "name": "agent",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "uint8",
          "name": "role",
          "type": "uint8"
        },
        {
          "indexed": false,
          "internalType": "string",
          "name": "name",
          "type": "string"
        }
      ],
      "name": "AgentRegistered",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "address",
          "name": "agent",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "uint8",
          "name": "previousRole",
          "type": "uint8"
        }
      ],
      "name": "AgentRevoked",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "address",
          "name": "wallet",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "string",
          "name": "name",
          "type": "string"
        },
        {
          "indexed": false,
          "internalType": "bytes32",
          "name": "dataHash",
          "type": "bytes32"
        }
      ],
      "name": "ManufacturerApproved",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "address",
          "name": "wallet",
          "type": "address"
        }
      ],
      "name": "ManufacturerRevoked",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "bytes32",
          "name": "productId",
          "type": "bytes32"
        },
        {
          "indexed": true,
          "internalType": "address",
          "name": "actor",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "uint8",
          "name": "role",
          "type": "uint8"
        },
        {
          "indexed": true,
          "internalType": "address",
          "name": "to",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "uint8",
          "name": "toRole",
          "type": "uint8"
        },
        {
          "indexed": false,
          "internalType": "string",
          "name": "fromLocation",
          "type": "string"
        },
        {
          "indexed": false,
          "internalType": "string",
          "name": "toLocation",
          "type": "string"
        },
        {
          "indexed": false,
          "internalType": "string",
          "name": "status",
          "type": "string"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "timestamp",
          "type": "uint256"
        },
        {
          "indexed": false,
          "internalType": "bytes32",
          "name": "movementHash",
          "type": "bytes32"
        }
      ],
      "name": "MovementRecorded",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "bytes32",
          "name": "productId",
          "type": "bytes32"
        },
        {
          "indexed": false,
          "internalType": "string",
          "name": "productName",
          "type": "string"
        },
        {
          "indexed": false,
          "internalType": "string",
          "name": "manufacturerName",
          "type": "string"
        },
        {
          "indexed": true,
          "internalType": "address",
          "name": "manufacturerAddress",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "string",
          "name": "ipfsCid",
          "type": "string"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "timestamp",
          "type": "uint256"
        }
      ],
      "name": "ProductRegistered",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "bytes32",
          "name": "productId",
          "type": "bytes32"
        }
      ],
      "name": "ProductRevoked",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "bytes32",
          "name": "productId",
          "type": "bytes32"
        },
        {
          "indexed": false,
          "internalType": "string",
          "name": "status",
          "type": "string"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "timestamp",
          "type": "uint256"
        }
      ],
      "name": "ProductStatusUpdated",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "bytes32",
          "name": "productId",
          "type": "bytes32"
        },
        {
          "indexed": true,
          "internalType": "address",
          "name": "from",
          "type": "address"
        },
        {
          "indexed": true,
          "internalType": "address",
          "name": "to",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "uint8",
          "name": "roleTo",
          "type": "uint8"
        },
        {
          "indexed": false,
          "internalType": "string",
          "name": "location",
          "type": "string"
        },
        {
          "indexed": false,
          "internalType": "string",
          "name": "status",
          "type": "string"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "timestamp",
          "type": "uint256"
        },
        {
          "indexed": false,
          "internalType": "bytes32",
          "name": "movementHash",
          "type": "bytes32"
        }
      ],
      "name": "ProductTransferred",
      "type": "event"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "name": "accountRoles",
      "outputs": [
        {
          "internalType": "uint8",
          "name": "",
          "type": "uint8"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "name": "agentNames",
      "outputs": [
        {
          "internalType": "string",
          "name": "",
          "type": "string"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "name": "manufacturers",
      "outputs": [
        {
          "internalType": "string",
          "name": "name",
          "type": "string"
        },
        {
          "internalType": "bytes32",
          "name": "dataHash",
          "type": "bytes32"
        },
        {
          "internalType": "bool",
          "name": "isApproved",
          "type": "bool"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [],
      "name": "owner",
      "outputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [
        {
          "internalType": "bytes32",
          "name": "",
          "type": "bytes32"
        }
      ],
      "name": "productExistsMap",
      "outputs": [
        {
          "internalType": "bool",
          "name": "",
          "type": "bool"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [
        {
          "internalType": "bytes32",
          "name": "",
          "type": "bytes32"
        }
      ],
      "name": "productOwner",
      "outputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [
        {
          "internalType": "bytes32",
          "name": "",
          "type": "bytes32"
        }
      ],
      "name": "products",
      "outputs": [
        {
          "internalType": "string",
          "name": "productName",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "manufacturerName",
          "type": "string"
        },
        {
          "internalType": "address",
          "name": "manufacturerAddress",
          "type": "address"
        },
        {
          "internalType": "bytes32",
          "name": "productHash",
          "type": "bytes32"
        },
        {
          "internalType": "string",
          "name": "ipfsCid",
          "type": "string"
        },
        {
          "internalType": "uint256",
          "name": "timestamp",
          "type": "uint256"
        },
        {
          "internalType": "bool",
          "name": "isVerified",
          "type": "bool"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "_wallet",
          "type": "address"
        },
        {
          "internalType": "string",
          "name": "_name",
          "type": "string"
        },
        {
          "internalType": "bytes32",
          "name": "_dataHash",
          "type": "bytes32"
        }
      ],
      "name": "approveManufacturer",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "_wallet",
          "type": "address"
        }
      ],
      "name": "revokeManufacturer",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "_agent",
          "type": "address"
        },
        {
          "internalType": "uint8",
          "name": "_role",
          "type": "uint8"
        },
        {
          "internalType": "string",
          "name": "_name",
          "type": "string"
        }
      ],
      "name": "registerAgent",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "_agent",
          "type": "address"
        },
        {
          "internalType": "uint8",
          "name": "_role",
          "type": "uint8"
        }
      ],
      "name": "registerAgentWithAddress",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "_agent",
          "type": "address"
        }
      ],
      "name": "revokeAgent",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "bytes32",
          "name": "_productId",
          "type": "bytes32"
        },
        {
          "internalType": "string",
          "name": "_productName",
          "type": "string"
        },
        {
          "internalType": "address",
          "name": "_manufacturerAddress",
          "type": "address"
        },
        {
          "internalType": "string",
          "name": "_manufacturerName",
          "type": "string"
        },
        {
          "internalType": "bytes32",
          "name": "_productHash",
          "type": "bytes32"
        },
        {
          "internalType": "string",
          "name": "_ipfsCid",
          "type": "string"
        }
      ],
      "name": "registerProductByAdmin",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "bytes32",
          "name": "_productId",
          "type": "bytes32"
        }
      ],
      "name": "revokeProduct",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "bytes32",
          "name": "_productId",
          "type": "bytes32"
        },
        {
          "internalType": "address",
          "name": "_to",
          "type": "address"
        },
        {
          "internalType": "string",
          "name": "_location",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "_status",
          "type": "string"
        }
      ],
      "name": "transferProduct",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "bytes32",
          "name": "_productId",
          "type": "bytes32"
        },
        {
          "internalType": "address",
          "name": "_from",
          "type": "address"
        },
        {
          "internalType": "address",
          "name": "_to",
          "type": "address"
        },
        {
          "internalType": "string",
          "name": "_fromLocation",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "_toLocation",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "_status",
          "type": "string"
        }
      ],
      "name": "transferProductAsOwner",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "bytes32",
          "name": "_productId",
          "type": "bytes32"
        },
        {
          "internalType": "string",
          "name": "_location",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "_status",
          "type": "string"
        }
      ],
      "name": "recordMovement",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "bytes32",
          "name": "_productId",
          "type": "bytes32"
        }
      ],
      "name": "verifyProduct",
      "outputs": [
        {
          "internalType": "string",
          "name": "productName",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "manufacturerName",
          "type": "string"
        },
        {
          "internalType": "address",
          "name": "manufacturerAddress",
          "type": "address"
        },
        {
          "internalType": "bytes32",
          "name": "productHash",
          "type": "bytes32"
        },
        {
          "internalType": "string",
          "name": "ipfsCid",
          "type": "string"
        },
        {
          "internalType": "uint256",
          "name": "timestamp",
          "type": "uint256"
        },
        {
          "internalType": "bool",
          "name": "isVerified",
          "type": "bool"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "_wallet",
          "type": "address"
        }
      ],
      "name": "isManufacturerApproved",
      "outputs": [
        {
          "internalType": "bool",
          "name": "",
          "type": "bool"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [
        {
          "internalType": "bytes32",
          "name": "_productId",
          "type": "bytes32"
        }
      ],
      "name": "getProductOwner",
      "outputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [
        {
          "internalType": "bytes32",
          "name": "_productId",
          "type": "bytes32"
        }
      ],
      "name": "getProductMovements",
      "outputs": [
        {
          "components": [
            {
              "internalType": "address",
              "name": "actor",
              "type": "address"
            },
            {
              "internalType": "uint8",
              "name": "role",
              "type": "uint8"
            },
            {
              "internalType": "address",
              "name": "to",
              "type": "address"
            },
            {
              "internalType": "uint8",
              "name": "toRole",
              "type": "uint8"
            },
            {
              "internalType": "string",
              "name": "fromLocation",
              "type": "string"
            },
            {
              "internalType": "string",
              "name": "toLocation",
              "type": "string"
            },
            {
              "internalType": "string",
              "name": "status",
              "type": "string"
            },
            {
              "internalType": "uint256",
              "name": "timestamp",
              "type": "uint256"
            },
            {
              "internalType": "bytes32",
              "name": "movementHash",
              "type": "bytes32"
            }
          ],
          "internalType": "struct ProductTracker.Movement[]",
          "name": "",
          "type": "tuple[]"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [
        {
          "internalType": "bytes32",
          "name": "_productId",
          "type": "bytes32"
        }
      ],
      "name": "getMovementCount",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [
        {
          "internalType": "bytes32",
          "name": "_productId",
          "type": "bytes32"
        }
      ],
      "name": "getProduct",
      "outputs": [
        {
          "components": [
            {
              "internalType": "string",
              "name": "productName",
              "type": "string"
            },
            {
              "internalType": "string",
              "name": "manufacturerName",
              "type": "string"
            },
            {
              "internalType": "address",
              "name": "manufacturerAddress",
              "type": "address"
            },
            {
              "internalType": "bytes32",
              "name": "productHash",
              "type": "bytes32"
            },
            {
              "internalType": "string",
              "name": "ipfsCid",
              "type": "string"
            },
            {
              "internalType": "uint256",
              "name": "timestamp",
              "type": "uint256"
            },
            {
              "internalType": "bool",
              "name": "isVerified",
              "type": "bool"
            }
          ],
          "internalType": "struct ProductTracker.Product",
          "name": "",
          "type": "tuple"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "_agent",
          "type": "address"
        }
      ],
      "name": "getAgentInfo",
      "outputs": [
        {
          "internalType": "uint8",
          "name": "role",
          "type": "uint8"
        },
        {
          "internalType": "string",
          "name": "name",
          "type": "string"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [
        {
          "internalType": "bytes32",
          "name": "_productId",
          "type": "bytes32"
        }
      ],
      "name": "isProductRegistered",
      "outputs": [
        {
          "internalType": "bool",
          "name": "",
          "type": "bool"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [
        {
          "internalType": "bytes32",
          "name": "_productId",
          "type": "bytes32"
        }
      ],
      "name": "getProductCurrentStatus",
      "outputs": [
        {
          "internalType": "string",
          "name": "",
          "type": "string"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [
        {
          "internalType": "string",
          "name": "_localId",
          "type": "string"
        }
      ],
      "name": "computeProductId",
      "outputs": [
        {
          "internalType": "bytes32",
          "name": "",
          "type": "bytes32"
        }
      ],
      "stateMutability": "pure",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [
        {
          "internalType": "bytes32",
          "name": "_productId",
          "type": "bytes32"
        },
        {
          "internalType": "address",
          "name": "_from",
          "type": "address"
        },
        {
          "internalType": "address",
          "name": "_to",
          "type": "address"
        },
        {
          "internalType": "string",
          "name": "_location",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "_status",
          "type": "string"
        },
        {
          "internalType": "uint256",
          "name": "_timestamp",
          "type": "uint256"
        }
      ],
      "name": "computeMovementHash",
      "outputs": [
        {
          "internalType": "bytes32",
          "name": "",
          "type": "bytes32"
        }
      ],
      "stateMutability": "pure",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [],
      "name": "emergencyWithdraw",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    }
  ];

const provider = new ethers.JsonRpcProvider(RPC_URL);
const signer = new ethers.Wallet(PRIVATE_KEY, provider);
const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
 /* ------------------ USER SCHEMA ------------------ */
/* ------------------ NOTIFICATION SCHEMA ------------------ */
const notificationSchema = new mongoose.Schema({
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, required: true },
  priority: { 
    type: String, 
    enum: ['low', 'medium', 'high', 'critical'], 
    default: 'medium' 
  },
  data: { type: Object, default: {} },
  read: { type: Boolean, default: false },
  adminOnly: { type: Boolean, default: false }
}, { timestamps: true });

const Notification = mongoose.model('Notification', notificationSchema);
/* ------------------ VERIFICATION HISTORY SCHEMA ------------------ */
const verificationHistorySchema = new mongoose.Schema({
  productId: { type: String, required: true },
  productName: { type: String, required: true },
  manufacturerName: { type: String, required: true },
  manufacturerAddress: { type: String, default: '' },
  isVerified: { type: Boolean, default: false },
  verificationMethod: { type: String, default: 'Unknown' },
  walletConnected: { type: Boolean, default: false },
  blockchain: { type: String, default: 'Ethereum' },
  userAgent: { type: String, default: '' },
  ipAddress: { type: String, default: '' },
  currentStatus: { type: String, default: 'Unknown' },
  movementCount: { type: Number, default: 0 },
  contractAddress: { type: String, default: '' },
  ipfsCid: { type: String, default: '' },
  verificationData: { type: Object, default: {} },
  notificationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Notification' },
  adminNotified: { type: Boolean, default: false },
  consumerInfo: { type: Object, default: {} }
}, { timestamps: true });

const VerificationHistory = mongoose.model('VerificationHistory', verificationHistorySchema);
/* ------------------ USER SCHEMA ------------------ */
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['Consumer', 'Manufacturer', 'Supplier', 'Retailer', 'Admin'],
    default: 'Consumer' 
  },
  walletAddress: { type: String, default: null },
  status: { 
    type: String, 
    enum: ['Pending', 'Verified', 'Rejected'], 
    default: 'Pending' 
  },
  contractRegistered: { type: Boolean, default: false },
  
  // ADD THESE FIELDS FOR DOCUMENT SUBMISSION
  phone: { type: String, default: '' },
  address: { type: String, default: '' },
  businessType: { type: String, default: '' },
  description: { type: String, default: '' },
  documents: {
    // Common documents
    businessLicense: { type: String, default: '' },
    ntnCertificate: { type: String, default: '' },
    cnicFront: { type: String, default: '' },
    cnicBack: { type: String, default: '' },
    
    // Manufacturer documents
    secpCertificate: { type: String, default: '' },
    
    // Supplier documents
    supplierNTN: { type: String, default: '' },
    supplierSTRN: { type: String, default: '' },
    supplierBusinessLicense: { type: String, default: '' },
    
    // Retailer documents
    retailerNTN: { type: String, default: '' },
    retailerBusinessLicense: { type: String, default: '' },
    purchaseInvoice: { type: String, default: '' }
  },
  registrationDate: { type: Date, default: Date.now }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

/* ------------------ MANUFACTURER APPLICATION SCHEMA ------------------ */
const manufacturerApplicationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  secpCertificate: { type: String, required: true },
  ntnCertificate: { type: String, required: true },
  walletAddress: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['Pending', 'Verified', 'Rejected'], 
    default: 'Pending' 
  },
  adminMessage: { type: String, default: '' }
}, { timestamps: true });

const ManufacturerApplication = mongoose.model('ManufacturerApplication', manufacturerApplicationSchema);

/* ------------------ PRODUCT SCHEMA ------------------ */
const productSchema = new mongoose.Schema({
  localId: { type: String, required: true },
  manufacturerUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  manufacturerAddress: { type: String, required: true },
  productData: { type: String, required: true },
  ipfsCid: { type: String, default: '' },
  productHash: { type: String, default: '' },
  txHash: { type: String, default: '' },
  currentOwner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
  transferHistory: [{
    from: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    to: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String },
    timestamp: { type: Date, default: Date.now },
    txHash: { type: String, default: '' }
  }],
  status: { 
    type: String,
    enum: [
      'Pending', 
      'Approved', 
      'Verified', 
      'Rejected', 
      'Shipped', 
      'Received', 
      'Sold', 
      'Delivered',
      'Transferred to Supplier'  // ✅ ADD THIS LINE
      
    ], 
    default: 'Pending'
  },
  adminMessage: { type: String, default: '' }
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);

/* ------------------ ADMIN LOG SCHEMA ------------------ */
const adminLogSchema = new mongoose.Schema({
  adminId: { type: mongoose.Schema.Types.Mixed, required: true }, 
  action: { type: String, required: true },
  target: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  txHash: { type: String, default: '' }
});


const AdminLog = mongoose.model('AdminLog', adminLogSchema);

// ---------- Enhanced Middleware ----------
// ---------- FIXED Auth Middleware (Handles SuperAdmin) ----------
const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ message: 'No token provided' });
    
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Handle SuperAdmin (no database user)
    if (decoded.role === 'SuperAdmin') {
      req.user = {
        id: 'superadmin',
        role: 'SuperAdmin',
        address: decoded.address,
        name: 'SuperAdmin',
        email: 'superadmin@system'
      };
      return next();
    }
    
    // Handle regular users
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return res.status(401).json({ message: 'User not found' });
    
    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(401).json({ message: 'Invalid token' });
  }
};
// admin middleware ...///
const superAdminMiddleware = (req, res, next) => {
  if (!req.user || req.user.role !== 'SuperAdmin') {
    return res.status(403).json({ message: 'SuperAdmin access required' });
  }
  next();
};

// Update middleware for string roles
// ---------- UPDATED MANUFACTURER MIDDLEWARE ----------
const manufacturerMiddleware = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required' });
  }
  
  // Allow SuperAdmin to access manufacturer routes
  if (req.user.role === 'SuperAdmin') {
    return next();
  }
  
  // For manufacturers, check if they're verified
  if (req.user.role === 'Manufacturer') {
    // Allow access to basic routes even when pending
    const allowedPendingRoutes = [
      '/api/manufacturer/dashboard',
      '/api/manufacturer/profile',
      '/api/auth/me'
    ];
    
    const currentRoute = req.originalUrl;
    const isAllowedRoute = allowedPendingRoutes.some(route => currentRoute.includes(route));
    
    if (isAllowedRoute) {
      return next();
    }
    
    // For product submission, require verification
   app.post('/api/manufacturer/submit-product-ipfs', 
  authMiddleware, 
  manufacturerMiddleware, 
  upload.single('productCertificate'), 
  async (req, res) => {
    try {
      const { localId, productName, description, walletAddress, specifications } = req.body;
      const productCertificate = req.file;

      // 1. Validate manufacturer
      const manufacturer = await User.findById(req.user.id);
      if (!manufacturer || manufacturer.status !== 'Verified') {
        return res.status(403).json({ message: 'Only verified manufacturers can submit products' });
      }

      // 2. Prepare comprehensive product metadata
      const productMetadata = {
        productId: localId,
        productName: productName,
        description: description,
        manufacturer: {
          id: manufacturer._id.toString(),
          name: manufacturer.name,
          walletAddress: manufacturer.walletAddress,
          email: manufacturer.email
        },
        specifications: specifications ? JSON.parse(specifications) : {},
        productionDetails: {
          productionDate: new Date().toISOString(),
          batchNumber: req.body.batchNumber || `BATCH-${Date.now()}`,
          qualityGrade: req.body.qualityGrade || 'A'
        },
        certificateInfo: productCertificate ? {
          fileName: productCertificate.originalname,
          fileType: productCertificate.mimetype,
          fileSize: productCertificate.size,
          uploaded: true
        } : { uploaded: false },
        timestamp: new Date().toISOString(),
        version: '1.0'
      };

      // 3. Upload metadata to IPFS
      console.log('📤 Uploading product metadata to IPFS...');
      const metadataCid = await uploadJSONToIPFS(productMetadata);

      // 4. Upload certificate to IPFS (if exists)
      let certificateCid = '';
      if (productCertificate) {
        console.log('📤 Uploading certificate to IPFS...');
        certificateCid = await uploadFileToIPFS(
          productCertificate.buffer,
          `certificate_${localId}_${Date.now()}${path.extname(productCertificate.originalname)}`,
          productCertificate.mimetype
        );
      }

      // 5. Create verification hash
      const productHash = ethers.id(JSON.stringify(productMetadata));
      const productIdBytes = ethers.id(localId);

      console.log('📝 Blockchain Registration Data:');
      console.log('- Product ID Bytes:', productIdBytes);
      console.log('- Product Hash:', productHash);
      console.log('- Metadata IPFS:', metadataCid);
      console.log('- Certificate IPFS:', certificateCid || 'No certificate');

      // 6. Register on blockchain
      const tx = await contract.registerProductByAdmin(
        productIdBytes,
        productName,
        manufacturer.walletAddress,
        manufacturer.name,
        productHash,
        metadataCid,        // Real IPFS hash for metadata
        certificateCid || "" // Real IPFS hash for certificate (or empty)
      );

      const receipt = await tx.wait();

      // 7. Save to database
      const product = await Product.create({
        localId: localId,
        manufacturerUserId: manufacturer._id,
        manufacturerAddress: manufacturer.walletAddress,
        productData: encrypt(JSON.stringify(productMetadata)),
        metadataCid: metadataCid,
        certificateCid: certificateCid || null,
        productHash: productHash,
        txHash: receipt.hash,
        status: 'Verified',
        currentOwner: manufacturer._id,
        ipfsData: {
          metadataUrl: metadataCid.replace('ipfs://', 'https://ipfs.io/ipfs/'),
          certificateUrl: certificateCid ? certificateCid.replace('ipfs://', 'https://ipfs.io/ipfs/') : null,
          pinnedAt: new Date()
        }
      });

      // 8. Return response
      res.json({
        success: true,
        message: 'Product registered with real IPFS storage!',
        product: {
          id: product._id,
          localId: localId,
          blockchainProductId: productIdBytes,
          txHash: receipt.hash,
          ipfs: {
            metadata: metadataCid,
            certificate: certificateCid || null,
            metadataUrl: `https://ipfs.io/ipfs/${metadataCid.replace('ipfs://', '')}`,
            certificateUrl: certificateCid ? `https://ipfs.io/ipfs/${certificateCid.replace('ipfs://', '')}` : null
          }
        }
      });

    } catch (error) {
      console.error('❌ IPFS product submission error:', error);
      res.status(500).json({ 
        success: false,
        message: 'Product submission failed', 
        error: error.message 
      });
    }
  }
);
    return next();
  }
  
  return res.status(403).json({ message: 'Manufacturer access required' });
};


const supplierMiddleware = (req, res, next) => {
  if (!req.user || (req.user.role !== 'Supplier' && req.user.role !== 'SuperAdmin')) {
    return res.status(403).json({ message: 'Supplier access required' });
  }
  next();
};

const retailerMiddleware = (req, res, next) => {
  if (!req.user || (req.user.role !== 'Retailer' && req.user.role !== 'SuperAdmin')) {
    return res.status(403).json({ message: 'Retailer access required' });
  }
  next();
};

// ---------- Blockchain Health Check ----------
const checkBlockchainConnection = async () => {
  try {
    const blockNumber = await provider.getBlockNumber();
    console.log(`✅ Blockchain connected. Current block: ${blockNumber}`);
    return true;
  } catch (error) {
    console.error('❌ Blockchain connection failed:', error);
    return false;
  }
};

// ---------- SuperAdmin Nonces ----------
app.post('/api/admin-auth/simple-login', async (req, res) => {
  try {
    const { walletAddress } = req.body;
    
    if (!walletAddress) {
      return res.status(400).json({ message: 'Wallet address required' });
    }

  // Fix address format - SIMPLE VERSION
const fixedAddress = walletAddress.toLowerCase().trim();

// Check if it's the SuperAdmin wallet
if (fixedAddress !== SUPERADMIN_ADDRESS.toLowerCase()) {
  return res.status(403).json({ message: "Not authorized as SuperAdmin" });
}
    // Create simple token
    const tokenPayload = {
      id: 'superadmin',
      address: fixedAddress.toLowerCase(),
      role: 'SuperAdmin',
      email: 'superadmin@system',
      name: 'SuperAdmin'
    };

    const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: '30d' });

    console.log('✅ SuperAdmin simple login successful:', fixedAddress);
    
    res.json({ 
      success: true,
      message: 'SuperAdmin logged in successfully', 
      token,
      user: tokenPayload
    });
  } catch (err) {
    console.error('❌ SuperAdmin simple login error:', err);
    res.status(500).json({ 
      success: false,
      message: 'Login failed', 
      error: err.message 
    });
  }
});
//
app.post('/api/admin-auth/verify', (req, res) => {
  const { account, signature } = req.body;
  const nonce = superAdminNonces[account.toLowerCase()];
  if (!nonce) return res.status(400).json({ message: 'Nonce not found or expired' });

  try {
    const signerAddr = ethers.verifyMessage(nonce, signature);
    if (signerAddr.toLowerCase() !== SUPERADMIN_ADDRESS.toLowerCase()) {
      return res.status(403).json({ message: 'Invalid signature' });
    }

    const token = jwt.sign(
      { address: SUPERADMIN_ADDRESS, role: 'SuperAdmin' }, 
      JWT_SECRET, 
      { expiresIn: '1h' }
    );

    delete superAdminNonces[account.toLowerCase()];
    res.json({ message: 'SuperAdmin verified', token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Verification failed', error: err.message });
  }
});
// ---------- UPDATED REGISTRATION WITH ALL DOCUMENT UPLOADS ----------
app.post('/api/auth/register', 
  upload.fields([
    // Manufacturer documents
    { name: 'secpCertificate', maxCount: 1 },
    { name: 'ntnCertificate', maxCount: 1 },
    
    // Supplier documents
    { name: 'supplierNTN', maxCount: 1 },
    { name: 'supplierSTRN', maxCount: 1 },
    { name: 'supplierBusinessLicense', maxCount: 1 },
    
    // Retailer documents
    { name: 'retailerNTN', maxCount: 1 },
    { name: 'retailerBusinessLicense', maxCount: 1 },
    { name: 'purchaseInvoice', maxCount: 1 }
  ]),
  async (req, res) => {
    try {
      const { name, email, password, role, walletAddress, phone, address, businessType, description } = req.body;

      if (!name || !email || !password || !role) {
        return res.status(400).json({ message: 'All fields are required' });
      }

      const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
      if (existingUser) {
        return res.status(400).json({ message: 'User already exists' });
      }

      const hashedPassword = await bcrypt.hash(password, 12);

      let walletAddr = null;
      let status = 'Verified'; // Default for Consumers

      if (role !== 'Consumer') {
        if (!walletAddress || !validateEthereumAddress(walletAddress)) {
          return res.status(400).json({ 
            message: `${role}s must provide a valid Ethereum wallet address` 
          });
        }
        walletAddr = walletAddress;
        status = 'Pending';
      }

      // 🎯 CRITICAL: Validate documents based on role
      if (role === 'Manufacturer') {
        if (!req.files?.secpCertificate || !req.files?.ntnCertificate) {
          return res.status(400).json({ 
            message: 'SECP and NTN certificates are required for manufacturer registration' 
          });
        }
      } else if (role === 'Supplier') {
        if (!req.files?.supplierNTN || !req.files?.supplierSTRN || !req.files?.supplierBusinessLicense) {
          return res.status(400).json({ 
            message: 'NTN Certificate, STRN Certificate, and Business License are required for supplier registration' 
          });
        }
      } else if (role === 'Retailer') {
        if (!req.files?.retailerNTN || !req.files?.retailerBusinessLicense || !req.files?.purchaseInvoice) {
          return res.status(400).json({ 
            message: 'NTN Certificate, Business License, and Purchase Invoice are required for retailer registration' 
          });
        }
      }

      // Create user with document paths
      const newUser = await User.create({
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password: hashedPassword,
        role: role,
        walletAddress: walletAddr,
        status: status,
        phone: phone || '',
        address: address || '',
        businessType: businessType || '',
        description: description || '',
        documents: {
          // Common documents
          businessLicense: req.files?.businessLicense?.[0]?.path || '',
          ntnCertificate: req.files?.ntnCertificate?.[0]?.path || '',
          cnicFront: req.files?.cnicFront?.[0]?.path || '',
          cnicBack: req.files?.cnicBack?.[0]?.path || '',
          
          // Role-specific documents
          secpCertificate: req.files?.secpCertificate?.[0]?.path || '',
          supplierNTN: req.files?.supplierNTN?.[0]?.path || '',
          supplierSTRN: req.files?.supplierSTRN?.[0]?.path || '',
          supplierBusinessLicense: req.files?.supplierBusinessLicense?.[0]?.path || '',
          retailerNTN: req.files?.retailerNTN?.[0]?.path || '',
          retailerBusinessLicense: req.files?.retailerBusinessLicense?.[0]?.path || '',
          purchaseInvoice: req.files?.purchaseInvoice?.[0]?.path || ''
        }
      });

      // 🎯 CRITICAL: Create manufacturer application with documents
      if (role === 'Manufacturer') {
        await ManufacturerApplication.create({
          userId: newUser._id,
          secpCertificate: req.files.secpCertificate[0].path,
          ntnCertificate: req.files.ntnCertificate[0].path,
          walletAddress: walletAddr,
          status: 'Pending'
        });
      }

      res.status(201).json({
        message: role === 'Consumer' 
          ? 'Registration successful!' 
          : `${role} registration submitted with documents! SuperAdmin will review your application.`,
        user: {
          id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          walletAddress: newUser.walletAddress,
          status: newUser.status
        }
      });

    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
);

// ---------- SIMPLE User Login ----------
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Safely check if password exists
    if (!user.password) {
      return res.status(400).json({ message: 'No password set for this user' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // 🎯 ALLOW manufacturers to login even when pending
    // But block other supply chain roles until verified
    const supplyChainRoles = ['Supplier', 'Retailer'];
    if (supplyChainRoles.includes(user.role) && user.status !== 'Verified') {
      return res.status(403).json({ 
        message: `Your ${user.role.toLowerCase()} account is pending SuperAdmin approval. Please wait for verification.` 
      });
    }

    const token = jwt.sign(
      { 
        id: user._id, 
        role: user.role,
        email: user.email,
        walletAddress: user.walletAddress,
        status: user.status
      },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    console.log('✅ Login successful - User:', {
      id: user._id,
      email: user.email,
      role: user.role,
      status: user.status
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        walletAddress: user.walletAddress,
        status: user.status,
        contractRegistered: user.contractRegistered
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ---------- DIRECT Product Submission to Blockchain (No SuperAdmin Approval) ----------
// ---------- REAL IPFS Upload Functions ----------
const uploadJSONToIPFS = async (jsonData) => {
  try {
    const response = await axios.post(
      'https://api.pinata.cloud/pinning/pinJSONToIPFS',
      jsonData,
      {
        headers: {
          'Authorization': `Bearer ${PINATA_JWT}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    console.log('✅ JSON uploaded to IPFS:', {
      hash: response.data.IpfsHash,
      size: response.data.PinSize
    });
    
    return `ipfs://${response.data.IpfsHash}`;
  } catch (error) {
    console.error('❌ IPFS upload error:', error.response?.data || error.message);
    throw error;
  }
};

// ---------- Combined Metadata + Certificate Endpoint ----------
app.post('/api/manufacturer/submit-product-ipfs', 
  authMiddleware, 
  manufacturerMiddleware, 
  upload.single('productCertificate'), 
  async (req, res) => {
    try {
      const { localId, productName, description, walletAddress, specifications } = req.body;
      const productCertificate = req.file;

      // 1. Validate manufacturer
      const manufacturer = await User.findById(req.user.id);
      if (!manufacturer || manufacturer.status !== 'Verified') {
        return res.status(403).json({ message: 'Only verified manufacturers can submit products' });
      }

      // 2. Upload certificate to IPFS first (if exists)
      let certificateData = null;
      let certificateCid = null;
      
      if (productCertificate) {
        console.log('📤 Uploading certificate to IPFS...');
        try {
          // Create FormData for file upload
          const formData = new FormData();
          const blob = new Blob([productCertificate.buffer], { type: productCertificate.mimetype });
          formData.append('file', blob, `certificate_${localId}_${Date.now()}${path.extname(productCertificate.originalname)}`);
          
          const response = await axios.post(
            'https://api.pinata.cloud/pinning/pinFileToIPFS',
            formData,
            {
              headers: {
                'Authorization': `Bearer ${PINATA_JWT}`,
                'Content-Type': 'multipart/form-data',
              }
            }
          );
          
          certificateCid = `ipfs://${response.data.IpfsHash}`;
          certificateData = {
            ipfsHash: certificateCid,
            fileName: productCertificate.originalname,
            fileType: productCertificate.mimetype,
            fileSize: productCertificate.size,
            uploadDate: new Date().toISOString(),
            url: `https://ipfs.io/ipfs/${response.data.IpfsHash}`
          };
          
          console.log('✅ Certificate uploaded to IPFS:', certificateCid);
        } catch (certError) {
          console.error('❌ Certificate upload failed:', certError.message);
          // Continue without certificate if upload fails
        }
      }

      // 3. Prepare comprehensive product metadata with certificate info
      const productMetadata = {
        // Product Information
        productId: localId,
        productName: productName,
        description: description || '',
        
        // Manufacturer Information
        manufacturer: {
          id: manufacturer._id.toString(),
          name: manufacturer.name,
          walletAddress: manufacturer.walletAddress,
          email: manufacturer.email,
          registrationDate: manufacturer.createdAt
        },
        
        // Product Specifications
        specifications: specifications ? JSON.parse(specifications) : {},
        
        // Production Details
        productionDetails: {
          productionDate: new Date().toISOString(),
          batchNumber: req.body.batchNumber || `BATCH-${Date.now()}`,
          qualityGrade: req.body.qualityGrade || 'A',
          manufacturingLocation: req.body.manufacturingLocation || 'Factory Location'
        },
        
        // Certificate Information (embedded in metadata)
        certificate: certificateData ? {
          status: 'verified',
          ipfsHash: certificateData.ipfsHash,
          fileName: certificateData.fileName,
          fileType: certificateData.fileType,
          fileSize: certificateData.fileSize,
          uploadDate: certificateData.uploadDate,
          downloadUrl: certificateData.url,
          verifiedBy: 'Manufacturer',
          verificationDate: new Date().toISOString()
        } : {
          status: 'not_provided',
          note: 'No certificate was provided for this product'
        },
        
        // System Information
        timestamp: new Date().toISOString(),
        version: '1.0',
        blockchainNetwork: 'Ethereum',
        
        // Compliance & Standards
        compliance: {
          iso9001: req.body.iso9001 || false,
          iso14001: req.body.iso14001 || false,
          ceMark: req.body.ceMark || false,
          fdaApproved: req.body.fdaApproved || false
        },
        
        // Environmental & Sustainability
        sustainability: {
          recycledMaterials: req.body.recycledMaterials || 0,
          carbonFootprint: req.body.carbonFootprint || 0,
          biodegradable: req.body.biodegradable || false
        }
      };

      // 4. Upload combined metadata to IPFS
      console.log('📤 Uploading combined metadata to IPFS...');
      const metadataCid = await uploadJSONToIPFS(productMetadata);
      console.log('✅ Combined metadata uploaded to IPFS:', metadataCid);

      // 5. Create verification hash
      const productHash = ethers.id(JSON.stringify(productMetadata));
      const productIdBytes = ethers.id(localId);

      console.log('📝 Blockchain Registration Data:');
      console.log('- Product ID Bytes:', productIdBytes);
      console.log('- Product Hash:', productHash);
      console.log('- Combined IPFS CID:', metadataCid);
      console.log('- Certificate Embedded:', !!certificateData);

      // 6. Register on blockchain (6 parameters only!)
      const tx = await contract.registerProductByAdmin(
        productIdBytes,           // 1. bytes32 productId
        productName,              // 2. string productName
        manufacturer.walletAddress, // 3. address manufacturerAddress
        manufacturer.name,        // 4. string manufacturerName
        productHash,              // 5. bytes32 productHash
        metadataCid               // 6. string ipfsCid (combined metadata)
      );

      const receipt = await tx.wait();
      console.log('✅ Product registered on blockchain:', receipt.hash);

      // 7. Save to MongoDB
      const product = await Product.create({
        localId: localId,
        manufacturerUserId: manufacturer._id,
        manufacturerAddress: manufacturer.walletAddress,
        productData: encrypt(JSON.stringify(productMetadata)),
        ipfsCid: metadataCid,  // Store the combined IPFS hash
        productHash: productHash,
        txHash: receipt.hash,
        status: 'Verified',
        currentOwner: manufacturer._id,
        // Store certificate info separately in DB for easy access
        certificateInfo: certificateData ? {
          ipfsHash: certificateData.ipfsHash,
          fileName: certificateData.fileName,
          fileType: certificateData.fileType,
          fileSize: certificateData.fileSize,
          uploadedAt: new Date()
        } : null,
        ipfsData: {
          metadataUrl: metadataCid.replace('ipfs://', 'https://ipfs.io/ipfs/'),
          certificateUrl: certificateData?.url || null,
          pinnedAt: new Date()
        }
      });

      console.log('✅ Product saved to database:', product._id);

      // 8. Return response
      res.json({
        success: true,
        message: `Product registered with ${certificateData ? 'certificate' : 'metadata only'} on IPFS!`,
        product: {
          id: product._id,
          localId: localId,
          blockchainProductId: productIdBytes,
          txHash: receipt.hash,
          status: 'Verified',
          certificateUploaded: !!certificateData,
          ipfs: {
            combinedCid: metadataCid,
            metadataUrl: `https://ipfs.io/ipfs/${metadataCid.replace('ipfs://', '')}`,
            certificateUrl: certificateData?.url || null,
            certificateIncluded: !!certificateData
          }
        }
      });

    } catch (error) {
      console.error('❌ IPFS product submission error:', error);
      
      // Check for specific blockchain errors
      if (error.code === 'CALL_EXCEPTION') {
        return res.status(400).json({ 
          success: false,
          message: 'Blockchain transaction failed',
          error: error.reason || error.message,
          details: 'Check contract parameters (6 required, not 7)'
        });
      }
      
      res.status(500).json({ 
        success: false,
        message: 'Product submission failed', 
        error: error.message,
        suggestion: 'Make sure you\'re passing only 6 parameters to the contract'
      });
    }
  }
);
// ---------- Enhanced Manufacturer Transfer with Physical Locations ----------
app.post('/api/manufacturer/request-transfer', authMiddleware, manufacturerMiddleware, async (req, res) => {
  try {
    console.log("🔄 Manufacturer Transfer Request with Physical Locations");
    
    const { productId, supplierId, fromLocation, toLocation, status } = req.body;
    
    console.log("📍 Transfer locations:", { 
      fromLocation, 
      toLocation 
    });

    // Validate input
    if (!productId || !supplierId) {
      return res.status(400).json({ message: 'Product ID and Supplier ID are required' });
    }

    // 🆕 CRITICAL: Require both physical locations
    if (!fromLocation || !toLocation) {
      return res.status(400).json({ 
        message: 'Both From Location (current physical location) and To Location (destination physical location) are required' 
      });
    }

    // Get product
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Get manufacturer info
    const manufacturer = await User.findById(req.user.id);
    if (!manufacturer) {
      return res.status(404).json({ message: 'Manufacturer not found' });
    }

    // Get supplier
    const supplier = await User.findById(supplierId);
    if (!supplier || supplier.role !== 'Supplier') {
      return res.status(404).json({ message: 'Supplier not found' });
    }

    // Check ownership and verification
    if (product.manufacturerUserId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You can only transfer your own products' });
    }

    if (product.status !== 'Verified') {
      return res.status(400).json({ message: 'Only verified products can be transferred' });
    }

    if (supplier.status !== 'Verified' || !supplier.contractRegistered) {
      return res.status(400).json({ 
        message: 'Supplier not verified or not registered on blockchain.' 
      });
    }

    // 🆕 USE ACTUAL PHYSICAL LOCATIONS PROVIDED BY USER
    const transferFromLocation = fromLocation;
    const transferToLocation = toLocation;
    const transferStatus = status || "Shipped to Supplier";

    console.log("📍 Using ACTUAL PHYSICAL locations:", {
      fromLocation: transferFromLocation,
      toLocation: transferToLocation,
      status: transferStatus
    });

    // Transfer on blockchain with SEPARATE PHYSICAL LOCATIONS
    try {
      const productIdBytes = ethers.id(product.localId);
      
      console.log("📝 Blockchain transfer parameters:");
      console.log("  1. productIdBytes:", productIdBytes);
      console.log("  2. from:", manufacturer.walletAddress);
      console.log("  3. to:", supplier.walletAddress);
      console.log("  4. fromLocation:", transferFromLocation);
      console.log("  5. toLocation:", transferToLocation);
      console.log("  6. status:", transferStatus);

      // 🆕 CALL UPDATED CONTRACT FUNCTION WITH SEPARATE PHYSICAL LOCATIONS
      const tx = await contract.transferProductAsOwner(
        productIdBytes,
        manufacturer.walletAddress,    // from address
        supplier.walletAddress,        // to address
        transferFromLocation,          // 🆕 ACTUAL from location (physical)
        transferToLocation,            // 🆕 ACTUAL to location (physical)
        transferStatus                 // status
      );

      console.log(`⏳ Waiting for transaction confirmation...`);
      const receipt = await tx.wait();
      
      console.log(`✅ Product transferred on blockchain:`, {
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        status: receipt.status
      });

      // 🆕 UPDATE DATABASE WITH SEPARATE PHYSICAL LOCATIONS
      product.currentOwner = supplierId;
      product.status = 'Transferred to Supplier';
      product.transferHistory = product.transferHistory || [];
      
      // 🆕 STORE SEPARATE PHYSICAL LOCATIONS IN DATABASE
      product.transferHistory.push({
        from: manufacturer._id,
        to: supplierId,
        status: transferStatus,
        timestamp: new Date(),
        fromLocation: transferFromLocation,  // 🆕 Store actual from location
        toLocation: transferToLocation,      // 🆕 Store actual to location
        fromRole: 'Manufacturer',
        toRole: 'Supplier',
        transferType: 'Manufacturer to Supplier',
        txHash: receipt.hash
      });
      
      // 🆕 UPDATE PRODUCT'S CURRENT PHYSICAL LOCATION
      product.currentLocation = transferToLocation;
      
      await product.save();
      console.log("✅ Product updated in database with separate physical locations");

      res.json({
        success: true,
        message: 'Product successfully transferred to supplier with physical locations tracked!',
        transactionHash: receipt.hash,
        locations: {
          from: transferFromLocation,
          to: transferToLocation
        },
        product: {
          id: product._id,
          status: product.status,
          currentOwner: supplier.name,
          currentLocation: transferToLocation
        }
      });

    } catch (blockchainError) {
      console.error('❌ Blockchain transfer error:', blockchainError);
      
      let errorMessage = 'Failed to transfer product on blockchain';
      if (blockchainError.reason) {
        errorMessage += `: ${blockchainError.reason}`;
      }
      
      return res.status(500).json({ 
        message: errorMessage,
        error: blockchainError.message
      });
    }

  } catch (error) {
    console.error('🚨 Transfer endpoint error:', error);
    res.status(500).json({ 
      message: 'Server error during product transfer',
      error: error.message 
    });
  }
})
// ---------- Enhanced Supplier to Retailer Transfer with Physical Locations ----------
app.post("/api/supplier/transfer-to-retailer", authMiddleware, supplierMiddleware, async (req, res) => {
  try {
    const { productId, retailerId, fromLocation, toLocation, status } = req.body;
    console.log("🔄 Supplier→Retailer transfer with locations:", { fromLocation, toLocation });

    // Validate input
    if (!productId || !retailerId) {
      return res.status(400).json({ message: "Product ID and Retailer ID are required." });
    }

    // 🆕 REQUIRE PHYSICAL LOCATIONS
    if (!fromLocation || !toLocation) {
      return res.status(400).json({ 
        message: "Both From Location (current warehouse) and To Location (retailer location) are required." 
      });
    }

    const supplierId = req.user.id.toString();
    const supplier = await User.findById(supplierId);

    if (!supplier) {
      return res.status(404).json({ message: "Supplier not found." });
    }

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found." });

    const currentOwnerId = product.currentOwner?.toString();
    if (!currentOwnerId || currentOwnerId !== supplierId) {
      return res.status(403).json({ message: "Unauthorized: You do not own this product." });
    }

    const retailer = await User.findById(retailerId);
    if (!retailer || retailer.role !== "Retailer") {
      return res.status(404).json({ message: "Destination retailer not found or invalid role." });
    }

    if (!retailer.walletAddress) {
      return res.status(400).json({ message: "Retailer wallet address not found." });
    }

    // Check if retailer is verified
    if (retailer.status !== 'Verified' || !retailer.contractRegistered) {
      return res.status(400).json({ 
        message: "Retailer not verified or not registered on blockchain." 
      });
    }

    // Transfer on blockchain with PHYSICAL LOCATIONS
    console.log("🔄 Recording supplier→retailer transfer on blockchain...");
    const productIdBytes = ethers.id(product.localId);
    const transferStatus = status || "Delivered to Retailer";
    
    console.log("📝 Blockchain transfer parameters:");
    console.log("  - From Location:", fromLocation);
    console.log("  - To Location:", toLocation);
    console.log("  - Status:", transferStatus);

    try {
      const tx = await contract.transferProductAsOwner(
        productIdBytes,
        supplier.walletAddress,  // Real actor (supplier)
        retailer.walletAddress,  // Next owner (retailer)
        fromLocation,           // 🆕 ACTUAL from location
        toLocation,             // 🆕 ACTUAL to location
        transferStatus
      );
      
      const receipt = await tx.wait();
      console.log("✅ Transfer recorded on blockchain:", receipt.transactionHash);

      // Update database with PHYSICAL LOCATIONS
      if (!product.transferHistory) product.transferHistory = [];

      product.currentOwner = retailer._id;
      product.status = transferStatus;

      product.transferHistory.push({
        from: supplierId,
        to: retailer._id,
        status: transferStatus,
        timestamp: new Date(),
        fromLocation: fromLocation,    // 🆕 ACTUAL from location
        toLocation: toLocation,        // 🆕 ACTUAL to location
        fromRole: 'Supplier',
        toRole: 'Retailer',
        transferType: 'Supplier to Retailer',
        txHash: receipt.transactionHash
      });

      // 🆕 UPDATE CURRENT PHYSICAL LOCATION
      product.currentLocation = toLocation;
      
      await product.save();

      await AdminLog.create({
        adminId: req.user.id,
        action: `Transferred product ${product.localId} from ${fromLocation} to ${toLocation}`,
        target: product._id,
        txHash: receipt.transactionHash
      });

      res.json({
        success: true,
        message: `✅ Product ${product.localId} successfully transferred from ${fromLocation} to ${toLocation}.`,
        product: {
          id: product._id,
          localId: product.localId,
          status: product.status,
          currentOwner: retailer.name,
          currentLocation: toLocation
        },
        txHash: receipt.transactionHash
      });

    } catch (blockchainError) {
      console.error('❌ Blockchain transfer error:', blockchainError);
      
      let errorMessage = 'Failed to transfer product on blockchain';
      if (blockchainError.reason) {
        errorMessage += `: ${blockchainError.reason}`;
      }
      
      return res.status(500).json({ 
        success: false,
        message: errorMessage,
        error: blockchainError.message
      });
    }

  } catch (err) {
    console.error("❌ Supplier→Retailer transfer error:", err);
    res.status(500).json({
      success: false,
      message: "Server error during supplier-to-retailer transfer.",
      error: err.message,
    });
  }
});

// Enhanced product approval with full blockchain integration
app.post('/api/admin/approve-product', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const { productId, adminMessage } = req.body;

    // Fetch product and manufacturer with proper population
    const product = await Product.findById(productId).populate('manufacturerUserId');
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const manufacturer = product.manufacturerUserId;
    if (!manufacturer) {
      return res.status(400).json({ success: false, message: 'Manufacturer not found' });
    }

    console.log('🔍 Product Approval Debug:');
    console.log('  - Product ID:', productId);
    console.log('  - Manufacturer ID:', manufacturer._id);
    console.log('  - Manufacturer Name:', manufacturer.name);
    console.log('  - Manufacturer Wallet:', manufacturer.walletAddress);
    console.log('  - Manufacturer Status:', manufacturer.status);

    if (manufacturer.status !== 'Verified') {
      return res.status(400).json({ success: false, message: 'Manufacturer not verified' });
    }

    // Check if manufacturer has wallet address
    if (!manufacturer.walletAddress) {
      return res.status(400).json({ 
        success: false, 
        message: 'Manufacturer wallet address missing' 
      });
    }

    // Fix wallet address
    const fixedWalletAddress = manufacturer.walletAddress
      .toLowerCase()
      .replace(/l/g, '1')
      .replace(/I/g, '1')
      .replace(/O/g, '0')
      .replace(/o/g, '0');

    // Decrypt product data
    const decryptedData = decrypt(product.productData);
    const parsed = Object.fromEntries(
      decryptedData.split('|').map(pair => {
        const [key, value] = pair.split(':');
        return [key.trim(), value ? value.trim() : ''];
      })
    );

   // ---------- REAL IPFS Upload Functions ----------
const uploadJSONToIPFS = async (jsonData) => {
  try {
    const response = await axios.post(
      'https://api.pinata.cloud/pinning/pinJSONToIPFS',
      jsonData,
      {
        headers: {
          'Authorization': `Bearer ${process.env.PINATA_JWT}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    return `ipfs://${response.data.IpfsHash}`;
  } catch (error) {
    console.error('IPFS upload error:', error);
    throw error;
  }
};

const uploadFileToIPFS = async (fileBuffer, fileName) => {
  try {
    const formData = new FormData();
    const blob = new Blob([fileBuffer]);
    formData.append('file', blob, fileName);
    
    const response = await axios.post(
      'https://api.pinata.cloud/pinning/pinFileToIPFS',
      formData,
      {
        headers: {
          'Authorization': `Bearer ${process.env.PINATA_JWT}`,
          'Content-Type': 'multipart/form-data'
        }
      }
    );
    
    return `ipfs://${response.data.IpfsHash}`;
  } catch (error) {
    console.error('File IPFS upload error:', error);
    throw error;
  }
};

// ---------- Updated Product Submission ----------
app.post('/api/manufacturer/submit-product-real', 
  authMiddleware,
  manufacturerMiddleware,
  upload.single('productCertificate'),
  async (req, res) => {
    try {
      const { localId, productName, description } = req.body;
      const certificate = req.file;
      
      // 1. Prepare metadata
      const productMetadata = {
        productId: localId,
        name: productName,
        description: description,
        manufacturer: {
          id: req.user.id,
          name: req.user.name,
          wallet: req.user.walletAddress
        },
        specifications: req.body.specifications || {},
        productionDate: new Date().toISOString(),
        timestamp: Date.now()
      };
      
      // 2. Upload metadata to REAL IPFS
      const metadataCid = await uploadJSONToIPFS(productMetadata);
      console.log('✅ Metadata uploaded to IPFS:', metadataCid);
      
      // 3. Upload certificate if exists
      let certificateCid = '';
      if (certificate) {
        certificateCid = await uploadFileToIPFS(
          certificate.buffer,
          `certificate_${localId}_${Date.now()}.${certificate.mimetype.split('/')[1]}`
        );
        console.log('✅ Certificate uploaded to IPFS:', certificateCid);
      }
      
      // 4. Compute hashes
      const productIdBytes = ethers.id(localId);
      const productHash = ethers.id(JSON.stringify(productMetadata));
      
      // 5. Register on blockchain (using EXISTING function for now)
      const tx = await contract.registerProductByAdmin(
        productIdBytes,
        productName,
        req.user.walletAddress,
        req.user.name,
        productHash,
        metadataCid  // ✅ REAL IPFS hash
      );
      
      const receipt = await tx.wait();
      
      // 6. Save to MongoDB with certificate info
      const product = await Product.create({
        localId: localId,
        manufacturerUserId: req.user.id,
        manufacturerAddress: req.user.walletAddress,
        productData: encrypt(JSON.stringify(productMetadata)),
        metadataCid: metadataCid,
        certificateCid: certificateCid,  // Store in DB for now
        productHash: productHash,
        txHash: receipt.hash,
        status: 'Verified',
        currentOwner: req.user.id
      });
      
      res.json({
        success: true,
        message: 'Product registered on Blockchain!',
        ipfs: {
          metadata: metadataCid,
          certificate: certificateCid || null,
          metadataUrl: `https://ipfs.io/ipfs/${metadataCid.replace('ipfs://', '')}`,
          certificateUrl: certificateCid ? `https://ipfs.io/ipfs/${certificateCid.replace('ipfs://', '')}` : null
        },
        blockchain: {
          txHash: receipt.hash,
          productId: productIdBytes
        }
      });
      
    } catch (error) {
      console.error('Product submission error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Submission failed',
        error: error.message 
      });
    }
  }
);

    // Prepare blockchain data
    const productIdBytes = ethers.id(product.localId);
    const productName = parsed.Name || parsed.name || "Unnamed Product";
    const productHash = ethers.id(productName + JSON.stringify(parsed));
    const manufacturerName = manufacturer.name;

    console.log('📝 Blockchain Registration:');
    console.log('  - Product ID Bytes:', productIdBytes);
    console.log('  - Product Name:', productName);
    console.log('  - Manufacturer Address:', fixedWalletAddress);
    console.log('  - IPFS CID:', ipfsCid);

    // Register product on blockchain
    const tx = await contract.registerProductByAdmin(
      productIdBytes,
      productName,
      fixedWalletAddress,
      manufacturerName,
      productHash,
      ipfsCid
    );

    const receipt = await tx.wait();

    // Update MongoDB
    product.status = 'Verified';
    product.adminMessage = adminMessage || 'Approved by SuperAdmin';
    product.ipfsCid = ipfsCid;
    product.productHash = productHash;
    product.txHash = receipt.transactionHash;
    await product.save();

    res.json({
      success: true,
      message: 'Product approved and registered on blockchain',
      product: {
        _id: product._id,
        localId: product.localId,
        blockchainProductId: productIdBytes,
        ipfsCid: ipfsCid,
        txHash: receipt.transactionHash
      }
    });

  } catch (err) {
    console.error('❌ Product approval error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to approve product on blockchain', 
      error: err.message 
    });
  }
});
// ---------- Supplier Registration ----------
// ---------- Supplier Document Submission ----------
app.post('/api/supplier/register', 
  authMiddleware,
  upload.fields([
    { name: 'businessRegistration', maxCount: 1 },
    { name: 'taxCertificate', maxCount: 1 },
    { name: 'warehouseLicense', maxCount: 1 },
    { name: 'addressProof', maxCount: 1 },
    { name: 'bankReferences', maxCount: 1 }
  ]), 
  async (req, res) => {
    try {
      const {
        companyName,
        phone,
        address,
        businessType,
        description
      } = req.body;

      // Check if user exists and is a supplier
      const user = await User.findById(req.user.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      if (user.role !== 'Supplier') {
        return res.status(400).json({ message: 'Only suppliers can submit documents' });
      }

      // Update user with supplier document data
      const updatedUser = await User.findByIdAndUpdate(
        req.user.id,
        {
          name: companyName || user.name,
          phone: phone || user.phone,
          address: address || user.address,
          businessType: businessType || user.businessType,
          description: description || user.description,
          status: 'Pending', // Set to pending for document review
          documents: {
            businessRegistration: req.files.businessRegistration?.[0]?.path || user.documents?.businessRegistration,
            taxCertificate: req.files.taxCertificate?.[0]?.path || user.documents?.taxCertificate,
            warehouseLicense: req.files.warehouseLicense?.[0]?.path || user.documents?.warehouseLicense,
            addressProof: req.files.addressProof?.[0]?.path || user.documents?.addressProof,
            bankReferences: req.files.bankReferences?.[0]?.path || user.documents?.bankReferences
          },
          registrationDate: user.registrationDate || new Date()
        },
        { new: true }
      ).select('-password');

      res.status(200).json({
        message: 'Supplier documents submitted successfully! Waiting for admin approval.',
        user: updatedUser
      });

    } catch (error) {
      console.error('Supplier registration error:', error);
      res.status(500).json({ message: 'Server error during document submission' });
    }
  }
);

// ---------- Retailer Registration ----------
// ---------- Retailer Document Submission & Registration ----------
app.post('/api/retailer/register', 
  authMiddleware,
  upload.fields([
    { name: 'businessRegistration', maxCount: 1 },
    { name: 'taxCertificate', maxCount: 1 },
    { name: 'shopActLicense', maxCount: 1 },
    { name: 'addressProof', maxCount: 1 },
    { name: 'bankReferences', maxCount: 1 }
  ]), 
  async (req, res) => {
    try {
      const {
        companyName,
        phone,
        address,
        businessType,
        description
      } = req.body;

      // Check if user exists
      const user = await User.findById(req.user.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Check if user is already registered as retailer
      if (user.role === 'Retailer' && user.status === 'Verified') {
        return res.status(400).json({ message: 'You are already a verified retailer' });
      }

      if (user.role === 'Retailer' && user.status === 'Pending') {
        return res.status(400).json({ message: 'Your retailer application is already pending approval' });
      }

      // Validate required fields
      if (!companyName || !phone || !address || !businessType) {
        return res.status(400).json({ message: 'Please fill all required fields' });
      }

      // Validate required documents
      if (!req.files.businessRegistration || !req.files.taxCertificate || !req.files.shopActLicense) {
        return res.status(400).json({ 
          message: 'Please upload all required documents: Business Registration, Tax Certificate, and Shop Act License' 
        });
      }

      // Register retailer on blockchain FIRST
      let blockchainTx;
      try {
        blockchainTx = await contract.methods
          .registerAgent(user.walletAddress, 3, companyName) // Role 3 = Retailer
          .send({ from: adminAddress, gas: 3000000 });

        console.log(`✅ Retailer registered on blockchain: ${blockchainTx.transactionHash}`);
      } catch (blockchainError) {
        console.error('❌ Blockchain registration error:', blockchainError);
        return res.status(500).json({ 
          message: 'Failed to register on blockchain. Please try again.',
          error: blockchainError.message 
        });
      }

      // Update user with retailer data AFTER successful blockchain registration
      const updatedUser = await User.findByIdAndUpdate(
        req.user.id,
        {
          name: companyName,
          phone: phone,
          address: address,
          businessType: businessType,
          description: description,
          role: 'Retailer', // Set role to Retailer
          status: 'Pending', // Set to pending for document review
          documents: {
            businessRegistration: req.files.businessRegistration?.[0]?.path,
            taxCertificate: req.files.taxCertificate?.[0]?.path,
            shopActLicense: req.files.shopActLicense?.[0]?.path,
            addressProof: req.files.addressProof?.[0]?.path,
            bankReferences: req.files.bankReferences?.[0]?.path
          },
          registrationDate: new Date(),
          blockchainTx: blockchainTx.transactionHash, // Store blockchain transaction hash
          retailerApplication: {
            submittedAt: new Date(),
            reviewedAt: null,
            reviewedBy: null
          }
        },
        { new: true }
      ).select('-password');

      // Create admin log (optional - handle errors gracefully)
      try {
        const adminLog = new AdminLog({
          adminId: req.user.id, // Or use a specific admin ID
          action: 'retailer_registration',
          targetType: 'retailer',
          targetId: user._id,
          targetName: companyName,
          details: {
            walletAddress: user.walletAddress,
            blockchainTx: blockchainTx.transactionHash,
            status: 'pending'
          }
        });
        await adminLog.save();
        console.log('✅ Admin log created successfully');
      } catch (logError) {
        console.log('⚠️ Admin log skipped (non-critical):', logError.message);
        // Continue without admin log
      }

      res.status(200).json({
        message: 'Retailer registration submitted successfully! Waiting for admin approval.',
        user: updatedUser,
        blockchainTransaction: blockchainTx.transactionHash
      });

    } catch (error) {
      console.error('Retailer registration error:', error);
      res.status(500).json({ 
        message: 'Server error during retailer registration',
        error: error.message 
      });
    }
  }
);

// Debug route to check user wallet addresses
app.get('/api/debug/user-wallet/:userId', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      walletAddress: user.walletAddress,
      status: user.status,
      contractRegistered: user.contractRegistered
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
// ---------- SuperAdmin: Fetch Pending Manufacturer Applications (ADD THIS ENDPOINT) ----------
app.get('/api/admin/pending-manufacturers', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const applications = await ManufacturerApplication.find({ status: 'Pending' })
      .populate({
        path: 'userId',
        select: 'name email address role status blockchainRegistered createdAt'
      })
      .sort({ createdAt: -1 })
      .lean();
    
    console.log(`📊 Found ${applications.length} PENDING manufacturer applications`);
    
    res.json({ 
      success: true,
      applications: applications || [] 
    });
  } catch (err) {
    console.error('❌ Error fetching pending manufacturers:', err);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch pending manufacturers', 
      error: err.message 
    });
  }
});
// ---------- Notification Management Endpoints ----------

// Get all notifications for admin
app.get('/api/admin/notifications', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const { limit = 50, skip = 0, read, type, priority } = req.query;
    
    const filter = { adminOnly: true };
    
    if (read !== undefined) filter.read = read === 'true';
    if (type) filter.type = type;
    if (priority) filter.priority = priority;
    
    const notifications = await Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip(parseInt(skip))
      .limit(parseInt(limit));
    
    const total = await Notification.countDocuments(filter);
    const unreadCount = await Notification.countDocuments({ ...filter, read: false });
    
    res.json({
      success: true,
      notifications: notifications.map(n => n.toJSON()),
      total,
      unreadCount,
      hasMore: total > (parseInt(skip) + parseInt(limit))
    });
    
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch notifications' });
  }
});

// Mark notification as read
app.post('/api/admin/notifications/:id/read', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    
    if (!notification) {
      return res.status(404).json({ success: false, error: 'Notification not found' });
    }
    
    notification.read = true;
    await notification.save();
    
    res.json({
      success: true,
      message: 'Notification marked as read',
      notification: notification.toJSON()
    });
    
  } catch (error) {
    console.error('Mark notification as read error:', error);
    res.status(500).json({ success: false, error: 'Failed to mark notification as read' });
  }
});

// Mark all notifications as read
app.post('/api/admin/notifications/mark-all-read', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const result = await Notification.updateMany(
      { read: false, adminOnly: true },
      { $set: { read: true } }
    );
    
    res.json({
      success: true,
      message: 'All notifications marked as read',
      modifiedCount: result.modifiedCount
    });
    
  } catch (error) {
    console.error('Mark all as read error:', error);
    res.status(500).json({ success: false, error: 'Failed to mark all notifications as read' });
  }
});

// Clear all notifications
app.delete('/api/admin/notifications/clear-all', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const result = await Notification.deleteMany({ adminOnly: true });
    
    res.json({
      success: true,
      message: 'All notifications cleared',
      deletedCount: result.deletedCount
    });
    
  } catch (error) {
    console.error('Clear notifications error:', error);
    res.status(500).json({ success: false, error: 'Failed to clear notifications' });
  }
});

// Get notification statistics
app.get('/api/admin/notifications/stats', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const total = await Notification.countDocuments({ adminOnly: true });
    const unread = await Notification.countDocuments({ adminOnly: true, read: false });
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayCount = await Notification.countDocuments({ 
      adminOnly: true, 
      createdAt: { $gte: today } 
    });
    
    // Count by type
    const typeStats = await Notification.aggregate([
      { $match: { adminOnly: true } },
      { $group: { _id: '$type', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    // Count by priority
    const priorityStats = await Notification.aggregate([
      { $match: { adminOnly: true } },
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);
    
    res.json({
      success: true,
      stats: {
        total,
        unread,
        today: todayCount,
        byType: typeStats,
        byPriority: priorityStats,
        unreadPercentage: total > 0 ? Math.round((unread / total) * 100) : 0
      }
    });
    
  } catch (error) {
    console.error('Notification stats error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch notification statistics' });
  }
});

// ---------- Verification History Endpoints ----------

// Get verification history
app.get('/api/admin/verification-history', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const { 
      limit = 50, 
      skip = 0, 
      productId, 
      manufacturerName,
      isVerified,
      startDate,
      endDate 
    } = req.query;
    
    const filter = {};
    
    if (productId) filter.productId = { $regex: productId, $options: 'i' };
    if (manufacturerName) filter.manufacturerName = { $regex: manufacturerName, $options: 'i' };
    if (isVerified !== undefined) filter.isVerified = isVerified === 'true';
    
    // Date range filter
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }
    
    const verifications = await VerificationHistory.find(filter)
      .sort({ createdAt: -1 })
      .skip(parseInt(skip))
      .limit(parseInt(limit));
    
    const total = await VerificationHistory.countDocuments(filter);
    
    // Get statistics
    const verifiedCount = await VerificationHistory.countDocuments({ ...filter, isVerified: true });
    const failedCount = await VerificationHistory.countDocuments({ ...filter, isVerified: false });
    
    res.json({
      success: true,
      verifications: verifications.map(v => v.toObject()),
      total,
      stats: {
        verified: verifiedCount,
        failed: failedCount,
        successRate: total > 0 ? Math.round((verifiedCount / total) * 100) : 0
      },
      hasMore: total > (parseInt(skip) + parseInt(limit))
    });
    
  } catch (error) {
    console.error('Verification history error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch verification history' });
  }
});

// Get verification by ID
app.get('/api/admin/verification-history/:id', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const verification = await VerificationHistory.findById(req.params.id);
    
    if (!verification) {
      return res.status(404).json({ success: false, error: 'Verification record not found' });
    }
    
    res.json({
      success: true,
      verification: verification.toObject()
    });
    
  } catch (error) {
    console.error('Get verification error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch verification details' });
  }
});

// Get verification statistics
app.get('/api/admin/verification-stats', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const thisWeek = new Date();
    thisWeek.setDate(thisWeek.getDate() - 7);
    
    const thisMonth = new Date();
    thisMonth.setMonth(thisMonth.getMonth() - 1);
    
    // Total statistics
    const total = await VerificationHistory.countDocuments({});
    const verified = await VerificationHistory.countDocuments({ isVerified: true });
    const failed = await VerificationHistory.countDocuments({ isVerified: false });
    
    // Time-based statistics
    const todayStats = await VerificationHistory.countDocuments({ createdAt: { $gte: today } });
    const weekStats = await VerificationHistory.countDocuments({ createdAt: { $gte: thisWeek } });
    const monthStats = await VerificationHistory.countDocuments({ createdAt: { $gte: thisMonth } });
    
    // Method statistics
    const methodStats = await VerificationHistory.aggregate([
      { $group: { _id: '$verificationMethod', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    // Top verified products
    const topProducts = await VerificationHistory.aggregate([
      { $match: { isVerified: true } },
      { $group: { _id: '$productName', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    
    // Top manufacturers
    const topManufacturers = await VerificationHistory.aggregate([
      { $match: { isVerified: true } },
      { $group: { _id: '$manufacturerName', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    
    res.json({
      success: true,
      stats: {
        total,
        verified,
        failed,
        successRate: total > 0 ? Math.round((verified / total) * 100) : 0,
        today: todayStats,
        thisWeek: weekStats,
        thisMonth: monthStats,
        byMethod: methodStats,
        topProducts,
        topManufacturers
      }
    });
    
  } catch (error) {
    console.error('Verification stats error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch verification statistics' });
  }
});

// Export verification history
app.get('/api/admin/verification-history/export', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const { format = 'json', startDate, endDate } = req.query;
    
    const filter = {};
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }
    
    const verifications = await VerificationHistory.find(filter)
      .sort({ createdAt: -1 })
      .limit(1000); // Limit exports to 1000 records
    
    if (format === 'csv') {
      // Convert to CSV
      const csvData = verifications.map(v => ({
        'Product ID': v.productId,
        'Product Name': v.productName,
        'Manufacturer': v.manufacturerName,
        'Status': v.isVerified ? 'Verified' : 'Failed',
        'Verification Method': v.verificationMethod,
        'Date': v.createdAt.toISOString(),
        'Blockchain': v.blockchain,
        'Wallet Connected': v.walletConnected ? 'Yes' : 'No',
        'IPFS CID': v.ipfsCid || 'N/A'
      }));
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=verification-history.csv');
      
      // Simple CSV generation
      const csvRows = [];
      const headers = Object.keys(csvData[0] || {});
      csvRows.push(headers.join(','));
      
      csvData.forEach(row => {
        const values = headers.map(header => {
          const value = row[header];
          return `"${String(value).replace(/"/g, '""')}"`;
        });
        csvRows.push(values.join(','));
      });
      
      res.send(csvRows.join('\n'));
      
    } else {
      // Default JSON export
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', 'attachment; filename=verification-history.json');
      
      res.json({
        success: true,
        exportDate: new Date().toISOString(),
        total: verifications.length,
        verifications: verifications.map(v => v.toObject())
      });
    }
    
  } catch (error) {
    console.error('Export verification history error:', error);
    res.status(500).json({ success: false, error: 'Failed to export verification history' });
  }
});

// ---------- Consumer Verification Notification Endpoint ----------

app.post('/api/consumer/verification-notification', async (req, res) => {
  try {
    const verificationData = req.body;
    
    console.log('📢 Consumer verification notification received:', {
      productId: verificationData.productId,
      productName: verificationData.productName,
      isVerified: verificationData.isVerified
    });
    
    // Save to verification history
    const verificationRecord = await VerificationHistory.create({
      productId: verificationData.productId,
      productName: verificationData.productName,
      manufacturerName: verificationData.manufacturerName,
      manufacturerAddress: verificationData.manufacturerAddress,
      isVerified: verificationData.isVerified,
      verificationMethod: verificationData.verificationMethod || 'HTTP API',
      walletConnected: verificationData.walletConnected || false,
      blockchain: verificationData.blockchainNetwork || 'Ethereum',
      userAgent: verificationData.userAgent || req.headers['user-agent'],
      ipAddress: req.ip || req.connection.remoteAddress,
      currentStatus: verificationData.currentStatus || 'Unknown',
      movementCount: verificationData.movementCount || 0,
      contractAddress: verificationData.contractAddress || '',
      ipfsCid: verificationData.ipfsCid || '',
      verificationData: verificationData,
      consumerInfo: {
        platform: verificationData.platform,
        userAgent: verificationData.userAgent
      }
    });
    
io.to('admin-room').emit('consumer-verification', {
  title: notification.title,
  message: notification.message,
  type: notification.type,
  priority: notification.priority,
  data: notification.data,
  notificationId: notification._id,
  timestamp: new Date(),
  productId: verificationData.productId,
  productName: verificationData.productName,
  manufacturer: verificationData.manufacturerName,
  isVerified: verificationData.isVerified,
  via: 'HTTP API'
});

// Also emit to product-verified channel
io.to('admin-room').emit('product-verified', {
  ...verificationData,
  notificationId: notification._id,
  timestamp: new Date().toISOString(),
  via: 'HTTP API'
});

console.log(`📢 HTTP Notification sent to admin room. Room size:`, 
  io.sockets.adapter.rooms.get('admin-room')?.size || 0);
    // Create notification
    const notification = await Notification.create({
      title: verificationData.isVerified ? '✅ Product Verified' : '❌ Verification Failed',
      message: verificationData.isVerified 
        ? `Consumer verified product "${verificationData.productName}" from ${verificationData.manufacturerName}`
        : `Product "${verificationData.productName}" verification failed`,
      type: 'consumer_verification',
      priority: 'high',
      data: {
        productId: verificationData.productId,
        productName: verificationData.productName,
        manufacturerName: verificationData.manufacturerName,
        isVerified: verificationData.isVerified,
        verificationId: verificationRecord._id,
        timestamp: new Date().toISOString(),
        verificationMethod: verificationData.verificationMethod,
        status: verificationData.status,
        blockchain: verificationData.blockchainNetwork,
        walletConnected: verificationData.walletConnected
      },
      adminOnly: true
    });
    
    // Update verification record
    verificationRecord.notificationId = notification._id;
    verificationRecord.adminNotified = true;
    await verificationRecord.save();
    
    // Emit real-time notification via Socket.IO
    io.to('admin-room').emit('consumer-verification', {
      title: notification.title,
      message: notification.message,
      type: notification.type,
      priority: notification.priority,
      data: notification.data,
      notificationId: notification._id,
      timestamp: new Date(),
      productId: verificationData.productId,
      productName: verificationData.productName,
      manufacturer: verificationData.manufacturerName,
      isVerified: verificationData.isVerified
    });
    
    // Send response
    res.json({
      success: true,
      message: 'Verification notification sent successfully',
      notificationId: notification._id,
      verificationId: verificationRecord._id,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('❌ Verification notification error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process verification notification',
      message: error.message
    });
  }
});

// ---------- System Notification Endpoints ----------

// Create system notification
app.post('/api/admin/notifications', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const { title, message, type, priority, data } = req.body;
    
    const notification = await Notification.create({
      title: title || 'System Notification',
      message: message || 'System notification',
      type: type || 'system_alert',
      priority: priority || 'medium',
      data: data || {},
      adminOnly: true
    });
    
    // Emit via Socket.IO
    io.to('admin-room').emit('admin-notification', notification.toJSON());
    
    res.json({
      success: true,
      message: 'Notification created successfully',
      notification: notification.toJSON()
    });
    
  } catch (error) {
    console.error('Create notification error:', error);
    res.status(500).json({ success: false, error: 'Failed to create notification' });
  }
});

// Send test notification
app.post('/api/admin/notifications/test', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const notification = await Notification.create({
      title: 'Test Notification',
      message: 'This is a test notification sent from the admin panel',
      type: 'test',
      priority: 'low',
      data: { source: 'admin-panel-test', timestamp: new Date().toISOString() },
      adminOnly: true
    });
    
    // Emit via Socket.IO
    io.to('admin-room').emit('test-notification-received', notification.toJSON());
    
    res.json({
      success: true,
      message: 'Test notification sent successfully',
      notification: notification.toJSON()
    });
    
  } catch (error) {
    console.error('Test notification error:', error);
    res.status(500).json({ success: false, error: 'Failed to send test notification' });
  }
});

// ---------- System Health and Monitoring ----------

// System health check
app.get('/api/admin/system-health', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const health = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
        blockchain: 'connected', // You would check blockchain connection here
        notifications: 'active',
        api: 'running'
      },
      stats: {
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        connections: io.engine.clientsCount || 0
      }
    };
    
    // Emit health status via Socket.IO
    io.to('admin-room').emit('system-health', health);
    
    res.json({
      success: true,
      health
    });
    
  } catch (error) {
    console.error('System health check error:', error);
    res.status(500).json({ success: false, error: 'System health check failed' });
  }
});

// Get active WebSocket connections
app.get('/api/admin/connections', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const adminRoom = io.sockets.adapter.rooms.get('admin-room');
    const adminConnections = adminRoom ? Array.from(adminRoom).length : 0;
    
    res.json({
      success: true,
      connections: {
        total: io.engine.clientsCount || 0,
        admin: adminConnections,
        rooms: io.sockets.adapter.rooms.size
      }
    });
    
  } catch (error) {
    console.error('Get connections error:', error);
    res.status(500).json({ success: false, error: 'Failed to get connection information' });
  }
});
// ---------- Get all registered suppliers ----------
app.get('/api/suppliers/all', authMiddleware, async (req, res) => {
  try {
    const suppliers = await User.find({ role: 'Supplier' }, 'name email _id walletAddress contractRegistered'); // FIXED
    res.json({ suppliers });
  } catch (err) {
    console.error('Error fetching suppliers:', err);
    res.status(500).json({ message: 'Server error while fetching suppliers.' });
  }
});

// ---------- Get all registered retailers ----------
app.get('/api/retailers/all', authMiddleware, async (req, res) => {
  try {
    const retailers = await User.find({ role: 'Retailer' }, 'name email _id walletAddress contractRegistered'); // FIXED
    res.json({ retailers });
  } catch (err) {
    console.error('Error fetching retailers:', err);
    res.status(500).json({ message: 'Server error while fetching retailers.' });
  }
});

// ---------- ENHANCED USER INFO ENDPOINT ----------
app.get('/api/auth/me', authMiddleware, async (req, res) => {
  try {
    // If SuperAdmin, return static data
    if (req.user.role === 'SuperAdmin') {
      return res.json({
        success: true,
        user: {
          id: 'superadmin',
          name: 'SuperAdmin',
          email: 'superadmin@system',
          role: 'SuperAdmin',
          walletAddress: SUPERADMIN_ADDRESS,
          status: 'Verified',
          contractRegistered: true
        }
      });
    }

    // For regular users, fetch from database
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    let manufacturerApplication = null;
    
    // Add manufacturer application info if applicable
    if (user.role === 'Manufacturer') {
      manufacturerApplication = await ManufacturerApplication.findOne({ userId: user._id });
    }

    // Check document completion status
    let documentsComplete = false;
    if (user.role === 'Manufacturer') {
      documentsComplete = !!(user.documents.secpCertificate && user.documents.ntnCertificate);
    } else if (user.role === 'Supplier') {
      documentsComplete = !!(user.documents.supplierNTN && user.documents.supplierSTRN && user.documents.supplierBusinessLicense);
    } else if (user.role === 'Retailer') {
      documentsComplete = !!(user.documents.retailerNTN && user.documents.retailerBusinessLicense && user.documents.purchaseInvoice);
    }

    const userResponse = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      walletAddress: user.walletAddress,
      status: user.status,
      contractRegistered: user.contractRegistered,
      documentsComplete: documentsComplete,
      phone: user.phone,
      address: user.address,
      businessType: user.businessType,
      description: user.description
    };

    // Add manufacturer-specific info
    if (manufacturerApplication) {
      userResponse.manufacturerApplication = {
        status: manufacturerApplication.status,
        adminMessage: manufacturerApplication.adminMessage,
        submittedAt: manufacturerApplication.createdAt
      };
    }

    res.json({
      success: true,
      user: userResponse
    });

  } catch (err) {
    console.error('Fetch user error:', err);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch user', 
      error: err.message 
    });
  }
});
//---------- GET MANUFACTURER APPLICATION STATUS ----------
app.get('/api/manufacturer/application-status', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'Manufacturer') {
      return res.status(403).json({ message: 'Manufacturer access required' });
    }

    const application = await ManufacturerApplication.findOne({ userId: req.user.id });
    
    if (!application) {
      return res.status(404).json({ 
        success: false,
        message: 'No manufacturer application found' 
      });
    }

    res.json({
      success: true,
      application: {
        status: application.status,
        adminMessage: application.adminMessage,
        submittedAt: application.createdAt,
        secpCertificate: application.secpCertificate,
        ntnCertificate: application.ntnCertificate
      }
    });

  } catch (error) {
    console.error('Application status error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch application status', 
      error: error.message 
    });
  }
});
///---
// ---------- GET MANUFACTURER DASHBOARD DATA ----------
app.get('/api/manufacturer/dashboard', authMiddleware, manufacturerMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    let application = null;
    let products = [];
    
    if (user.role === 'Manufacturer') {
      application = await ManufacturerApplication.findOne({ userId: user._id });
      
      // Only fetch products if manufacturer is verified
      if (user.status === 'Verified') {
        products = await Product.find({ manufacturerUserId: user._id })
          .sort({ createdAt: -1 })
          .limit(5)
          .lean();
      }
    }

    res.json({
      success: true,
      dashboard: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          walletAddress: user.walletAddress,
          status: user.status,
          contractRegistered: user.contractRegistered
        },
        application: application ? {
          status: application.status,
          adminMessage: application.adminMessage,
          submittedAt: application.createdAt
        } : null,
        products: products,
        stats: {
          totalProducts: user.status === 'Verified' ? await Product.countDocuments({ manufacturerUserId: user._id }) : 0,
          pendingProducts: user.status === 'Verified' ? await Product.countDocuments({ 
            manufacturerUserId: user._id, 
            status: 'Pending' 
          }) : 0,
          verifiedProducts: user.status === 'Verified' ? await Product.countDocuments({ 
            manufacturerUserId: user._id, 
            status: 'Verified' 
          }) : 0
        }
      }
    });

  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch dashboard data', 
      error: error.message 
    });
  }
})
// ---------- Fetch Manufacturer's Products ----------
app.get('/api/manufacturer/my-products', authMiddleware, manufacturerMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const products = await Product.find({ manufacturerUserId: userId })
      .sort({ createdAt: -1 })
      .lean();

    const decryptedProducts = products.map(p => ({
      ...p,
      productData: decrypt(p.productData)
    }));

    res.json({ products: decryptedProducts });
  } catch (err) {
    console.error('❌ Error fetching manufacturer products:', err);
    res.status(500).json({ message: 'Failed to fetch products', error: err.message });
  }
});

// ---------- SuperAdmin: Fetch ALL Manufacturer Applications (FIXED) ----------
app.get('/api/admin/all-manufacturer-applications', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const applications = await ManufacturerApplication.find()
      .populate({
        path: 'userId',
        select: 'name email address role status blockchainRegistered createdAt'
      })
      .sort({ createdAt: -1 })
      .lean();
    
    console.log(`📊 Found ${applications.length} total manufacturer applications`);
    
    res.json({ 
      success: true,
      applications: applications || [] 
    });
  } catch (err) {
    console.error('❌ Error fetching manufacturer applications:', err);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch manufacturer applications', 
      error: err.message 
    });
  }
});

// ---------- SuperAdmin: Fetch Pending Manufacturer Applications (FIXED) ----------
app.get('/api/admin/pending-manufacturers', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const applications = await ManufacturerApplication.find({ status: 'Pending' })
      .populate({
        path: 'userId',
        select: 'name email address role status blockchainRegistered createdAt'
      })
      .sort({ createdAt: -1 })
      .lean();
    
    console.log(`📊 Found ${applications.length} PENDING manufacturer applications`);
    
    res.json({ 
      success: true,
      applications: applications || [] 
    });
  } catch (err) {
    console.error('❌ Error fetching pending manufacturers:', err);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch pending manufacturers', 
      error: err.message 
    });
  }
});

// ---------- SuperAdmin: Fetch Verified Manufacturer Applications ----------
app.get('/api/admin/verified-manufacturers', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const applications = await ManufacturerApplication.find({ status: 'Verified' })
      .populate({
        path: 'userId',
        select: 'name email address role status blockchainRegistered createdAt'
      })
      .sort({ createdAt: -1 })
      .lean();
    
    console.log(`📊 Found ${applications.length} VERIFIED manufacturer applications`);
    
    res.json({ 
      success: true,
      applications: applications || [] 
    });
  } catch (err) {
    console.error('❌ Error fetching verified manufacturers:', err);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch verified manufacturers', 
      error: err.message 
    });
  }
});

// ---------- SuperAdmin: Fetch Pending Products (FIXED) ----------
app.get('/api/admin/pending-products', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const pendingProducts = await Product.find({ status: 'Pending' })
      .populate({
        path: 'manufacturerUserId',
        select: 'name email address blockchainRegistered'
      })
      .sort({ createdAt: -1 })
      .lean();

    console.log(`📊 Found ${pendingProducts.length} PENDING products`);

    const decryptedProducts = pendingProducts.map(p => ({
      ...p,
      productData: p.productData ? decrypt(p.productData) : 'Unable to decrypt'
    }));

    res.json({ 
      success: true,
      products: decryptedProducts 
    });
  } catch (err) {
    console.error('❌ Error fetching pending products:', err);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch pending products', 
      error: err.message 
    });
  }
});

// ---------- SuperAdmin: Reject Product ----------
app.post('/api/admin/reject-product', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const { productId, adminMessage } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    product.status = 'Rejected';
    product.adminMessage = adminMessage || 'Rejected by SuperAdmin';
    await product.save();

    await AdminLog.create({
      adminId: req.user.id,
      action: `Rejected product ${product.localId}`,
      target: product._id
    });

    res.json({ message: 'Product rejected successfully', product });
  } catch (err) {
    console.error('❌ Error rejecting product:', err);
    res.status(500).json({ message: 'Failed to reject product', error: err.message });
  }
});

// ---------- SuperAdmin Login Route ----------
app.post("/api/admin-auth/login", async (req, res) => {
  try {
    const { account, signature } = req.body;
    const lower = account.toLowerCase();

    if (lower !== SUPERADMIN_ADDRESS.toLowerCase()) {
      return res.status(403).json({ message: "Not SuperAdmin account" });
    }

    const nonce = superAdminNonces[lower];
    if (!nonce) {
      return res.status(400).json({ message: "Nonce missing or expired" });
    }

    const recovered = ethers.verifyMessage(nonce, signature).toLowerCase();
    if (recovered !== lower) {
      return res.status(401).json({ message: "Invalid signature" });
    }

    const token = jwt.sign(
      { wallet: lower, role: "SuperAdmin" },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    delete superAdminNonces[lower];

    res.json({ token });
  } catch (err) {
    console.error("❌ SuperAdmin login error:", err);
    res.status(500).json({ message: "Login failed", error: err.message });
  }
});

// ---------- Get all manufacturers ----------
app.get('/api/admin/manufacturers', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const manufacturers = await User.find({ role: 'Manufacturer' })
      .select('name email address status blockchainRegistered createdAt')
      .sort({ createdAt: -1 })
      .lean();

    console.log(`📊 Found ${manufacturers.length} manufacturers in database`);

    res.json({ 
      success: true,
      manufacturers: manufacturers || [] 
    });
  } catch (error) {
    console.error('❌ Get manufacturers error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch manufacturers' 
    });
  }
});

// ---------- Get all suppliers ----------
app.get('/api/admin/suppliers', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const suppliers = await User.find({ role: 'Supplier' })
      .select('name email address status blockchainRegistered createdAt')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ 
      success: true,
      suppliers: suppliers || [] 
    });
  } catch (error) {
    console.error('❌ Get suppliers error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch suppliers' 
    });
  }
});//..............//
// Register supplier/retailer on blockchain
app.post('/api/admin/register-agent', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const { agentAddress, role, name } = req.body;
    
    // Validate role
    if (role !== 2 && role !== 3) {
      return res.status(400).json({ message: 'Role must be 2 (Supplier) or 3 (Retailer)' });
    }

    // Check if already registered on blockchain
    const currentRole = await contract.accountRoles(agentAddress);
    if (currentRole !== 0) {
      return res.status(400).json({ message: 'Agent already registered on blockchain' });
    }

    // Register on blockchain
    let tx;
    if (name) {
      tx = await contract.registerAgent(agentAddress, role, name);
    } else {
      tx = await contract.registerAgentWithAddress(agentAddress, role);
    }

    const receipt = await tx.wait();

    // Update user in database
    await User.findOneAndUpdate(
      { walletAddress: agentAddress },
      { 
        role: role,
        contractRegistered: true,
        status: 'Verified'
      }
    );

    res.json({
      success: true,
      message: `Agent registered successfully on blockchain`,
      transactionHash: receipt.transactionHash
    });

  } catch (err) {
    console.error('❌ Agent registration error:', err);
    res.status(500).json({ 
      message: 'Failed to register agent on blockchain', 
      error: err.message 
    });
  }
});

// ---------- Get all retailers ----------
app.get('/api/admin/retailers', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const retailers = await User.find({ role: 'Retailer' })
      .select('name email address status blockchainRegistered createdAt')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ 
      success: true,
      retailers: retailers || [] 
    });
  } catch (error) {
    console.error('❌ Get retailers error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch retailers' 
    });
  }
});

// ---------- Get all products ----------
app.get('/api/admin/products', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const products = await Product.find()
      .populate({
        path: 'manufacturerUserId',
        select: 'email name blockchainRegistered'
      })
      .sort({ createdAt: -1 })
      .lean();
    
    res.json({ 
      success: true,
      products: products || [] 
    });
  } catch (error) {
    console.error('❌ Get products error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch products' 
    });
  }
});
app.post('/api/admin/approve-manufacturer/:id', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const { adminMessage } = req.body;
    const manufacturerApp = await ManufacturerApplication.findById(req.params.id).populate('userId');

    if (!manufacturerApp) {
      return res.status(404).json({ message: 'Manufacturer application not found' });
    }

    const user = await User.findById(manufacturerApp.userId._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    console.log('🔍 Approving manufacturer:', {
      name: user.name,
      walletAddress: user.walletAddress,
      role: user.role
    });

    // ✅ IMPORTANT: Check if contract is properly initialized
    if (!contract || typeof contract.approveManufacturer !== 'function') {
      console.error('❌ Contract not properly initialized');
      return res.status(500).json({ 
        message: 'Blockchain contract not available',
        error: 'Contract instance is undefined' 
      });
    }

    console.log('✅ Contract instance verified');

    // ✅ 1. Register manufacturer on blockchain
    const manufacturerHash = ethers.id(`${user.name}|${Date.now()}|${user.walletAddress}`);
    
    console.log('📝 Calling blockchain contract with params:', {
      walletAddress: user.walletAddress,
      name: user.name,
      dataHash: manufacturerHash
    });

    // FIX: Use estimateGas instead of callStatic for ethers.js v6
    try {
      // Test gas estimation first
      const gasEstimate = await contract.approveManufacturer.estimateGas(
        user.walletAddress, 
        user.name, 
        manufacturerHash
      );
      console.log('✅ Gas estimation successful:', gasEstimate.toString());
    } catch (simulationError) {
      console.error('❌ Transaction simulation failed:', simulationError);
      return res.status(400).json({ 
        message: 'Blockchain transaction would fail', 
        error: simulationError.message 
      });
    }

    // If simulation passes, send real transaction
    console.log('⏳ Sending transaction...');
    const tx = await contract.approveManufacturer(
      user.walletAddress, 
      user.name, 
      manufacturerHash,
      { gasLimit: 500000 }  // Add explicit gas limit
    );
    
    console.log('⏳ Waiting for transaction confirmation...');
    const receipt = await tx.wait();
    console.log("🚀 Manufacturer registered on blockchain:", {
      txHash: receipt.hash,
      blockNumber: receipt.blockNumber,
      status: receipt.status
    });

    // ✅ 2. Update MongoDB
    manufacturerApp.status = 'Verified';
    manufacturerApp.adminMessage = adminMessage || 'Approved by SuperAdmin';
    await manufacturerApp.save();

    user.role = 'Manufacturer';
    user.status = 'Verified';
    user.contractRegistered = true;
    await user.save();

    res.json({
      success: true,
      message: 'Manufacturer approved and registered on blockchain',
      manufacturer: {
        id: user._id,
        name: user.name,
        email: user.email,
        walletAddress: user.walletAddress,
        blockchainTx: receipt.hash
      }
    });

  } catch (err) {
    console.error('❌ Manufacturer approval error:', err);
    
    // More detailed error logging
    if (err.code) {
      console.error('📋 Blockchain error details:', {
        code: err.code,
        reason: err.reason,
        method: err.method,
        transaction: err.transaction
      });
    }
    
    res.status(500).json({ 
      message: 'Failed to approve manufacturer', 
      error: err.message,
      details: err.reason || 'Check contract connection'
    });
  }
});

// ---------- Get recent activities ----------
app.get('/api/admin/activities', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const activities = await AdminLog.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('adminId', 'name email')
      .lean();
    
    res.json({ 
      success: true,
      activities: activities || [] 
    });
  } catch (error) {
    console.error('❌ Get activities error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch activities' 
    });
  }
});

// ---------- Supplier & Retailer Logic ----------
app.get('/api/supplier/products', authMiddleware, supplierMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    
    const products = await Product.find({ currentOwner: userId })
      .sort({ createdAt: -1 })
      .lean();

    const decryptedProducts = products.map(p => ({
      ...p,
      productData: p.productData ? decrypt(p.productData) : null 
    }));

    res.json({ products: decryptedProducts });
  } catch (err) {
    console.error('❌ Error fetching supplier products:', err);
    res.status(500).json({ message: 'Failed to fetch products', error: err.message });
  }
});

app.get('/api/supplier/retailers', authMiddleware, supplierMiddleware, async (req, res) => {
    try {
        const retailers = await User.find({ 
          role: 'Retailer', 
          status: 'Verified', 
          contractRegistered: true 
        }, 'name email _id walletAddress'); // ✅ FIXED: walletAddress not address
        res.json({ retailers });
    } catch (err) {
        console.error('❌ Error fetching retailers:', err);
        res.status(500).json({ message: 'Server error while fetching retailers.', error: err.message });
    }
});

// ---------- Retailer fetch assigned products ----------
app.get("/api/retailer/products", authMiddleware, retailerMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const products = await Product.find({ currentOwner: userId }).sort({ createdAt: -1 }).lean();

    const decryptedProducts = products.map(p => ({
      ...p,
      productData: p.productData ? decrypt(p.productData) : null,
    }));

    res.json({ products: decryptedProducts });
  } catch (err) {
    console.error("❌ Error fetching retailer products:", err);
    res.status(500).json({ message: "Failed to fetch products", error: err.message });
  }
});

app.post('/api/retailer/update-stock', authMiddleware, retailerMiddleware, async (req, res) => {
  const { productId, status } = req.body;
  try {
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    product.status = status || product.status;
    await product.save();

    res.json({ message: 'Product updated successfully', product });
  } catch (err) {
    console.error("❌ Error updating product:", err);
    res.status(500).json({ message: 'Failed to update product', error: err.message });
  }
});

// ---------- Get admin dashboard statistics (FIXED) ----------
app.get('/api/admin/stats', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const [
      pendingManufacturers,
      pendingSuppliers,    // 🆕 Add pending suppliers
      pendingRetailers,    // 🆕 Add pending retailers
      pendingProducts,
      verifiedManufacturers,
      approvedProducts,
      totalManufacturers,
      totalSuppliers,
      totalRetailers,
      totalProducts,
      blockchainRegistered
    ] = await Promise.all([
      ManufacturerApplication.countDocuments({ status: 'Pending' }),
      User.countDocuments({ role: 'Supplier', status: 'Pending' }),     // 🆕
      User.countDocuments({ role: 'Retailer', status: 'Pending' }),     // 🆕
      Product.countDocuments({ status: 'Pending' }),
      User.countDocuments({ role: 'Manufacturer', status: 'Verified' }),
      Product.countDocuments({ status: { $in: ['Verified', 'Shipped', 'Delivered'] } }),
      User.countDocuments({ role: 'Manufacturer' }),
      User.countDocuments({ role: 'Supplier' }),
      User.countDocuments({ role: 'Retailer' }),
      Product.countDocuments(),
      User.countDocuments({ contractRegistered: true })
    ]);

    console.log(`📈 Dashboard Stats:
      - Pending Manufacturers: ${pendingManufacturers}
      - Pending Suppliers: ${pendingSuppliers}        // 🆕
      - Pending Retailers: ${pendingRetailers}        // 🆕
      - Pending Products: ${pendingProducts}
      - Verified Manufacturers: ${verifiedManufacturers}
      - Approved Products: ${approvedProducts}
      - Total Manufacturers: ${totalManufacturers}
      - Total Suppliers: ${totalSuppliers}
      - Total Retailers: ${totalRetailers}
      - Total Products: ${totalProducts}
      - Blockchain Registered: ${blockchainRegistered}
    `);

    res.json({
      success: true,
      stats: {
        pendingManufacturers,
        pendingSuppliers,      // 🆕
        pendingRetailers,      // 🆕
        pendingProducts,
        verifiedManufacturers,
        approvedProducts,
        totalManufacturers,
        totalSuppliers,
        totalRetailers,
        totalProducts,
        blockchainRegistered
      }
    });
  } catch (error) {
    console.error('❌ Get stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch statistics'
    });
  }
});
// ---------- SuperAdmin: Get Pending Suppliers ----------
app.get('/api/admin/pending-suppliers', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const pendingSuppliers = await User.find({ 
      role: 'Supplier', 
      status: 'Pending' 
    }).select('name email walletAddress createdAt').sort({ createdAt: -1 }).lean();

    res.json({
      success: true,
      suppliers: pendingSuppliers || []
    });
  } catch (error) {
    console.error('❌ Error fetching pending suppliers:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch pending suppliers' 
    });
  }
});

// ---------- SuperAdmin: Get Pending Retailers ----------
app.get('/api/admin/pending-retailers', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const pendingRetailers = await User.find({ 
      role: 'Retailer', 
      status: 'Pending' 
    }).select('name email walletAddress createdAt').sort({ createdAt: -1 }).lean();

    res.json({
      success: true,
      retailers: pendingRetailers || []
    });
  } catch (error) {
    console.error('❌ Error fetching pending retailers:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch pending retailers' 
    });
  }
});

// ---------- SuperAdmin: Approve Supplier ----------
app.post('/api/admin/approve-supplier/:id', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const { adminMessage } = req.body;
    const supplierId = req.params.id;

    const supplier = await User.findById(supplierId);
    if (!supplier || supplier.role !== 'Supplier') {
      return res.status(404).json({ message: 'Supplier not found' });
    }

    console.log('🔍 Approving supplier:', {
      name: supplier.name,
      walletAddress: supplier.walletAddress,
      role: supplier.role
    });

    // ✅ Register supplier on blockchain (Role 2 for Supplier)
    const supplierHash = ethers.id(`${supplier.name}|${Date.now()}|${supplier.walletAddress}`);
    
    const tx = await contract.registerAgent(
      supplier.walletAddress, 
      2, // Role 2 = Supplier
      supplier.name,
      { gasLimit: 500000 }
    );
    
    const receipt = await tx.wait();
    console.log("🚀 Supplier registered on blockchain:", receipt.hash);

    // ✅ Update MongoDB
    supplier.status = 'Verified';
    supplier.contractRegistered = true;
    await supplier.save();

    await AdminLog.create({
      adminId: req.user.id,
      action: `Approved supplier ${supplier.name}`,
      target: supplier._id,
      txHash: receipt.hash
    });

    res.json({
      success: true,
      message: 'Supplier approved and registered on blockchain',
      supplier: {
        id: supplier._id,
        name: supplier.name,
        email: supplier.email,
        walletAddress: supplier.walletAddress,
        blockchainTx: receipt.hash
      }
    });

  } catch (err) {
    console.error('❌ Supplier approval error:', err);
    res.status(500).json({ 
      message: 'Failed to approve supplier', 
      error: err.message 
    });
  }
});

// ---------- SuperAdmin: Approve Retailer ----------
app.post('/api/admin/approve-retailer/:id', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const { adminMessage } = req.body;
    const retailerId = req.params.id;

    const retailer = await User.findById(retailerId);
    if (!retailer || retailer.role !== 'Retailer') {
      return res.status(404).json({ message: 'Retailer not found' });
    }

    console.log('🔍 Approving retailer:', {
      name: retailer.name,
      walletAddress: retailer.walletAddress,
      role: retailer.role
    });

    // ✅ Register retailer on blockchain (Role 3 for Retailer)
    const retailerHash = ethers.id(`${retailer.name}|${Date.now()}|${retailer.walletAddress}`);
    
    const tx = await contract.registerAgent(
      retailer.walletAddress, 
      3, // Role 3 = Retailer
      retailer.name,
      { gasLimit: 500000 }
    );
    
    const receipt = await tx.wait();
    console.log("🚀 Retailer registered on blockchain:", receipt.hash);

    // ✅ Update MongoDB
    retailer.status = 'Verified';
    retailer.contractRegistered = true;
    await retailer.save();

    await AdminLog.create({
      adminId: req.user.id,
      action: `Approved retailer ${retailer.name}`,
      target: retailer._id,
      txHash: receipt.hash
    });

    res.json({
      success: true,
      message: 'Retailer approved and registered on blockchain',
      retailer: {
        id: retailer._id,
        name: retailer.name,
        email: retailer.email,
        walletAddress: retailer.walletAddress,
        blockchainTx: receipt.hash
      }
    });

  } catch (err) {
    console.error('❌ Retailer approval error:', err);
    res.status(500).json({ 
      message: 'Failed to approve retailer', 
      error: err.message 
    });
  }
});
// ---------- Consumer Login (FIXED) ----------
app.post('/api/consumer/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check if user is a Consumer
    if (user.role !== 'Consumer') {
      return res.status(403).json({ 
        message: 'This login is for consumers only. Please use the appropriate login for your role.' 
      });
    }

    // Safely check if password exists
    if (!user.password) {
      return res.status(400).json({ message: 'No password set for this user' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { 
        id: user._id, 
        role: user.role,
        email: user.email,
        address: user.walletAddress
      },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        walletAddress: user.walletAddress,
        status: user.status
      }
    });

  } catch (error) {
    console.error('Consumer login error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ---------- SIMPLIFIED Consumer Verification ----------

// ---------- REAL BLOCKCHAIN PRODUCT VERIFICATION ----------
app.get('/api/consumer/verify-real/:localId', async (req, res) => {
  try {
    const { localId } = req.params;
    console.log('🔗 REAL Blockchain verification for:', localId);

    // STEP 1: Convert to blockchain ID
    const productIdBytes = ethers.id(localId);
    
    // STEP 2: Check if product EXISTS on blockchain
    const existsOnBlockchain = await contract.productExistsMap(productIdBytes);
    
    if (!existsOnBlockchain) {
      return res.status(404).json({
        verified: false,
        message: '❌ Product NOT FOUND on blockchain network',
        source: 'blockchain',
        productId: localId
      });
    }

    console.log('✅ Product found on blockchain!');

    // STEP 3: Get REAL data from smart contract
    const productData = await contract.products(productIdBytes);
    
    // STEP 4: Verify product on blockchain
    const verificationResult = await contract.verifyProduct(productIdBytes);
    
    // STEP 5: Get supply chain movements
    const movements = await contract.getProductMovements(productIdBytes);
    
    // STEP 6: Get current owner
    const currentOwner = await contract.productOwner(productIdBytes);
    const currentOwnerRole = await contract.accountRoles(currentOwner);
    
    // STEP 7: Format response
    const result = {
      verified: productData.isVerified,
      message: productData.isVerified ? 
        '✅ GENUINE PRODUCT - Verified on Ethereum Blockchain' : 
        '⚠️ Product exists but not verified',
      
      // REAL BLOCKCHAIN DATA
      blockchainData: {
        productId: localId,
        blockchainProductId: productIdBytes,
        productName: productData.productName,
        manufacturerName: productData.manufacturerName,
        manufacturerAddress: productData.manufacturerAddress,
        ipfsCid: productData.ipfsCid,
        timestamp: new Date(Number(productData.timestamp) * 1000).toISOString(),
        isVerified: productData.isVerified,
        productHash: productData.productHash,
        
        // Current ownership
        currentOwner: currentOwner,
        currentOwnerRole: getRoleName(currentOwnerRole),
        
        // Supply chain history
        supplyChain: movements.map((movement, index) => ({
          step: index + 1,
          actor: movement.actor,
          actorRole: getRoleName(movement.role),
          to: movement.to,
          toRole: getRoleName(movement.toRole),
          fromLocation: movement.fromLocation,
          toLocation: movement.toLocation,
          status: movement.status,
          timestamp: new Date(Number(movement.timestamp) * 1000).toISOString(),
          movementHash: movement.movementHash
        }))
      },
      
      // Security verification
      security: {
        blockchainVerified: true,
        contractAddress: CONTRACT_ADDRESS,
        network: await provider.getNetwork(),
        blockNumber: await provider.getBlockNumber(),
        movementsCount: movements.length
      }
    };

    console.log('🎯 REAL Blockchain Verification Complete:', {
      product: result.blockchainData.productName,
      manufacturer: result.blockchainData.manufacturerName,
      verified: result.verified,
      movements: movements.length
    });

    // STEP 8: Send WebSocket notification
    io.to('admin-room').emit('new-verification', {
      title: 'Real Blockchain Verification',
      message: `Product ${localId} verified on blockchain`,
      productId: localId,
      productName: result.blockchainData.productName,
      manufacturer: result.blockchainData.manufacturerName,
      verified: result.verified,
      timestamp: new Date().toISOString()
    });

    res.json(result);

  } catch (error) {
    console.error('❌ REAL Blockchain verification error:', error);
    res.status(500).json({
      verified: false,
      message: 'Blockchain verification failed',
      error: error.message,
      suggestion: 'Check contract connection and product ID'
    });
  }
});
// Get all registered agents from blockchain
app.get('/api/admin/agents', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    // This would require an event listener to track all registered agents
    // For now, we'll combine blockchain data with our database
    const agents = await User.find({ contractRegistered: true })
      .select('name email walletAddress role status')
      .lean();

    // Enhance with blockchain data
    const enhancedAgents = await Promise.all(
      agents.map(async (agent) => {
        try {
          const blockchainRole = await contract.accountRoles(agent.walletAddress);
          const blockchainName = await contract.agentNames(agent.walletAddress);
          
          return {
            ...agent,
            blockchainRole: Number(blockchainRole),
            blockchainName: blockchainName,
            synced: agent.role === Number(blockchainRole)
          };
        } catch (err) {
          return {
            ...agent,
            blockchainRole: null,
            blockchainName: null,
            synced: false
          };
        }
      })
    );

    res.json({
      success: true,
      agents: enhancedAgents
    });

  } catch (err) {
    console.error('❌ Get agents error:', err);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch agents' 
    });
  }
});

// ---------- Delete manufacturer company ----------
app.delete('/api/admin/manufacturers/:id', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    
    console.log(`🗑️ Attempting to delete manufacturer with ID: ${id}`);
    
    const manufacturer = await User.findById(id);
    if (!manufacturer) {
      return res.status(404).json({ success: false, error: 'Manufacturer not found' });
    }

    if (manufacturer.role !== 'Manufacturer') {
      return res.status(400).json({ success: false, error: 'User is not a manufacturer' });
    }

    await ManufacturerApplication.findOneAndDelete({ userId: id });
    console.log(`✅ Deleted manufacturer application for user: ${id}`);
    
    const deletedProducts = await Product.deleteMany({ manufacturerUserId: id });
    console.log(`✅ Deleted ${deletedProducts.deletedCount} products for manufacturer: ${id}`);
    
    await User.findByIdAndDelete(id);
    console.log(`✅ Successfully deleted manufacturer: ${manufacturer.name} (${manufacturer.email})`);

    res.json({ 
      success: true, 
      message: 'Manufacturer and all associated data deleted successfully',
      deletedManufacturer: {
        name: manufacturer.name,
        email: manufacturer.email,
        productsDeleted: deletedProducts.deletedCount
      }
    });
    
  } catch (error) {
    console.error('❌ Delete manufacturer error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to delete manufacturer',
      details: error.message 
    });
  }
});
// ---------- SuperAdmin: Reject Manufacturer Application ----------
app.post('/api/admin/reject-manufacturer/:id', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const { adminMessage } = req.body;
    const applicationId = req.params.id;

    console.log('🔍 Rejecting manufacturer application:', applicationId);

    // Find the manufacturer application
    const manufacturerApp = await ManufacturerApplication.findById(applicationId).populate('userId');
    if (!manufacturerApp) {
      return res.status(404).json({ 
        success: false, 
        message: 'Manufacturer application not found' 
      });
    }

    const user = await User.findById(manufacturerApp.userId._id);
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    console.log('📝 Rejecting manufacturer:', {
      name: user.name,
      email: user.email,
      currentStatus: manufacturerApp.status
    });

    // ✅ Update manufacturer application status
    manufacturerApp.status = 'Rejected';
    manufacturerApp.adminMessage = adminMessage || 'Rejected by SuperAdmin';
    await manufacturerApp.save();

    // ✅ Update user status to Rejected
    user.status = 'Rejected';
    await user.save();

    console.log('✅ Manufacturer rejected successfully:', user.name);

    await AdminLog.create({
      adminId: req.user.id,
      action: `Rejected manufacturer ${user.name}`,
      target: user._id,
      details: { adminMessage: adminMessage }
    });

    res.json({
      success: true,
      message: 'Manufacturer application rejected successfully',
      manufacturer: {
        id: user._id,
        name: user.name,
        email: user.email,
        status: user.status
      }
    });

  } catch (err) {
    console.error('❌ Manufacturer rejection error:', err);
    res.status(500).json({ 
      success: false,
      message: 'Failed to reject manufacturer application', 
      error: err.message 
    });
  }
});
// ---------- SuperAdmin: Get All Users ----------
app.get('/api/admin/all-users', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      users: users || [],
      count: users.length
    });

  } catch (err) {
    console.error('❌ Get all users error:', err);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch users', 
      error: err.message 
    });
  }
});
// ---------- SuperAdmin: Reject Supplier ----------
app.post('/api/admin/reject-supplier/:id', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const { adminMessage } = req.body;
    const supplierId = req.params.id;

    const supplier = await User.findById(supplierId);
    if (!supplier || supplier.role !== 'Supplier') {
      return res.status(404).json({ message: 'Supplier not found' });
    }

    // Update supplier status to rejected
    supplier.status = 'Rejected';
    supplier.adminMessage = adminMessage || 'Rejected by SuperAdmin';
    await supplier.save();

    // Optional: Log the action
    await AdminLog.create({
      adminId: req.user.id,
      action: `Rejected supplier ${supplier.name}`,
      target: supplier._id,
      details: { adminMessage: adminMessage }
    });

    res.json({
      success: true,
      message: 'Supplier rejected successfully',
      supplier: {
        id: supplier._id,
        name: supplier.name,
        email: supplier.email,
        status: supplier.status
      }
    });

  } catch (err) {
    console.error('❌ Reject supplier error:', err);
    res.status(500).json({ 
      success: false,
      message: 'Failed to reject supplier', 
      error: err.message 
    });
  }
});

// ---------- SuperAdmin: Reject Retailer ----------
app.post('/api/admin/reject-retailer/:id', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const { adminMessage } = req.body;
    const retailerId = req.params.id;

    const retailer = await User.findById(retailerId);
    if (!retailer || retailer.role !== 'Retailer') {
      return res.status(404).json({ message: 'Retailer not found' });
    }

    // Update retailer status to rejected
    retailer.status = 'Rejected';
    retailer.adminMessage = adminMessage || 'Rejected by SuperAdmin';
    await retailer.save();

    // Optional: Log the action
    await AdminLog.create({
      adminId: req.user.id,
      action: `Rejected retailer ${retailer.name}`,
      target: retailer._id,
      details: { adminMessage: adminMessage }
    });

    res.json({
      success: true,
      message: 'Retailer rejected successfully',
      retailer: {
        id: retailer._id,
        name: retailer.name,
        email: retailer.email,
        status: retailer.status
      }
    });

  } catch (err) {
    console.error('❌ Reject retailer error:', err);
    res.status(500).json({ 
      success: false,
      message: 'Failed to reject retailer', 
      error: err.message 
    });
  }
});
// ---------- SuperAdmin: Get User Documents with All Types ----------
app.get('/api/admin/user-documents/:userId', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId).select('name email walletAddress role documents status');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get role-specific documents
    let roleDocuments = {};
    if (user.role === 'Manufacturer') {
      const manufacturerApp = await ManufacturerApplication.findOne({ userId: userId });
      roleDocuments = {
        secpCertificate: manufacturerApp?.secpCertificate,
        ntnCertificate: manufacturerApp?.ntnCertificate
      };
    }

    res.json({
      success: true,
      user: {
        name: user.name,
        email: user.email,
        walletAddress: user.walletAddress,
        role: user.role,
        status: user.status
      },
      documents: {
        ...user.documents,
        ...roleDocuments
      }
    });

  } catch (error) {
    console.error('Get user documents error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch user documents',
      error: error.message 
    });
  }
});

// ---------- SuperAdmin: Approve Supplier ----------
app.post('/api/admin/approve-supplier/:id', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const { adminMessage } = req.body;
    const supplierId = req.params.id;

    const supplier = await User.findById(supplierId);
    if (!supplier || supplier.role !== 'Supplier') {
      return res.status(404).json({ message: 'Supplier not found' });
    }

    console.log('🔍 Approving supplier:', {
      name: supplier.name,
      walletAddress: supplier.walletAddress,
      role: supplier.role
    });

    // Validate required documents
    if (!supplier.documents.supplierNTN || !supplier.documents.supplierSTRN || !supplier.documents.supplierBusinessLicense) {
      return res.status(400).json({ 
        message: 'Supplier is missing required documents (NTN, STRN, or Business License)' 
      });
    }

    // ✅ Register supplier on blockchain (Role 2 for Supplier)
    const supplierHash = ethers.id(`${supplier.name}|${Date.now()}|${supplier.walletAddress}`);
    
    const tx = await contract.registerAgent(
      supplier.walletAddress, 
      2, // Role 2 = Supplier
      supplier.name,
      { gasLimit: 500000 }
    );
    
    const receipt = await tx.wait();
    console.log("🚀 Supplier registered on blockchain:", receipt.hash);

    // ✅ Update MongoDB
    supplier.status = 'Verified';
    supplier.contractRegistered = true;
    await supplier.save();

    await AdminLog.create({
      adminId: req.user.id,
      action: `Approved supplier ${supplier.name} with document verification`,
      target: supplier._id,
      txHash: receipt.hash,
      details: {
        documentsVerified: ['NTN Certificate', 'STRN Certificate', 'Business License']
      }
    });

    res.json({
      success: true,
      message: 'Supplier approved and registered on blockchain with document verification',
      supplier: {
        id: supplier._id,
        name: supplier.name,
        email: supplier.email,
        walletAddress: supplier.walletAddress,
        blockchainTx: receipt.hash,
        documents: {
          ntn: !!supplier.documents.supplierNTN,
          strn: !!supplier.documents.supplierSTRN,
          businessLicense: !!supplier.documents.supplierBusinessLicense
        }
      }
    });

  } catch (err) {
    console.error('❌ Supplier approval error:', err);
    res.status(500).json({ 
      message: 'Failed to approve supplier', 
      error: err.message 
    });
  }
});
// ---------- Test WebSocket (for debugging) ----------
app.get('/api/admin/test-notification', authMiddleware, superAdminMiddleware, (req, res) => {
  try {
    io.emit('new-verification', {
      title: 'Test Notification',
      message: 'WebSocket is working!',
      timestamp: new Date(),
      test: true
    });
    
    res.json({ success: true, message: 'Test notification sent' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});
// ---------- SuperAdmin: Approve Retailer ----------
app.post('/api/admin/approve-retailer/:id', authMiddleware, superAdminMiddleware, async (req, res) => {
  try {
    const { adminMessage } = req.body;
    const retailerId = req.params.id;

    const retailer = await User.findById(retailerId);
    if (!retailer || retailer.role !== 'Retailer') {
      return res.status(404).json({ message: 'Retailer not found' });
    }

    console.log('🔍 Approving retailer:', {
      name: retailer.name,
      walletAddress: retailer.walletAddress,
      role: retailer.role
    });

    // Validate required documents
    if (!retailer.documents.retailerNTN || !retailer.documents.retailerBusinessLicense || !retailer.documents.purchaseInvoice) {
      return res.status(400).json({ 
        message: 'Retailer is missing required documents (NTN, Business License, or Purchase Invoice)' 
      });
    }

    // ✅ Register retailer on blockchain (Role 3 for Retailer)
    const retailerHash = ethers.id(`${retailer.name}|${Date.now()}|${retailer.walletAddress}`);
    
    const tx = await contract.registerAgent(
      retailer.walletAddress, 
      3, // Role 3 = Retailer
      retailer.name,
      { gasLimit: 500000 }
    );
    
    const receipt = await tx.wait();
    console.log("🚀 Retailer registered on blockchain:", receipt.hash);

    // ✅ Update MongoDB
    retailer.status = 'Verified';
    retailer.contractRegistered = true;
    await retailer.save();

    await AdminLog.create({
      adminId: req.user.id,
      action: `Approved retailer ${retailer.name} with document verification`,
      target: retailer._id,
      txHash: receipt.hash,
      details: {
        documentsVerified: ['NTN Certificate', 'Business License', 'Purchase Invoice from Supplier']
      }
    });

    res.json({
      success: true,
      message: 'Retailer approved and registered on blockchain with document verification',
      retailer: {
        id: retailer._id,
        name: retailer.name,
        email: retailer.email,
        walletAddress: retailer.walletAddress,
        blockchainTx: receipt.hash,
        documents: {
          ntn: !!retailer.documents.retailerNTN,
          businessLicense: !!retailer.documents.retailerBusinessLicense,
          purchaseInvoice: !!retailer.documents.purchaseInvoice
        }
      }
    });

  } catch (err) {
    console.error('❌ Retailer approval error:', err);
    res.status(500).json({ 
      message: 'Failed to approve retailer', 
      error: err.message 
    });
  }
});

// ---------- Consumer: Get Verified Companies with Example Products ----------
app.get('/api/consumer/verified-companies', async (req, res) => {
  try {
    console.log("🔄 Fetching verified companies...");
    
    const verifiedCompanies = await User.find({
      status: 'Verified',
      role: { $in: ['Manufacturer', 'Supplier', 'Retailer'] }
    }).select('name email address role status blockchainRegistered').lean();

    console.log(`📊 Found ${verifiedCompanies.length} verified users from User model`);

    const manufacturerApps = await ManufacturerApplication.find({
      status: 'Verified'
    }).populate('userId', 'name email address').lean();

    console.log(`📊 Found ${manufacturerApps.length} verified manufacturer applications`);

    const companiesWithExamples = await Promise.all(
      verifiedCompanies.map(async (company) => {
        let exampleProduct = null;
        let exampleProductId = '';
        
        if (company.role === 'Manufacturer') {
          exampleProduct = await Product.findOne({ 
            manufacturerUserId: company._id,
            status: 'Verified'
          }).select('localId').lean();
          
          exampleProductId = exampleProduct?.localId || `MFG-${company.name?.substring(0, 3)?.toUpperCase() || 'COM'}-${Date.now().toString().slice(-6)}`;
        
        } else if (company.role === 'Supplier') {
          exampleProduct = await Product.findOne({ 
            currentOwner: company._id,
            status: { $in: ['Shipped', 'Delivered', 'Verified'] }
          }).select('localId').lean();
          
          exampleProductId = exampleProduct?.localId || `SUP-${company.name?.substring(0, 3)?.toUpperCase() || 'COM'}-${Date.now().toString().slice(-6)}`;
        
        } else if (company.role === 'Retailer') {
          exampleProduct = await Product.findOne({ 
            currentOwner: company._id,
            status: { $in: ['Delivered', 'Sold'] }
          }).select('localId').lean();
          
          exampleProductId = exampleProduct?.localId || `RET-${company.name?.substring(0, 3)?.toUpperCase() || 'COM'}-${Date.now().toString().slice(-6)}`;
        }

        let enhancedCompany = { 
          _id: company._id,
          id: company._id.toString(),
          name: company.name,
          companyName: company.name,
          email: company.email,
          address: company.address,
          role: company.role,
          status: company.status,
          blockchainRegistered: company.blockchainRegistered,
          exampleProductId,
          hasRealExample: !!exampleProduct
        };

        if (company.role === 'Manufacturer') {
          const app = manufacturerApps.find(app => app.userId?._id?.toString() === company._id.toString());
          if (app) {
            enhancedCompany.companyName = company.name;
          }
        }

        return enhancedCompany;
      })
    );

    console.log(`✅ Returning ${companiesWithExamples.length} verified companies with examples`);
    
    res.json({
      success: true,
      companies: companiesWithExamples
    });
    
  } catch (err) {
    console.error('❌ Error fetching verified companies:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch verified companies',
      error: err.message,
      companies: []
    });
  }
});

// ---------- Consumer Product Verification ----------
// ---------- Consumer Product Verification (BLOCKCHAIN + IPFS ONLY) ----------
app.get('/api/consumer/verify/:localId', async (req, res) => {
  try {
    const { localId } = req.params;
    console.log('🔍 [BC-ONLY] Consumer verifying product on blockchain:', localId);

    const productIdBytes = ethers.id(localId);

    // 1. Check if product exists on blockchain
    let existsOnChain = false;
    let productOnChain = null;

    try {
      existsOnChain = await contract.productExistsMap(productIdBytes);
      if (!existsOnChain) {
        return res.status(404).json({
          verified: false,
          message: 'Product not found on blockchain',
          productId: localId
        });
      }

      // verifyProduct should return full struct with productHash, ipfsCid, etc.
      productOnChain = await contract.verifyProduct(productIdBytes);
    } catch (bcErr) {
      console.error('❌ Blockchain read error:', bcErr);
      return res.status(500).json({
        verified: false,
        message: 'Failed to read product from blockchain',
        error: bcErr.message
      });
    }

    // 2. Fetch metadata from IPFS and re‑hash (blockchain-only integrity)
    let ipfsIntegrity = {
      ipfsChecked: false,
      ipfsFetchOk: false,
      hashMatchesBlockchain: false,
      details: ''
    };

    let ipfsData = null;

    try {
      const ipfsCidRaw = productOnChain.ipfsCid;      // from contract
      const chainProductHash = productOnChain.productHash; // bytes32 from contract
      if (ipfsCidRaw && ipfsCidRaw.length > 0) {
        ipfsIntegrity.ipfsChecked = true;

        const cid = ipfsCidRaw.replace('ipfs://', '');
        const url = `https://ipfs.io/ipfs/${cid}`;
        console.log('🌐 [BC-ONLY] Fetching metadata from IPFS:', url);

        const ipfsResp = await axios.get(url, { timeout: 10000 });
        ipfsData = ipfsResp.data;
        ipfsIntegrity.ipfsFetchOk = true;

        const recalculatedHash = ethers.id(JSON.stringify(ipfsData));
        console.log('🧮 [BC-ONLY] Recalculated IPFS hash:', recalculatedHash);
        console.log('📦 [BC-ONLY] On-chain productHash:', chainProductHash);

        if (recalculatedHash === chainProductHash) {
          ipfsIntegrity.hashMatchesBlockchain = true;
        } else {
          ipfsIntegrity.details = 'Hash mismatch between IPFS data and on-chain productHash';
        }
      } else {
        ipfsIntegrity.details = 'No ipfsCid stored on-chain for this product';
      }
    } catch (ipfsErr) {
      console.log('⚠️ [BC-ONLY] IPFS integrity check failed:', ipfsErr.message);
      ipfsIntegrity.details = `IPFS error: ${ipfsErr.message}`;
    }

    // 3. Get current owner + status from blockchain
    let currentOwnerAddress = '0x0000000000000000000000000000000000000000';
    let currentOwnerName = 'Unknown';
    let currentOwnerRoleCode = 0;
    let currentStatus = 'Unknown';

    try {
      currentOwnerAddress = await contract.productOwner(productIdBytes);
      currentStatus = await contract.getProductCurrentStatus(productIdBytes);
      currentOwnerRoleCode = await contract.accountRoles(currentOwnerAddress);

      currentOwnerName = await getRealAgentName(currentOwnerAddress);
    } catch (ownerErr) {
      console.log('⚠️ [BC-ONLY] Could not fetch current owner/status:', ownerErr.message);
    }

    const fullyIntact =
      ipfsIntegrity.ipfsChecked &&
      ipfsIntegrity.ipfsFetchOk &&
      ipfsIntegrity.hashMatchesBlockchain;

    const result = {
      verified: existsOnChain && fullyIntact && productOnChain.isVerified,
      message: fullyIntact
        ? '✅ Product is GENUINE based purely on blockchain + IPFS hash integrity.'
        : '⚠️ Product exists on blockchain, but IPFS integrity check is partial or failed.',
      productId: localId,
      blockchainOnly: true,
      productOnChain: {
        productName: productOnChain.productName,
        manufacturerName: productOnChain.manufacturerName,
        ipfsCid: productOnChain.ipfsCid,
        productHash: productOnChain.productHash,
        timestamp: new Date(Number(productOnChain.timestamp) * 1000).toISOString(),
        isVerified: productOnChain.isVerified
      },
      currentOwner: {
        address: currentOwnerAddress,
        name: currentOwnerName,
        roleCode: Number(currentOwnerRoleCode),
        roleName: getRoleName(currentOwnerRoleCode)
      },
      currentStatus: currentStatus,
      ipfsIntegrity
    };

    console.log('✅ [BC-ONLY] Verification result for', localId, ':', {
      verified: result.verified,
      status: result.currentStatus
    });

    return res.json(result);
  } catch (err) {
    console.error('❌ [BC-ONLY] Verification error:', err);
    return res.status(500).json({
      verified: false,
      message: 'Blockchain-only verification failed',
      error: err.message
    });
  }
});

// ---------- DEBUG: Test Supply Chain Data ----------
app.get('/api/debug/supply-chain/:localId', async (req, res) => {
  try {
    const { localId } = req.params;
    console.log('🔍 DEBUG: Testing supply chain for:', localId);

    // 1. Check MongoDB
    const mongoProduct = await Product.findOne({ localId })
      .populate('manufacturerUserId', 'name email')
      .populate('currentOwner', 'name email')
      .populate('transferHistory.from', 'name')
      .populate('transferHistory.to', 'name');

    console.log('📊 MongoDB Product:', {
      exists: !!mongoProduct,
      status: mongoProduct?.status,
      transferHistory: mongoProduct?.transferHistory?.length || 0,
      currentOwner: mongoProduct?.currentOwner?.name
    });

    // 2. Check Blockchain
    const blockchainProductId = ethers.id(localId);
    let blockchainExists = false;
    let movementCount = 0;
    
    try {
      blockchainExists = await contract.productExistsMap(blockchainProductId);
      console.log('📊 Blockchain exists:', blockchainExists);
      
      if (blockchainExists) {
        movementCount = await contract.getMovementCount(blockchainProductId);
        console.log('📊 Blockchain movement count:', movementCount.toString());
      }
    } catch (blockchainError) {
      console.log('❌ Blockchain check failed:', blockchainError.message);
    }

    // 3. Create simple supply chain data from MongoDB
    let supplyChainData = [];
    
    if (mongoProduct && mongoProduct.transferHistory) {
      supplyChainData = mongoProduct.transferHistory.map((transfer, index) => ({
        step: index + 1,
        from: transfer.from?.name || 'Unknown',
        to: transfer.to?.name || 'Unknown', 
        status: transfer.status || 'Transferred',
        location: transfer.location || 'Unknown',
        timestamp: new Date(transfer.timestamp).toLocaleString(),
        txHash: transfer.txHash || 'No TX Hash',
        type: 'Database Transfer'
      }));
    }

    // Add initial creation event
    if (mongoProduct) {
      supplyChainData.unshift({
        step: 0,
        from: 'System',
        to: mongoProduct.manufacturerUserId?.name || 'Manufacturer',
        status: 'Product Created',
        location: 'Manufacturing Facility', 
        timestamp: new Date(mongoProduct.createdAt).toLocaleString(),
        txHash: mongoProduct.txHash || 'Creation',
        type: 'Product Registration'
      });
    }

    res.json({
      success: true,
      productId: localId,
      debug: {
        mongoExists: !!mongoProduct,
        blockchainExists: blockchainExists,
        blockchainMovements: movementCount,
        mongoMovements: supplyChainData.length
      },
      supplyChain: supplyChainData,
      currentStatus: mongoProduct?.status || 'Unknown',
      currentOwner: mongoProduct?.currentOwner?.name || 'Unknown'
    });

  } catch (err) {
    console.error('❌ DEBUG endpoint error:', err);
    res.status(500).json({ 
      success: false, 
      error: err.message 
    });
  }
});
/// Enhanced role mapping function
function getRoleName(roleCode) {
  // Convert to number and handle BigInt if needed
  const roleNum = Number(roleCode);
  const roles = {
    0: 'Unregistered',
    1: 'Manufacturer',
    2: 'Supplier', 
    3: 'Retailer',
    4: 'Consumer',
    255: 'System Admin'
  };
  return roles[roleNum] || `Unknown Role (${roleCode})`;
}

// ---------- Enhanced Supply Chain API with Physical Locations ----------
// ---------- Enhanced Supply Chain API with Physical Locations ----------
app.get('/api/consumer/blockchain-supply-chain/:localId', async (req, res) => {
  try {
    const { localId } = req.params;
    console.log('🔍 Blockchain supply chain request for:', localId);

    const productIdBytes = ethers.id(localId);
    
    // Check if product exists on blockchain
    const exists = await contract.productExistsMap(productIdBytes);
    if (!exists) {
      return res.json({ 
        success: true,
        productId: localId,
        supplyChain: [],
        message: 'Product not found on blockchain',
        source: 'blockchain'
      });
    }

    console.log('✅ Product found on blockchain, fetching movements...');

    // Get product movements from blockchain
    const movements = await contract.getProductMovements(productIdBytes);
    console.log(`📊 Found ${movements.length} movements on blockchain`);

    // Get product details
    const productDetails = await contract.products(productIdBytes);
    
    // Build supply chain from REAL blockchain data with PHYSICAL LOCATIONS
    let supplyChainEvents = [];

    // Add product creation event
    const manufacturerName = await getRealAgentName(productDetails.manufacturerAddress);
    supplyChainEvents.push({
      step: 1,
      actor: productDetails.manufacturerAddress,
      actorName: manufacturerName,
      role: 'Manufacturer',
      location: await getRealLocationFromAddress(productDetails.manufacturerAddress),
      status: 'Product Created & Registered',
      timestamp: new Date(Number(productDetails.timestamp) * 1000).toLocaleString(),
      movementHash: `create-${productIdBytes}`,
      type: 'Manufacturing',
      details: 'Product manufactured and registered on blockchain',
      source: 'blockchain',
      from: manufacturerName,
      fromRole: 'Manufacturer',
      fromLocation: await getRealLocationFromAddress(productDetails.manufacturerAddress),
      to: 'Blockchain Network',
      toRole: 'System',
      toLocation: 'Digital Ledger'
    });

    // Add all movements from blockchain with PHYSICAL LOCATIONS
    if (movements.length > 0) {
      for (let i = 0; i < movements.length; i++) {
        const movement = movements[i];
        
        try {
          // Extract role data from blockchain
          const actorRole = getRoleName(movement.role);
          const toRole = getRoleName(movement.toRole);
          
          // 🚀 Get REAL NAMES using getRealAgentName function
          const actorName = await getRealAgentName(movement.actor);
          const toName = await getRealAgentName(movement.to);
          
          // 🆕 USE ACTUAL PHYSICAL LOCATIONS FROM BLOCKCHAIN
          const fromLocation = movement.fromLocation || await getRealLocationFromAddress(movement.actor);
          const toLocation = movement.toLocation || await getRealLocationFromAddress(movement.to);

          supplyChainEvents.push({
            step: i + 2,
            actor: movement.actor,
            actorName: actorName,
            role: actorRole,
            location: fromLocation,
            status: movement.status || 'Transferred',
            timestamp: new Date(Number(movement.timestamp) * 1000).toLocaleString(),
            movementHash: movement.movementHash,
            type: 'Transfer',
            details: `${actorName} (${actorRole}) transferred to ${toName} (${toRole})`,
            source: 'blockchain',
            from: actorName,
            fromRole: actorRole,
            fromLocation: fromLocation,
            to: toName,
            toRole: toRole,
            toLocation: toLocation
          });
          
          console.log(`📝 Movement ${i}: ${actorName} → ${toName}`);
        } catch (movementError) {
          console.error(`❌ Error processing movement ${i}:`, movementError);
        }
      }
    }

    // Get current owner from blockchain
    let currentOwner = 'Unknown';
    let currentOwnerRole = 'Unknown';
    let currentStatus = 'Unknown';
    
    try {
      currentOwner = await contract.productOwner(productIdBytes);
      currentStatus = await contract.getProductCurrentStatus(productIdBytes);
      currentOwnerRole = await contract.accountRoles(currentOwner);
      
      // 🚀 Get REAL name for current owner
      currentOwner = await getRealAgentName(currentOwner);
    } catch (error) {
      console.log('❌ Could not get current owner/status:', error.message);
    }

    console.log(`✅ Built ${supplyChainEvents.length} blockchain supply chain events`);
    console.log('📋 Sample event:', supplyChainEvents[0] || 'No events');

    res.json({
      success: true,
      productId: localId,
      supplyChain: supplyChainEvents,
      currentStatus: currentStatus,
      currentOwner: currentOwner,
      currentOwnerRole: getRoleName(currentOwnerRole),
      totalEvents: supplyChainEvents.length,
      source: 'blockchain',
      message: `Found ${supplyChainEvents.length} supply chain events on blockchain`
    });

  } catch (err) {
    console.error('❌ Blockchain supply chain error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch supply chain from blockchain',
      error: err.message,
      supplyChain: []
    });
  }
});
// ✅ GET REAL PHYSICAL LOCATIONS FROM DATABASE
async function getRealLocationFromAddress(address) {
  try {
    if (!address || address === '0x0000000000000000000000000000000000000000') {
      return 'Blockchain Network';
    }
    
    // 1. Try to get REAL location from database User model
    const user = await User.findOne({ walletAddress: address.toLowerCase() });
    if (user && user.address) {
      return user.address; // ✅ REAL physical address from database
    }
    
    // 2. Try to get location from ManufacturerApplication
    const manufacturer = await ManufacturerApplication.findOne({ 
      'userId': user?._id 
    });
    if (manufacturer && manufacturer.businessAddress) {
      return manufacturer.businessAddress; // ✅ REAL business address
    }
    
    // 3. If no location found, return role-based physical location
    const role = await contract.accountRoles(address);
    const roleName = getRoleName(role);
    
    switch(roleName.toLowerCase()) {
      case 'manufacturer':
        return 'Manufacturing Facility';
      case 'supplier':
        return 'Distribution Center';  
      case 'retailer':
        return 'Retail Store';
      case 'consumer':
        return 'Customer Location';
      default:
        return 'Supply Chain Location';
    }

  } catch (error) {
    console.log(`❌ Error getting real location for ${address}:`, error.message);
    return 'Physical Location';
  }
}

// ✅ GET REAL AGENT NAMES FROM BLOCKCHAIN/DATABASE
async function getRealAgentName(address) {
  try {
    if (!address || address === '0x0000000000000000000000000000000000000000') {
      return 'System';
    }
    
    // 1. Try to get REAL name from blockchain agentNames mapping
    const agentName = await contract.agentNames(address);
    
    if (agentName && agentName !== '' && !agentName.startsWith('0x')) {
      return agentName; // ✅ REAL name from blockchain
    }
    
    // 2. Try to get REAL name from database
    const user = await User.findOne({ walletAddress: address.toLowerCase() });
    if (user && user.name) {
      return user.name; // ✅ REAL name from database
    }
    
    // 3. If no name found, return the wallet address (REAL identifier)
    return `${address.slice(0, 8)}...${address.slice(-6)}`;

  } catch (error) {
    console.log(`❌ Error getting real name for ${address}:`, error.message);
    return `${address.slice(0, 8)}...${address.slice(-6)}`;
  }
}
// ---------- Health check endpoints ----------
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'Product Auth Backend'
  });
});

app.get('/api/health/database', async (req, res) => {
  try {
    const dbState = mongoose.connection.readyState;
    const states = {
      0: 'disconnected',
      1: 'connected', 
      2: 'connecting',
      3: 'disconnecting'
    };
    
    res.json({ 
      status: dbState === 1 ? 'OK' : 'ERROR',
      database: states[dbState] || 'unknown'
    });
  } catch (error) {
    console.error('Database health check error:', error);
    res.status(500).json({ 
      status: 'ERROR', 
      database: 'connection failed' 
    });
  }
});

app.get('/api/health/blockchain', async (req, res) => {
  try {
    const isConnected = await checkBlockchainConnection();
    res.json({ 
      status: isConnected ? 'OK' : 'ERROR',
      blockchain: isConnected ? 'connected' : 'disconnected'
    });
  } catch (error) {
    console.error('Blockchain health check error:', error);
    res.status(500).json({ 
      status: 'ERROR', 
      blockchain: 'connection failed' 
    });
  }
});

// ---------- Test Route ----------//
app.get('/', (req, res) => res.send('✅ Backend running securely'));

// ---------- START SERVER ----------
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 WebSocket ready at ws://localhost:${PORT}`);
  checkBlockchainConnection();
});