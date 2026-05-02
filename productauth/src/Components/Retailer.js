import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Container,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Grid,
  Box,
  Snackbar,
  Alert,
  Chip,
  CircularProgress,
  Stepper,
  Step,
  StepLabel,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from "@mui/material";
import StoreIcon from '@mui/icons-material/Store';
import InventoryIcon from '@mui/icons-material/Inventory';
import SellIcon from '@mui/icons-material/Sell';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import ReceiptIcon from '@mui/icons-material/Receipt';
import TrackChangesIcon from '@mui/icons-material/TrackChanges';

import bgImage from "../assets/bg1.jpg";   // adjust path
import logo from "../assets/logo.jpg";    // adjust path

const steps = ['Submit Business Documents', 'Wait for Verification', 'Start Retailing'];

const Retailer = () => {
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [availableProducts, setAvailableProducts] = useState([]);
  const [sellData, setSellData] = useState({
    productId: "",
    status: "Sold",
  });
  const [orderData, setOrderData] = useState({
    productId: "",
    quantity: 1,
    notes: ""
  });
  const [message, setMessage] = useState({ text: "", type: "info" });
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [orderDialogOpen, setOrderDialogOpen] = useState(false);
  const [trackingDialogOpen, setTrackingDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Registration states
  const [registrationData, setRegistrationData] = useState({
    companyName: '',
    phone: '',
    address: '',
    businessType: '',
    description: ''
  });
  const [documents, setDocuments] = useState({
    businessRegistration: null,
    taxCertificate: null,
    shopActLicense: null,
    addressProof: null,
    bankReferences: null
  });

  const token = localStorage.getItem("token");
  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

  // Helper: parse productData and return id, name, description only
  const getCleanProduct = (product) => {
    const raw = product?.productData;
    let data = null;

    if (raw && typeof raw === "object") {
      data = raw;
    } else if (typeof raw === "string") {
      try {
        data = JSON.parse(raw);
      } catch (e) {
        data = null;
      }
    }

    const id =
      data?.productId ||
      product.localId ||
      product._id ||
      "";

    const name =
      data?.Name ||
      data?.productName ||
      data?.name ||
      "Unnamed Product";

    const description =
      data?.description ||
      "";

    return { id, name, description };
  };

  // Fetch user info and check verification status
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const userData = res.data.user;
        setUser(userData);

        if (userData.role === 'Retailer' && userData.status === 'Pending') {
          setActiveStep(1);
        } else if (userData.role === 'Retailer' && userData.status === 'Verified') {
          setActiveStep(2);
          fetchProducts();
          fetchAvailableProducts();
        } else {
          setActiveStep(0);
        }

        if (userData) {
          setRegistrationData(prev => ({
            ...prev,
            companyName: userData.name || '',
            phone: userData.phone || '',
            address: userData.address || '',
            businessType: userData.businessType || '',
            description: userData.description || ''
          }));
        }
      } catch (err) {
        console.error("Error fetching user:", err);
        showMessage("❌ Failed to load user data", "error");
      }
    };
    fetchUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Fetch products assigned to retailer (only when verified)
  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/retailer/products`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProducts(res.data.products || []);
    } catch (err) {
      console.error("Error fetching products:", err);
      if (err.response?.status !== 404) {
        showMessage("❌ Failed to load products", "error");
      }
    }
  };

  // Fetch available products from suppliers
  const fetchAvailableProducts = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/retailer/available-products`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAvailableProducts(res.data.products || []);
    } catch (err) {
      console.error("Error fetching available products:", err);
      if (err.response?.status !== 404) {
        showMessage("❌ Failed to load available products", "error");
      }
    }
  };

  // Handle registration input changes
  const handleRegistrationChange = (e) => {
    setRegistrationData({ ...registrationData, [e.target.name]: e.target.value });
  };

  // Handle document uploads
  const handleDocumentUpload = (documentType, file) => {
    setDocuments(prev => ({
      ...prev,
      [documentType]: file
    }));
  };

  // Submit registration documents
  const submitRegistration = async () => {
    if (!documents.businessRegistration || !documents.taxCertificate || !documents.shopActLicense) {
      showMessage("⚠️ Please upload all required documents", "error");
      return;
    }

    if (!registrationData.companyName || !registrationData.phone || !registrationData.address || !registrationData.businessType) {
      showMessage("⚠️ Please fill in all required fields", "error");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();

      Object.keys(registrationData).forEach(key => {
        if (registrationData[key]) {
          formData.append(key, registrationData[key]);
        }
      });

      Object.keys(documents).forEach(key => {
        if (documents[key]) {
          formData.append(key, documents[key]);
        }
      });

      const res = await axios.post(
        `${API_URL}/api/retailer/register`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      showMessage("✅ Registration submitted successfully! Waiting for SuperAdmin approval.", "success");
      setActiveStep(1);
      setUser(res.data.user);
    } catch (err) {
      console.error("Registration error:", err);
      showMessage(err.response?.data?.message || "❌ Registration failed", "error");
    } finally {
      setLoading(false);
    }
  };

  // Handle product order from supplier
  const handleOrder = async (e) => {
    e.preventDefault();

    if (!orderData.productId) {
      return showMessage("⚠️ Please select a product first", "warning");
    }

    setLoading(true);
    try {
      await axios.post(
        `${API_URL}/api/retailer/order-product`,
        orderData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      showMessage("✅ Order placed successfully! Supplier will process your request.", "success");
      setOrderData({ productId: "", quantity: 1, notes: "" });
      setOrderDialogOpen(false);
      fetchAvailableProducts();
    } catch (err) {
      console.error("Order error:", err.response?.data || err.message);
      showMessage(
        err.response?.data?.message || "❌ Failed to place order",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  // Handle product sale/status update
  const handleSell = async (e) => {
    e.preventDefault();

    if (!sellData.productId) {
      return showMessage("⚠️ Please select a product first", "warning");
    }

    setLoading(true);
    try {
      await axios.post(
        `${API_URL}/api/retailer/update-stock`,
        sellData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      showMessage("✅ Product status updated successfully!", "success");
      setSellData({ productId: "", status: "Sold" });
      fetchProducts();
    } catch (err) {
      console.error("Sell error:", err.response?.data || err.message);
      showMessage(
        err.response?.data?.message || "❌ Failed to update product status",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  // View product tracking
  const viewTracking = async (product) => {
    setSelectedProduct(product);
    setTrackingDialogOpen(true);
  };

  // Snackbar helper
  const showMessage = (text, type) => {
    setMessage({ text, type });
    setOpen(true);
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        backgroundImage: `url(${bgImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        py: { xs: 4, md: 6 },
      }}
    >
      <Container sx={{ mt: 2, mb: 4, bgcolor: "transparent" }}>
        {/* Header with logo */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
          <Box
            component="img"
            src={logo}
            alt="Logo"
            sx={{
              width: 56,
              height: 56,
              borderRadius: 2,
              objectFit: "cover",
              boxShadow: 2,
            }}
          />
          <StoreIcon sx={{ fontSize: 40, color: "success.main" }} />
          <Box>
            <Typography variant="h4" fontWeight="bold">
              Retailer Dashboard
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              Manage your store inventory and product sales
            </Typography>
            {user && (
              <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
                <Chip
                  label={`Status: ${user.status || 'Not Registered'}`}
                  color={
                    user.status === 'Verified' ? 'success' :
                      user.status === 'Pending' ? 'warning' : 'default'
                  }
                  size="small"
                />
                <Chip
                  label={`Role: ${user.role || 'User'}`}
                  variant="outlined"
                  size="small"
                />
              </Box>
            )}
          </Box>
        </Box>

        {/* Registration Stepper */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Stepper activeStep={activeStep} alternativeLabel>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </Paper>

        {/* STEP 1: Document Submission */}
        {activeStep === 0 && (
          <Card sx={{ mb: 4 }}>
            <CardContent>
              <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CloudUploadIcon />
                Retailer Registration
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                Complete your retailer registration by submitting your business documents for SuperAdmin verification
              </Typography>

              <Grid container spacing={3}>
                {/* Company Information */}
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Store Name *"
                    name="companyName"
                    value={registrationData.companyName}
                    onChange={handleRegistrationChange}
                    required
                    placeholder="Enter your store/business name"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Phone Number *"
                    name="phone"
                    value={registrationData.phone}
                    onChange={handleRegistrationChange}
                    required
                    placeholder="+1234567890"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Business Type *"
                    name="businessType"
                    value={registrationData.businessType}
                    onChange={handleRegistrationChange}
                    required
                    placeholder="e.g., Retail Store, Supermarket, Online Retail"
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Store Address *"
                    name="address"
                    multiline
                    rows={2}
                    value={registrationData.address}
                    onChange={handleRegistrationChange}
                    required
                    placeholder="Full business address"
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Business Description"
                    name="description"
                    multiline
                    rows={3}
                    value={registrationData.description}
                    onChange={handleRegistrationChange}
                    placeholder="Describe your retail business, product categories, and target market"
                  />
                </Grid>

                {/* Document Uploads */}
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>
                    Required Documents *
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Upload clear scans/photos of your business documents. All marked documents are required.
                  </Typography>
                </Grid>

                {[
                  { key: 'businessRegistration', label: 'Business Registration Certificate *', required: true },
                  { key: 'taxCertificate', label: 'Tax Certificate (NTN) *', required: true },
                  { key: 'shopActLicense', label: 'Shop Act License *', required: true },
                  { key: 'addressProof', label: 'Address Proof', required: false },
                  { key: 'bankReferences', label: 'Bank References', required: false }
                ].map((doc) => (
                  <Grid item xs={12} md={6} key={doc.key}>
                    <Button
                      variant="outlined"
                      component="label"
                      fullWidth
                      startIcon={<CloudUploadIcon />}
                      sx={{ height: '56px', mb: 1 }}
                      color={doc.required && !documents[doc.key] ? "error" : "primary"}
                    >
                      {documents[doc.key] ? `✓ ${documents[doc.key].name}` : doc.label}
                      <input
                        type="file"
                        hidden
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={(e) => handleDocumentUpload(doc.key, e.target.files[0])}
                      />
                    </Button>
                    {doc.required && !documents[doc.key] && (
                      <Typography variant="caption" color="error">
                        This document is required
                      </Typography>
                    )}
                  </Grid>
                ))}

                <Grid item xs={12}>
                  <Button
                    variant="contained"
                    size="large"
                    onClick={submitRegistration}
                    disabled={loading ||
                      !documents.businessRegistration ||
                      !documents.taxCertificate ||
                      !documents.shopActLicense ||
                      !registrationData.companyName ||
                      !registrationData.phone ||
                      !registrationData.businessType ||
                      !registrationData.address
                    }
                    startIcon={loading ? <CircularProgress size={20} /> : <VerifiedUserIcon />}
                    sx={{ py: 1.5, px: 4 }}
                  >
                    {loading ? "Submitting..." : "Submit for Verification"}
                  </Button>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                    * Required fields and documents must be completed. Your registration will be reviewed by SuperAdmin within 24-48 hours.
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        )}

        {/* STEP 2: Waiting for Verification */}
        {activeStep === 1 && (
          <Card sx={{ mb: 4 }}>
            <CardContent>
              <Alert severity="warning" sx={{ mb: 2 }}>
                <Typography variant="h6">
                  ⏳ Waiting for SuperAdmin Approval
                </Typography>
                <Typography>
                  Your retailer registration is under review. You will be able to receive and sell products once verified by the SuperAdmin.
                </Typography>
              </Alert>
              <Typography variant="body2" color="text.secondary">
                Status: <Chip label="Pending Verification" color="warning" size="small" />
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                We'll notify you once your account is verified. This usually takes 24-48 hours.
              </Typography>

              {user && (
                <Box sx={{ mt: 3, p: 2, backgroundColor: 'grey.50', borderRadius: 1 }}>
                  <Typography variant="h6" gutterBottom>
                    Submitted Information
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <Typography variant="body2"><strong>Store Name:</strong> {user.name}</Typography>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="body2"><strong>Business Type:</strong> {user.businessType}</Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Typography variant="body2"><strong>Submitted:</strong> {user.registrationDate ? new Date(user.registrationDate).toLocaleDateString() : "N/A"}</Typography>
                    </Grid>
                    {user.blockchainTx && (
                      <Grid item xs={12}>
                        <Typography variant="body2">
                          <strong>Blockchain Tx:</strong> {user.blockchainTx.substring(0, 20)}...
                        </Typography>
                      </Grid>
                    )}
                  </Grid>
                </Box>
              )}
            </CardContent>
          </Card>
        )}

        {/* STEP 3: Verified Retailer Dashboard */}
        {activeStep === 2 && (
          <>
            <Alert severity="success" sx={{ mb: 3 }}>
              <Typography variant="h6">
                ✅ Account Verified
              </Typography>
              <Typography>
                Your retailer account has been approved by SuperAdmin. You can now order products from suppliers and manage your inventory.
              </Typography>
            </Alert>

            <Grid container spacing={3}>
              {/* Available Products from Suppliers */}
              <Grid item xs={12} md={6}>
                <Card sx={{ borderRadius: 3, mb: 3 }}>
                  <CardContent>
                    <Typography variant="h5" sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                      <InventoryIcon />
                      Available Products ({availableProducts.length})
                    </Typography>

                    {availableProducts.length > 0 ? (
                      <TableContainer>
                        <Table>
                          <TableHead>
                            <TableRow>
                              <TableCell><strong>Product Name</strong></TableCell>
                              <TableCell><strong>Description</strong></TableCell>
                              <TableCell><strong>Supplier</strong></TableCell>
                              <TableCell><strong>Price</strong></TableCell>
                              <TableCell><strong>Action</strong></TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {availableProducts.map((product) => {
                              const { name, description } = getCleanProduct(product);
                              return (
                                <TableRow key={product._id}>
                                  <TableCell>{name}</TableCell>
                                  <TableCell>{description || "-"}</TableCell>
                                  <TableCell>{product.supplier?.name || 'Unknown Supplier'}</TableCell>
                                  <TableCell>${product.price || 'N/A'}</TableCell>
                                  <TableCell>
                                    <Button
                                      variant="contained"
                                      color="primary"
                                      size="small"
                                      onClick={() => {
                                        setOrderData({ ...orderData, productId: product._id });
                                        setOrderDialogOpen(true);
                                      }}
                                      startIcon={<ReceiptIcon />}
                                    >
                                      Order
                                    </Button>
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    ) : (
                      <Box sx={{ textAlign: 'center', py: 4 }}>
                        <Typography color="text.secondary">
                          No products available from suppliers yet.
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                          Check back later for available products.
                        </Typography>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>

              {/* Your Inventory */}
              <Grid item xs={12} md={6}>
                <Card sx={{ borderRadius: 3 }}>
                  <CardContent>
                    <Typography variant="h5" sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                      <StoreIcon />
                      Your Inventory ({products.length})
                    </Typography>

                    {products.length > 0 ? (
                      <TableContainer>
                        <Table>
                          <TableHead>
                            <TableRow>
                              <TableCell><strong>Product ID</strong></TableCell>
                              <TableCell><strong>Product Name</strong></TableCell>
                              <TableCell><strong>Status</strong></TableCell>
                              <TableCell><strong>Actions</strong></TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {products.map((p) => {
                              const { id, name } = getCleanProduct(p);
                              return (
                                <TableRow
                                  key={p._id}
                                  sx={{
                                    backgroundColor: sellData.productId === p._id ? 'action.hover' : 'inherit'
                                  }}
                                >
                                  <TableCell>{id}</TableCell>
                                  <TableCell>{name}</TableCell>
                                  <TableCell>
                                    <Chip
                                      label={p.status}
                                      color={
                                        p.status === 'Sold' ? 'success' :
                                          p.status === 'Delivered' ? 'primary' : 'default'
                                      }
                                      size="small"
                                    />
                                  </TableCell>
                                  <TableCell>
                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                      <Button
                                        variant={sellData.productId === p._id ? "contained" : "outlined"}
                                        color="success"
                                        size="small"
                                        onClick={() => setSellData({ ...sellData, productId: p._id })}
                                        startIcon={<SellIcon />}
                                      >
                                        Sell
                                      </Button>
                                      <Button
                                        variant="outlined"
                                        color="info"
                                        size="small"
                                        onClick={() => viewTracking(p)}
                                        startIcon={<TrackChangesIcon />}
                                      >
                                        Track
                                      </Button>
                                    </Box>
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    ) : (
                      <Box sx={{ textAlign: 'center', py: 4 }}>
                        <Typography color="text.secondary">
                          No products in your inventory yet.
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                          Order products from available suppliers to build your inventory.
                        </Typography>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>

              {/* Sell Product Section */}
              <Grid item xs={12} md={6}>
                <Card sx={{ borderRadius: 3 }}>
                  <CardContent>
                    <Typography variant="h5" sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                      <SellIcon />
                      Update Product Status
                    </Typography>

                    {sellData.productId && (
                      <Alert severity="info" sx={{ mb: 2 }}>
                        Selected: {products.find(p => p._id === sellData.productId)?.localId ||
                          getCleanProduct(products.find(p => p._id === sellData.productId) || {}).id}
                      </Alert>
                    )}

                    <form onSubmit={handleSell}>
                      <FormControl fullWidth sx={{ mb: 2 }}>
                        <InputLabel id="status-label">Product Status</InputLabel>
                        <Select
                          labelId="status-label"
                          label="Product Status"
                          value={sellData.status}
                          onChange={(e) => setSellData({ ...sellData, status: e.target.value })}
                        >
                          <MenuItem value="Sold">Sold</MenuItem>
                          <MenuItem value="In Stock">In Stock</MenuItem>
                          <MenuItem value="Out of Stock">Out of Stock</MenuItem>
                          <MenuItem value="Returned">Returned</MenuItem>
                          <MenuItem value="Damaged">Damaged</MenuItem>
                        </Select>
                      </FormControl>

                      <Button
                        type="submit"
                        variant="contained"
                        color="success"
                        fullWidth
                        size="large"
                        disabled={loading || !sellData.productId}
                        startIcon={loading ? <CircularProgress size={20} /> : <SellIcon />}
                        sx={{ py: 1.5, fontWeight: 'bold' }}
                      >
                        {loading ? "Updating..." : "Update Product Status"}
                      </Button>
                    </form>

                    <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
                      Update product status when you sell or change inventory
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              {/* Quick Stats */}
              <Grid item xs={12} md={6}>
                <Card sx={{ p: 2 }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Inventory Summary
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">Total Products:</Typography>
                      <Typography variant="body2" fontWeight="bold">{products.length}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">Sold:</Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {products.filter(p => p.status === 'Sold').length}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">In Stock:</Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {products.filter(p => p.status === 'Delivered' || p.status === 'In Stock').length}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2">Available from Suppliers:</Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {availableProducts.length}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </>
        )}

        {/* Order Product Dialog */}
        <Dialog open={orderDialogOpen} onClose={() => setOrderDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>
            <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <ReceiptIcon />
              Order Product
            </Typography>
          </DialogTitle>
          <DialogContent>
            <form onSubmit={handleOrder}>
              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary">
                    Product: {
                      (() => {
                        const p = availableProducts.find(p => p._id === orderData.productId);
                        return p ? getCleanProduct(p).name : 'Selected Product';
                      })()
                    }
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Quantity"
                    type="number"
                    value={orderData.quantity}
                    onChange={(e) => setOrderData({ ...orderData, quantity: parseInt(e.target.value) || 1 })}
                    inputProps={{ min: 1 }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Order Notes (Optional)"
                    multiline
                    rows={3}
                    value={orderData.notes}
                    onChange={(e) => setOrderData({ ...orderData, notes: e.target.value })}
                    placeholder="Any special instructions for the supplier..."
                  />
                </Grid>
              </Grid>
            </form>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOrderDialogOpen(false)}>Cancel</Button>
            <Button
              onClick={handleOrder}
              variant="contained"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : <ReceiptIcon />}
            >
              {loading ? "Placing Order..." : "Place Order"}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Product Tracking Dialog */}
        <Dialog open={trackingDialogOpen} onClose={() => setTrackingDialogOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle>
            <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <TrackChangesIcon />
              Product Tracking
            </Typography>
          </DialogTitle>
          <DialogContent>
            {selectedProduct && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  {getCleanProduct(selectedProduct).name}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Product ID: {getCleanProduct(selectedProduct).id}
                </Typography>

                <Box sx={{ mt: 3 }}>
                  <Typography variant="body1" gutterBottom>
                    Current Status: <Chip label={selectedProduct.status} color="primary" />
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Full supply chain tracking information would be displayed here...
                  </Typography>
                </Box>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setTrackingDialogOpen(false)}>Close</Button>
          </DialogActions>
        </Dialog>

        {/* Snackbar for messages */}
        <Snackbar
          open={open}
          autoHideDuration={6000}
          onClose={() => setOpen(false)}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <Alert
            onClose={() => setOpen(false)}
            severity={message.type || "info"}
            sx={{ width: "100%" }}
          >
            {message.text}
          </Alert>
        </Snackbar>
      </Container>
    </Box>
  );
};

export default Retailer;
