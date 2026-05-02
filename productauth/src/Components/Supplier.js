import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import {
  Container,
  Typography,
  TextField,
  Select,
  MenuItem,
  Button,
  Card,
  CardContent,
  Grid,
  Box,
  InputLabel,
  FormControl,
  Snackbar,
  Alert,
  Chip,
  CircularProgress,
  Stepper,
  Step,
  StepLabel,
  Paper,
  Stack,
  Tooltip,
  IconButton,
  Badge,
  Menu,
  ListItemIcon,
  ListItemText,
  Divider,
  useTheme,
  useMediaQuery
} from "@mui/material";
import {
  LocalShipping,
  Inventory,
  Store,
  CloudUpload,
  VerifiedUser,
  Notifications,
  Refresh,
  Business,
  Close,
  CheckCircle,
  Schedule,
  Warning,
  Error as ErrorIcon
} from "@mui/icons-material";
import bgImage from "../assets/transfer3.jpg"; // adjust path to your bg.jpg

const steps = ["Submit Documents", "Verification", "Start Operations"];

const NOTIFICATION_TYPES = {
  TRANSFER_SUCCESS: "transfer_success",
  TRANSFER_FAILED: "transfer_failed",
  DOCUMENT_APPROVED: "document_approved",
  DOCUMENT_REJECTED: "document_rejected",
  NEW_PRODUCT: "new_product",
  SYSTEM_ALERT: "system_alert",
};

