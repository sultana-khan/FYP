import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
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
  alpha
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

// Import ethers.js v6
import { ethers } from 'ethers';

// Import QR Scanner library
import QrScanner from 'qr-scanner';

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
  // Product structure
  {
    "inputs": [
      {"internalType": "bytes32", "name": "_productId", "type": "bytes32"}
    ],
    "name": "verifyProduct",
    "outputs": [
      {"internalType": "string", "name": "productName", "type": "string"},
      {"internalType": "string", "name": "manufacturerName", "type": "string"},
      {"internalType": "address", "name": "manufacturerAddress", "type": "address"},
      {"internalType": "bytes32", "name": "productHash", "type": "bytes32"},
      {"internalType": "string", "name": "ipfsCid", "type": "string"},
      {"internalType": "uint256", "name": "timestamp", "type": "uint256"},
      {"internalType": "bool", "name": "isVerified", "type": "bool"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "bytes32", "name": "_productId", "type": "bytes32"}
    ],
    "name": "getProductMovements",
    "outputs": [
      {
        "components": [
          {"internalType": "address", "name": "actor", "type": "address"},
          {"internalType": "uint8", "name": "role", "type": "uint8"},
          {"internalType": "address", "name": "to", "type": "address"},
          {"internalType": "uint8", "name": "toRole", "type": "uint8"},
          {"internalType": "string", "name": "fromLocation", "type": "string"},
          {"internalType": "string", "name": "toLocation", "type": "string"},
          {"internalType": "string", "name": "status", "type": "string"},
          {"internalType": "uint256", "name": "timestamp", "type": "uint256"},
          {"internalType": "bytes32", "name": "movementHash", "type": "bytes32"}
        ],
        "internalType": "struct ProductTracker.Movement[]",
        "name": "",
        "type": "tuple[]"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "bytes32", "name": "_productId", "type": "bytes32"}
    ],
    "name": "getProduct",
    "outputs": [
      {
        "components": [
          {"internalType": "string", "name": "productName", "type": "string"},
          {"internalType": "string", "name": "manufacturerName", "type": "string"},
          {"internalType": "address", "name": "manufacturerAddress", "type": "address"},
          {"internalType": "bytes32", "name": "productHash", "type": "bytes32"},
          {"internalType": "string", "name": "ipfsCid", "type": "string"},
          {"internalType": "uint256", "name": "timestamp", "type": "uint256"},
          {"internalType": "bool", "name": "isVerified", "type": "bool"}
        ],
        "internalType": "struct ProductTracker.Product",
        "name": "",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "bytes32", "name": "_productId", "type": "bytes32"}
    ],
    "name": "isProductRegistered",
    "outputs": [
      {"internalType": "bool", "name": "", "type": "bool"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "bytes32", "name": "_productId", "type": "bytes32"}
    ],
    "name": "getProductCurrentStatus",
    "outputs": [
      {"internalType": "string", "name": "", "type": "string"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "address", "name": "_agent", "type": "address"}
    ],
    "name": "getAgentInfo",
    "outputs": [
      {"internalType": "uint8", "name": "role", "type": "uint8"},
      {"internalType": "string", "name": "name", "type": "string"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "bytes32", "name": "_productId", "type": "bytes32"}
    ],
    "name": "getMovementCount",
    "outputs": [
      {"internalType": "uint256", "name": "", "type": "uint256"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  // Events for listening
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "internalType": "bytes32", "name": "productId", "type": "bytes32"},
      {"indexed": true, "internalType": "address", "name": "from", "type": "address"},
      {"indexed": true, "internalType": "address", "name": "to", "type": "address"},
      {"indexed": false, "internalType": "uint8", "name": "roleTo", "type": "uint8"},
      {"indexed": false, "internalType": "string", "name": "location", "type": "string"},
      {"indexed": false, "internalType": "string", "name": "status", "type": "string"},
      {"indexed": false, "internalType": "uint256", "name": "timestamp", "type": "uint256"},
      {"indexed": false, "internalType": "bytes32", "name": "movementHash", "type": "bytes32"}
    ],
    "name": "ProductTransferred",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "internalType": "bytes32", "name": "productId", "type": "bytes32"},
      {"indexed": true, "internalType": "address", "name": "actor", "type": "address"},
      {"indexed": false, "internalType": "uint8", "name": "role", "type": "uint8"},
      {"indexed": true, "internalType": "address", "name": "to", "type": "address"},
      {"indexed": false, "internalType": "uint8", "name": "toRole", "type": "uint8"},
      {"indexed": false, "internalType": "string", "name": "fromLocation", "type": "string"},
      {"indexed": false, "internalType": "string", "name": "toLocation", "type": "string"},
      {"indexed": false, "internalType": "string", "name": "status", "type": "string"},
      {"indexed": false, "internalType": "uint256", "name": "timestamp", "type": "uint256"},
      {"indexed": false, "internalType": "bytes32", "name": "movementHash", "type": "bytes32"}
    ],
    "name": "MovementRecorded",
    "type": "event"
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
                      IPFS CID
                    </Typography>
                  }
                  secondary={
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Typography variant="body2" fontFamily="monospace" sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>
                        {data.ipfsCid || 'Not available'}
                      </Typography>
                      {data.ipfsCid && (
                        <Tooltip title="Copy IPFS CID">
                          <IconButton size="small" onClick={() => copyToClipboard(data.ipfsCid)} sx={{ color: '#1976d2' }}>
                            <ContentCopyIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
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
                          background: data.isVerified ? 'rgba(76, 175, 80, 0.15)' : 'rgba(244, 67, 54, 0.15)',
                          backdropFilter: 'blur(5px)',
                          border: '1px solid rgba(255, 255, 255, 0.3)'
                        }}
                      />
                      {voiceEnabled && (
                        <Tooltip title="Voice notifications enabled">
                          <VolumeUpIcon sx={{ color: '#1976d2' }} fontSize="small" />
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
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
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
                        fontWeight: 'medium',
                        background: `rgba(${getStatusColor(data.currentStatus) === 'success' ? '76, 175, 80' : 
                                  getStatusColor(data.currentStatus) === 'warning' ? '255, 193, 7' : '244, 67, 54'}, 0.15)`,
                        border: '1px solid rgba(255, 255, 255, 0.3)',
                        backdropFilter: 'blur(5px)'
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
                    <Typography variant="body2" fontFamily="monospace" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>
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
  const statusLower = status.toLowerCase();
  if (statusLower.includes('registered') || statusLower.includes('authentic') || 
      statusLower.includes('completed') || statusLower.includes('delivered')) {
    return 'success';
  } else if (statusLower.includes('shipped') || statusLower.includes('transit') || 
             statusLower.includes('warehouse')) {
    return 'warning';
  } else if (statusLower.includes('revoked') || statusLower.includes('counterfeit') || 
             statusLower.includes('failed')) {
    return 'error';
  }
  return 'default';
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
              // FIXED: Changed ethers.constants.AddressZero to ethers.ZeroAddress
              const displayName = event.actorName || 
                (event.actor === ethers.ZeroAddress ? 'System' : 
                 `${event.actor.slice(0, 6)}...${event.actor.slice(-4)}`);
              
              const displayRole = getRoleFromNumber(event.role);
              // FIXED: Changed ethers.constants.AddressZero to ethers.ZeroAddress
              const displayTo = event.to === ethers.ZeroAddress ? 'System' : 
                               `${event.to.slice(0, 6)}...${event.to.slice(-4)}`;
              const toRole = getRoleFromNumber(event.toRole);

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
                                  {formatTimelineDate(event.timestamp)}
                                </Typography>
                              </Stack>
                            </Box>
                          </Stack>
                          
                          <Box sx={{ mt: 2 }}>
                            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
                              <LocationOnIcon fontSize="small" sx={{ color: '#1976d2' }} />
                              <Typography variant="body2" fontWeight="medium" sx={{ color: 'text.primary' }}>
                                {event.fromLocation || 'Unknown Location'}
                              </Typography>
                            </Stack>
                            
                            {/* FIXED: Changed ethers.constants.AddressZero to ethers.ZeroAddress */}
                            {event.to !== ethers.ZeroAddress && (
                              <>
                                <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
                                  <ArrowForwardIcon fontSize="small" sx={{ color: '#1976d2' }} />
                                  <Typography variant="body2" sx={{ color: '#1976d2', fontWeight: 'medium' }}>
                                    Transferred to: {displayTo}
                                  </Typography>
                                  {toRole !== 'Unknown' && (
                                    <Chip 
                                      label={toRole}
                                      size="small"
                                      sx={{ 
                                        background: `linear-gradient(45deg, ${getRoleColor(toRole)}, ${alpha(getRoleColor(toRole), 0.8)})`,
                                        color: 'white',
                                        fontSize: '0.7rem'
                                      }}
                                    />
                                  )}
                                </Stack>
                                
                                {event.toLocation && event.toLocation !== event.fromLocation && (
                                  <Stack direction="row" alignItems="center" spacing={1}>
                                    <PlaceIcon fontSize="small" sx={{ color: '#1976d2' }} />
                                    <Typography variant="body2" fontWeight="medium" sx={{ color: 'text.primary' }}>
                                      Destination: {event.toLocation}
                                    </Typography>
                                  </Stack>
                                )}
                              </>
                            )}
                            
                            {event.movementHash && (
                              <Typography variant="caption" sx={{ 
                                color: 'text.disabled', 
                                mt: 1, 
                                display: 'block',
                                fontFamily: 'monospace'
                              }}>
                                TX: {event.movementHash.slice(0, 16)}...
                              </Typography>
                            )}
                          </Box>
                          
                          <Box sx={{ mt: 2 }}>
                            <Chip 
                              label={event.status} 
                              color={getStatusColor(event.status)}
                              sx={{ 
                                fontWeight: 'bold', 
                                mr: 1,
                                background: `rgba(${getStatusColor(event.status) === 'success' ? '76, 175, 80' : 
                                          getStatusColor(event.status) === 'warning' ? '255, 193, 7' : '244, 67, 54'}, 0.15)`,
                                backdropFilter: 'blur(5px)',
                                border: '1px solid rgba(255, 255, 255, 0.3)'
                              }}
                            />
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                              Step {index + 1} of {supplyChainData.length}
                            </Typography>
                          </Box>
                          
                          {event.timestamp && (
                            <Typography variant="caption" sx={{ color: 'text.secondary', mt: 2, display: 'block' }}>
                              <AccessTimeIcon fontSize="small" sx={{ mr: 0.5, verticalAlign: 'middle', color: '#1976d2' }} />
                              {new Date(event.timestamp * 1000).toLocaleString()}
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
                            <Typography variant="caption" sx={{ color: 'text.secondary', mt: 0.5, display: 'block' }}>
                              {displayName}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', fontSize: '0.7rem' }}>
                              {event.status} • {formatTimelineDate(event.timestamp)}
                            </Typography>
                            {event.movementHash && (
                              <Typography variant="caption" sx={{ color: 'text.disabled', display: 'block', fontSize: '0.6rem' }}>
                                TX: {event.movementHash.slice(0, 12)}...
                              </Typography>
                            )}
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
              label="All events are recorded on ProductTracker Smart Contract"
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

// QR Scanner Component
const QRScanner = ({ scanning, setScanning, setProductId, verifyProduct, setError }) => {
  const videoRef = useRef(null);
  const qrScannerRef = useRef(null);

  const startScanner = useCallback(async () => {
    try {
      if (!videoRef.current) return;

      qrScannerRef.current = new QrScanner(
        videoRef.current,
        (result) => {
          if (result) {
            setProductId(result.data);
            stopScanner();
            setScanning(false);
            verifyProduct(result.data);
          }
        },
        { 
          highlightScanRegion: true,
          maxScansPerSecond: 2,
          highlightCodeOutline: true,
          overlay: '<div style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 2px solid rgba(25, 118, 210, 0.5); border-radius: 8px; background: rgba(0, 0, 0, 0.1);"></div>'
        }
      );

      await qrScannerRef.current.start();
    } catch (error) {
      console.error('Error starting scanner:', error);
      if (error.name === 'NotAllowedError') {
        setError('Camera access denied. Please allow camera access to scan QR codes.');
      } else if (error.name === 'NotFoundError') {
        setError('No camera found on this device.');
      } else {
        setError('Camera access required for QR scanning');
      }
      setScanning(false);
    }
  }, [setProductId, setScanning, verifyProduct, setError]);

  const stopScanner = useCallback(() => {
    if (qrScannerRef.current) {
      qrScannerRef.current.stop();
      qrScannerRef.current.destroy();
      qrScannerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (scanning) {
      startScanner();
    } else {
      stopScanner();
    }

    return () => {
      stopScanner();
    };
  }, [scanning, startScanner, stopScanner]);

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
        <Box sx={{ textAlign: 'center', py: 2 }}>
          <Box
            sx={{
              width: '100%',
              maxWidth: 300,
              height: 300,
              border: '2px solid rgba(25, 118, 210, 0.5)',
              borderRadius: 2,
              overflow: 'hidden',
              mx: 'auto',
              mb: 2,
              position: 'relative',
              background: 'rgba(255, 255, 255, 0.3)',
              boxShadow: '0 4px 20px rgba(25, 118, 210, 0.1)',
              backdropFilter: 'blur(5px)'
            }}
          >
            <video
              ref={videoRef}
              style={{ 
                width: '100%', 
                height: '100%', 
                objectFit: 'cover',
                borderRadius: 6
              }}
            />
            <Box sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              border: '40px solid rgba(255, 255, 255, 0.1)',
              pointerEvents: 'none',
            }} />
          </Box>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Point your camera at the product QR code
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.disabled', mt: 1, display: 'block' }}>
            The scanner will automatically detect the QR code
          </Typography>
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

  const isMobile = useMediaQuery('(max-width:600px)');

  // Contract addresses (UPDATE WITH YOUR DEPLOYED CONTRACT ADDRESS)
  const CONTRACT_ADDRESSES = {
    '1': '0x...', // Mainnet
    '5': '0x...', // Goerli
    '11155111': '0x...', // Sepolia
    '31337': '0x5FbDB2315678afecb367f032d93F642f64180aa3', // Hardhat default
    '1337': '0x5FbDB2315678afecb367f032d93F642f64180aa3', // Hardhat/Ganache
    '80001': '0x...' // Polygon Mumbai
  };

  // RPC URLs for read-only providers
  const RPC_URLS = {
    '1': `https://mainnet.infura.io/v3/${process.env.REACT_APP_INFURA_KEY}`,
    '5': `https://goerli.infura.io/v3/${process.env.REACT_APP_INFURA_KEY}`,
    '11155111': `https://sepolia.infura.io/v3/${process.env.REACT_APP_INFURA_KEY}`,
    '80001': 'https://rpc-mumbai.maticvigil.com',
    '31337': 'http://localhost:8545',
    '1337': 'http://localhost:8545'
  };

  // Default contract address (update this with your deployed contract)
  const DEFAULT_CONTRACT_ADDRESS = '0x5FbDB2315678afecb367f032d93F642f64180aa3'; // Update this!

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
      speech.rate = 1;
      speech.pitch = 1;
      window.speechSynthesis.speak(speech);
    }
  }, [voiceEnabled]);

  // Connect wallet function
  const connectWallet = useCallback(async () => {
    try {
      setConnectLoading(true);
      setError('');

      if (!window.ethereum) {
        throw new Error('Please install MetaMask to connect wallet');
      }

      // Request account access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts'
      });

      const account = accounts[0];
      setWalletAddress(account);
      setWalletConnected(true);

      // Get network
      const network = await window.ethereum.request({
        method: 'eth_chainId'
      });

      const networkId = parseInt(network, 16);
      
      // Initialize contract with wallet provider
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
        // Use wallet provider for write operations
        // FIXED: Changed ethers.providers.Web3Provider to ethers.BrowserProvider
        providerInstance = new ethers.BrowserProvider(window.ethereum);
        
        if (!currentNetworkId) {
          const network = await providerInstance.getNetwork();
          currentNetworkId = Number(network.chainId);
        }
      } else {
        // Use read-only provider for verification (no wallet needed)
        if (!currentNetworkId) {
          // Default to Sepolia for read-only
          currentNetworkId = 11155111;
        }
        
        const rpcUrl = RPC_URLS[currentNetworkId];
        if (!rpcUrl) {
          throw new Error(`No RPC URL for network ${currentNetworkId}`);
        }
        
        // FIXED: Changed ethers.providers.JsonRpcProvider to ethers.JsonRpcProvider
        providerInstance = new ethers.JsonRpcProvider(rpcUrl);
      }

      // Get contract address for the current network
      const contractAddress = CONTRACT_ADDRESSES[currentNetworkId] || DEFAULT_CONTRACT_ADDRESS;

      // Create contract instance
      const contractInstance = new ethers.Contract(
        contractAddress,
        PRODUCT_TRACKER_ABI,
        providerInstance
      );

      setProvider(providerInstance);
      setContract(contractInstance);

      // Get network name
      let networkName = 'Unknown';
      switch (currentNetworkId) {
        case 1: networkName = 'Ethereum Mainnet'; break;
        case 5: networkName = 'Goerli Testnet'; break;
        case 11155111: networkName = 'Sepolia Testnet'; break;
        case 31337: networkName = 'Hardhat Local'; break;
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
      setError(`Contract initialization failed: ${error.message}`);
      return null;
    }
  }, []);

  // Fetch agent info (name) from contract
  const fetchAgentInfo = useCallback(async (address, contractInstance) => {
    try {
      // FIXED: Changed ethers.constants.AddressZero to ethers.ZeroAddress
      if (address === ethers.ZeroAddress) return 'System';
      
      const [role, name] = await contractInstance.getAgentInfo(address);
      return name || `${address.slice(0, 6)}...${address.slice(-4)}`;
    } catch (error) {
      console.error('Error fetching agent info:', error);
      return `${address.slice(0, 6)}...${address.slice(-4)}`;
    }
  }, []);

  // Fetch supply chain movements from contract
  const fetchSupplyChainMovements = useCallback(async (productIdBytes, contractInstance) => {
    try {
      // Get movements from contract
      const movements = await contractInstance.getProductMovements(productIdBytes);
      
      // Fetch agent names for each movement
      const movementsWithNames = await Promise.all(
        movements.map(async (movement) => {
          const actorName = await fetchAgentInfo(movement.actor, contractInstance);
          // FIXED: Changed ethers.constants.AddressZero to ethers.ZeroAddress
          const toName = movement.to !== ethers.ZeroAddress ? 
                        await fetchAgentInfo(movement.to, contractInstance) : 'System';
          
          return {
            ...movement,
            actorName: actorName,
            toName: toName,
            role: Number(movement.role),
            toRole: Number(movement.toRole),
            timestamp: Number(movement.timestamp),
            movementHash: movement.movementHash
          };
        })
      );
      
      return movementsWithNames;
    } catch (error) {
      console.error('Error fetching supply chain movements:', error);
      return [];
    }
  }, [fetchAgentInfo]);

  // Verify product directly from blockchain
  const verifyProduct = useCallback(async (id) => {
    try {
      setError('');
      setVerificationResult(null);
      setLoading(true);

      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }

      // Initialize contract if not already done (use read-only if no wallet)
      let contractInstance = contract;
      let providerInstance = provider;
      
      if (!contractInstance || !providerInstance) {
        const initialized = await initializeContract(walletConnected);
        if (!initialized) {
          throw new Error('Failed to connect to blockchain');
        }
        contractInstance = initialized.contract;
        providerInstance = initialized.provider;
      }

      // FIXED: Changed ethers.utils.keccak256(ethers.utils.toUtf8Bytes(id)) to ethers.keccak256(ethers.toUtf8Bytes(id))
      const productIdBytes = ethers.keccak256(ethers.toUtf8Bytes(id));

      // Check if product exists
      const productExists = await contractInstance.isProductRegistered(productIdBytes);
      if (!productExists) {
        throw new Error('Product not found on blockchain');
      }

      // Get product details
      const productData = await contractInstance.getProduct(productIdBytes);
      
      // Get current status
      const currentStatus = await contractInstance.getProductCurrentStatus(productIdBytes);
      
      // Get supply chain movements
      const supplyChainData = await fetchSupplyChainMovements(productIdBytes, contractInstance);
      
      // Get movement count
      const movementCount = await contractInstance.getMovementCount(productIdBytes);

      const result = {
        verified: productData.isVerified,
        productId: id,
        productName: productData.productName,
        manufacturerName: productData.manufacturerName,
        manufacturerAddress: productData.manufacturerAddress,
        productHash: productData.productHash,
        ipfsCid: productData.ipfsCid,
        timestamp: Number(productData.timestamp),
        isVerified: productData.isVerified,
        currentStatus: currentStatus,
        supplyChainData: supplyChainData,
        movementCount: Number(movementCount),
        contractAddress: networkInfo?.contractAddress || DEFAULT_CONTRACT_ADDRESS,
        blockchain: networkInfo?.name || 'Ethereum',
        verificationMethod: walletConnected ? 'Wallet Connected' : 'Read-Only Verification',
        message: productData.isVerified ? 
          '✅ Product verified successfully on blockchain' : 
          '❌ Product is not verified (may be revoked)'
      };

      setVerificationResult(result);
      
      if (result.isVerified) {
        speakNotification(`Product ${result.productName} verified successfully on the blockchain.`);
      } else {
        speakNotification("Product verification failed - product may be revoked.");
      }
      
    } catch (err) {
      console.error('❌ Blockchain Verification failed:', err);
      
      let errorMessage = 'Blockchain verification failed';
      
      if (err.message.includes('Product not found')) {
        errorMessage = '❌ Product NOT FOUND on blockchain network';
      } else if (err.message.includes('MetaMask')) {
        errorMessage = 'Please install MetaMask for full functionality';
      } else if (err.message.includes('network')) {
        errorMessage = 'Network error. Please check your connection.';
      } else if (!navigator.onLine) {
        errorMessage = 'No internet connection';
      } else {
        errorMessage = err.message || errorMessage;
      }
      
      setError(errorMessage);
      speakNotification("Blockchain verification failed. " + errorMessage);
      
      setVerificationResult({
        verified: false,
        message: 'Blockchain verification failed',
        error: errorMessage,
        source: 'blockchain-failed'
      });
    } finally {
      setLoading(false);
    }
  }, [contract, provider, networkInfo, walletConnected, initializeContract, fetchSupplyChainMovements, speakNotification]);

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
        setError('Failed to initialize blockchain connection');
      }
    };

    init();
  }, [initializeContract]);

  // Listen for wallet changes
  useEffect(() => {
    if (window.ethereum) {
      const handleAccountsChanged = (accounts) => {
        if (accounts.length === 0) {
          setWalletConnected(false);
          setWalletAddress('');
          // Switch to read-only mode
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
                  Direct Smart Contract Verifier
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
            Verify product authenticity directly from ProductTracker Smart Contract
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
                  Smart Contract Verification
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
                        {loading ? <CircularProgress size={24} sx={{ color: '#ffffff' }} /> : 'Query Smart Contract'}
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
                        Scan QR
                      </Button>
                    </Stack>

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
                          {verificationResult.ipfsCid && (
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

        <QRScanner 
          scanning={scanning}
          setScanning={setScanning}
          setProductId={setProductId}
          verifyProduct={verifyProduct}
          setError={setError}
        />
      </Container>

      {/* Global Styles for Animations */}
      <style jsx global>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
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
          border: 1px solid rgba(255, 255, 255, 0.3);
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(25, 118, 210, 0.5);
        }
      `}</style>
    </Box>
  );
};

export default BlockchainProductVerifier;