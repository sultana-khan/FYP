import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import axios from 'axios';
import io from 'socket.io-client';
import {
  Container,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Grid,
  Chip,
  CircularProgress,
  Box,
  Alert,
  Stack,
  InputAdornment,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  Avatar,
  Tooltip,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  useMediaQuery,
  Fade,
  alpha,
  Snackbar
} from '@mui/material';

// Icons
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import SearchIcon from '@mui/icons-material/Search';
import BusinessIcon from '@mui/icons-material/Business';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import SecurityIcon from '@mui/icons-material/Security';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import FactoryIcon from '@mui/icons-material/Factory';
import WarehouseIcon from '@mui/icons-material/Warehouse';
import StoreIcon from '@mui/icons-material/Store';
import CloseIcon from '@mui/icons-material/Close';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import InventoryIcon from '@mui/icons-material/Inventory';
import CategoryIcon from '@mui/icons-material/Category';
import FingerprintIcon from '@mui/icons-material/Fingerprint';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';
import PlaceIcon from '@mui/icons-material/Place';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import LocalShipping from '@mui/icons-material/LocalShipping';
import CheckCircle from '@mui/icons-material/CheckCircle';
import GppMaybeIcon from '@mui/icons-material/GppMaybe';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';

// Import ethers.js v6
import { ethers } from 'ethers';

// Import images
import veriImage from '../assets/veri.jpg';
import veri1Image from '../assets/girl1.jpg';
import logoImage from '../assets/logo2.jpg';

// Import background images
import bgMain from '../assets/supply.jpg';
import bgCircuit from '../assets/veri.jpg';
import bgGrid from '../assets/manu6.jpg';
import techPattern from '../assets/manu.jpg';

