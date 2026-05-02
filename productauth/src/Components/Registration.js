import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Container,
  Box,
  Typography,
  TextField,
  Button,
  MenuItem,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  Snackbar,
  IconButton,
  Badge,
  Tooltip,
} from "@mui/material";
import { motion } from "framer-motion";
import PersonAddAltIcon from "@mui/icons-material/PersonAddAlt";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import FactoryIcon from "@mui/icons-material/Factory";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import StoreIcon from "@mui/icons-material/Store";
import PersonIcon from "@mui/icons-material/Person";
import PendingIcon from "@mui/icons-material/Pending";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import NotificationsIcon from "@mui/icons-material/Notifications";
import CloseIcon from "@mui/icons-material/Close";
import WarningIcon from "@mui/icons-material/Warning";
import SecurityIcon from "@mui/icons-material/Security";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import bg from "../assets/bg1.jpg";
import veri from "../assets/up1.jpg";

export default function Registration() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "Consumer",
    walletAddress: "",
  });
  const [documents, setDocuments] = useState({
    // Manufacturer documents
    secpCertificate: null,
    ntnCertificate: null,

    // Supplier documents
    supplierNTN: null,
    supplierSTRN: null,
    supplierBusinessLicense: null,

    // Retailer documents
    retailerNTN: null,
    retailerBusinessLicense: null,
    purchaseInvoice: null
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [walletDialogOpen, setWalletDialogOpen] = useState(false);
  const [walletConnecting, setWalletConnecting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [currentNotification, setCurrentNotification] = useState(null);
  const navigate = useNavigate();

  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

  // 🔔 NOTIFICATION SYSTEM
  const addNotification = (type, title, message, duration = 6000) => {
    const notification = {
      id: Date.now(),
      type, // 'success', 'warning', 'error', 'info', 'security'
      title,
      message,
      timestamp: new Date(),
      duration
    };

    setNotifications(prev => [notification, ...prev]);
    setCurrentNotification(notification);
    setNotificationOpen(true);

    // Auto-remove after duration
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== notification.id));
    }, duration + 1000);
  };

  const handleCloseNotification = (event, reason) => {
    if (reason === 'clickaway') return;
    setNotificationOpen(false);
  };

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    if (currentNotification?.id === id) {
      setNotificationOpen(false);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'success': return <CheckCircleIcon />;
      case 'warning': return <WarningIcon />;
      case 'error': return <ErrorIcon />;
      case 'security': return <SecurityIcon />;
      default: return <NotificationsIcon />;
    }
  };

  const getNotificationColor = (type) => {
    switch (type) {
      case 'success': return 'success';
      case 'warning': return 'warning';
      case 'error': return 'error';
      case 'security': return 'info';
      default: return 'info';
    }
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setDocuments({
        ...documents,
        [e.target.name]: file
      });

      // 🔔 File upload notification
      addNotification('success', 'Document Uploaded',
        `${file.name} has been successfully uploaded and queued for verification.`,
        3000
      );
    }
  };

  // Simple wallet connection - uses currently selected account
  const connectWallet = async () => {
    try {
      setWalletConnecting(true);

      // 🔔 Wallet connection attempt notification
      addNotification('info', 'Wallet Connection',
        'Attempting to connect to MetaMask...',
        2000
      );

      if (!window.ethereum) {
        addNotification('error', 'MetaMask Not Found',
          'Please install MetaMask browser extension to continue.',
          5000
        );
        setError("MetaMask not detected! Please install MetaMask.");
        return;
      }

      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      if (accounts && accounts.length > 0) {
        setForm(prev => ({ ...prev, walletAddress: accounts[0] }));
        setWalletDialogOpen(false);

        // 🔔 Wallet connected successfully
        addNotification('success', 'Wallet Connected',
          `Successfully connected wallet: ${accounts[0].slice(0, 8)}...${accounts[0].slice(-6)}`,
          4000
        );
      }
    } catch (err) {
      const errorMsg = "Failed to connect wallet: " + err.message;
      addNotification('error', 'Connection Failed', errorMsg, 5000);
      setError(errorMsg);
    } finally {
      setWalletConnecting(false);
    }
  };

  const connectWalletManual = async () => {
    try {
      setWalletConnecting(true);

      // 🔔 Manual wallet connection notification
      addNotification('info', 'Account Selection',
        'Please select your preferred account in MetaMask...',
        3000
      );

      if (!window.ethereum) {
        addNotification('error', 'MetaMask Not Found',
          'Please install MetaMask browser extension to continue.',
          5000
        );
        setError("MetaMask not detected! Please install MetaMask.");
        return;
      }

      // This will open MetaMask and force account selection
      const accounts = await window.ethereum.request({
        method: "wallet_requestPermissions",
        params: [{ eth_accounts: {} }]
      });

      // After permissions, get the selected accounts
      const selectedAccounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      if (selectedAccounts && selectedAccounts.length > 0) {
        setForm(prev => ({ ...prev, walletAddress: selectedAccounts[0] }));
        setWalletDialogOpen(false);

        // 🔔 Manual wallet connection success
        addNotification('success', 'Account Selected',
          `Account ${selectedAccounts[0].slice(0, 8)}...${selectedAccounts[0].slice(-6)} successfully connected`,
          4000
        );
      }
    } catch (err) {
      if (err.code === 4001) {
        // User rejected the request
        const errorMsg = "Please select an account in MetaMask to continue.";
        addNotification('warning', 'Action Required', errorMsg, 5000);
        setError(errorMsg);
      } else {
        const errorMsg = "Failed to connect wallet: " + err.message;
        addNotification('error', 'Connection Failed', errorMsg, 5000);
        setError(errorMsg);
      }
    } finally {
      setWalletConnecting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    // Validate wallet for blockchain roles
    const blockchainRoles = ['Manufacturer', 'Supplier', 'Retailer'];
    if (blockchainRoles.includes(form.role) && !form.walletAddress) {
      const errorMsg = `${form.role}s must connect a wallet address`;
      addNotification('error', 'Wallet Required', errorMsg, 5000);
      setError(errorMsg);
      return;
    }

    // 🎯 CRITICAL: Validate documents based on role
    if (form.role === 'Manufacturer') {
      if (!documents.secpCertificate || !documents.ntnCertificate) {
        const errorMsg = 'Both SECP and NTN certificates are required for manufacturer registration';
        addNotification('error', 'Documents Required', errorMsg, 5000);
        setError(errorMsg);
        return;
      }
    } else if (form.role === 'Supplier') {
      if (!documents.supplierNTN || !documents.supplierSTRN || !documents.supplierBusinessLicense) {
        const errorMsg = 'NTN Certificate, STRN Certificate, and Business License are required for supplier registration';
        addNotification('error', 'Documents Required', errorMsg, 5000);
        setError(errorMsg);
        return;
      }
    } else if (form.role === 'Retailer') {
      if (!documents.retailerNTN || !documents.retailerBusinessLicense || !documents.purchaseInvoice) {
        const errorMsg = 'NTN Certificate, Business License, and Purchase Invoice are required for retailer registration';
        addNotification('error', 'Documents Required', errorMsg, 5000);
        setError(errorMsg);
        return;
      }
    }

    setLoading(true);

    // 🔔 Registration started notification
    addNotification('info', 'Registration Started',
      `Submitting ${form.role} registration request...`,
      3000
    );

    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('email', form.email);
      formData.append('password', form.password);
      formData.append('role', form.role);

      if (form.role !== 'Consumer') {
        formData.append('walletAddress', form.walletAddress);
      }

      // 🎯 CRITICAL: Add documents based on role
      if (form.role === 'Manufacturer') {
        formData.append('secpCertificate', documents.secpCertificate);
        formData.append('ntnCertificate', documents.ntnCertificate);
      } else if (form.role === 'Supplier') {
        formData.append('supplierNTN', documents.supplierNTN);
        formData.append('supplierSTRN', documents.supplierSTRN);
        formData.append('supplierBusinessLicense', documents.supplierBusinessLicense);
      } else if (form.role === 'Retailer') {
        formData.append('retailerNTN', documents.retailerNTN);
        formData.append('retailerBusinessLicense', documents.retailerBusinessLicense);
        formData.append('purchaseInvoice', documents.purchaseInvoice);
      }

      const response = await axios.post(`${API_URL}/api/auth/register`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      // Show appropriate success message
      let successMsg = "";
      if (blockchainRoles.includes(form.role)) {
        successMsg = `✅ ${form.role} registration submitted with documents! Your application has been sent to SuperAdmin for approval.`;

        // 🔔 Blockchain role registration success
        addNotification('success', 'Registration Submitted',
          `${form.role} application sent for SuperAdmin approval. You will be notified about your application status.`,
          6000
        );

        // 🔔 Security alert for blockchain registration
        addNotification('security', 'Security Verification Started',
          `Your ${form.role.toLowerCase()} documents are undergoing security verification and blockchain registration.`,
          5000
        );
      } else {
        successMsg = "✅ Registration successful! You can now log in.";

        // 🔔 Consumer registration success
        addNotification('success', 'Registration Complete',
          'Your consumer account has been created successfully! You can now verify products.',
          4000
        );
      }

      setSuccessMessage(successMsg);

      // Clear form
      setForm({
        name: "",
        email: "",
        password: "",
        role: "Consumer",
        walletAddress: "",
      });
      setDocuments({
        secpCertificate: null,
        ntnCertificate: null,
        supplierNTN: null,
        supplierSTRN: null,
        supplierBusinessLicense: null,
        retailerNTN: null,
        retailerBusinessLicense: null,
        purchaseInvoice: null
      });

    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message;

      // 🔔 Registration error notification
      addNotification('error', 'Registration Failed', errorMsg, 6000);

      // 🔔 Security alert for suspicious activity
      if (err.response?.status === 400 || err.response?.status === 409) {
        addNotification('security', 'Security Notice',
          'Multiple registration attempts detected. If this was not you, please contact support.',
          5000
        );
      }

      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = (e) => {
    const newRole = e.target.value;
    const oldRole = form.role;

    setForm(prev => ({
      ...prev,
      role: newRole,
      // Clear wallet if switching to consumer
      ...(newRole === 'Consumer' && { walletAddress: "" })
    }));

    // Clear documents when switching roles
    if (newRole !== oldRole) {
      setDocuments({
        secpCertificate: null,
        ntnCertificate: null,
        supplierNTN: null,
        supplierSTRN: null,
        supplierBusinessLicense: null,
        retailerNTN: null,
        retailerBusinessLicense: null,
        purchaseInvoice: null
      });

      // 🔔 Role change notification
      if (newRole !== 'Consumer') {
        addNotification('info', 'Role Changed',
          `Switched to ${newRole} role. Document upload required for verification.`,
          4000
        );
      } else {
        addNotification('info', 'Role Changed',
          'Switched to Consumer role. No documents required.',
          3000
        );
      }
    }

    // Open wallet dialog if selecting blockchain role without wallet
    const blockchainRoles = ['Manufacturer', 'Supplier', 'Retailer'];
    if (blockchainRoles.includes(newRole) && !form.walletAddress) {
      setWalletDialogOpen(true);
    }
  };

  const getRoleDescription = (role) => {
    switch (role) {
      case 'Manufacturer':
        return 'Create products and register them on blockchain - Documents required for SuperAdmin approval';
      case 'Supplier':
        return 'Receive products from manufacturers and distribute to retailers - Documents required for SuperAdmin approval';
      case 'Retailer':
        return 'Sell products directly to consumers - Documents required for SuperAdmin approval';
      case 'Consumer':
        return 'Verify product authenticity and purchase goods - Instant access';
      default:
        return 'Select your role in the supply chain';
    }
  };

  const isBlockchainRole = ['Manufacturer', 'Supplier', 'Retailer'].includes(form.role);

  // Document upload sections for each role
  const renderManufacturerDocuments = () => (
    <Box sx={{ mt: 2, mb: 2, p: 2, backgroundColor: 'grey.50', borderRadius: 1 }}>
      <Typography variant="subtitle2" gutterBottom fontWeight="bold">
        Company Documents (Required for Manufacturer Verification)
      </Typography>

      <Box sx={{ mb: 2 }}>
        <Button
          variant="outlined"
          component="label"
          fullWidth
          startIcon={<AttachFileIcon />}
          sx={{ mb: 1 }}
        >
          Upload SECP Certificate
          <input
            type="file"
            name="secpCertificate"
            hidden
            onChange={handleFileChange}
            accept=".pdf,.jpg,.png,.jpeg"
            required
          />
        </Button>
        {documents.secpCertificate && (
          <Typography variant="caption" color="success.main" display="block">
            ✓ {documents.secpCertificate.name}
          </Typography>
        )}
      </Box>

      <Box sx={{ mb: 2 }}>
        <Button
          variant="outlined"
          component="label"
          fullWidth
          startIcon={<AttachFileIcon />}
          sx={{ mb: 1 }}
        >
          Upload NTN Certificate
          <input
            type="file"
            name="ntnCertificate"
            hidden
            onChange={handleFileChange}
            accept=".pdf,.jpg,.png,.jpeg"
            required
          />
        </Button>
        {documents.ntnCertificate && (
          <Typography variant="caption" color="success.main" display="block">
            ✓ {documents.ntnCertificate.name}
          </Typography>
        )}
      </Box>

      <Typography variant="caption" color="text.secondary">
        These documents will be verified by SuperAdmin before your manufacturer account is approved.
      </Typography>
    </Box>
  );

  const renderSupplierDocuments = () => (
    <Box sx={{ mt: 2, mb: 2, p: 2, backgroundColor: 'grey.50', borderRadius: 1 }}>
      <Typography variant="subtitle2" gutterBottom fontWeight="bold">
        Business Documents (Required for Supplier Verification)
      </Typography>

      <Box sx={{ mb: 2 }}>
        <Button
          variant="outlined"
          component="label"
          fullWidth
          startIcon={<AttachFileIcon />}
          sx={{ mb: 1 }}
        >
          Upload NTN Certificate
          <input
            type="file"
            name="supplierNTN"
            hidden
            onChange={handleFileChange}
            accept=".pdf,.jpg,.png,.jpeg"
            required
          />
        </Button>
        {documents.supplierNTN && (
          <Typography variant="caption" color="success.main" display="block">
            ✓ {documents.supplierNTN.name}
          </Typography>
        )}
      </Box>

      <Box sx={{ mb: 2 }}>
        <Button
          variant="outlined"
          component="label"
          fullWidth
          startIcon={<AttachFileIcon />}
          sx={{ mb: 1 }}
        >
          Upload STRN Certificate
          <input
            type="file"
            name="supplierSTRN"
            hidden
            onChange={handleFileChange}
            accept=".pdf,.jpg,.png,.jpeg"
            required
          />
        </Button>
        {documents.supplierSTRN && (
          <Typography variant="caption" color="success.main" display="block">
            ✓ {documents.supplierSTRN.name}
          </Typography>
        )}
      </Box>

      <Box sx={{ mb: 2 }}>
        <Button
          variant="outlined"
          component="label"
          fullWidth
          startIcon={<AttachFileIcon />}
          sx={{ mb: 1 }}
        >
          Upload Business License
          <input
            type="file"
            name="supplierBusinessLicense"
            hidden
            onChange={handleFileChange}
            accept=".pdf,.jpg,.png,.jpeg"
            required
          />
        </Button>
        {documents.supplierBusinessLicense && (
          <Typography variant="caption" color="success.main" display="block">
            ✓ {documents.supplierBusinessLicense.name}
          </Typography>
        )}
      </Box>

      <Typography variant="caption" color="text.secondary">
        All documents will be verified by SuperAdmin before your supplier account is approved.
      </Typography>
    </Box>
  );

  const renderRetailerDocuments = () => (
    <Box sx={{ mt: 2, mb: 2, p: 2, backgroundColor: 'grey.50', borderRadius: 1 }}>
      <Typography variant="subtitle2" gutterBottom fontWeight="bold">
        Business Documents (Required for Retailer Verification)
      </Typography>

      <Box sx={{ mb: 2 }}>
        <Button
          variant="outlined"
          component="label"
          fullWidth
          startIcon={<AttachFileIcon />}
          sx={{ mb: 1 }}
        >
          Upload NTN Certificate
          <input
            type="file"
            name="retailerNTN"
            hidden
            onChange={handleFileChange}
            accept=".pdf,.jpg,.png,.jpeg"
            required
          />
        </Button>
        {documents.retailerNTN && (
          <Typography variant="caption" color="success.main" display="block">
            ✓ {documents.retailerNTN.name}
          </Typography>
        )}
      </Box>

      <Box sx={{ mb: 2 }}>
        <Button
          variant="outlined"
          component="label"
          fullWidth
          startIcon={<AttachFileIcon />}
          sx={{ mb: 1 }}
        >
          Upload Business License
          <input
            type="file"
            name="retailerBusinessLicense"
            hidden
            onChange={handleFileChange}
            accept=".pdf,.jpg,.png,.jpeg"
            required
          />
        </Button>
        {documents.retailerBusinessLicense && (
          <Typography variant="caption" color="success.main" display="block">
            ✓ {documents.retailerBusinessLicense.name}
          </Typography>
        )}
      </Box>

      <Box sx={{ mb: 2 }}>
        <Button
          variant="outlined"
          component="label"
          fullWidth
          startIcon={<AttachFileIcon />}
          sx={{ mb: 1 }}
        >
          Upload Purchase Invoice from Supplier
          <input
            type="file"
            name="purchaseInvoice"
            hidden
            onChange={handleFileChange}
            accept=".pdf,.jpg,.png,.jpeg"
            required
          />
        </Button>
        {documents.purchaseInvoice && (
          <Typography variant="caption" color="success.main" display="block">
            ✓ {documents.purchaseInvoice.name}
          </Typography>
        )}
      </Box>

      <Typography variant="caption" color="text.secondary">
        All documents will be verified by SuperAdmin before your retailer account is approved.
        Purchase invoice proves your relationship with authorized suppliers.
      </Typography>
    </Box>
  );

  return (
    <Box
      sx={{
        position: "relative",
        minHeight: "100vh",
        overflow: "hidden",
      }}
    >
      {/* Background image */}
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          backgroundImage: `url(${bg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          zIndex: 0,
        }}
      />
      {/* White glassy overlay on background only */}
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(255,255,255,0.55)",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          zIndex: 1,
        }}
      />

      <Container
        maxWidth="md"
        component={motion.div}
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        sx={{
          position: "relative",
          zIndex: 2,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          py: 4,
        }}
      >
        {/* Two-column layout: form panel + side image */}
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            alignItems: "stretch",
            width: "100%",
            maxWidth: 1100,
            gap: 10,
          }}
        >
          {/* Left: Registration Card (wider) */}
          <Card
            elevation={8}
            sx={{
              borderRadius: 4,
              flex: { xs: "0 0 100%", md: "5 1 0" }, // ~62.5% width on md+
              backgroundColor: "white",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            }}
            component={motion.div}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            <CardContent sx={{ p: 4 }}>
              {/* Notification Bell */}
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
                <Tooltip title={`${notifications.length} notifications`}>
                  <IconButton color="inherit">
                    <Badge badgeContent={notifications.length} color="error">
                      <NotificationsIcon />
                    </Badge>
                  </IconButton>
                </Tooltip>
              </Box>

              <Box display="flex" justifyContent="center" mb={2}>
                <PersonAddAltIcon sx={{ fontSize: 40, color: "#007BFF" }} />
              </Box>
              <Typography variant="h5" textAlign="center" fontWeight="bold" mb={3}>
                Create an Account
              </Typography>

              {/* Security & Notification Header */}
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 3 }}>
                <SecurityIcon color="primary" />
                <Typography variant="body2" color="primary" fontWeight="bold">
                  Enterprise-Grade Security & Real-time Notifications
                </Typography>
                <NotificationsIcon color="primary" />
              </Box>

              {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {error}
                </Alert>
              )}

              {successMessage && (
                <Alert
                  severity={isBlockchainRole ? "warning" : "success"}
                  sx={{ mb: 2 }}
                  icon={isBlockchainRole ? <PendingIcon /> : <VerifiedUserIcon />}
                >
                  {successMessage}
                </Alert>
              )}

              <form onSubmit={handleSubmit}>
                <TextField
                  label="Full Name / Company Name"
                  name="name"
                  fullWidth
                  margin="normal"
                  variant="outlined"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
                <TextField
                  label="Email Address"
                  name="email"
                  type="email"
                  fullWidth
                  margin="normal"
                  variant="outlined"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
                <TextField
                  label="Password"
                  name="password"
                  type="password"
                  fullWidth
                  margin="normal"
                  variant="outlined"
                  value={form.password}
                  onChange={handleChange}
                  required
                />

                <FormControl fullWidth margin="normal">
                  <InputLabel>Role</InputLabel>
                  <Select
                    name="role"
                    value={form.role}
                    onChange={handleRoleChange}
                    label="Role"
                  >
                    <MenuItem value="Consumer">
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <PersonIcon />
                        <Box>
                          <Typography variant="body1">Consumer</Typography>
                          <Typography variant="caption" color="text.secondary">
                            Verify and purchase products
                          </Typography>
                        </Box>
                      </Box>
                    </MenuItem>
                    <MenuItem value="Manufacturer">
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <FactoryIcon />
                        <Box>
                          <Typography variant="body1">Manufacturer</Typography>
                          <Typography variant="caption" color="text.secondary">
                            Create and register products (Documents Required)
                          </Typography>
                        </Box>
                      </Box>
                    </MenuItem>
                    <MenuItem value="Supplier">
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LocalShippingIcon />
                        <Box>
                          <Typography variant="body1">Supplier</Typography>
                          <Typography variant="caption" color="text.secondary">
                            Distribute products (Documents Required)
                          </Typography>
                        </Box>
                      </Box>
                    </MenuItem>
                    <MenuItem value="Retailer">
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <StoreIcon />
                        <Box>
                          <Typography variant="body1">Retailer</Typography>
                          <Typography variant="caption" color="text.secondary">
                            Sell to consumers (Documents Required)
                          </Typography>
                        </Box>
                      </Box>
                    </MenuItem>
                  </Select>
                </FormControl>

                {/* Role Description */}
                <Box sx={{ mt: 1, mb: 2 }}>
                  <Typography variant="caption" color="text.secondary">
                    {getRoleDescription(form.role)}
                  </Typography>
                </Box>

                {/* DOCUMENT UPLOAD SECTIONS */}
                {form.role === 'Manufacturer' && renderManufacturerDocuments()}
                {form.role === 'Supplier' && renderSupplierDocuments()}
                {form.role === 'Retailer' && renderRetailerDocuments()}

                {/* Wallet Address Display for Blockchain Roles */}
                {isBlockchainRole && (
                  <Box sx={{ mt: 2, mb: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Wallet Address (Required for {form.role}s)
                    </Typography>
                    {form.walletAddress ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Chip
                          icon={<VerifiedUserIcon />}
                          label={`${form.walletAddress.slice(0, 8)}...${form.walletAddress.slice(-6)}`}
                          color="success"
                          variant="outlined"
                          onDelete={() => {
                            setForm(prev => ({ ...prev, walletAddress: "" }));
                            addNotification('info', 'Wallet Disconnected', 'Wallet address has been removed.', 3000);
                          }}
                        />
                        <Typography variant="caption" color="success.main">
                          Connected ✓
                        </Typography>
                      </Box>
                    ) : (
                      <Button
                        variant="outlined"
                        startIcon={<AccountBalanceWalletIcon />}
                        onClick={() => setWalletDialogOpen(true)}
                        fullWidth
                        sx={{ py: 1.5 }}
                      >
                        Connect MetaMask Wallet
                      </Button>
                    )}
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                      {form.role}s need a wallet to interact with the blockchain for product registration and transfers
                    </Typography>
                  </Box>
                )}

                {/* Approval Notice for Blockchain Roles */}
                {isBlockchainRole && (
                  <Alert
                    severity="info"
                    icon={<PendingIcon />}
                    sx={{ mb: 2 }}
                  >
                    <Typography variant="body2" fontWeight="bold">
                      SuperAdmin Approval Required
                    </Typography>
                    <Typography variant="caption">
                      Your {form.role.toLowerCase()} account will be reviewed and approved by SuperAdmin before you can access all features.
                      {['Manufacturer', 'Supplier', 'Retailer'].includes(form.role) && ' Your documents will be verified during this process.'}
                    </Typography>
                  </Alert>
                )}

                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  size="large"
                  sx={{
                    mt: 3,
                    borderRadius: 3,
                    textTransform: "none",
                    fontWeight: "bold",
                    py: 1.2,
                    background: "linear-gradient(90deg, #007BFF 0%, #00C6FF 100%)",
                    "&:hover": {
                      background: "linear-gradient(90deg, #0062D1 0%, #00AEEF 100%)",
                    },
                  }}
                  disabled={loading ||
                    (isBlockchainRole && !form.walletAddress) ||
                    (form.role === 'Manufacturer' && (!documents.secpCertificate || !documents.ntnCertificate)) ||
                    (form.role === 'Supplier' && (!documents.supplierNTN || !documents.supplierSTRN || !documents.supplierBusinessLicense)) ||
                    (form.role === 'Retailer' && (!documents.retailerNTN || !documents.retailerBusinessLicense || !documents.purchaseInvoice))
                  }
                  startIcon={!loading && <PersonAddAltIcon />}
                >
                  {loading ? (
                    <CircularProgress size={24} sx={{ color: "white" }} />
                  ) : isBlockchainRole ? (
                    "Submit for Approval"
                  ) : (
                    "Register"
                  )}
                </Button>
              </form>

              <Typography variant="body2" color="text.secondary" textAlign="center" mt={3}>
                Already have an account?{" "}
                <Typography
                  component="span"
                  color="primary"
                  sx={{ cursor: "pointer", fontWeight: "bold" }}
                  onClick={() => navigate("/login")}
                >
                  Login here
                </Typography>
              </Typography>
            </CardContent>
          </Card>

          {/* Right: Side image (~60% of form width) */}
          <Box
            sx={{
              display: { xs: "none", md: "flex" },
              flex: { xs: "0 0 100%", md: "3 1 0" }, // ~37.5% width on md+
              borderRadius: 4,
              overflow: "hidden",
              boxShadow: 4,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Box
              component="img"
              src={veri}
              alt="Verification"
              sx={{
                width: "100%",
                maxWidth: 420,
                maxHeight: 480,
                objectFit: "cover",
                display: "block",
              }}
            />
          </Box>
        </Box>

        {/* Wallet Connection Dialog */}
        <Dialog open={walletDialogOpen} onClose={() => setWalletDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>
            <Box display="flex" alignItems="center" gap={1}>
              <AccountBalanceWalletIcon color="primary" />
              Connect MetaMask Wallet
            </Box>
          </DialogTitle>
          <DialogContent>
            <Typography gutterBottom>
              {form.role}s need a wallet address to interact with the blockchain for product registration and transfers.
            </Typography>

            <Box sx={{ mt: 2, p: 2, backgroundColor: 'grey.50', borderRadius: 1 }}>
              <Typography variant="subtitle2" gutterBottom>
                Connection Options:
              </Typography>
              <Typography variant="caption" display="block" gutterBottom>
                • <strong>Quick Connect:</strong> Uses your currently selected MetaMask account
              </Typography>
              <Typography variant="caption" display="block" gutterBottom>
                • <strong>Choose Account:</strong> Opens MetaMask to let you select which account to use
              </Typography>
            </Box>

            <Box sx={{ mt: 2, p: 2, backgroundColor: 'warning.light', borderRadius: 1 }}>
              <Typography variant="caption" display="block" gutterBottom>
                <strong>Why {form.role}s need a wallet:</strong>
              </Typography>
              <Typography variant="caption" display="block">
                • Register products on blockchain ({form.role === 'Manufacturer' && 'required'})
              </Typography>
              <Typography variant="caption" display="block">
                • Transfer products between supply chain partners
              </Typography>
              <Typography variant="caption" display="block">
                • Sign transactions for product movements
              </Typography>
            </Box>
          </DialogContent>
          <DialogActions sx={{ justifyContent: 'space-between', p: 2 }}>
            <Button onClick={() => setWalletDialogOpen(false)}>Cancel</Button>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                onClick={connectWallet}
                variant="outlined"
                disabled={walletConnecting}
                startIcon={<AccountBalanceWalletIcon />}
                size="medium"
              >
                Quick Connect
              </Button>
              <Button
                onClick={connectWalletManual}
                variant="contained"
                disabled={walletConnecting}
                startIcon={walletConnecting ? <CircularProgress size={16} /> : <AccountCircleIcon />}
                size="medium"
              >
                {walletConnecting ? "Connecting..." : "Choose Account"}
              </Button>
            </Box>
          </DialogActions>
        </Dialog>

        {/* Global Notification System */}
        <Snackbar
          open={notificationOpen}
          autoHideDuration={currentNotification?.duration || 6000}
          onClose={handleCloseNotification}
          anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          <Alert
            severity={currentNotification ? getNotificationColor(currentNotification.type) : 'info'}
            icon={currentNotification ? getNotificationIcon(currentNotification.type) : <NotificationsIcon />}
            action={
              <IconButton
                size="small"
                aria-label="close"
                color="inherit"
                onClick={handleCloseNotification}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            }
            sx={{ width: '100%' }}
          >
            <Typography variant="subtitle2" fontWeight="bold">
              {currentNotification?.title}
            </Typography>
            <Typography variant="body2">
              {currentNotification?.message}
            </Typography>
          </Alert>
        </Snackbar>
      </Container>
    </Box>
  );
}