export default function SupplierDashboard() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [products, setProducts] = useState([]);
  const [retailers, setRetailers] = useState([]);
  const [transferData, setTransferData] = useState({
    productId: "",
    retailerId: "",
    fromLocation: "",
    toLocation: "",
    status: "In Transit",
  });
  const [message, setMessage] = useState({ text: "", type: "info" });
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState({
    products: false,
    retailers: false,
    transfer: false,
    documents: false,
    refresh: false,
  });
  const [user, setUser] = useState(null);
  const [activeStep, setActiveStep] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [notificationAnchor, setNotificationAnchor] = useState(null);

  const [businessData, setBusinessData] = useState({
    companyName: "",
    phone: "",
    address: "",
    businessType: "",
    description: "",
  });
  const [documents, setDocuments] = useState({
    businessRegistration: null,
    taxCertificate: null,
    warehouseLicense: null,
  });

  const token = localStorage.getItem("token");
  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

  const addNotification = useCallback(
    (
      title,
      message,
      type = NOTIFICATION_TYPES.SYSTEM_ALERT,
      priority = "medium"
    ) => {
      const newNotification = {
        id: Date.now(),
        title,
        message,
        type,
        priority,
        timestamp: new Date(),
        read: false,
      };

      setNotifications((prev) => [newNotification, ...prev.slice(0, 49)]);
      setUnreadNotifications((prev) => prev + 1);

      if (priority === "high") {
        showMessage(`${title}: ${message}`, "warning");
      }
    },
    []
  );

  const markNotificationsAsRead = () => {
    setNotifications((prev) =>
      prev.map((notification) => ({ ...notification, read: true }))
    );
    setUnreadNotifications(0);
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case NOTIFICATION_TYPES.TRANSFER_SUCCESS:
        return <CheckCircle color="success" />;
      case NOTIFICATION_TYPES.TRANSFER_FAILED:
        return <ErrorIcon color="error" />;
      case NOTIFICATION_TYPES.DOCUMENT_APPROVED:
        return <VerifiedUser color="success" />;
      case NOTIFICATION_TYPES.DOCUMENT_REJECTED:
        return <Warning color="error" />;
      case NOTIFICATION_TYPES.NEW_PRODUCT:
        return <Inventory color="info" />;
      default:
        return <Notifications color="warning" />;
    }
  };

  const getNotificationColor = (type) => {
    switch (type) {
      case NOTIFICATION_TYPES.TRANSFER_SUCCESS:
      case NOTIFICATION_TYPES.DOCUMENT_APPROVED:
        return "success";
      case NOTIFICATION_TYPES.TRANSFER_FAILED:
      case NOTIFICATION_TYPES.DOCUMENT_REJECTED:
        return "error";
      case NOTIFICATION_TYPES.NEW_PRODUCT:
        return "info";
      default:
        return "warning";
    }
  };

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const userData = res.data.user;
        setUser(userData);

        const hasSubmittedDocuments =
          userData.documents?.businessRegistration &&
          userData.documents?.taxCertificate;

        if (userData.status === "Verified") {
          setActiveStep(2);
          fetchProducts();
          fetchRetailers();
          addNotification(
            "Account Verified Successfully",
            "Your supplier account has been approved and is now active.",
            NOTIFICATION_TYPES.DOCUMENT_APPROVED,
            "high"
          );
        } else if (userData.status === "Pending" && hasSubmittedDocuments) {
          setActiveStep(1);
          addNotification(
            "Documents Under Review",
            "Your registration documents have been submitted for verification.",
            NOTIFICATION_TYPES.SYSTEM_ALERT,
            "medium"
          );
        } else {
          setActiveStep(0);
        }

        if (userData) {
          setBusinessData((prev) => ({
            ...prev,
            companyName: userData.name || "",
            phone: userData.phone || "",
            address: userData.address || "",
            businessType: userData.businessType || "",
            description: userData.description || "",
          }));
        }
      } catch (err) {
        console.error("Fetch user error:", err);
        addNotification(
          "Profile Load Error",
          "Failed to load your profile information",
          NOTIFICATION_TYPES.SYSTEM_ALERT,
          "high"
        );
      }
    };
    fetchUser();
  }, [token, addNotification, API_URL]);

  const fetchProducts = async () => {
    try {
      setLoading((prev) => ({ ...prev, products: true }));
      const res = await axios.get(`${API_URL}/api/supplier/products`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProducts(res.data.products || []);

      if (res.data.products?.length > 0) {
        addNotification(
          "Products Loaded",
          `Found ${res.data.products.length} products in your inventory`,
          NOTIFICATION_TYPES.NEW_PRODUCT,
          "low"
        );
      }
    } catch (err) {
      console.error("Fetch products error:", err);
      showMessage("Failed to load products", "error");
    } finally {
      setLoading((prev) => ({ ...prev, products: false }));
    }
  };

  const fetchRetailers = async () => {
    try {
      setLoading((prev) => ({ ...prev, retailers: true }));
      const res = await axios.get(`${API_URL}/api/supplier/retailers`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRetailers(res.data.retailers || []);
    } catch (err) {
      console.error("Fetch retailers error:", err);
      showMessage("Failed to load retailers", "error");
    } finally {
      setLoading((prev) => ({ ...prev, retailers: false }));
    }
  };

  const handleRefresh = async () => {
    setLoading((prev) => ({ ...prev, refresh: true }));
    try {
      await Promise.all([fetchProducts(), fetchRetailers()]);
      showMessage("Data refreshed successfully", "success");
      addNotification(
        "Data Refreshed",
        "Your inventory and retailer data has been updated",
        NOTIFICATION_TYPES.SYSTEM_ALERT,
        "low"
      );
    } catch (error) {
      console.error("Refresh error:", error);
    } finally {
      setLoading((prev) => ({ ...prev, refresh: false }));
    }
  };

  const handleBusinessDataChange = (e) => {
    setBusinessData({ ...businessData, [e.target.name]: e.target.value });
  };

  const handleDocumentUpload = (documentType, file) => {
    setDocuments((prev) => ({
      ...prev,
      [documentType]: file,
    }));
  };

  const submitDocuments = async () => {
    if (!documents.businessRegistration || !documents.taxCertificate) {
      showMessage("Please upload required documents", "error");
      return;
    }

    setLoading((prev) => ({ ...prev, documents: true }));
    try {
      const formData = new FormData();

      Object.keys(businessData).forEach((key) => {
        if (businessData[key]) {
          formData.append(key, businessData[key]);
        }
      });

      Object.keys(documents).forEach((key) => {
        if (documents[key]) {
          formData.append(key, documents[key]);
        }
      });

      const res = await axios.post(
        `${API_URL}/api/supplier/register`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      showMessage("Documents submitted for verification", "success");
      setActiveStep(1);
      setUser(res.data.user);

      addNotification(
        "Registration Submitted",
        "Your supplier registration has been submitted for admin approval",
        NOTIFICATION_TYPES.SYSTEM_ALERT,
        "medium"
      );
    } catch (err) {
      console.error("Document submission error:", err);
      showMessage(
        err.response?.data?.message || "Submission failed",
        "error"
      );
      addNotification(
        "Registration Failed",
        err.response?.data?.message || "Unable to submit registration",
        NOTIFICATION_TYPES.DOCUMENT_REJECTED,
        "high"
      );
    } finally {
      setLoading((prev) => ({ ...prev, documents: false }));
    }
  };

  const handleTransfer = async () => {
    const { productId, retailerId, fromLocation, toLocation, status } =
      transferData;

    if (!productId || !retailerId || !fromLocation || !toLocation) {
      showMessage("Please fill all required fields", "error");
      return;
    }

    setLoading((prev) => ({ ...prev, transfer: true }));
    try {
      const res = await axios.post(
        `${API_URL}/api/supplier/transfer-to-retailer`,
        transferData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      showMessage("Product transferred successfully", "success");
      setTransferData({
        productId: "",
        retailerId: "",
        fromLocation: "",
        toLocation: "",
        status: "In Transit",
      });
      fetchProducts();

      addNotification(
        "Transfer Completed",
        "Product has been successfully transferred to retailer",
        NOTIFICATION_TYPES.TRANSFER_SUCCESS,
        "medium"
      );
    } catch (err) {
      console.error("Transfer error:", err);
      showMessage(err.response?.data?.message || "Transfer failed", "error");
      addNotification(
        "Transfer Failed",
        err.response?.data?.message || "Unable to complete product transfer",
        NOTIFICATION_TYPES.TRANSFER_FAILED,
        "high"
      );
    } finally {
      setLoading((prev) => ({ ...prev, transfer: false }));
    }
  };

  const showMessage = (text, type) => {
    setMessage({ text, type });
    setOpen(true);
  };

  // helper: parse productData string and only return id, name, description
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
      data?.productName ||
      data?.name ||
      "Unnamed Product";

    const description =
      data?.description || "";

    return { id, name, description };
  };

  const stats = {
    totalProducts: products.length,
    verifiedRetailers: retailers.length,
  };

  // White glassmorphism styles
  const glassCardSx = {
    borderRadius: 4,
    background: "rgba(255, 255, 255, 0.75)",
    border: "1px solid rgba(255, 255, 255, 0.9)",
    boxShadow: "0 18px 45px rgba(15, 23, 42, 0.15)",
    backdropFilter: "blur(18px)",
    WebkitBackdropFilter: "blur(18px)",
  };

  const glassPaperSx = {
    ...glassCardSx,
    background: "rgba(255, 255, 255, 0.8)",
  };

  const glassAlertSx = {
    background: "rgba(255, 255, 255, 0.85)",
    borderRadius: 3,
    border: "1px solid rgba(22,163,74,0.3)",
    backdropFilter: "blur(16px)",
    WebkitBackdropFilter: "blur(16px)",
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
      <Container
        maxWidth="xl"
        sx={{
          py: 4,
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Header */}
        <Box sx={{ mb: 6 }}>
          <Box
            sx={{
              ...glassCardSx,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 4,
              px: { xs: 2.5, md: 3.5 },
              py: { xs: 2, md: 2.5 },
            }}
          >
            <Box>
              <Typography
                variant={isMobile ? "h5" : "h4"}
                fontWeight={700}
                gutterBottom
                sx={{ letterSpacing: 0.2, color: "#111827" }}
              >
                Supplier Dashboard
              </Typography>
              <Typography
                variant="body1"
                sx={{ color: "rgba(55,65,81,0.8)" }}
              >
                Manage your supply chain operations
              </Typography>
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Tooltip title="Notifications">
                <IconButton
                  onClick={(e) => setNotificationAnchor(e.currentTarget)}
                  size="large"
                  sx={{
                    backgroundColor: "rgba(255,255,255,0.9)",
                    border: "1px solid rgba(209,213,219,0.9)",
                    backdropFilter: "blur(10px)",
                    "&:hover": {
                      backgroundColor: "rgba(249,250,251,1)",
                    },
                  }}
                >
                  <Badge badgeContent={unreadNotifications} color="error">
                    <Notifications sx={{ color: "#111827" }} />
                  </Badge>
                </IconButton>
              </Tooltip>

              {activeStep === 2 && (
                <Tooltip title="Refresh Data">
                  <IconButton
                    onClick={handleRefresh}
                    disabled={loading.refresh}
                    sx={{
                      backgroundColor: "rgba(255,255,255,0.9)",
                      border: "1px solid rgba(209,213,219,0.9)",
                      backdropFilter: "blur(10px)",
                      "&:hover": {
                        backgroundColor: "rgba(240,253,244,1)",
                      },
                    }}
                  >
                    <Refresh sx={{ color: "#16a34a" }} />
                  </IconButton>
                </Tooltip>
              )}

              {user && (
                <Chip
                  icon={<Business />}
                  label={user.name || "Supplier"}
                  color={user.status === "Verified" ? "success" : "warning"}
                  variant="outlined"
                  sx={{
                    borderRadius: 999,
                    borderColor: "rgba(209,213,219,0.9)",
                    backgroundColor: "rgba(255,255,255,0.85)",
                    color: "#111827",
                    "& .MuiChip-icon": {
                      color:
                        user.status === "Verified"
                          ? "#16a34a"
                          : "#eab308",
                    },
                  }}
                />
              )}
            </Box>
          </Box>

          {activeStep === 2 && (
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ ...glassCardSx, p: 3 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Inventory color="primary" />
                    <Box>
                      <Typography
                        variant="h4"
                        fontWeight={600}
                        sx={{ color: "#111827" }}
                      >
                        {stats.totalProducts}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{ color: "rgba(75,85,99,0.9)" }}
                      >
                        Total Products
                      </Typography>
                    </Box>
                  </Box>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ ...glassCardSx, p: 3 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Store color="secondary" />
                    <Box>
                      <Typography
                        variant="h4"
                        fontWeight={600}
                        sx={{ color: "#111827" }}
                      >
                        {stats.verifiedRetailers}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{ color: "rgba(75,85,99,0.9)" }}
                      >
                        Retailers
                      </Typography>
                    </Box>
                  </Box>
                </Card>
              </Grid>
            </Grid>
          )}

          <Paper sx={{ ...glassPaperSx, p: 3, mb: 4 }}>
            <Stepper
              activeStep={activeStep}
              alternativeLabel={!isMobile}
              sx={{
                "& .MuiStepLabel-label": {
                  color: "rgba(55,65,81,0.8)",
                },
                "& .MuiStepIcon-root": {
                  color: "rgba(209,213,219,0.9)",
                },
                "& .MuiStepIcon-root.Mui-active": {
                  color: theme.palette.primary.main,
                },
                "& .MuiStepIcon-root.Mui-completed": {
                  color: theme.palette.success.main,
                },
              }}
            >
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </Paper>
        </Box>

        {/* Notifications Menu */}
        <Menu
          anchorEl={notificationAnchor}
          open={Boolean(notificationAnchor)}
          onClose={() => setNotificationAnchor(null)}
          sx={{ mt: 2 }}
          PaperProps={{
            sx: {
              ...glassCardSx,
              width: 400,
              maxWidth: "90vw",
              maxHeight: 500,
              background: "rgba(255,255,255,0.9)",
            },
          }}
        >
          <Box sx={{ p: 2 }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 2,
              }}
            >
              <Typography
                variant="h6"
                fontWeight={600}
                sx={{ color: "#111827" }}
              >
                Notifications
              </Typography>
              <Box>
                {unreadNotifications > 0 && (
                  <Button
                    size="small"
                    onClick={markNotificationsAsRead}
                    sx={{ mr: 1 }}
                  >
                    Mark all read
                  </Button>
                )}
                <IconButton
                  size="small"
                  onClick={() => setNotificationAnchor(null)}
                >
                  <Close sx={{ color: "#6b7280" }} />
                </IconButton>
              </Box>
            </Box>
            <Divider
              sx={{
                borderColor: "rgba(209,213,219,0.8)",
                mb: 1,
              }}
            />

            <Box sx={{ maxHeight: 400, overflow: "auto" }}>
              {notifications.length === 0 ? (
                <Box sx={{ p: 3, textAlign: "center" }}>
                  <Notifications
                    sx={{
                      fontSize: 48,
                      color: "rgba(156,163,175,0.9)",
                      mb: 2,
                    }}
                  />
                  <Typography
                    variant="body2"
                    sx={{ color: "rgba(75,85,99,0.9)" }}
                  >
                    No notifications
                  </Typography>
                </Box>
              ) : (
                notifications.map((notification) => (
                  <MenuItem
                    key={notification.id}
                    sx={{
                      py: 2,
                      borderLeft:
                        notification.priority === "high" ? "4px solid" : "none",
                      borderColor: "error.main",
                      bgcolor: notification.read
                        ? "transparent"
                        : "rgba(239,246,255,0.9)",
                    }}
                  >
                    <ListItemIcon>
                      {getNotificationIcon(notification.type)}
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Typography
                          variant="subtitle2"
                          fontWeight={600}
                          sx={{ color: "#111827" }}
                        >
                          {notification.title}
                        </Typography>
                      }
                      secondary={
                        <Box>
                          <Typography
                            variant="body2"
                            sx={{
                              mt: 0.5,
                              color: "rgba(55,65,81,0.9)",
                            }}
                          >
                            {notification.message}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{
                              mt: 1,
                              display: "block",
                              color: "rgba(156,163,175,0.9)",
                            }}
                          >
                            {new Date(
                              notification.timestamp
                            ).toLocaleTimeString()}
                          </Typography>
                        </Box>
                      }
                    />
                  </MenuItem>
                ))
              )}
            </Box>
          </Box>
        </Menu>

        {/* STEP 1: Document Submission */}
        {activeStep === 0 && (
          <Card sx={{ ...glassCardSx, mb: 4 }}>
            <CardContent sx={{ p: { xs: 3, md: 4 } }}>
              <Typography
                variant="h5"
                fontWeight={600}
                gutterBottom
                sx={{ color: "#111827" }}
              >
                Supplier Registration
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  mb: 4,
                  color: "rgba(75,85,99,0.9)",
                }}
              >
                Complete your business profile to start operations
              </Typography>

              <Grid container spacing={4}>
                {user && (
                  <Grid item xs={12}>
                    <Alert severity="info" sx={{ borderRadius: 3 }}>
                      <Stack spacing={1}>
                        <Typography variant="body2">
                          <strong>Email:</strong> {user.email}
                        </Typography>
                        {user.walletAddress && (
                          <Typography variant="body2">
                            <strong>Wallet:</strong>{" "}
                            {user.walletAddress.slice(0, 10)}...
                            {user.walletAddress.slice(-8)}
                          </Typography>
                        )}
                      </Stack>
                    </Alert>
                  </Grid>
                )}

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Company Name"
                    name="companyName"
                    value={businessData.companyName}
                    onChange={handleBusinessDataChange}
                    required
                    variant="outlined"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Phone"
                    name="phone"
                    value={businessData.phone}
                    onChange={handleBusinessDataChange}
                    variant="outlined"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Business Type"
                    name="businessType"
                    value={businessData.businessType}
                    onChange={handleBusinessDataChange}
                    variant="outlined"
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Business Address"
                    name="address"
                    multiline
                    rows={2}
                    value={businessData.address}
                    onChange={handleBusinessDataChange}
                    required
                    variant="outlined"
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Description"
                    name="description"
                    multiline
                    rows={3}
                    value={businessData.description}
                    onChange={handleBusinessDataChange}
                    variant="outlined"
                  />
                </Grid>

                <Grid item xs={12}>
                  <Typography
                    variant="h6"
                    gutterBottom
                    sx={{ color: "#111827" }}
                  >
                    Required Documents
                  </Typography>
                </Grid>

                {[
                  {
                    key: "businessRegistration",
                    label: "Business Registration",
                    required: true,
                  },
                  { key: "taxCertificate", label: "Tax Certificate", required: true },
                  {
                    key: "warehouseLicense",
                    label: "Warehouse License",
                    required: false,
                  },
                ].map((doc) => (
                  <Grid item xs={12} md={6} key={doc.key}>
                    <Button
                      variant="outlined"
                      component="label"
                      fullWidth
                      startIcon={<CloudUpload />}
                      sx={{
                        py: 1.5,
                        borderRadius: 3,
                        borderColor: "rgba(209,213,219,0.9)",
                        color: "#111827",
                        backgroundColor: "rgba(255,255,255,0.9)",
                        backdropFilter: "blur(16px)",
                        WebkitBackdropFilter: "blur(16px)",
                        "&:hover": {
                          borderColor: "rgba(59,130,246,0.9)",
                          backgroundColor: "rgba(249,250,251,1)",
                        },
                      }}
                    >
                      {documents[doc.key] ? documents[doc.key].name : doc.label}
                      <input
                        type="file"
                        hidden
                        onChange={(e) =>
                          handleDocumentUpload(doc.key, e.target.files[0])
                        }
                      />
                    </Button>
                  </Grid>
                ))}

                <Grid item xs={12}>
                  <Button
                    variant="contained"
                    size="large"
                    onClick={submitDocuments}
                    disabled={
                      loading.documents ||
                      !documents.businessRegistration ||
                      !documents.taxCertificate
                    }
                    startIcon={
                      loading.documents ? (
                        <CircularProgress size={20} />
                      ) : (
                        <VerifiedUser />
                      )
                    }
                    sx={{
                      minWidth: 220,
                      borderRadius: 999,
                      px: 4,
                      py: 1.4,
                      textTransform: "none",
                      fontWeight: 600,
                      fontSize: 15,
                    }}
                  >
                    {loading.documents ? "Submitting..." : "Submit Registration"}
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        )}

        {/* STEP 2: Verification */}
        {activeStep === 1 && (
          <Card sx={{ ...glassCardSx, mb: 4 }}>
            <CardContent sx={{ p: { xs: 4, md: 6 }, textAlign: "center" }}>
              <Schedule
                sx={{
                  fontSize: 64,
                  color: "warning.main",
                  mb: 3,
                }}
              />
              <Typography
                variant="h4"
                fontWeight={600}
                gutterBottom
                sx={{ color: "#111827" }}
              >
                Under Review
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  mb: 4,
                  maxWidth: 500,
                  mx: "auto",
                  color: "rgba(75,85,99,0.9)",
                }}
              >
                Your supplier application is being reviewed. You will be notified
                once verified.
              </Typography>
              <Chip
                label="Pending Verification"
                color="warning"
                size="large"
                sx={{
                  borderRadius: 999,
                  px: 2.5,
                  backgroundColor: "rgba(253,230,138,0.4)",
                  border: "1px solid rgba(234,179,8,0.5)",
                }}
              />
            </CardContent>
          </Card>
        )}

        {/* STEP 3: Operations */}
        {activeStep === 2 && (
          <>
            <Alert severity="success" sx={{ ...glassAlertSx, mb: 4 }}>
              Your supplier account is verified and ready for operations.
            </Alert>

            {/* Products – id, name, description, Select button */}
            <Card sx={{ ...glassCardSx, mb: 4 }}>
              <CardContent sx={{ p: { xs: 3, md: 3 } }}>
                <Typography
                  variant="h5"
                  fontWeight={600}
                  gutterBottom
                  sx={{ color: "#111827" }}
                >
                  Product Inventory
                </Typography>

                <Grid container spacing={2}>
                  {products.length > 0 ? (
                    products.map((product) => {
                      const { id, name, description } = getCleanProduct(product);
                      const isSelected =
                        transferData.productId === product._id ||
                        transferData.productId === id;
                      return (
                        <Grid item xs={12} sm={6} md={4} key={product._id || id}>
                          <Card
                            variant="outlined"
                            sx={{
                              ...glassCardSx,
                              background: isSelected
                                ? "rgba(255,255,255,0.98)"
                                : "rgba(255,255,255,0.88)",
                              borderColor: isSelected
                                ? "rgba(59,130,246,0.9)"
                                : "rgba(229,231,235,0.9)",
                              transition: "all 0.2s ease",
                              "&:hover": {
                                transform: "translateY(-4px)",
                                boxShadow: "0 24px 60px rgba(15,23,42,0.18)",
                              },
                            }}
                          >
                            <CardContent>
                              <Typography
                                variant="h6"
                                gutterBottom
                                noWrap
                                sx={{ color: "#111827" }}
                              >
                                {name}
                              </Typography>
                              <Typography
                                variant="body2"
                                sx={{
                                  color: "rgba(75,85,99,0.95)",
                                  mb: 1,
                                }}
                              >
                                ID: {id}
                              </Typography>
                              {description && (
                                <Typography
                                  variant="body2"
                                  sx={{
                                    color: "rgba(107,114,128,0.95)",
                                    mb: 1,
                                  }}
                                >
                                  {description}
                                </Typography>
                              )}
                              <Button
                                variant={isSelected ? "contained" : "outlined"}
                                fullWidth
                                onClick={() =>
                                  setTransferData((prev) => ({
                                    ...prev,
                                    productId: product._id || id,
                                    fromLocation:
                                      product.currentLocation ||
                                      businessData.address,
                                  }))
                                }
                                sx={{
                                  mt: 2,
                                  borderRadius: 999,
                                  textTransform: "none",
                                  fontWeight: 600,
                                }}
                              >
                                {isSelected ? "Selected" : "Select"}
                              </Button>
                            </CardContent>
                          </Card>
                        </Grid>
                      );
                    })
                  ) : (
                    <Grid item xs={12}>
                      <Box sx={{ textAlign: "center", py: 4 }}>
                        <Inventory
                          sx={{
                            fontSize: 64,
                            color: "rgba(156,163,175,0.9)",
                            mb: 2,
                          }}
                        />
                        <Typography
                          variant="h6"
                          sx={{ color: "rgba(75,85,99,0.95)" }}
                        >
                          No products available
                        </Typography>
                      </Box>
                    </Grid>
                  )}
                </Grid>
              </CardContent>
            </Card>

            {/* Transfer Form */}
            <Card sx={{ ...glassCardSx }}>
              <CardContent sx={{ p: { xs: 3, md: 4 } }}>
                <Typography
                  variant="h5"
                  fontWeight={600}
                  gutterBottom
                  sx={{ color: "#111827" }}
                >
                  Transfer to Retailer
                </Typography>

                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="From Location"
                      value={transferData.fromLocation}
                      onChange={(e) =>
                        setTransferData((prev) => ({
                          ...prev,
                          fromLocation: e.target.value,
                        }))
                      }
                      placeholder="Warehouse location"
                      variant="outlined"
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="To Location"
                      value={transferData.toLocation}
                      onChange={(e) =>
                        setTransferData((prev) => ({
                          ...prev,
                          toLocation: e.target.value,
                        }))
                      }
                      placeholder="Retailer destination"
                      variant="outlined"
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <FormControl fullWidth>
                      <InputLabel>Status</InputLabel>
                      <Select
                        value={transferData.status}
                        label="Status"
                        onChange={(e) =>
                          setTransferData((prev) => ({
                            ...prev,
                            status: e.target.value,
                          }))
                        }
                      >
                        <MenuItem value="In Transit">In Transit</MenuItem>
                        <MenuItem value="Delivered">Delivered</MenuItem>
                        <MenuItem value="Shipped">Shipped</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <FormControl fullWidth>
                      <InputLabel>Retailer</InputLabel>
                      <Select
                        value={transferData.retailerId}
                        label="Retailer"
                        onChange={(e) =>
                          setTransferData((prev) => ({
                            ...prev,
                            retailerId: e.target.value,
                          }))
                        }
                      >
                        {retailers.map((retailer) => (
                          <MenuItem key={retailer._id} value={retailer._id}>
                            {retailer.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12}>
                    <Button
                      variant="contained"
                      size="large"
                      onClick={handleTransfer}
                      disabled={loading.transfer}
                      startIcon={
                        loading.transfer ? (
                          <CircularProgress size={20} />
                        ) : (
                          <LocalShipping />
                        )
                      }
                      sx={{
                        minWidth: 220,
                        borderRadius: 999,
                        px: 4,
                        py: 1.4,
                        textTransform: "none",
                        fontWeight: 600,
                        fontSize: 15,
                      }}
                    >
                      {loading.transfer ? "Processing..." : "Initiate Transfer"}
                    </Button>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </>
        )}

        <Snackbar
          open={open}
          autoHideDuration={6000}
          onClose={() => setOpen(false)}
        >
          <Alert
            onClose={() => setOpen(false)}
            severity={message.type}
            sx={{ width: "100%" }}
          >
            {message.text}
          </Alert>
        </Snackbar>
      </Container>
    </Box>
  );
}