// Your contract ABI (copy the entire ABI from your contract)
const PRODUCT_TRACKER_ABI = [
   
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

// Glassic Card Component with glass morphism effect
const GlassicCard = ({ children, sx = {}, elevation = 1, ...props }) => (
  <Card
    sx={{
      background: 'rgba(255, 255, 255, 0.7)',
      backdropFilter: 'blur(10px)',
      borderRadius: 3,
      border: '1px solid rgba(255, 255, 255, 0.3)',
      boxShadow: `
        0 4px 20px rgba(0, 0, 0, 0.1),
        inset 0 1px 1px rgba(255, 255, 255, 0.6)
      `,
      position: 'relative',
      overflow: 'hidden',
      transition: 'all 0.3s ease',
      '&:hover': {
        boxShadow: `
          0 8px 32px rgba(0, 0, 0, 0.15),
          inset 0 1px 1px rgba(255, 255, 255, 0.8)
        `,
        transform: 'translateY(-2px)',
        background: 'rgba(255, 255, 255, 0.8)',
      },
      ...sx
    }}
    {...props}
  >
    {children}
  </Card>
);

// Product Details Component
const ProductDetails = ({ data, copyToClipboard, voiceEnabled }) => {
  if (!data) return null;

  return (
    <Grid container spacing={3}>
      <Grid item xs={12} md={9}>
        <GlassicCard sx={{ height: '100%' }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 1,
              color: '#1a237e',
              fontWeight: 600,
              mb: 2
            }}>
              <InventoryIcon sx={{ color: '#1976d2' }} />
              Product Details
            </Typography>
            
            <List dense>
              <ListItem sx={{ 
                py: 1.5, 
                borderBottom: '1px solid rgba(255, 255, 255, 0.3)',
                background: 'rgba(255, 255, 255, 0.3)',
                borderRadius: 2,
                mb: 1,
                backdropFilter: 'blur(5px)'
              }}>
                <ListItemIcon>
                  <FingerprintIcon sx={{ color: '#1976d2' }} />
                </ListItemIcon>
                <ListItemText 
                  primary={
                    <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 500 }}>
                      Product ID
                    </Typography>
                  }
                  secondary={
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Typography variant="body2" fontFamily="monospace" fontWeight="medium" sx={{ color: '#1a237e' }}>
                        {data.productId}
                      </Typography>
                      <Tooltip title="Copy ID">
                        <IconButton size="small" onClick={() => copyToClipboard(data.productId)} sx={{ color: '#1976d2' }}>
                          <ContentCopyIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  }
                />
              </ListItem>
              
              <ListItem sx={{ 
                py: 1.5, 
                borderBottom: '1px solid rgba(255, 255, 255, 0.3)',
                background: 'rgba(255, 255, 255, 0.3)',
                borderRadius: 2,
                mb: 1,
                backdropFilter: 'blur(5px)'
              }}>
                <ListItemIcon>
                  <CategoryIcon sx={{ color: '#1976d2' }} />
                </ListItemIcon>
                <ListItemText 
                  primary={
                    <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 500 }}>
                      Product Name
                    </Typography>
                  }
                  secondary={
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      {data.productName}
                    </Typography>
                  }
                />
              </ListItem>
              
              <ListItem sx={{ 
                py: 1.5,
                background: 'rgba(255, 255, 255, 0.3)',
                borderRadius: 2,
                mb: 1,
                backdropFilter: 'blur(5px)'
              }}>
                <ListItemIcon>
                  <BusinessIcon sx={{ color: '#1976d2' }} />
                </ListItemIcon>
                <ListItemText 
                  primary={
                    <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 500 }}>
                      Manufacturer
                    </Typography>
                  }
                  secondary={
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      {data.manufacturerName}
                    </Typography>
                  }
                />
              </ListItem>

              <ListItem sx={{ 
                py: 1.5,
                background: 'rgba(255, 255, 255, 0.3)',
                borderRadius: 2,
                backdropFilter: 'blur(5px)',
                mt: 1
              }}>
                <ListItemIcon>
                  <GppMaybeIcon sx={{ color: '#1976d2' }} />
                </ListItemIcon>
                <ListItemText 
                  primary={
                    <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 500 }}>
                      IPFS CID (Product Metadata)
                    </Typography>
                  }
                  secondary={
                    <Stack direction="column" spacing={0.5}>
                      {data.ipfsCid && data.ipfsCid.trim() !== '' ? (
                        <>
                          <Typography variant="body2" fontFamily="monospace" sx={{ 
                            color: 'text.secondary', 
                            fontSize: '0.85rem',
                            wordBreak: 'break-all'
                          }}>
                            {data.ipfsCid}
                          </Typography>
                          <Stack direction="row" spacing={1}>
                            <Tooltip title="Copy IPFS CID">
                              <IconButton 
                                size="small" 
                                onClick={() => copyToClipboard(data.ipfsCid)} 
                                sx={{ color: '#1976d2' }}
                              >
                                <ContentCopyIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="View on IPFS">
                              <IconButton 
                                size="small" 
                                href={`https://ipfs.io/ipfs/${data.ipfsCid}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                sx={{ color: '#1976d2' }}
                              >
                                <OpenInNewIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </>
                      ) : (
                        <Typography variant="body2" sx={{ color: 'text.disabled', fontStyle: 'italic' }}>
                          No IPFS metadata stored for this product
                        </Typography>
                      )}
                    </Stack>
                  }
                />
              </ListItem>
            </List>
          </CardContent>
        </GlassicCard>
      </Grid>

      <Grid item xs={12} md={3}>
        <GlassicCard sx={{ height: '100%' }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 1,
              color: '#1a237e',
              fontWeight: 600,
              mb: 2
            }}>
              <VerifiedUserIcon sx={{ color: '#1976d2' }} />
              Verification Details
            </Typography>
            
            <List dense>
  <ListItem sx={{ 
    py: 1.5, 
    borderBottom: '1px solid rgba(255, 255, 255, 0.3)',
    background: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    mb: 1,
    backdropFilter: 'blur(5px)'
  }}>
    <ListItemText 
      primary={
        <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 500 }}>
          Verification Status
        </Typography>
      }
      secondary={
        <Stack direction="row" alignItems="center" spacing={1}>
          <Chip 
            label={data.isVerified ? 'Authentic' : 'Not Verified'}
            color={data.isVerified ? 'success' : 'error'}
            sx={{ 
              fontWeight: 'bold',
              background: data.isVerified 
                ? 'linear-gradient(45deg, #2E7D32 30%, #388E3C 90%)' 
                : 'linear-gradient(45deg, #C62828 30%, #D32F2F 90%)',
              color: 'white',
              border: '1px solid rgba(0, 0, 0, 0.2)',
              boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
              '& .MuiChip-label': {
                color: 'white'
              }
            }}
          />
          {voiceEnabled && (
            <Tooltip title="Voice notifications enabled">
              <VolumeUpIcon sx={{ color: '#1565C0' }} fontSize="small" />
            </Tooltip>
          )}
        </Stack>
      }
    />
  </ListItem>
  
  <ListItem sx={{ 
    py: 1.5, 
    borderBottom: '1px solid rgba(255, 255, 255, 0.3)',
    background: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    mb: 1,
    backdropFilter: 'blur(5px)'
  }}>
    <ListItemText 
      primary={
        <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 500 }}>
          Registration Date
        </Typography>
      }
      secondary={
        <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
          {data.timestamp ? 
            new Date(data.timestamp * 1000).toLocaleString() : 'N/A'}
        </Typography>
      }
    />
  </ListItem>
  
  <ListItem sx={{ 
    py: 1.5, 
    borderBottom: '1px solid rgba(255, 255, 255, 0.3)',
    background: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    mb: 1,
    backdropFilter: 'blur(5px)'
  }}>
    <ListItemText 
      primary={
        <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 500 }}>
          Current Status
        </Typography>
      }
      secondary={
        <Chip 
          label={data.currentStatus || 'Unknown'}
          color={getStatusColor(data.currentStatus)}
          size="small"
          sx={{ 
            fontWeight: 'bold',
            background: getStatusColor(data.currentStatus) === 'success' 
              ? 'linear-gradient(45deg, #2E7D32 30%, #388E3C 90%)'
              : getStatusColor(data.currentStatus) === 'warning'
              ? 'linear-gradient(45deg, #F57C00 30%, #F9A825 90%)'
              : 'linear-gradient(45deg, #C62828 30%, #D32F2F 90%)',
            color: 'white',
            border: '1px solid rgba(0, 0, 0, 0.2)',
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
            '& .MuiChip-label': {
              color: 'white'
            }
          }}
        />
      }
    />
  </ListItem>
  
  <ListItem sx={{ 
    py: 1.5,
    background: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    backdropFilter: 'blur(5px)'
  }}>
    <ListItemText 
      primary={
        <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 500 }}>
          Manufacturer Address
        </Typography>
      }
      secondary={
        <Typography 
          variant="body2" 
          fontFamily="monospace" 
          sx={{ 
            color: '#212121', 
            fontSize: '0.75rem',
            fontWeight: 600,
            background: 'rgba(0, 0, 0, 0.08)',
            padding: '4px 8px',
            borderRadius: 1,
            border: '1px solid rgba(0, 0, 0, 0.1)'
          }}
        >
          {data.manufacturerAddress?.slice(0, 10)}...{data.manufacturerAddress?.slice(-8)}
        </Typography>
      }
    />
  </ListItem>
</List>
          </CardContent>
        </GlassicCard>
      </Grid>
    </Grid>
  );
};

// Helper function for status color
const getStatusColor = (status) => {
  if (!status) return 'default';
  
  const statusLower = status.toLowerCase().trim();
  
  if (statusLower.includes('registered') || statusLower.includes('authentic') || 
      statusLower.includes('completed') || statusLower.includes('delivered') ||
      statusLower.includes('verified')) {
    return 'success';
  } else if (statusLower.includes('shipped') || statusLower.includes('transit') || 
             statusLower.includes('warehouse') || statusLower.includes('in progress') ||
             statusLower.includes('processing')) {
    return 'warning';
  } else if (statusLower.includes('revoked') || statusLower.includes('counterfeit') || 
             statusLower.includes('failed') || statusLower.includes('rejected')) {
    return 'error';
  } else if (statusLower.includes('pending') || statusLower.includes('waiting')) {
    return 'info';
  }
  return 'default';
};

// Add this function for better status chip styling
const getStatusChipStyle = (status) => {
  const color = getStatusColor(status);
  const statusLower = status.toLowerCase().trim();
  
  let bgColor = '';
  let textColor = '';
  
  switch(color) {
    case 'success':
      bgColor = 'rgba(76, 175, 80, 0.2)';
      textColor = '#2e7d32';
      break;
    case 'warning':
      bgColor = 'rgba(255, 193, 7, 0.2)';
      textColor = '#f57c00';
      break;
    case 'error':
      bgColor = 'rgba(244, 67, 54, 0.2)';
      textColor = '#d32f2f';
      break;
    case 'info':
      bgColor = 'rgba(33, 150, 243, 0.2)';
      textColor = '#1976d2';
      break;
    default:
      bgColor = 'rgba(158, 158, 158, 0.2)';
      textColor = '#616161';
  }
  
  return {
    background: bgColor,
    color: textColor,
    border: `1px solid ${textColor}40`,
    fontWeight: 'bold',
    fontSize: '0.9rem',
    padding: '4px 12px',
    backdropFilter: 'blur(5px)',
    '& .MuiChip-icon': {
      color: textColor
    }
  };
};

// Professional Supply Chain Timeline Component
const ProfessionalSupplyChainTimeline = ({ 
  supplyChainData, 
  getRoleColor, 
  getRoleIcon, 
  getStatusColor,
  formatTimelineDate,
  getJourneyImage 
}) => {
  if (!supplyChainData || supplyChainData.length === 0) {
    return (
      <GlassicCard sx={{ mt: 3 }}>
        <CardContent sx={{ textAlign: 'center', py: 6 }}>
          <LocalShippingIcon sx={{ fontSize: 64, color: 'rgba(25, 118, 210, 0.3)', mb: 2 }} />
          <Typography variant="h6" gutterBottom sx={{ color: '#1a237e' }}>
            No Blockchain Supply Chain History Available
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            This product doesn't have any recorded supply chain events on the blockchain.
          </Typography>
        </CardContent>
      </GlassicCard>
    );
  }

  const currentStepIndex = supplyChainData.length - 1;

  const formatTransferDescription = (event) => {
    const actorName = event.actorName || '';
    const actorRole = getRoleFromNumber(event.role || 0);
    const recipientName = event.recipientName || '';
    const recipientRole = getRoleFromNumber(event.toRole || 0);
    const status = event.status?.toLowerCase() || '';
    
    if (!event.recipientName || event.to === ethers.ZeroAddress) {
      if (status.includes('registered')) {
        return `${actorName || actorRole} registered the product`;
      } else if (status.includes('manufactured')) {
        return `${actorName || actorRole} manufactured the product`;
      } else if (status.includes('inspected')) {
        return `${actorName || actorRole} inspected the product`;
      } else {
        return `${actorName || actorRole} updated status to "${event.status}"`;
      }
    }
    
    if (status.includes('shipped') || status.includes('transferred') || status.includes('sent')) {
      return `${actorName || actorRole} shipped to ${recipientName || recipientRole}`;
    } else if (status.includes('received') || status.includes('delivered')) {
      return `${actorName || actorRole} delivered to ${recipientName || recipientRole}`;
    } else if (status.includes('dispatched')) {
      return `${actorName || actorRole} dispatched to ${recipientName || recipientRole}`;
    } else {
      return `${actorName || actorRole} transferred to ${recipientName || recipientRole}`;
    }
  };

  const getDisplayName = (event) => {
    if (event.actorName && event.actorName.trim() !== '' && 
        !event.actorName.includes('...')) {
      return event.actorName;
    }
    
    const role = getRoleFromNumber(event.role || 0);
    return role === 'Unknown' ? 'System' : role;
  };

  const getRecipientDisplayName = (event) => {
    if (event.recipientName && event.recipientName.trim() !== '' && 
        !event.recipientName.includes('...')) {
      return event.recipientName;
    }
    
    const role = getRoleFromNumber(event.toRole || 0);
    return role === 'Unknown' ? 'Recipient' : role;
  };

  return (
    <Box sx={{ mt: 4 }}>
      <GlassicCard sx={{ borderRadius: 3, mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
            <Box>
              <Typography variant="subtitle1" fontWeight="bold" sx={{ color: '#1a237e' }}>
                Blockchain Supply Chain Journey
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {supplyChainData.length} events recorded on blockchain
              </Typography>
            </Box>
            <Chip 
              label="Smart Contract Verified"
              color="success"
              size="small"
              icon={<VerifiedUserIcon />}
              sx={{ 
                background: 'rgba(76, 175, 80, 0.15)',
                color: '#2e7d32',
                fontWeight: 'medium',
                backdropFilter: 'blur(5px)',
                border: '1px solid rgba(255, 255, 255, 0.3)'
              }}
            />
          </Stack>
          
          <Box sx={{ position: 'relative', mt: 3 }}>
            <Box sx={{
              position: 'absolute',
              left: 40,
              top: 0,
              bottom: 0,
              width: 2,
              background: 'linear-gradient(to bottom, #1976d2, #64b5f6)',
              opacity: 0.2,
              zIndex: 0
            }} />
            
            {supplyChainData.map((event, index) => {
              const displayName = getDisplayName(event);
              const displayRole = getRoleFromNumber(event?.role || 0);
              const recipientName = getRecipientDisplayName(event);
              const recipientRole = getRoleFromNumber(event?.toRole || 0);
              
              const movementHash = event?.movementHash || '';
              const fromLocation = event?.fromLocation || 'Unknown Location';
              const toLocation = event?.toLocation || fromLocation;
              const status = event?.status || 'Unknown Status';
              const timestamp = event?.timestamp || 0;

              const isTransfer = event.to !== ethers.ZeroAddress && event.to;
              const transferDescription = formatTransferDescription(event);

              return (
                <Box key={index} sx={{ 
                  position: 'relative', 
                  mb: 4,
                  ml: 4,
                  pl: 4
                }}>
                  <Box sx={{
                    position: 'absolute',
                    left: 32,
                    top: 8,
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    background: index === currentStepIndex ? 
                      '#1976d2' : '#64b5f6',
                    border: `2px solid ${index === currentStepIndex ? '#1565c0' : '#1976d2'}`,
                    zIndex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 0 8px rgba(25, 118, 210, 0.3)'
                  }}>
                    {index === currentStepIndex && (
                      <FiberManualRecordIcon sx={{ fontSize: 8, color: 'white' }} />
                    )}
                  </Box>
                  
                  <GlassicCard sx={{ 
                    p: 2.5, 
                    borderRadius: 2,
                    borderLeft: `4px solid ${getRoleColor(displayRole)}`,
                    background: index === currentStepIndex ? 
                      'rgba(25, 118, 210, 0.1)' : 'rgba(255, 255, 255, 0.7)',
                    position: 'relative',
                    overflow: 'visible'
                  }}>
                    {index === currentStepIndex && (
                      <Box sx={{
                        position: 'absolute',
                        top: -12,
                        right: 16,
                        background: 'rgba(25, 118, 210, 0.9)',
                        color: 'white',
                        px: 2,
                        py: 0.5,
                        borderRadius: 12,
                        fontSize: '0.75rem',
                        fontWeight: 'bold',
                        boxShadow: '0 2px 8px rgba(25, 118, 210, 0.3)',
                        backdropFilter: 'blur(5px)'
                      }}>
                        CURRENT POSITION
                      </Box>
                    )}
                    
                    <Grid container spacing={2} alignItems="stretch">
                      <Grid item xs={12} md={8}>
                        <Box sx={{ height: '100%', pr: 2 }}>
                          <Stack direction="row" alignItems="center" spacing={2}>
                            <Avatar sx={{ 
                              background: `linear-gradient(45deg, ${getRoleColor(displayRole)}, ${alpha(getRoleColor(displayRole), 0.8)})`,
                              width: 48,
                              height: 48,
                              boxShadow: '0 3px 10px rgba(0,0,0,0.1)'
                            }}>
                              {getRoleIcon(displayRole)}
                            </Avatar>
                            <Box sx={{ flex: 1 }}>
                              <Typography variant="h6" fontWeight="bold" sx={{ color: '#1a237e' }}>
                                {displayName}
                              </Typography>
                              <Stack direction="row" spacing={1} alignItems="center">
                                <Chip 
                                  label={displayRole}
                                  size="small"
                                  sx={{ 
                                    background: `linear-gradient(45deg, ${getRoleColor(displayRole)}, ${alpha(getRoleColor(displayRole), 0.8)})`,
                                    color: 'white',
                                    fontWeight: 'medium'
                                  }}
                                />
                                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                  {formatTimelineDate(timestamp)}
                                </Typography>
                              </Stack>
                            </Box>
                          </Stack>
                          
                          <Box sx={{ 
                            mt: 2, 
                            mb: 2,
                            p: 1.5,
                            background: 'rgba(25, 118, 210, 0.05)',
                            borderRadius: 2,
                            borderLeft: `3px solid ${getRoleColor(displayRole)}`
                          }}>
                            <Typography variant="body1" fontWeight="medium" sx={{ 
                              color: '#1a237e',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1
                            }}>
                              <ArrowForwardIcon fontSize="small" sx={{ color: getRoleColor(displayRole) }} />
                              {transferDescription}
                            </Typography>
                          </Box>
                          
                          {isTransfer && (
                            <Box sx={{ 
                              mb: 2, 
                              p: 1.5, 
                              background: 'rgba(100, 181, 246, 0.1)', 
                              borderRadius: 2,
                              border: '1px solid rgba(25, 118, 210, 0.2)'
                            }}>
                              <Typography variant="caption" sx={{ 
                                color: '#1976d2', 
                                display: 'block', 
                                mb: 1,
                                fontWeight: 'bold'
                              }}>
                                Transfer Details
                              </Typography>
                              <Stack direction="row" alignItems="center" spacing={2}>
                                <Avatar sx={{ 
                                  background: `linear-gradient(45deg, ${getRoleColor(recipientRole)}, ${alpha(getRoleColor(recipientRole), 0.8)})`,
                                  width: 40,
                                  height: 40,
                                  boxShadow: '0 2px 6px rgba(0,0,0,0.1)'
                                }}>
                                  {getRoleIcon(recipientRole)}
                                </Avatar>
                                <Box sx={{ flex: 1 }}>
                                  <Stack direction="row" alignItems="center" spacing={1}>
                                    <Typography variant="body2" fontWeight="bold" sx={{ color: '#1a237e' }}>
                                      {recipientName}
                                    </Typography>
                                    <Chip 
                                      label={recipientRole}
                                      size="small"
                                      sx={{ 
                                        background: `linear-gradient(45deg, ${getRoleColor(recipientRole)}, ${alpha(getRoleColor(recipientRole), 0.8)})`,
                                        color: 'white',
                                        fontSize: '0.7rem',
                                        fontWeight: 'medium'
                                      }}
                                    />
                                  </Stack>
                                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}>
                                    Received from {displayName}
                                  </Typography>
                                </Box>
                              </Stack>
                            </Box>
                          )}
                          
                          <Box sx={{ mb: 2 }}>
                            <Typography variant="caption" sx={{ 
                              color: 'text.secondary', 
                              display: 'block', 
                              mb: 1,
                              fontWeight: 'medium'
                            }}>
                              Location Journey
                            </Typography>
                            <Stack spacing={1}>
                              <Stack direction="row" alignItems="center" spacing={1}>
                                <LocationOnIcon fontSize="small" sx={{ color: '#1976d2' }} />
                                <Typography variant="body2" fontWeight="medium">
                                  {fromLocation}
                                </Typography>
                                {toLocation && toLocation !== fromLocation && (
                                  <>
                                    <ArrowForwardIcon fontSize="small" sx={{ color: '#1976d2' }} />
                                    <Typography variant="body2" fontWeight="medium" sx={{ color: '#1976d2' }}>
                                      {toLocation}
                                    </Typography>
                                  </>
                                )}
                              </Stack>
                            </Stack>
                          </Box>
                          
                          <Box sx={{ mb: 2 }}>
                            <Typography variant="caption" sx={{ 
                              color: 'text.secondary', 
                              display: 'block', 
                              mb: 1,
                              fontWeight: 'medium'
                            }}>
                              Status
                            </Typography>
                            <Chip 
                              label={status}
                              color={getStatusColor(status)}
                              icon={<CheckCircle fontSize="small" />}
                              sx={{ 
                                fontWeight: 'bold',
                                fontSize: '0.9rem',
                                padding: '6px 16px',
                                ...getStatusChipStyle(status)
                              }}
                            />
                          </Box>
                          
                          <Box sx={{ mt: 2 }}>
                            <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
                              <Chip 
                                label={`Step ${index + 1} of ${supplyChainData.length}`}
                                size="small"
                                variant="outlined"
                                sx={{ 
                                  fontWeight: 'medium',
                                  background: 'rgba(25, 118, 210, 0.1)',
                                  color: '#1976d2',
                                  borderColor: 'rgba(25, 118, 210, 0.3)'
                                }}
                              />
                              {movementHash && (
                                <Tooltip title="Blockchain Transaction Hash">
                                  <Typography variant="caption" sx={{ 
                                    color: 'text.secondary', 
                                    fontFamily: 'monospace',
                                    bgcolor: 'rgba(0, 0, 0, 0.04)',
                                    px: 1,
                                    py: 0.5,
                                    borderRadius: 1
                                  }}>
                                    TX: {movementHash.slice(0, 12)}...
                                  </Typography>
                                </Tooltip>
                              )}
                            </Stack>
                          </Box>
                          
                          {timestamp > 0 && (
                            <Typography variant="caption" sx={{ 
                              color: 'text.secondary', 
                              mt: 1, 
                              display: 'block',
                              bgcolor: 'rgba(0, 0, 0, 0.02)',
                              px: 1,
                              py: 0.5,
                              borderRadius: 1,
                              width: 'fit-content'
                            }}>
                              <AccessTimeIcon fontSize="small" sx={{ mr: 0.5, verticalAlign: 'middle', color: '#1976d2' }} />
                              {new Date(timestamp * 1000).toLocaleString()}
                            </Typography>
                          )}
                        </Box>
                      </Grid>
                      
                      <Grid item xs={12} md={4}>
                        <Box sx={{ 
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'center',
                          pl: 2,
                          borderLeft: '1px solid rgba(255, 255, 255, 0.3)'
                        }}>
                          <Box sx={{ 
                            textAlign: 'center',
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center'
                          }}>
                            <Box sx={{ 
                              position: 'relative',
                              overflow: 'hidden',
                              borderRadius: 2,
                              height: 180,
                              background: 'rgba(255, 255, 255, 0.5)',
                              border: '1px solid rgba(255, 255, 255, 0.3)',
                              backdropFilter: 'blur(5px)'
                            }}>
                              <Box
                                sx={{
                                  position: 'absolute',
                                  top: 0,
                                  left: 0,
                                  right: 0,
                                  bottom: 0,
                                  backgroundImage: `url(${getJourneyImage(index)})`,
                                  backgroundSize: 'cover',
                                  backgroundPosition: 'center',
                                  opacity: 0.8
                                }}
                              />
                              <Box sx={{
                                position: 'absolute',
                                bottom: 0,
                                left: 0,
                                right: 0,
                                background: 'linear-gradient(to top, rgba(0,0,0,0.7), transparent)',
                                color: 'white',
                                py: 0.5,
                                px: 1,
                                textAlign: 'center',
                                backdropFilter: 'blur(2px)'
                              }}>
                                <Typography variant="caption" sx={{ fontWeight: 'bold' }}>
                                  {displayRole} • Step {index + 1}
                                </Typography>
                              </Box>
                            </Box>
                            
                            <Box sx={{ mt: 1.5, p: 1, bgcolor: 'rgba(255, 255, 255, 0.3)', borderRadius: 2 }}>
                              <Stack direction="row" alignItems="center" spacing={1} justifyContent="center" sx={{ mb: 1 }}>
                                <Avatar sx={{ 
                                  width: 24,
                                  height: 24,
                                  background: `linear-gradient(45deg, ${getRoleColor(displayRole)}, ${alpha(getRoleColor(displayRole), 0.8)})`
                                }}>
                                  <Typography variant="caption" sx={{ color: 'white', fontSize: '0.6rem' }}>
                                    {displayName.charAt(0)}
                                  </Typography>
                                </Avatar>
                                <Typography variant="caption" sx={{ color: '#1a237e', fontWeight: 'medium' }}>
                                  {displayName}
                                </Typography>
                              </Stack>
                              
                              <Typography variant="caption" sx={{ 
                                color: '#1976d2', 
                                display: 'block', 
                                fontSize: '0.7rem',
                                fontWeight: 'bold',
                                mb: 0.5
                              }}>
                                {isTransfer ? `→ To: ${recipientName}` : status}
                              </Typography>
                              
                              <Stack direction="row" alignItems="center" spacing={0.5} justifyContent="center" sx={{ mb: 0.5 }}>
                                <LocationOnIcon sx={{ fontSize: '0.7rem', color: '#1976d2' }} />
                                <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.65rem' }}>
                                  {fromLocation}
                                </Typography>
                                {toLocation && toLocation !== fromLocation && (
                                  <>
                                    <ArrowForwardIcon sx={{ fontSize: '0.7rem', color: '#1976d2' }} />
                                    <Typography variant="caption" sx={{ color: '#1976d2', fontSize: '0.65rem' }}>
                                      {toLocation}
                                    </Typography>
                                  </>
                                )}
                              </Stack>
                              
                              <Chip 
                                label={status}
                                size="small"
                                sx={{ 
                                  mt: 0.5,
                                  fontSize: '0.6rem',
                                  height: '20px',
                                  ...getStatusChipStyle(status)
                                }}
                              />
                            </Box>
                          </Box>
                        </Box>
                      </Grid>
                    </Grid>
                  </GlassicCard>
                </Box>
              );
            })}
          </Box>
          
          <Box sx={{ mt: 3, textAlign: 'center' }}>
            <Chip 
              icon={<SecurityIcon />}
              label="Real blockchain data showing actual transfers"
              color="primary"
              variant="outlined"
              sx={{ 
                fontWeight: 'medium',
                background: 'rgba(25, 118, 210, 0.1)',
                borderColor: 'rgba(25, 118, 210, 0.3)',
                color: '#1976d2',
                backdropFilter: 'blur(5px)'
              }}
            />
            <Typography variant="caption" sx={{ color: 'text.secondary', mt: 1, display: 'block' }}>
              Showing {supplyChainData.length} verified blockchain events with real agent names
            </Typography>
          </Box>
        </CardContent>
      </GlassicCard>
    </Box>
  );
};

// Helper function to convert role number to string
const getRoleFromNumber = (roleNumber) => {
  switch (roleNumber) {
    case 0: return 'Unknown';
    case 1: return 'Manufacturer';
    case 2: return 'Supplier';
    case 3: return 'Retailer';
    case 255: return 'Admin';
    default: return `Role ${roleNumber}`;
  }
};

// QR File Scanner Component
const QRFileScanner = ({ scanning, setScanning, setProductId, verifyProduct, setError }) => {
  const fileInputRef = useRef(null);

  const handleFileSelect = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      const QrScanner = (await import('qr-scanner')).default;
      const result = await QrScanner.scanImage(file, {
        returnDetailedScanResult: true
      });

      if (result && result.data) {
        const extractedId = extractProductIdFromQR(result.data);
        console.log('QR Scanned Data:', result.data);
        console.log('Extracted Product ID:', extractedId);
        
        if (extractedId) {
          setProductId(extractedId);
          setScanning(false);
          verifyProduct(extractedId);
        } else {
          setError('Could not extract product ID from QR code. Please enter manually.');
        }
      } else {
        setError('No QR code found in the image');
      }
    } catch (error) {
      console.error('Error scanning QR:', error);
      setError('Failed to scan QR code. Please make sure the image contains a valid QR code.');
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const extractProductIdFromQR = (qrData) => {
    console.log('Raw QR data:', qrData);
    
    try {
      const jsonData = JSON.parse(qrData);
      console.log('Parsed as JSON:', jsonData);
      
      if (jsonData.productId) {
        return jsonData.productId.toString().trim();
      }
      if (jsonData.id) {
        return jsonData.id.toString().trim();
      }
      if (jsonData.productID) {
        return jsonData.productID.toString().trim();
      }
      if (jsonData.product_id) {
        return jsonData.product_id.toString().trim();
      }
    } catch (e) {
      console.log('Not a JSON, trying text patterns...');
    }
    
    const patterns = [
      /"productId"\s*:\s*"([^"]+)"/,
      /"id"\s*:\s*"([^"]+)"/,
      /"productID"\s*:\s*"([^"]+)"/,
      /"product_id"\s*:\s*"([^"]+)"/,
      /product[_-]?id[:\s]*([a-zA-Z0-9\-_]+)/i,
      /product[_-]?id[:\s]*([a-zA-Z0-9\-_]{8,})/i,
      /id[:\s]*([a-zA-Z0-9\-_]{8,})/i,
      /([A-Z]{3,4}-\d{4}-\d{3,5}-[A-Z0-9]+)/,
      /([A-Z]{2,5}\d{6,10})/,
      /([a-f0-9]{64})/i,
      /([a-zA-Z0-9\-_]{10,50})/
    ];

    for (const pattern of patterns) {
      const match = qrData.match(pattern);
      if (match && match[1]) {
        const extracted = match[1].trim();
        console.log('Pattern matched:', pattern.toString(), 'Extracted:', extracted);
        return extracted;
      }
    }

    const trimmedData = qrData.trim();
    if (trimmedData.length >= 8 && trimmedData.length <= 64 && 
        /^[a-zA-Z0-9\-_]+$/.test(trimmedData)) {
      console.log('Using raw trimmed data as ID:', trimmedData);
      return trimmedData;
    }

    console.log('No product ID found in QR data');
    return null;
  };

  if (!scanning) return null;

  return (
    <Dialog 
      open={scanning} 
      onClose={() => setScanning(false)} 
      maxWidth="sm" 
      fullWidth
      PaperProps={{
        sx: {
          background: 'rgba(255, 255, 255, 0.85)',
          backdropFilter: 'blur(20px)',
          borderRadius: 3,
          border: '1px solid rgba(255, 255, 255, 0.3)',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)'
        }
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <QrCodeScannerIcon sx={{ color: '#1976d2' }} />
          <Typography variant="h6" sx={{ color: '#1a237e', fontWeight: 'bold' }}>
            Scan Product QR Code
          </Typography>
        </Stack>
      </DialogTitle>
      <DialogContent>
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Box
            sx={{
              width: '100%',
              maxWidth: 300,
              height: 300,
              border: '2px dashed rgba(25, 118, 210, 0.5)',
              borderRadius: 2,
              mx: 'auto',
              mb: 3,
              position: 'relative',
              background: 'rgba(255, 255, 255, 0.3)',
              backdropFilter: 'blur(5px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              '&:hover': {
                borderColor: '#1976d2',
                background: 'rgba(25, 118, 210, 0.05)',
                transform: 'translateY(-2px)'
              }
            }}
            onClick={handleFileSelect}
          >
            <QrCodeScannerIcon sx={{ fontSize: 80, color: 'rgba(25, 118, 210, 0.3)', mb: 2 }} />
            <Typography variant="h6" sx={{ color: '#1a237e', mb: 1 }}>
              Upload QR Code Image
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center', px: 2 }}>
              Click here or drag and drop an image containing the QR code
            </Typography>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              style={{ display: 'none' }}
            />
          </Box>
          
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
            Take a photo of the QR code or select an image file
          </Typography>
          
          <Box sx={{ 
            p: 2, 
            background: 'rgba(25, 118, 210, 0.05)', 
            borderRadius: 2,
            border: '1px solid rgba(25, 118, 210, 0.1)'
          }}>
            <Typography variant="caption" sx={{ color: '#1976d2', fontWeight: 'medium', display: 'block' }}>
              💡 Tips for better scanning:
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
              • Ensure good lighting
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
              • Keep the QR code centered
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
              • Avoid glare and shadows
            </Typography>
          </Box>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button 
          onClick={() => setScanning(false)} 
          startIcon={<CloseIcon />}
          sx={{ 
            color: '#1976d2',
            '&:hover': {
              background: 'rgba(25, 118, 210, 0.04)'
            }
          }}
        >
          Cancel
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// Company List Component
const CompanyList = ({ companies, onSelect, getRoleColor, getRoleIcon }) => {
  if (companies.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <BusinessIcon sx={{ fontSize: 48, color: 'rgba(25, 118, 210, 0.2)', mb: 1 }} />
        <Typography sx={{ color: 'text.secondary' }}>No companies found matching your search</Typography>
      </Box>
    );
  }

  return (
    <Grid container spacing={2}>
      {companies.map((company, index) => (
        <Grid item xs={12} key={company.id || company._id || index}>
          <GlassicCard>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={2}>
                <Avatar sx={{ 
                  background: `linear-gradient(45deg, ${getRoleColor(company.role)}, ${alpha(getRoleColor(company.role), 0.8)})`,
                  boxShadow: '0 3px 10px rgba(0,0,0,0.1)'
                }}>
                  {getRoleIcon(company.role)}
                </Avatar>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h6" sx={{ color: '#1a237e' }}>{company.companyName || company.name}</Typography>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Chip 
                      label={company.role} 
                      size="small" 
                      sx={{ 
                        background: `linear-gradient(45deg, ${getRoleColor(company.role)}, ${alpha(getRoleColor(company.role), 0.8)})`,
                        color: 'white',
                        fontWeight: 'medium'
                      }}
                    />
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      {company.location}
                    </Typography>
                  </Stack>
                  {company.exampleProductId && (
                    <Typography variant="body2" sx={{ mt: 1, fontFamily: 'monospace', color: '#1976d2' }}>
                      Example ID: {company.exampleProductId}
                    </Typography>
                  )}
                </Box>
                {company.exampleProductId && (
                  <Button 
                    variant="outlined" 
                    onClick={() => onSelect(company)}
                    startIcon={<FingerprintIcon />}
                    sx={{ 
                      borderColor: '#1976d2',
                      color: '#1976d2',
                      '&:hover': {
                        borderColor: '#1565c0',
                        background: 'rgba(25, 118, 210, 0.04)'
                      }
                    }}
                  >
                    Use This ID
                  </Button>
                )}
              </Stack>
            </CardContent>
          </GlassicCard>
        </Grid>
      ))}
    </Grid>
  );
};

// Company Selection Dialog Component
const CompanySelectionDialog = ({ 
  companyDialogOpen, 
  setCompanyDialogOpen, 
  verifiedCompanies, 
  searchTerm, 
  setSearchTerm, 
  selectedTab, 
  setSelectedTab, 
  handleCompanySelect,
  getRoleColor,
  getRoleIcon
}) => {
  const filteredCompanies = useMemo(() => 
    verifiedCompanies.filter(company =>
      company.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      company.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      company.role?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      company.location?.toLowerCase().includes(searchTerm.toLowerCase())
    ), [verifiedCompanies, searchTerm]
  );

  const manufacturers = useMemo(() => 
    filteredCompanies.filter(c => c.role === 'Manufacturer'), 
    [filteredCompanies]
  );
  const suppliers = useMemo(() => 
    filteredCompanies.filter(c => c.role === 'Supplier'), 
    [filteredCompanies]
  );
  const retailers = useMemo(() => 
    filteredCompanies.filter(c => c.role === 'Retailer'), 
    [filteredCompanies]
  );

  return (
    <Dialog 
      open={companyDialogOpen} 
      onClose={() => setCompanyDialogOpen(false)} 
      maxWidth="lg" 
      fullWidth
      PaperProps={{
        sx: {
          background: 'rgba(255, 255, 255, 0.85)',
          backdropFilter: 'blur(20px)',
          borderRadius: 3,
          border: '1px solid rgba(255, 255, 255, 0.3)',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
          overflow: 'hidden'
        }
      }}
    >
      
      <DialogTitle sx={{ pb: 1 }}>
        <Typography variant="h5" gutterBottom fontWeight="bold" sx={{ color: '#1a237e' }}>
          Verified Supply Chain Partners
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Select a company to use their example product ID for testing
        </Typography>
      </DialogTitle>
      
      <DialogContent>
        <TextField
          fullWidth
          label="Search companies by name, role, or location..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{ mb: 3 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: '#1976d2' }} />
              </InputAdornment>
            ),
            sx: {
              color: '#1a237e',
              background: 'rgba(255, 255, 255, 0.7)',
              borderRadius: 2,
              backdropFilter: 'blur(5px)',
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: 'rgba(255, 255, 255, 0.3)'
              },
              '&:hover .MuiOutlinedInput-notchedOutline': {
                borderColor: '#1976d2'
              }
            }
          }}
          InputLabelProps={{
            sx: { color: 'text.secondary' }
          }}
        />

        <Tabs 
          value={selectedTab} 
          onChange={(e, newValue) => setSelectedTab(newValue)} 
          sx={{ mb: 2 }}
          TabIndicatorProps={{
            style: { backgroundColor: '#1976d2' }
          }}
          textColor="inherit"
        >
          <Tab label={`Manufacturers (${manufacturers.length})`} sx={{ color: 'text.primary' }} />
          <Tab label={`Suppliers (${suppliers.length})`} sx={{ color: 'text.primary' }} />
          <Tab label={`Retailers (${retailers.length})`} sx={{ color: 'text.primary' }} />
        </Tabs>

        <Box sx={{ mt: 2, maxHeight: 400, overflow: 'auto' }}>
          {selectedTab === 0 && (
            <CompanyList 
              companies={manufacturers} 
              onSelect={handleCompanySelect}
              getRoleColor={getRoleColor}
              getRoleIcon={getRoleIcon}
            />
          )}
          {selectedTab === 1 && (
            <CompanyList 
              companies={suppliers} 
              onSelect={handleCompanySelect}
              getRoleColor={getRoleColor}
              getRoleIcon={getRoleIcon}
            />
          )}
          {selectedTab === 2 && (
            <CompanyList 
              companies={retailers} 
              onSelect={handleCompanySelect}
              getRoleColor={getRoleColor}
              getRoleIcon={getRoleIcon}
            />
          )}
        </Box>

        {verifiedCompanies.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <BusinessIcon sx={{ fontSize: 48, color: 'rgba(25, 118, 210, 0.2)', mb: 2 }} />
            <Typography variant="h6" sx={{ color: 'text.secondary' }}>
              No Verified Companies Found
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.disabled' }}>
              Connect to your blockchain network to see verified companies
            </Typography>
          </Box>
        )}
      </DialogContent>
      
      <DialogActions>
        <Button 
          onClick={() => setCompanyDialogOpen(false)}
          sx={{ 
            color: '#1976d2',
            '&:hover': {
              background: 'rgba(25, 118, 210, 0.04)'
            }
          }}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// ==================== NEW: Send Notification to Admin ====================
const sendVerificationNotificationToAdmin = async (verificationData) => {
  try {
    const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
    
    const notificationData = {
      type: 'PRODUCT_VERIFICATION',
      productId: verificationData.productId,
      productName: verificationData.productName,
      manufacturerName: verificationData.manufacturerName,
      isVerified: verificationData.isVerified,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      ipAddress: 'detected-from-server', // Server will get real IP
      verificationMethod: verificationData.verificationMethod || 'Consumer Verification',
      status: verificationData.isVerified ? 'AUTHENTIC' : 'SUSPECTED_FAKE',
      blockchainNetwork: verificationData.blockchain || 'Local',
      walletConnected: verificationData.walletConnected || false,
      movementCount: verificationData.movementCount || 0,
      currentStatus: verificationData.currentStatus || 'Unknown'
    };

    // Send to backend
    const response = await axios.post(`${API_URL}/api/consumer/verification-notification`, notificationData, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 5000
    });

    console.log('✅ Notification sent to admin:', response.data);
    return true;
    
  } catch (error) {
    console.error('❌ Failed to send notification:', error);
    // Don't fail the verification if notification fails
    return false;
  }
};

// ==================== NEW: WebSocket/SSE Connection for Live Updates ====================
const useWebSocketConnection = (onNotificationSent) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
    
    console.log('🔌 Initializing WebSocket connection to:', API_URL);
    
    // Use Socket.IO client
    const newSocket = io(API_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    });

    newSocket.on('connect', () => {
      console.log('✅ WebSocket connected');
      setConnected(true);
    });

    newSocket.on('NOTIFICATION_RECEIVED', (data) => {
      console.log('📬 Backend confirmed notification:', data);
      if (onNotificationSent) {
        onNotificationSent(data);
      }
    });

    newSocket.on('notification-sent', (data) => {
      console.log('✅ Notification sent to admin:', data);
      if (onNotificationSent) {
        onNotificationSent(data);
      }
    });

    newSocket.on('connect_error', (error) => {
      console.error('❌ WebSocket connection error:', error);
      setConnected(false);
    });

    newSocket.on('disconnect', () => {
      console.log('🔌 WebSocket disconnected');
      setConnected(false);
    });

    setSocket(newSocket);
    
    return () => {
      if (newSocket) {
        newSocket.disconnect();
      }
    };
  }, [onNotificationSent]);

  const sendNotification = (data) => {
    if (socket && socket.connected) {
      console.log('📤 Sending real-time notification:', {
        productId: data.productId,
        productName: data.productName
      });
      
      socket.emit('PRODUCT_VERIFICATION', data);
      return true;
    } else {
      console.warn('⚠️ WebSocket not connected, will use HTTP fallback');
      return false;
    }
  };

  return { connected: socket?.connected || false, sendNotification };
};
// Main Component
const BlockchainProductVerifier = () => {
  const [productId, setProductId] = useState('');
  const [verificationResult, setVerificationResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [provider, setProvider] = useState(null);
  const [contract, setContract] = useState(null);
  const [networkInfo, setNetworkInfo] = useState(null);
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [connectLoading, setConnectLoading] = useState(false);
  const [notificationSent, setNotificationSent] = useState(false);
  const [notificationSnackbar, setNotificationSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info'
  });

  // Add these new state variables for companies feature
  const [verifiedCompanies, setVerifiedCompanies] = useState([]);
  const [companyDialogOpen, setCompanyDialogOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [companiesLoading, setCompaniesLoading] = useState(false);

  const isMobile = useMediaQuery('(max-width:600px)');

  // ==================== NEW: WebSocket Connection ====================
  const handleNotificationSent = useCallback((data) => {
    console.log('📢 Notification confirmed by admin:', data);
    setNotificationSent(true);
    setNotificationSnackbar({
      open: true,
      message: '📢 Admin notified about this verification',
      severity: 'success'
    });
  }, []);

  const { connected: wsConnected, sendNotification: sendWsNotification } = 
    useWebSocketConnection(handleNotificationSent);

  const CONTRACT_ADDRESSES = {
    '1337': '0x106Af57BF185c34295E6d86BA5d75b271f187909',
  };

  const RPC_URLS = {
    '1337': 'http://localhost:7545',
  };

  const DEFAULT_CONTRACT_ADDRESS = '0x106Af57BF185c34295E6d86BA5d75b271f187909';

  // Utility functions
  const getRoleColor = useCallback((role) => {
    switch (role?.toLowerCase()) {
      case 'manufacturer': return '#1976d2';
      case 'supplier': return '#2e7d32';
      case 'retailer': return '#9c27b0';
      case 'admin': return '#ff9800';
      case 'warehouse': return '#2196f3';
      case 'logistics': return '#ff9800';
      default: return '#1976d2';
    }
  }, []);

  const getRoleIcon = useCallback((role) => {
    switch (role?.toLowerCase()) {
      case 'manufacturer': return <FactoryIcon />;
      case 'supplier': return <WarehouseIcon />;
      case 'retailer': return <StoreIcon />;
      case 'admin': return <SecurityIcon />;
      case 'warehouse': return <WarehouseIcon />;
      case 'logistics': return <LocalShipping />;
      default: return <BusinessIcon />;
    }
  }, []);

  const getJourneyImage = useCallback((index) => {
    const images = [veriImage, veri1Image, techPattern, bgCircuit];
    return images[index % images.length];
  }, []);

  const copyToClipboard = useCallback((text) => {
    navigator.clipboard.writeText(text);
  }, []);

  const formatTimelineDate = useCallback((timestamp) => {
    try {
      if (!timestamp) return 'N/A';
      const date = new Date(timestamp * 1000);
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return 'N/A';
    }
  }, []);

  const speakNotification = useCallback((text) => {
    if (!voiceEnabled) return;
    
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      
      const speech = new SpeechSynthesisUtterance(text);
      speech.volume = 1;
      speech.rate = 0.9;
      speech.pitch = 1;
      
      setTimeout(() => {
        window.speechSynthesis.speak(speech);
      }, 100);
    }
  }, [voiceEnabled]);

  // ==================== NEW: Send Verification Notification ====================
  const sendVerificationNotification = useCallback(async (verificationResult) => {
    try {
      setNotificationSent(false);
      
      const notificationData = {
        productId: verificationResult.productId,
        productName: verificationResult.productName,
        manufacturerName: verificationResult.manufacturerName,
        isVerified: verificationResult.isVerified,
        verificationMethod: verificationResult.verificationMethod,
        blockchain: verificationResult.blockchain,
        walletConnected: walletConnected,
        movementCount: verificationResult.movementCount,
        currentStatus: verificationResult.currentStatus,
        timestamp: new Date().toISOString()
      };

      // Try WebSocket first
      let wsSuccess = false;
      if (wsConnected) {
        wsSuccess = sendWsNotification(notificationData);
      }

      // Also send HTTP notification
      const httpSuccess = await sendVerificationNotificationToAdmin(notificationData);

      if (wsSuccess || httpSuccess) {
        console.log('✅ Verification notification sent successfully');
        setNotificationSnackbar({
          open: true,
          message: '📢 Admin dashboard updated with this verification',
          severity: 'success'
        });
      } else {
        console.log('⚠️ Could not send notification (offline mode)');
        setNotificationSnackbar({
          open: true,
          message: '⚠️ Working in offline mode - Admin will see this later',
          severity: 'warning'
        });
      }
      
      setNotificationSent(true);
      
    } catch (error) {
      console.error('❌ Error sending notification:', error);
      // Don't show error to user, just log it
    }
  }, [wsConnected, sendWsNotification, walletConnected]);

  // Connect wallet function
  const connectWallet = useCallback(async () => {
    try {
      setConnectLoading(true);
      setError('');

      if (!window.ethereum) {
        throw new Error('Please install MetaMask to connect wallet');
      }

      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts'
      });

      const account = accounts[0];
      setWalletAddress(account);
      setWalletConnected(true);

      const network = await window.ethereum.request({
        method: 'eth_chainId'
      });

      const networkId = parseInt(network, 16);
      await initializeContract(true, networkId);

      speakNotification("Wallet connected successfully");

    } catch (err) {
      console.error('Error connecting wallet:', err);
      setError(err.message || 'Failed to connect wallet');
      speakNotification("Failed to connect wallet");
    } finally {
      setConnectLoading(false);
    }
  }, [speakNotification]);

  // Initialize contract
  const initializeContract = useCallback(async (withWallet = false, networkId = null) => {
    try {
      let providerInstance;
      let currentNetworkId = networkId;

      if (withWallet && window.ethereum) {
        providerInstance = new ethers.BrowserProvider(window.ethereum);
        
        if (!currentNetworkId) {
          const network = await providerInstance.getNetwork();
          currentNetworkId = Number(network.chainId);
        }
      } else {
        if (!currentNetworkId) {
          currentNetworkId = 31337;
        }
        
        const rpcUrl = RPC_URLS[currentNetworkId];
        if (!rpcUrl) {
          providerInstance = new ethers.JsonRpcProvider('http://localhost:7545');
        } else {
          providerInstance = new ethers.JsonRpcProvider(rpcUrl);
        }
      }

      const contractAddress = CONTRACT_ADDRESSES[currentNetworkId] || DEFAULT_CONTRACT_ADDRESS;

      const contractInstance = new ethers.Contract(
        contractAddress,
        PRODUCT_TRACKER_ABI,
        providerInstance
      );

      setProvider(providerInstance);
      setContract(contractInstance);

      let networkName = 'Unknown';
      switch (currentNetworkId) {
        case 1: networkName = 'Ethereum Mainnet'; break;
        case 5: networkName = 'Goerli Testnet'; break;
        case 11155111: networkName = 'Sepolia Testnet'; break;
        case 31337: networkName = 'Local Truffle Network'; break;
        case 1337: networkName = 'Local Development'; break;
        case 80001: networkName = 'Polygon Mumbai'; break;
        default: networkName = `Network ${currentNetworkId}`;
      }

      setNetworkInfo({
        id: currentNetworkId,
        name: networkName,
        contractAddress: contractAddress,
        isReadOnly: !withWallet
      });

      return {
        provider: providerInstance,
        contract: contractInstance,
        networkInfo: { id: currentNetworkId, name: networkName }
      };

    } catch (error) {
      console.error('Error initializing contract:', error);
      setError(`Contract initialization failed: ${error.message}. Make sure Truffle is running on localhost:7545`);
      return null;
    }
  }, []);
  
  // Improved fetchAgentInfo function
  const fetchAgentInfo = useCallback(async (address, contractInstance) => {
    try {
      if (address === ethers.ZeroAddress) return 'System';
      
      try {
        const [role, name] = await contractInstance.getAgentInfo(address);
        
        if (name && name.trim() !== '') {
          return name.trim();
        }
      } catch (error) {
        console.log('Not a registered agent, trying manufacturer...');
      }
      
      try {
        const manufacturer = await contractInstance.manufacturers(address);
        if (manufacturer.name && manufacturer.name.trim() !== '') {
          return manufacturer.name.trim();
        }
      } catch (error) {
        console.log('Not a manufacturer either');
      }
      
      return `${address.slice(0, 6)}...${address.slice(-4)}`;
      
    } catch (error) {
      console.error('Error fetching agent info for', address, error);
      return `${address.slice(0, 6)}...${address.slice(-4)}`;
    }
  }, []);

  // Fix the fetchSupplyChainMovements function
  const fetchSupplyChainMovements = useCallback(async (productIdBytes, contractInstance) => {
    try {
      const movements = await contractInstance.getProductMovements(productIdBytes);
      
      console.log('🔍 Raw movements from contract:', movements);
      
      const movementsWithNames = await Promise.all(
        movements.map(async (movement) => {
          try {
            const actorName = await fetchAgentInfo(movement.actor, contractInstance);
            
            let recipientName = '';
            let recipientRoleName = 'Unknown';
            
            if (movement.to && movement.to !== ethers.ZeroAddress) {
              recipientName = await fetchAgentInfo(movement.to, contractInstance);
              recipientRoleName = getRoleFromNumber(movement.toRole || 0);
            }
            
            console.log('📦 Movement processed:', {
              actor: movement.actor,
              actorName: actorName,
              actorRole: movement.role,
              to: movement.to,
              recipientName: recipientName,
              toRole: movement.toRole,
              recipientRole: recipientRoleName,
              fromLocation: movement.fromLocation,
              toLocation: movement.toLocation,
              status: movement.status,
              timestamp: movement.timestamp
            });
            
            return {
              ...movement,
              actorName: actorName,
              recipientName: recipientName,
              recipientRole: recipientRoleName,
              role: Number(movement.role || 0),
              toRole: Number(movement.toRole || 0),
              timestamp: Number(movement.timestamp || 0),
              movementHash: movement.movementHash || '',
              fromLocation: movement.fromLocation?.toString() || 'Unknown Location',
              toLocation: movement.toLocation?.toString() || movement.fromLocation?.toString() || 'Unknown Location',
              status: movement.status?.toString() || 'Unknown Status'
            };
          } catch (error) {
            console.error('Error processing movement:', error);
            return {
              ...movement,
              actorName: `${movement.actor?.slice(0, 6)}...${movement.actor?.slice(-4)}`,
              recipientName: movement.to !== ethers.ZeroAddress ? 
                            `${movement.to?.slice(0, 6)}...${movement.to?.slice(-4)}` : '',
              recipientRole: getRoleFromNumber(movement.toRole || 0),
              role: Number(movement.role || 0),
              toRole: Number(movement.toRole || 0),
              timestamp: Number(movement.timestamp || 0),
              fromLocation: 'Unknown Location',
              toLocation: 'Unknown Location',
              status: 'Unknown Status'
            };
          }
        })
      );
      
      console.log('✅ Processed movements with names:', movementsWithNames);
      return movementsWithNames;
    } catch (error) {
      console.error('❌ Error fetching supply chain movements:', error);
      return [];
    }
  }, [fetchAgentInfo]);

  // Add this function to fetch verified companies from your backend
  const fetchVerifiedCompanies = useCallback(async () => {
    try {
      setCompaniesLoading(true);
      const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
      const response = await axios.get(`${API_URL}/api/consumer/verified-companies`, {
        timeout: 10000
      });
      
      let companies = [];
      if (response.data.companies && Array.isArray(response.data.companies)) {
        companies = response.data.companies;
      } else if (response.data.success && Array.isArray(response.data.companies)) {
        companies = response.data.companies;
      } else if (Array.isArray(response.data)) {
        companies = response.data;
      }
      
      setVerifiedCompanies(companies);
    } catch (err) {
      console.error('Failed to fetch verified companies:', err);
      const mockCompanies = [
        {
          id: 1,
          companyName: 'Sultana Manufacturing',
          name: 'Sultana Manufacturing',
          role: 'Manufacturer',
          location: 'Lahore, Pakistan',
          exampleProductId: 'PROD-2024-001-SULTANA'
        },
        {
          id: 2,
          companyName: 'Rahila Supply Co',
          name: 'Rahila Supply Co',
          role: 'Supplier',
          location: 'Islamabad, Pakistan',
          exampleProductId: 'PROD-2024-002-RAHILA'
        },
        {
          id: 3,
          companyName: 'Ali Retail Mart',
          name: 'Ali Retail Mart',
          role: 'Retailer',
          location: 'Karachi, Pakistan',
          exampleProductId: 'PROD-2024-003-ALI'
        }
      ];
      setVerifiedCompanies(mockCompanies);
    } finally {
      setCompaniesLoading(false);
    }
  }, []);

  // Add this function to handle company selection
  const handleCompanySelect = useCallback((company) => {
    if (company.exampleProductId) {
      setProductId(company.exampleProductId);
      setCompanyDialogOpen(false);
    }
  }, []);

  // ==================== UPDATED: Verify product with notification ====================
  const verifyProduct = useCallback(async (id) => {
    try {
      setError('');
      setVerificationResult(null);
      setLoading(true);
      setNotificationSent(false);

      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }

      let contractInstance = contract;
      let providerInstance = provider;
      
      if (!contractInstance || !providerInstance) {
        const initialized = await initializeContract(walletConnected);
        if (!initialized) {
          throw new Error('Failed to connect to blockchain. Make sure Truffle is running on localhost:7545');
        }
        contractInstance = initialized.contract;
        providerInstance = initialized.provider;
      }

      console.log('🔍 Verifying product:', id);
      
      const productIdBytes = ethers.keccak256(ethers.toUtf8Bytes(id));
      console.log('📝 Product ID hash:', productIdBytes);

      const productExists = await contractInstance.isProductRegistered(productIdBytes);
      console.log('✅ Product exists:', productExists);
      
      if (!productExists) {
        throw new Error('Product not found on blockchain');
      }

      let productData;
      try {
        console.log('📋 Fetching product data...');
        productData = await contractInstance.getProduct(productIdBytes);
        console.log('📦 Raw product data from blockchain:', productData);
        
        productData = {
          productName: productData[0] || 'Unknown Product',
          manufacturerName: productData[1] || 'Unknown Manufacturer',
          manufacturerAddress: productData[2] || ethers.ZeroAddress,
          productHash: productData[3] || '0x',
          ipfsCid: productData[4] || '',
          timestamp: Number(productData[5] || 0),
          isVerified: Boolean(productData[6] || false)
        };
        
        console.log('✅ Parsed product data:', productData);
      } catch (error) {
        console.error('❌ Error fetching product data:', error);
        try {
          productData = await contractInstance.verifyProduct(productIdBytes);
          console.log('✅ Product data from verifyProduct:', productData);
        } catch (verifyError) {
          console.error('❌ Both methods failed:', verifyError);
          throw new Error('Failed to fetch product details from blockchain');
        }
      }
      
      const currentStatus = await contractInstance.getProductCurrentStatus(productIdBytes);
      console.log('📊 Current status:', currentStatus);
      
      const supplyChainData = await fetchSupplyChainMovements(productIdBytes, contractInstance);
      console.log('📋 Supply chain data:', supplyChainData);
      
      const movementCount = await contractInstance.getMovementCount(productIdBytes);
      console.log('🔢 Movement count:', movementCount);

      // Format the result
      const result = {
        verified: productData.isVerified,
        productId: id,
        productName: productData.productName,
        manufacturerName: productData.manufacturerName,
        manufacturerAddress: productData.manufacturerAddress,
        productHash: productData.productHash,
        ipfsCid: productData.ipfsCid,
        timestamp: productData.timestamp,
        isVerified: productData.isVerified,
        currentStatus: currentStatus || 'Unknown',
        supplyChainData: supplyChainData,
        movementCount: Number(movementCount || 0),
        contractAddress: networkInfo?.contractAddress || DEFAULT_CONTRACT_ADDRESS,
        blockchain: networkInfo?.name || 'Ethereum',
        verificationMethod: walletConnected ? 'Wallet Connected' : 'Read-Only Verification',
        message: productData.isVerified ? 
          '✅ Your Product Is Authentic' : 
          '❌ Product is not verified (may be revoked)'
      };

      console.log('🎉 Verification result:', result);
      setVerificationResult(result);
      
      // ==================== NEW: Send notification to admin ====================
      setTimeout(() => {
        sendVerificationNotification(result);
      }, 1000);
      
      if (result.isVerified && voiceEnabled) {
        speakNotification("Your product is authentic. Below is the complete product information and supply chain history");
      }
      
    } catch (err) {
      console.error('❌ Blockchain Verification failed:', err);
      
      let errorMessage = 'Blockchain verification failed';
      
      if (err.message.includes('Product not found')) {
        errorMessage = '❌ Product NOT FOUND on blockchain network';
      } else if (err.message.includes('MetaMask')) {
        errorMessage = 'Please install MetaMask for full functionality';
      } else if (err.message.includes('localhost:8545') || err.message.includes('localhost:7545')) {
        errorMessage = 'Cannot connect to local blockchain. Make sure Truffle is running: `truffle develop` or `ganache-cli`';
      } else if (!navigator.onLine) {
        errorMessage = 'No internet connection';
      } else {
        errorMessage = err.message || errorMessage;
      }
      
      setError(errorMessage);
      
      if (voiceEnabled) {
        speakNotification("Blockchain verification failed. " + errorMessage);
      }
      
      setVerificationResult({
        verified: false,
        message: 'Blockchain verification failed',
        error: errorMessage,
        source: 'blockchain-failed'
      });
    } finally {
      setLoading(false);
    }
  }, [contract, provider, networkInfo, walletConnected, initializeContract, fetchSupplyChainMovements, speakNotification, voiceEnabled, sendVerificationNotification]);

  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    if (productId.trim()) {
      verifyProduct(productId.trim());
    } else {
      setError('Please enter a product ID');
    }
  }, [productId, verifyProduct]);

  // Initialize read-only provider on component mount
  useEffect(() => {
    const init = async () => {
      try {
        await initializeContract(false);
      } catch (error) {
        console.error('Initialization error:', error);
        setError('Failed to initialize blockchain connection. Make sure Truffle is running on localhost:8545');
      }
    };

    init();
  }, [initializeContract]);

  // Add this useEffect to fetch companies on component mount
  useEffect(() => {
    fetchVerifiedCompanies();
  }, [fetchVerifiedCompanies]);

  // Listen for wallet changes
  useEffect(() => {
    if (window.ethereum) {
      const handleAccountsChanged = (accounts) => {
        if (accounts.length === 0) {
          setWalletConnected(false);
          setWalletAddress('');
          initializeContract(false);
        } else {
          setWalletAddress(accounts[0]);
          setWalletConnected(true);
        }
      };

      const handleChainChanged = () => {
        window.location.reload();
      };

      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);

      return () => {
        if (window.ethereum.removeListener) {
          window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
          window.ethereum.removeListener('chainChanged', handleChainChanged);
        }
      };
    }
  }, [initializeContract]);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return (
    <Box sx={{ 
      minHeight: '100vh',
      py: 4,
      position: 'relative',
      overflow: 'hidden',
      background: 'linear-gradient(135deg, rgba(245, 247, 250, 0.95) 0%, rgba(235, 240, 255, 0.95) 100%)',
      backdropFilter: 'blur(10px)',
      '&::before': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundImage: `
          url(${bgMain}),
          linear-gradient(135deg, rgba(25, 118, 210, 0.05) 0%, transparent 50%),
          linear-gradient(45deg, transparent 60%, rgba(156, 39, 176, 0.05) 100%)
        `,
        backgroundSize: 'cover, auto, auto',
        backgroundBlendMode: 'overlay',
        opacity: 0.3,
        zIndex: 0
      },
      '&::after': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'linear-gradient(45deg, transparent 45%, rgba(100, 255, 218, 0.02) 50%, transparent 55%)',
        backgroundSize: '300px 300px',
        opacity: 0.1,
        zIndex: 0
      }
    }}>
      {/* Animated floating elements */}
      <Box sx={{
        position: 'absolute',
        top: '10%',
        left: '5%',
        width: 200,
        height: 200,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(25, 118, 210, 0.03) 0%, transparent 70%)',
        animation: 'float 25s infinite ease-in-out',
        zIndex: 0
      }} />
      
      <Box sx={{
        position: 'absolute',
        bottom: '20%',
        right: '10%',
        width: 300,
        height: 300,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(156, 39, 176, 0.02) 0%, transparent 70%)',
        animation: 'float 30s infinite ease-in-out reverse',
        zIndex: 0
      }} />

      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <Box sx={{ 
          textAlign: 'center', 
          mb: 6,
          position: 'relative'
        }}>
          <GlassicCard sx={{ 
            display: 'inline-block', 
            px: 4, 
            py: 2,
            mb: 3,
            border: '1px solid rgba(255, 255, 255, 0.4)',
            boxShadow: `
              0 8px 32px rgba(0, 0, 0, 0.1),
              inset 0 1px 1px rgba(255, 255, 255, 0.8)
            `
          }}>
            <Box sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              gap: 2
            }}>
              <Box sx={{
                width: 60,
                height: 60,
                borderRadius: '50%',
                overflow: 'hidden',
                border: '2px solid rgba(25, 118, 210, 0.5)',
                boxShadow: '0 4px 12px rgba(25, 118, 210, 0.2)',
                background: 'rgba(255, 255, 255, 0.7)',
                backdropFilter: 'blur(5px)'
              }}>
                <img 
                  src={logoImage} 
                  alt="Authix Logo" 
                  style={{ 
                    width: '100%', 
                    height: '100%',
                    objectFit: 'cover'
                  }}
                />
              </Box>
              <Box>
                <Typography variant="h2" sx={{ 
                  fontWeight: 'bold', 
                  background: 'linear-gradient(45deg, #1976d2, #1565c0)',
                  backgroundClip: 'text',
                  textFillColor: 'transparent',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  fontSize: isMobile ? '2.2rem' : '3rem',
                }}>
                  Authix
                </Typography>
                <Typography variant="h5" sx={{ 
                  fontWeight: '600', 
                  mb: 1,
                  fontSize: isMobile ? '1.2rem' : '1.5rem',
                  color: '#1a237e'
                }}>
                 Product Authenticity Verifier
                </Typography>
              </Box>
            </Box>
          </GlassicCard>
          
          <Typography variant="h6" sx={{ 
            maxWidth: 600, 
            mx: 'auto', 
            lineHeight: 1.6,
            fontSize: isMobile ? '0.9rem' : '1rem',
            color: '#1a237e',
            fontWeight: 500
          }}>
            Instantly verify whether a product is original or fake.
          </Typography>

          {networkInfo && (
            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Chip 
                label={`Connected to ${networkInfo.name}`}
                color="primary"
                size="small"
                sx={{ 
                  background: 'rgba(25, 118, 210, 0.15)',
                  color: '#1976d2',
                  fontWeight: 'medium',
                  border: '1px solid rgba(25, 118, 210, 0.3)',
                  backdropFilter: 'blur(5px)'
                }}
              />
              {walletConnected ? (
                <Chip 
                  icon={<AccountBalanceWalletIcon />}
                  label={`${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`}
                  color="success"
                  size="small"
                  onDelete={() => {
                    setWalletConnected(false);
                    setWalletAddress('');
                    initializeContract(false);
                  }}
                  deleteIcon={<CloseIcon />}
                  sx={{ 
                    background: 'rgba(76, 175, 80, 0.15)',
                    color: '#2e7d32',
                    fontWeight: 'medium',
                    border: '1px solid rgba(76, 175, 80, 0.3)',
                    backdropFilter: 'blur(5px)'
                  }}
                />
              ) : (
                <Chip 
                  icon={<SmartToyIcon />}
                  label="Read-Only Mode"
                  color="warning"
                  size="small"
                  sx={{ 
                    background: 'rgba(255, 193, 7, 0.15)',
                    color: '#ff9800',
                    fontWeight: 'medium',
                    border: '1px solid rgba(255, 193, 7, 0.3)',
                    backdropFilter: 'blur(5px)'
                  }}
                />
              )}
              <Chip 
                icon={<CheckCircle />}
                label="ProductTracker v1.0"
                color="info"
                size="small"
                sx={{ 
                  background: 'rgba(33, 150, 243, 0.15)',
                  color: '#2196f3',
                  fontWeight: 'medium',
                  border: '1px solid rgba(33, 150, 243, 0.3)',
                  backdropFilter: 'blur(5px)'
                }}
              />
              {/* ==================== NEW: Live Notification Status ==================== */}
              {wsConnected && (
                <Chip 
                  icon={<NotificationsActiveIcon />}
                  label="Live Admin Notifications"
                  color="success"
                  size="small"
                  sx={{ 
                    background: 'rgba(76, 175, 80, 0.15)',
                    color: '#2e7d32',
                    fontWeight: 'medium',
                    border: '1px solid rgba(76, 175, 80, 0.3)',
                    backdropFilter: 'blur(5px)',
                    animation: 'pulse 2s infinite'
                  }}
                />
              )}
            </Box>
          )}
        </Box>

        {/* Wallet Connect & Voice Control */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2, flexWrap: 'wrap', gap: 2 }}>
          {!walletConnected && (
            <GlassicCard sx={{ px: 2, py: 1, display: 'inline-flex' }}>
              <Button
                variant="contained"
                startIcon={<AccountBalanceWalletIcon />}
                onClick={connectWallet}
                disabled={connectLoading || !window.ethereum}
                sx={{ 
                  background: 'linear-gradient(45deg, #1976d2, #1565c0)',
                  fontWeight: 'bold',
                  borderRadius: 2,
                  boxShadow: '0 4px 15px rgba(25, 118, 210, 0.3)',
                  '&:hover': {
                    background: 'linear-gradient(45deg, #1565c0, #0d47a1)',
                    boxShadow: '0 6px 20px rgba(25, 118, 210, 0.4)'
                  },
                  '&.Mui-disabled': {
                    background: 'rgba(0, 0, 0, 0.12)',
                    color: 'rgba(0, 0, 0, 0.26)'
                  }
                }}
              >
                {connectLoading ? 'Connecting...' : 
                 !window.ethereum ? 'Install MetaMask' : 'Connect Wallet'}
              </Button>
            </GlassicCard>
          )}

          <GlassicCard sx={{ px: 2, py: 1, display: 'inline-flex' }}>
            <Tooltip title={voiceEnabled ? "Voice notifications enabled" : "Voice notifications disabled"}>
              <Chip
                icon={voiceEnabled ? <VolumeUpIcon /> : <VolumeOffIcon />}
                label={voiceEnabled ? "Voice ON" : "Voice OFF"}
                onClick={() => setVoiceEnabled(!voiceEnabled)}
                sx={{ 
                  fontWeight: 'medium',
                  background: voiceEnabled ? 'rgba(25, 118, 210, 0.15)' : 'rgba(158, 158, 158, 0.15)',
                  color: voiceEnabled ? '#1976d2' : '#757575',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  backdropFilter: 'blur(5px)',
                  '&:hover': {
                    background: voiceEnabled ? 'rgba(25, 118, 210, 0.2)' : 'rgba(158, 158, 158, 0.2)'
                  }
                }}
              />
            </Tooltip>
          </GlassicCard>
        </Box>

        {/* Main Content Grid */}
        <Grid container spacing={4}>
          {/* Left Column - Verification Form */}
          <Grid item xs={12} md={7}>
            <GlassicCard sx={{ height: '100%' }}>
              <CardContent sx={{ p: isMobile ? 3 : 4 }}>
                <Typography variant="h5" gutterBottom sx={{ 
                  fontWeight: '600', 
                  mb: 3, 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: 1,
                  color: '#1a237e'
                }}>
                  <VerifiedUserIcon sx={{ color: '#1976d2' }} />
                 Verify product 
                </Typography>

                {!window.ethereum && (
                  <Alert 
                    severity="info" 
                    sx={{ 
                      mb: 3,
                      borderRadius: 2,
                      background: 'rgba(33, 150, 243, 0.1)',
                      border: '1px solid rgba(33, 150, 243, 0.2)',
                      backdropFilter: 'blur(5px)'
                    }}
                    action={
                      <Button 
                        color="inherit" 
                        size="small"
                        href="https://metamask.io/download/"
                        target="_blank"
                        sx={{ color: '#1976d2', fontWeight: 'medium' }}
                      >
                        Install MetaMask
                      </Button>
                    }
                  >
                    Install MetaMask for wallet connection (not required for verification)
                  </Alert>
                )}

                <form onSubmit={handleSubmit}>
                  <Stack spacing={3}>
                    <TextField
                      fullWidth
                      label="Enter Product ID (String)"
                      value={productId}
                      onChange={(e) => setProductId(e.target.value)}
                      placeholder="Example: PROD-2024-001-ABC123XYZ"
                      helperText="Enter the original product ID string (not hashed)"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <FingerprintIcon sx={{ color: '#1976d2' }} />
                          </InputAdornment>
                        ),
                        sx: {
                          color: '#1a237e',
                          background: 'rgba(255, 255, 255, 0.7)',
                          borderRadius: 2,
                          backdropFilter: 'blur(5px)',
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'rgba(255, 255, 255, 0.3)'
                          },
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#1976d2'
                          },
                          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#1976d2',
                            borderWidth: '2px'
                          }
                        }
                      }}
                      InputLabelProps={{
                        sx: { color: 'text.secondary' }
                      }}
                      disabled={loading}
                    />

                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                      <Button
                        type="submit"
                        variant="contained"
                        size="large"
                        disabled={loading || !productId.trim()}
                        sx={{ 
                          flex: 1,
                          py: 1.5,
                          background: 'linear-gradient(45deg, #1976d2, #1565c0)',
                          fontWeight: 'bold',
                          borderRadius: 2,
                          boxShadow: '0 4px 15px rgba(25, 118, 210, 0.3)',
                          '&:hover': {
                            background: 'linear-gradient(45deg, #1565c0, #0d47a1)',
                            boxShadow: '0 6px 20px rgba(25, 118, 210, 0.4)'
                          },
                          '&.Mui-disabled': {
                            background: 'rgba(0, 0, 0, 0.12)',
                            color: 'rgba(0, 0, 0, 0.26)'
                          }
                        }}
                      >
                        {loading ? <CircularProgress size={24} sx={{ color: '#ffffff' }} /> : 'VERIFY'}
                      </Button>
                      
                      <Button
                        variant="outlined"
                        size="large"
                        onClick={() => setScanning(true)}
                        startIcon={<CameraAltIcon />}
                        sx={{ 
                          flex: 1, 
                          py: 1.5, 
                          fontWeight: 'medium',
                          borderRadius: 2,
                          borderColor: '#1976d2',
                          color: '#1976d2',
                          background: 'rgba(255, 255, 255, 0.5)',
                          backdropFilter: 'blur(5px)',
                          '&:hover': {
                            borderColor: '#1565c0',
                            background: 'rgba(25, 118, 210, 0.1)',
                            boxShadow: '0 4px 15px rgba(25, 118, 210, 0.1)'
                          }
                        }}
                      >
                        Scan QR Code
                      </Button>
                    </Stack>

                    {/* ADDED: Browse Verified Companies Button */}
                    <Button
                      variant="text"
                      onClick={() => setCompanyDialogOpen(true)}
                      startIcon={<BusinessIcon />}
                      sx={{ 
                        color: '#1976d2',
                        '&:hover': {
                          background: 'rgba(25, 118, 210, 0.04)'
                        }
                      }}
                      disabled={companiesLoading}
                    >
                      {companiesLoading ? 'Loading Companies...' : `Browse Verified Companies (${verifiedCompanies.length})`}
                    </Button>

                    <Box sx={{ 
                      p: 2, 
                      background: 'rgba(25, 118, 210, 0.05)', 
                      borderRadius: 2, 
                      border: '1px solid rgba(255, 255, 255, 0.3)',
                      backdropFilter: 'blur(5px)'
                    }}>
                      <Typography variant="caption" sx={{ color: '#1976d2', fontWeight: 'medium' }}>
                        ℹ️ How it works:
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}>
                        1. Your product ID string is hashed to bytes32
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                        2. Smart contract is queried for product details
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                        3. Supply chain history is retrieved from contract events
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#1976d2', display: 'block', mt: 0.5, fontWeight: 'medium' }}>
                        4. 📢 Admin dashboard notified in real-time
                      </Typography>
                    </Box>
                  </Stack>
                </form>

                {error && (
                  <Fade in={!!error}>
                    <Alert 
                      severity="error" 
                      sx={{ 
                        mt: 2, 
                        borderRadius: 2,
                        background: 'rgba(244, 67, 54, 0.1)',
                        border: '1px solid rgba(244, 67, 54, 0.2)',
                        color: '#d32f2f',
                        backdropFilter: 'blur(5px)'
                      }} 
                      icon={<ErrorOutlineIcon />}
                      action={
                        <IconButton 
                          size="small" 
                          sx={{ color: '#d32f2f' }} 
                          onClick={() => setError('')}
                        >
                          <CloseIcon fontSize="small" />
                        </IconButton>
                      }
                    >
                      {error}
                    </Alert>
                  </Fade>
                )}
              </CardContent>
            </GlassicCard>
          </Grid>

          {/* Right Column - Visual Showcase */}
          <Grid item xs={12} md={5}>
            <GlassicCard sx={{ 
              height: '100%',
              overflow: 'hidden'
            }}>
              <Box sx={{ 
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                p: 3,
                background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.05), rgba(33, 150, 243, 0.05))'
              }}>
                <Box
                  component="img"
                  src={veriImage}
                  alt="Smart Contract Product Verification"
                  sx={{
                    width: '100%',
                    height: 'auto',
                    maxWidth: 400,
                    borderRadius: 2,
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15)',
                    border: '1px solid rgba(255, 255, 255, 0.3)'
                  }}
                />
              </Box>
              <CardContent sx={{ 
                p: 3, 
                textAlign: 'center',
                background: 'rgba(255, 255, 255, 0.7)',
                backdropFilter: 'blur(5px)'
              }}>
                <Typography variant="h5" gutterBottom fontWeight="bold" sx={{ 
                  color: '#1a237e'
                }}>
                  {walletConnected ? 'Enhanced Verification' : 'Basic Verification'}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {walletConnected 
                    ? 'Wallet connected - Full smart contract access with supply chain history'
                    : 'Read-only mode - Verify products without connecting wallet'}
                </Typography>
                <Stack direction="row" spacing={2} justifyContent="center" sx={{ mt: 2 }} flexWrap="wrap" gap={1}>
                  <Chip 
                    icon={<VerifiedUserIcon />}
                    label="Smart Contract Verified"
                    sx={{ 
                      fontWeight: 'medium',
                      background: 'rgba(76, 175, 80, 0.15)',
                      color: '#2e7d32',
                      border: '1px solid rgba(255, 255, 255, 0.3)',
                      backdropFilter: 'blur(5px)'
                    }}
                  />
                  <Chip 
                    icon={walletConnected ? <AccountBalanceWalletIcon /> : <SmartToyIcon />}
                    label={walletConnected ? "Wallet Connected" : "No Wallet Needed"}
                    color={walletConnected ? "success" : "warning"}
                    sx={{ 
                      fontWeight: 'medium',
                      background: walletConnected ? 'rgba(76, 175, 80, 0.15)' : 'rgba(255, 193, 7, 0.15)',
                      color: walletConnected ? '#2e7d32' : '#ff9800',
                      border: '1px solid rgba(255, 255, 255, 0.3)',
                      backdropFilter: 'blur(5px)'
                    }}
                  />
                  {/* ==================== NEW: Live Notification Chip ==================== */}
                  <Chip 
                    icon={<NotificationsActiveIcon />}
                    label={wsConnected ? "Live Notifications" : "Notifications Offline"}
                    color={wsConnected ? "success" : "default"}
                    sx={{ 
                      fontWeight: 'medium',
                      background: wsConnected ? 'rgba(76, 175, 80, 0.15)' : 'rgba(158, 158, 158, 0.15)',
                      color: wsConnected ? '#2e7d32' : '#757575',
                      border: '1px solid rgba(255, 255, 255, 0.3)',
                      backdropFilter: 'blur(5px)',
                      animation: wsConnected ? 'pulse 2s infinite' : 'none'
                    }}
                  />
                </Stack>
              </CardContent>
            </GlassicCard>
          </Grid>
        </Grid>

        {/* Verification Result */}
        {verificationResult && (
          <Fade in={!!verificationResult} timeout={500}>
            <Box sx={{ mt: 4 }}>
              <GlassicCard sx={{ mb: 3 }}>
                <CardContent sx={{ p: 4 }}>
                  <Grid container spacing={3} alignItems="stretch">
                    <Grid item xs={12} md={8}>
                      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
                        {verificationResult.isVerified ? (
                          <Box sx={{
                            width: 56,
                            height: 56,
                            borderRadius: '50%',
                            background: 'radial-gradient(circle, rgba(76, 175, 80, 0.15), transparent)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backdropFilter: 'blur(5px)'
                          }}>
                            <CheckCircleIcon sx={{ fontSize: 56, color: '#4caf50' }} />
                          </Box>
                        ) : (
                          <Box sx={{
                            width: 56,
                            height: 56,
                            borderRadius: '50%',
                            background: 'radial-gradient(circle, rgba(244, 67, 54, 0.15), transparent)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backdropFilter: 'blur(5px)'
                          }}>
                            <CancelIcon sx={{ fontSize: 56, color: '#f44336' }} />
                          </Box>
                        )}
                        <Box>
                          <Typography variant="h4" sx={{ 
                            color: verificationResult.isVerified ? '#4caf50' : '#f44336',
                            fontWeight: 'bold'
                          }}>
                            {verificationResult.isVerified ? '✓ Product Verified Successfully' : '✗ Product Not Verified'}
                          </Typography>
                          <Typography variant="h6" sx={{ 
                            color: verificationResult.isVerified ? '#4caf50' : '#f44336',
                            fontWeight: 'medium',
                            mt: 1,
                            opacity: 0.9
                          }}>
                            {verificationResult.isVerified ? 
                              `✅ ${verificationResult.verificationMethod}` : 
                              '❌ Product may be revoked or not verified'}
                          </Typography>
                        </Box>
                      </Stack>
                      
                      <Typography variant="body1" sx={{ 
                        color: 'text.primary', 
                        mt: 2,
                        lineHeight: 1.6
                      }}>
                        {verificationResult.message}
                      </Typography>
                      
                      {/* ==================== NEW: Notification Status ==================== */}
                      <Box sx={{ mt: 2, p: 2, background: 'rgba(25, 118, 210, 0.05)', borderRadius: 2 }}>
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <NotificationsActiveIcon sx={{ color: notificationSent ? '#4caf50' : '#ff9800' }} />
                          <Typography variant="body2" sx={{ 
                            color: notificationSent ? '#2e7d32' : '#f57c00',
                            fontWeight: 'medium'
                          }}>
                            {notificationSent 
                              ? '📢 Admin dashboard has been notified about this verification'
                              : '📢 Notifying admin dashboard...'}
                          </Typography>
                        </Stack>
                        {wsConnected && (
                          <Typography variant="caption" sx={{ 
                            color: '#1976d2', 
                            mt: 0.5,
                            display: 'block',
                            fontStyle: 'italic'
                          }}>
                            Live notifications enabled - Admin can see this verification in real-time
                          </Typography>
                        )}
                      </Box>
                      
                      <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 2 }}>
                        <VolumeUpIcon sx={{ color: '#1976d2' }} />
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                          Voice notification {voiceEnabled ? 'enabled' : 'disabled'}
                        </Typography>
                      </Stack>

                      {verificationResult.supplyChainData && verificationResult.supplyChainData.length > 0 && (
                        <Typography variant="body2" sx={{ 
                          color: '#1976d2', 
                          mt: 2,
                          fontWeight: 'medium'
                        }}>
                          📋 Found {verificationResult.supplyChainData.length} supply chain events on blockchain
                        </Typography>
                      )}
                    </Grid>
                    
                    <Grid item xs={12} md={4}>
                      <Box sx={{ 
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center'
                      }}>
                        <GlassicCard sx={{ 
                          p: 2, 
                          background: 'rgba(25, 118, 210, 0.05)', 
                          borderRadius: 2,
                          textAlign: 'center',
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'center'
                        }}>
                          <Box
                            component="img"
                            src={veri1Image}
                            alt="Smart Contract Verification Success"
                            sx={{
                              width: '100%',
                              height: 'auto',
                              maxHeight: 200,
                              borderRadius: 2,
                              objectFit: 'cover',
                              boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                              border: '1px solid rgba(255, 255, 255, 0.3)'
                            }}
                          />
                          <Typography variant="caption" sx={{ 
                            color: 'text.secondary', 
                            mt: 1, 
                            display: 'block' 
                          }}>
                            {verificationResult.verificationMethod}
                          </Typography>
                          {verificationResult.supplyChainData && (
                            <Typography variant="caption" sx={{ 
                              color: '#1976d2', 
                              mt: 0.5,
                              display: 'block',
                              fontWeight: 'medium'
                            }}>
                              {verificationResult.supplyChainData.length} supply chain events
                            </Typography>
                          )}
                          {verificationResult.ipfsCid && verificationResult.ipfsCid.trim() !== '' && (
                            <Typography variant="caption" sx={{ 
                              color: 'text.secondary', 
                              mt: 0.5,
                              display: 'block',
                              fontFamily: 'monospace',
                              fontSize: '0.7rem'
                            }}>
                              IPFS: {verificationResult.ipfsCid.slice(0, 20)}...
                            </Typography>
                          )}
                          {/* ==================== NEW: Notification Badge ==================== */}
                          {notificationSent && (
                            <Chip 
                              icon={<NotificationsActiveIcon />}
                              label="Admin Notified"
                              size="small"
                              color="success"
                              sx={{ 
                                mt: 1,
                                background: 'rgba(76, 175, 80, 0.15)',
                                color: '#2e7d32',
                                border: '1px solid rgba(76, 175, 80, 0.3)',
                                backdropFilter: 'blur(5px)',
                                fontWeight: 'medium'
                              }}
                            />
                          )}
                        </GlassicCard>
                      </Box>
                    </Grid>
                  </Grid>

                  <Divider sx={{ 
                    my: 3, 
                    borderColor: 'rgba(255, 255, 255, 0.3)' 
                  }} />

                  <ProductDetails 
                    data={verificationResult} 
                    copyToClipboard={copyToClipboard}
                    voiceEnabled={voiceEnabled}
                  />
                </CardContent>
              </GlassicCard>

              {verificationResult.supplyChainData && verificationResult.supplyChainData.length > 0 && (
                <ProfessionalSupplyChainTimeline 
                  supplyChainData={verificationResult.supplyChainData}
                  getRoleColor={getRoleColor}
                  getRoleIcon={getRoleIcon}
                  getStatusColor={getStatusColor}
                  formatTimelineDate={formatTimelineDate}
                  getJourneyImage={getJourneyImage}
                />
              )}
            </Box>
          </Fade>
        )}

        {/* Loading State */}
        {loading && (
          <GlassicCard sx={{ 
            textAlign: 'center', 
            py: 8, 
            mt: 4
          }}>
            <Box sx={{ position: 'relative', display: 'inline-block' }}>
              <CircularProgress 
                size={64} 
                sx={{ 
                  mb: 2,
                  color: '#1976d2'
                }} 
              />
              <Box
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: 'radial-gradient(circle, rgba(25, 118, 210, 0.05), transparent)',
                  borderRadius: '50%'
                }}
              />
            </Box>
            <Typography variant="h5" gutterBottom sx={{ 
              color: '#1a237e', 
              fontWeight: 'medium'
            }}>
              Querying Smart Contract...
            </Typography>
            <Typography variant="body1" sx={{ 
              color: 'text.secondary', 
              maxWidth: 500, 
              mx: 'auto', 
              lineHeight: 1.6 
            }}>
              {walletConnected 
                ? 'Reading from ProductTracker contract and fetching supply chain events...'
                : 'Reading from blockchain using read-only provider...'}
            </Typography>
          </GlassicCard>
        )}

        {/* Empty State */}
        {!verificationResult && !loading && (
          <GlassicCard sx={{ 
            textAlign: 'center', 
            py: 8, 
            mt: 4
          }}>
            <Box sx={{ position: 'relative', display: 'inline-block' }}>
              <SecurityIcon sx={{ 
                fontSize: 64, 
                color: 'rgba(25, 118, 210, 0.2)', 
                mb: 2 
              }} />
              <Box
                sx={{
                  position: 'absolute',
                  top: -20,
                  left: -20,
                  right: -20,
                  bottom: -20,
                  background: 'radial-gradient(circle, rgba(25, 118, 210, 0.05), transparent)',
                  borderRadius: '50%'
                }}
              />
            </Box>
            <Typography variant="h5" gutterBottom sx={{ 
              color: '#1a237e', 
              fontWeight: 'medium'
            }}>
              Ready for Smart Contract Verification
            </Typography>
            <Typography variant="body1" sx={{ 
              color: 'text.secondary', 
              maxWidth: 500, 
              mx: 'auto', 
              lineHeight: 1.6 
            }}>
              {walletConnected 
                ? 'Enter a product ID or scan QR code to verify directly from ProductTracker smart contract.'
                : 'Enter a product ID or scan QR code for read-only smart contract verification.'}
            </Typography>
            {!window.ethereum && (
              <Button 
                variant="outlined" 
                sx={{ mt: 3 }}
                href="https://metamask.io/download/"
                target="_blank"
                startIcon={<AccountBalanceWalletIcon />}
              >
                Install MetaMask for Wallet Connection
              </Button>
            )}
          </GlassicCard>
        )}

        <QRFileScanner 
          scanning={scanning}
          setScanning={setScanning}
          setProductId={setProductId}
          verifyProduct={verifyProduct}
          setError={setError}
        />

        <CompanySelectionDialog 
          companyDialogOpen={companyDialogOpen}
          setCompanyDialogOpen={setCompanyDialogOpen}
          verifiedCompanies={verifiedCompanies}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          selectedTab={selectedTab}
          setSelectedTab={setSelectedTab}
          handleCompanySelect={handleCompanySelect}
          getRoleColor={getRoleColor}
          getRoleIcon={getRoleIcon}
        />
        
        {/* ==================== NEW: Notification Snackbar ==================== */}
        <Snackbar
          open={notificationSnackbar.open}
          autoHideDuration={6000}
          onClose={() => setNotificationSnackbar({ ...notificationSnackbar, open: false })}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert 
            onClose={() => setNotificationSnackbar({ ...notificationSnackbar, open: false })}
            severity={notificationSnackbar.severity}
            sx={{ 
              background: notificationSnackbar.severity === 'success' 
                ? 'rgba(76, 175, 80, 0.9)' 
                : 'rgba(255, 193, 7, 0.9)',
              color: 'white',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)'
            }}
            icon={notificationSnackbar.severity === 'success' ? 
              <NotificationsActiveIcon /> : <NotificationsActiveIcon />}
          >
            <Typography variant="body2" fontWeight="medium">
              {notificationSnackbar.message}
            </Typography>
          </Alert>
        </Snackbar>
      </Container>

      {/* Global Styles for Animations */}
      <style jsx global>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
        
        body {
          background: #f5f7fa;
          color: #1a237e;
        }
        
        ::-webkit-scrollbar {
          width: 8px;
        }
        
        ::-webkit-scrollbar-track {
          background: rgba(0, 0, 0, 0.05);
          border-radius: 4px;
        }
        
        ::-webkit-scrollbar-thumb {
          background: rgba(25, 118, 210, 0.3);
          border-radius: 4px;
          border: '1px solid rgba(255, 255, 255, 0.3)';
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(25, 118, 210, 0.5);
        }
      `}</style>
    </Box>
  );
};

export default BlockchainProductVerifier;