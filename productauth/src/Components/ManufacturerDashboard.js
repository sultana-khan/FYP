import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Container,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Grid,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Snackbar,
  Alert,
  Box,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  AppBar,
  Toolbar,
  Avatar,
  IconButton,
  Badge,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  useTheme,
  useMediaQuery,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Fab,
  Tooltip,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  alpha,
  Tabs,
  Tab,
  LinearProgress,
  Switch,
  Slider,
  ListItemButton,
  CardHeader,
  CardMedia,
  Radio,
  RadioGroup,
  FormControlLabel,
  Checkbox,
  InputAdornment
} from '@mui/material';
import {
  AccountBalanceWallet,
  AccountTree,
  Inventory,
  LocalShipping,
  VerifiedUser,
  Notifications,
  Menu as MenuIcon,
  Dashboard,
  Add,
  QrCode,
  CheckCircle,
  Error,
  Warning,
  Info,
  Settings,
  Person,
  History,
  Analytics,
  Logout,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  PieChart,
  BarChart,
  Timeline,
  Security,
  NotificationsActive,
  Palette,
  Language,
  Brightness4,
  Brightness7,
  Lock,
  Help,
  Feedback,
  Description,
  Download,
  Upload,
  CloudUpload,
  Visibility,
  VisibilityOff,
  Email,
  Phone,
  LocationOn,
  Business,
  CalendarToday,
  AccessTime,
  AttachMoney,
  ShoppingCart,
  Category,
  Tag,
  Store,
  Factory,
  Warehouse,
  LocalMall,
  QrCodeScanner,
  Receipt,
  AccountBox,
  Password,
  PrivacyTip,
  Delete,
  Backup,
  Restore,
  Code,
  Api,
  IntegrationInstructions,
  DataUsage,
  Speed,
  Memory,
  Cloud,
  Wifi,
  Bluetooth,
  Devices,
  Smartphone,
  Computer,
  Tablet,
  Headset,
  Keyboard,
  Mouse,
  Router,
  Camera,
  Speaker,
  Tv,
  Watch,
  Car,
  Home,
  Build,
  Engineering,
  Science,
  Biotech,
  Psychology,
  School,
  Work,
  BusinessCenter,
  CorporateFare,
  Domain,
  Apartment,
  LocationCity,
  Landscape,
  Nature,
  Park,
  Forest,
  BeachAccess,
  Terrain,
  DirectionsCar,
  Flight,
  DirectionsBoat,
  DirectionsBus,
  Train,
  DirectionsWalk,
  DirectionsBike,
  DirectionsRun,
  FitnessCenter,
  Sports,
  SportsBaseball,
  SportsBasketball,
  SportsFootball,
  SportsSoccer,
  SportsTennis,
  SportsVolleyball,
  SportsHandball,
  SportsHockey,
  SportsKabaddi,
  SportsRugby,
  SportsCricket,
  SportsGolf,
  SportsMma,
  SportsMotorsports,
  SportsEsports,
  Casino,
  Extension,
  Toys,
  ChildCare,
  ChildFriendly,
  FamilyRestroom,
  EmojiPeople,
  EmojiEmotions,
  EmojiEvents,
  EmojiFoodBeverage,
  EmojiNature,
  EmojiObjects,
  EmojiSymbols,
  EmojiFlags,
  Favorite,
  FavoriteBorder,
  ThumbUp,
  ThumbUpOffAlt,
  Star,
  StarBorder,
  Grade,
  GradeOutlined,
  RateReview,
  Reviews,
  Comment,
  Forum,
  Chat,
  ChatBubble,
  ChatBubbleOutline,
  QuestionAnswer,
  ContactSupport,
  SupportAgent,
  HeadsetMic,
  PhoneInTalk,
  Call,
  CallEnd,
  Voicemail,
  RingVolume,
  PhonelinkRing,
  PhonelinkLock,
  PhonelinkErase,
  PhonelinkSetup,
  Phonelink,
  Link,
  LinkOff,
  InsertLink,
  InsertLinkOff,
  ConnectWithoutContact,
  Hub,
  DeviceHub,
  Share,
  IosShare,
  ShareLocation,
  LocationSearching,
  MyLocation,
  Place,
  Flag,
  Public,
  Translate,
  GTranslate,
  Spellcheck,
  TextFormat,
  FormatSize,
  FormatColorText,
  FormatBold,
  FormatItalic,
  FormatUnderlined,
  FormatColorFill,
  FormatPaint,
  FormatQuote,
  FormatListNumbered,
  FormatListBulleted,
  FormatAlignLeft,
  FormatAlignCenter,
  FormatAlignRight,
  FormatAlignJustify,
  FormatIndentIncrease,
  FormatIndentDecrease,
  FormatLineSpacing,
  FormatClear,
  BorderColor,
  Edit,
  EditNote,
  EditOff,
  AutoFixHigh,
  AutoFixNormal,
  AutoFixOff,
  Brush,
  Create,
  Draw,
  Gesture,
  ScatterPlot,
  Polyline,
  ShapeLine,
  Squares,
  Rectangle,
  Circle,
  Pentagon,
  Hexagon,
  ChangeHistory,
  AcUnit,
  Whatshot,
  Water,
  Waves,
  WindPower,
  SolarPower,
  Bolt,
  ElectricBolt,
  FlashOn,
  FlashOff,
  Power,
  PowerOff,
  PowerSettingsNew,
  BatteryFull,
  BatteryChargingFull,
  BatteryAlert,
  BatterySaver,
  BatteryStd,
  BatteryUnknown,
  SdStorage,
  SimCard,
  SdCard,
  SdCardAlert,
  Usb,
  UsbOff,
  Cable,
  AdUnits,
  Adb,
  AirplanemodeActive,
  AirplanemodeInactive,
  BluetoothAudio,
  BluetoothConnected,
  BluetoothDisabled,
  BluetoothSearching,
  BrightnessAuto,
  BrightnessHigh,
  BrightnessLow,
  BrightnessMedium,
  DeveloperMode,
  DevicesOther,
  DiscFull,
  DoNotDisturbOnTotalSilence,
  Dvr,
  GpsFixed,
  GpsNotFixed,
  GpsOff,
  GraphicEq,
  LocationDisabled,
  LocationOff,
  MobileFriendly,
  MobileOff,
  NetworkCell,
  NetworkWifi,
  Nfc,
  Radar,
  RememberMe,
  ScreenLockLandscape,
  ScreenLockPortrait,
  ScreenLockRotation,
  ScreenRotation,
  SignalCellular0Bar,
  SignalCellular4Bar,
  SignalCellularAlt,
  SignalCellularConnectedNoInternet4Bar,
  SignalCellularNoSim,
  SignalCellularNodata,
  SignalCellularNull,
  SignalCellularOff,
  SignalWifi0Bar,
  SignalWifi4Bar,
  SignalWifi4BarLock,
  SignalWifiBad,
  SignalWifiConnectedNoInternet4,
  SignalWifiOff,
  SignalWifiStatusbar4Bar,
  SignalWifiStatusbarConnectedNoInternet4,
  SignalWifiStatusbarNull,
  Wallpaper,
  Widgets,
  WifiLock,
  WifiTethering,
  WifiTetheringErrorRounded,
  WifiTetheringOff
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import iconBg from '../assets/manu5.jpg';
import logo from '../assets/logo.jpg';

// Notification system component
const NotificationSystem = ({ notifications, onClearNotification }) => {
  return (
    <Paper sx={{ maxWidth: 400, maxHeight: 400, overflow: 'auto', borderRadius: 2 }}>
      {notifications.length === 0 ? (
        <Box sx={{ p: 2, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            No notifications
          </Typography>
        </Box>
      ) : (
        notifications.map((notification, index) => (
          <Box key={index} sx={{ borderBottom: '1px solid #f0f0f0' }}>
            <Alert
              severity={notification.type}
              sx={{ borderRadius: 0 }}
              onClose={() => onClearNotification(index)}
              iconMapping={{
                success: <CheckCircle fontSize="small" />,
                error: <Error fontSize="small" />,
                warning: <Warning fontSize="small" />,
                info: <Info fontSize="small" />,
              }}
            >
              <Typography variant="body2" fontWeight="medium">
                {notification.title}
              </Typography>
              <Typography variant="caption">
                {notification.message}
              </Typography>
            </Alert>
          </Box>
        ))
      )}
    </Paper>
  );
};

// Updated Styled components WITHOUT background images and transparency
const GlassCard = styled(Card)(({ theme }) => ({
  background: theme.palette.background.paper,
  borderRadius: 20,
  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
  boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
  position: 'relative',
  overflow: 'hidden',
}));

const SidebarItem = styled(ListItemButton)(({ theme, selected }) => ({
  borderRadius: 16,
  margin: '4px 8px',
  backgroundColor: selected ? alpha(theme.palette.primary.main, 0.12) : 'transparent',
  '&:hover': {
    backgroundColor: alpha(theme.palette.primary.main, 0.08),
  },
  transition: 'all 0.2s ease',
  justifyContent: 'center',
  minHeight: 56,
  position: 'relative',
}));

const GradientButton = styled(Button)(({ theme }) => ({
  background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
  color: 'white',
  borderRadius: 12,
  padding: '12px 28px',
  fontWeight: 600,
  textTransform: 'none',
  '&:hover': {
    background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 100%)`,
    transform: 'translateY(-2px)',
    boxShadow: `0 8px 25px ${alpha(theme.palette.primary.main, 0.3)}`,
  },
  transition: 'all 0.3s ease',
}));

// FIXED: StatCard with solid background instead of transparent
const StatCard = styled(Card)(({ theme, color }) => ({
  background: `linear-gradient(135deg, ${theme.palette[color].light} 0%, ${theme.palette[color].main} 100%)`,
  border: `1px solid ${alpha(theme.palette[color].main, 0.3)}`,
  borderRadius: 20,
  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
  position: 'relative',
  overflow: 'hidden',
  '&:hover': {
    transform: 'translateY(-6px)',
    boxShadow: `0 12px 40px ${alpha(theme.palette[color].main, 0.4)}`,
  },
}));

// Enhanced Icon with Tooltip
const SidebarIcon = ({ icon, label, selected, onClick }) => {
  const theme = useTheme();
  
  return (
    <Tooltip title={label} placement="right" arrow>
      <SidebarItem
        selected={selected}
        onClick={onClick}
        sx={{
          '& .MuiListItemIcon-root': {
            minWidth: 'auto',
          }
        }}
      >
        <ListItemIcon sx={{ 
          justifyContent: 'center',
          color: selected ? theme.palette.primary.main : theme.palette.text.secondary,
          '& svg': {
            fontSize: 24
          }
        }}>
          {icon}
        </ListItemIcon>
      </SidebarItem>
    </Tooltip>
  );
};

// Function to extract product name from productData
const extractProductName = (productData) => {
  if (!productData) return 'Unknown Product';
  
  try {
    if (typeof productData === 'string') {
      const parts = productData.split('|');
      for (const part of parts) {
        if (part.includes('Name:')) {
          return part.replace('Name:', '').trim();
        }
      }
    }
    
    if (typeof productData === 'object') {
      return productData.name || productData.productName || 'Unknown Product';
    }
    
    return 'Unknown Product';
  } catch (error) {
    console.error('Error extracting product name:', error);
    return 'Unknown Product';
  }
};

// Function to generate QR code URL
const generateQRCode = (productId, productName) => {
  const qrData = JSON.stringify({
    id: productId,
    name: productName,
    timestamp: new Date().toISOString(),
    verified: true
  });
  
  return `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrData)}`;
};

// NEW: Function to download QR code
const downloadQRCode = async (qrCodeUrl, productName) => {
  try {
    const response = await fetch(qrCodeUrl);
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    
    // Create a safe filename
    const safeProductName = productName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    link.download = `${safeProductName}_qr_code.png`;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up
    window.URL.revokeObjectURL(url);
    
    return true;
  } catch (error) {
    console.error('Error downloading QR code:', error);
    return false;
  }
};

export default function ManufacturerDashboard() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isTablet = useMediaQuery(theme.breakpoints.down('lg'));

  // State management
  const [user, setUser] = useState(null);
  const [verified, setVerified] = useState(false);
  const [product, setProduct] = useState({ localId: '', name: '', description: '' });
  const [productCertificate, setProductCertificate] = useState(null);
  const [submittedProducts, setSubmittedProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedSupplierId, setSelectedSupplierId] = useState('');
  const [message, setMessage] = useState('');
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [secpCertificate, setSecpCertificate] = useState(null);
  const [ntnCertificate, setNtnCertificate] = useState(null);
  const [walletDialogOpen, setWalletDialogOpen] = useState(false);
  const [walletConnecting, setWalletConnecting] = useState(false);
  const [currentWallet, setCurrentWallet] = useState('');
  const [loading, setLoading] = useState(false);
  const [fromLocation, setFromLocation] = useState('');
  const [toLocation, setToLocation] = useState('');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notificationAnchor, setNotificationAnchor] = useState(null);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [notificationSound, setNotificationSound] = useState(true);
  const [language, setLanguage] = useState('en');
  const [analyticsData, setAnalyticsData] = useState({
    monthlyProducts: [12, 19, 15,25, 22, 30, 35, 40, 38, 45, 50, 55],
    supplierPerformance: [85, 92, 78, 95, 88, 90],
    productCategories: [
      { name: 'Electronics', value: 35, color: '#FF6B6B' },
      { name: 'Fashion', value: 25, color: '#4ECDC4' },
      { name: 'Home', value: 20, color: '#45B7D1' },
      { name: 'Sports', value: 15, color: '#96CEB4' },
      { name: 'Other', value: 5, color: '#FFEAA7' }
    ]
  });

  // Navigation items with icons only
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <Dashboard /> },
    { id: 'products', label: 'Products', icon: <Inventory /> },
    { id: 'transfers', label: 'Transfers', icon: <LocalShipping /> },
    { id: 'analytics', label: 'Analytics', icon: <Analytics /> },
    { id: 'history', label: 'History', icon: <History /> },
    { id: 'profile', label: 'Profile', icon: <Person /> },
    { id: 'settings', label: 'Settings', icon: <Settings /> },
  ];

  const token = localStorage.getItem('token');
  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
  const config = { headers: { Authorization: `Bearer ${token}` } };

  // Handle navigation click
  const handleNavigation = (sectionId) => {
    setActiveSection(sectionId);
    
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    
    if (isMobile) {
      setMobileDrawerOpen(false);
    }
    
    addNotification('info', 'Navigation', `Switched to ${sectionId} section`);
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  // Add notification
  const addNotification = (type, title, message) => {
    const newNotification = { type, title, message, timestamp: new Date() };
    setNotifications(prev => [newNotification, ...prev.slice(0, 9)]);
  };

  // Clear notification
  const clearNotification = (index) => {
    setNotifications(prev => prev.filter((_, i) => i !== index));
  };

  // Handle product certificate upload
  const handleProductCertificateChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setProductCertificate(e.target.files[0]);
      addNotification('info', 'Product Certificate', 'Product certificate uploaded');
    }
  };

  // NEW: Handle QR code download
  const handleDownloadQRCode = async (qrCodeUrl, productName) => {
    try {
      addNotification('info', 'Downloading QR Code', `Downloading QR code for ${productName}`);
      
      const success = await downloadQRCode(qrCodeUrl, productName);
      
      if (success) {
        addNotification('success', 'QR Code Downloaded', `${productName} QR code downloaded successfully`);
        setMessage(`✅ QR code for ${productName} downloaded successfully!`);
        setSnackbarOpen(true);
      } else {
        addNotification('error', 'Download Failed', 'Failed to download QR code');
        setMessage('❌ Failed to download QR code. Please try again.');
        setSnackbarOpen(true);
      }
    } catch (error) {
      console.error('QR code download error:', error);
      addNotification('error', 'Download Error', 'Error downloading QR code');
      setMessage('❌ Error downloading QR code');
      setSnackbarOpen(true);
    }
  };

  // NEW: Handle bulk QR code download
  const handleBulkDownloadQR = async () => {
    if (submittedProducts.length === 0) {
      setMessage('❌ No products available for QR code download');
      setSnackbarOpen(true);
      return;
    }

    addNotification('info', 'Bulk Download', `Starting bulk QR code download for ${submittedProducts.length} products`);
    
    try {
      let successCount = 0;
      let failCount = 0;
      
      // Create a loading notification
      const loadingNotification = addNotification('info', 'Bulk Download in Progress', 'Downloading QR codes...');
      
      for (const product of submittedProducts) {
        if (product.qrCode) {
          const success = await downloadQRCode(
            product.qrCode, 
            product.displayName || product.productName || product.name || product.localId
          );
          
          if (success) {
            successCount++;
          } else {
            failCount++;
          }
          
          // Small delay to prevent overwhelming the browser
          await new Promise(resolve => setTimeout(resolve, 500));
        } else {
          failCount++;
        }
      }
      
      // Clear the loading notification
      clearNotification(0); // Assuming this was the last notification added
      
      if (successCount > 0) {
        addNotification('success', 'Bulk Download Complete', 
          `Successfully downloaded ${successCount} QR codes${failCount > 0 ? `, ${failCount} failed` : ''}`);
        setMessage(`✅ Bulk download complete: ${successCount} QR codes downloaded${failCount > 0 ? `, ${failCount} failed` : ''}`);
        setSnackbarOpen(true);
      } else {
        addNotification('warning', 'Bulk Download Failed', 'No QR codes were downloaded');
        setMessage('❌ No QR codes were downloaded successfully');
        setSnackbarOpen(true);
      }
    } catch (error) {
      console.error('Bulk QR download error:', error);
      addNotification('error', 'Bulk Download Error', 'Error during bulk QR code download');
      setMessage('❌ Error during bulk QR code download');
      setSnackbarOpen(true);
    }
  };

  // Process products to add QR codes and extract proper names
  const processProducts = (products) => {
    console.log("🔄 Processing products, count:", products.length);
    
    return products.map(product => {
      console.log("📦 Individual product:", {
        _id: product._id,
        localId: product.localId,
        productData: product.productData ? 
          (typeof product.productData === 'string' ? 
            product.productData.substring(0, 100) + '...' : 
            'Object') : 
          'No productData'
      });

      let productName = 'Unknown Product';
      
      if (product.productData && typeof product.productData === 'string') {
        const str = product.productData;
        
        const namePatterns = [
          /productName:\s*([^|]+)/i,
          /name:\s*([^|]+)/i,
          /productName=([^|]+)/i,
          /name=([^|]+)/i,
          /"productName":\s*"([^"]+)"/i,
          /"name":\s*"([^"]+)"/i
        ];
        
        for (const pattern of namePatterns) {
          const match = str.match(pattern);
          if (match && match[1]) {
            productName = match[1].trim();
            console.log("✅ Found product name with pattern:", pattern, "->", productName);
            break;
          }
        }
        
        if (productName === 'Unknown Product') {
          try {
            const jsonData = JSON.parse(str);
            productName = jsonData.productName || jsonData.name || 'Unknown Product';
            console.log("✅ Parsed as JSON, got name:", productName);
          } catch (e) {
            console.log("❌ Not valid JSON");
          }
        }
      }
      
      if (productName === 'Unknown Product' && product.localId) {
        productName = `Product ${product.localId}`;
      }
      
      console.log("🎯 Final name for product", product.localId, ":", productName);
      
      const qrData = JSON.stringify({
        id: product.localId,
        name: productName,
        timestamp: new Date().toISOString()
      });
      
      return {
        ...product,
        displayName: productName,
        qrCode: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrData)}`
      };
    });
  };

  // Fetch user data, products, and suppliers
  useEffect(() => {
    if (!token) {
      window.location.href = '/login';
      return;
    }

    const fetchUserData = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/auth/me`, config);
        setUser(res.data.user);
        setVerified(res.data.user.status === 'Verified');

        if (res.data.user.status === 'Verified') {
          try {
            const productsRes = await axios.get(`${API_URL}/api/manufacturer/my-products`, config);
            const processedProducts = processProducts(productsRes.data.products || []);
            setSubmittedProducts(processedProducts);
            addNotification('success', 'Products Loaded', 'Your products have been fetched successfully');
          } catch (productErr) {
            console.error("Error fetching products:", productErr);
            addNotification('error', 'Products Error', 'Failed to load products');
          }

          try {
            const suppliersRes = await axios.get(`${API_URL}/api/suppliers/all`, config);
            setSuppliers(suppliersRes.data.suppliers || []);
            addNotification('success', 'Suppliers Loaded', 'Available suppliers have been fetched');
          } catch (supplierErr) {
            console.error("Error fetching suppliers:", supplierErr);
            addNotification('error', 'Suppliers Error', 'Failed to load suppliers');
          }
        }
      } catch (err) {
        console.error("Error fetching user data:", err);
        addNotification('error', 'Data Fetch Error', 'Failed to load dashboard data');
      }
    };

    fetchUserData();
    if (autoRefresh) {
      const interval = setInterval(fetchUserData, 30000);
      return () => clearInterval(interval);
    }
  }, [token, autoRefresh]);

  // Connect wallet for product submission
  const connectWallet = async () => {
    try {
      setWalletConnecting(true);
      if (!window.ethereum) {
        const errorMsg = 'MetaMask not detected! Please install MetaMask.';
        setMessage(errorMsg);
        setSnackbarOpen(true);
        addNotification('error', 'Wallet Error', errorMsg);
        return;
      }

      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      if (accounts && accounts.length > 0) {
        setCurrentWallet(accounts[0]);
        setWalletDialogOpen(false);
        const successMsg = 'Wallet connected successfully!';
        setMessage(successMsg);
        setSnackbarOpen(true);
        addNotification('success', 'Wallet Connected', successMsg);
      }
    } catch (err) {
      const errorMsg = 'Failed to connect wallet: ' + err.message;
      setMessage(errorMsg);
      setSnackbarOpen(true);
      addNotification('error', 'Connection Failed', errorMsg);
    } finally {
      setWalletConnecting(false);
    }
  };

  const handleProductChange = (e) => setProduct({ ...product, [e.target.name]: e.target.value });

  // Product submission with certificate
  const submitProductDirect = async () => {
    if (!verified) {
      const errorMsg = 'You are not verified by SuperAdmin yet.';
      setMessage(errorMsg);
      setSnackbarOpen(true);
      addNotification('warning', 'Verification Required', errorMsg);
      return;
    }

    if (!currentWallet) {
      setWalletDialogOpen(true);
      return;
    }

    const validationErrors = [];
    if (!product.localId) validationErrors.push('Product ID');
    if (!product.name) validationErrors.push('Product Name');
    if (!currentWallet) validationErrors.push('Wallet Address');
    
    if (validationErrors.length > 0) {
      const errorMsg = `Required fields missing: ${validationErrors.join(', ')}`;
      setMessage(errorMsg);
      setSnackbarOpen(true);
      addNotification('warning', 'Missing Information', errorMsg);
      return;
    }

    try {
      setLoading(true);
      
      addNotification('info', 'Blockchain Submission', 'Registering product on blockchain...');

      const formData = new FormData();
      formData.append('localId', product.localId);
      formData.append('productName', product.name);
      formData.append('description', product.description || '');
      formData.append('walletAddress', currentWallet);
      
      const specifications = {
        category: product.category || 'General',
        weight: product.weight || 'N/A',
        dimensions: product.dimensions || 'N/A',
        batchNumber: `BATCH-${Date.now()}`,
        qualityGrade: 'A',
        manufacturingLocation: 'Factory Location'
      };
      formData.append('specifications', JSON.stringify(specifications));
      
      if (product.iso9001 !== undefined) {
        formData.append('iso9001', product.iso9001);
      }
      if (product.iso14001 !== undefined) {
        formData.append('iso14001', product.iso14001);
      }
      if (product.ceMark !== undefined) {
        formData.append('ceMark', product.ceMark);
      }
      
      if (productCertificate) {
        formData.append('productCertificate', productCertificate);
      }

      const res = await axios.post(
        `${API_URL}/api/manufacturer/submit-product-ipfs`,
        formData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      const successMsg = res.data.message || '✅ Product successfully registered on blockchain!';
      setMessage(successMsg);
      setSnackbarOpen(true);
      addNotification('success', 'Product Registered', successMsg);
      
      setProduct({ 
        localId: '', 
        name: '', 
        description: '',
        category: '',
        weight: '',
        dimensions: ''
      });
      setProductCertificate(null);

      const productsRes = await axios.get(`${API_URL}/api/manufacturer/my-products`, config);
      const processedProducts = processProducts(productsRes.data.products || []);
      setSubmittedProducts(processedProducts);

    } catch (err) {
      console.error('❌ Product submission error:', err);
      console.error('Error details:', err.response?.data);
      
      let errorMsg = 'Submission failed';
      if (err.response?.data?.message) {
        errorMsg = err.response.data.message;
      } else if (err.response?.data?.error) {
        errorMsg = err.response.data.error;
      } else if (err.message) {
        errorMsg = err.message;
      }
      
      setMessage(`❌ ${errorMsg}`);
      setSnackbarOpen(true);
      addNotification('error', 'Submission Failed', errorMsg);
      
      if (err.response?.status === 404) {
        setMessage('❌ Endpoint not found. Please contact administrator.');
      }
      
      if (errorMsg.includes('wallet') || errorMsg.includes('Wallet')) {
        setCurrentWallet('');
        setWalletDialogOpen(true);
      }
    } finally {
      setLoading(false);
    }
  };

  // Comprehensive self-transfer validation function
  const validateTransfer = () => {
    const errors = [];
    
    if (!selectedProductId) errors.push('Please select a product');
    if (!selectedSupplierId) errors.push('Please select a supplier');
    if (!fromLocation.trim()) errors.push('Please enter source location');
    if (!toLocation.trim()) errors.push('Please enter destination location');
    
    const selectedSupplier = suppliers.find(s => s._id === selectedSupplierId);
    if (selectedSupplier) {
      if (selectedSupplier.walletAddress === currentWallet) {
        errors.push('Cannot transfer to yourself - supplier has same wallet address');
      }
      if (selectedSupplier._id === user?._id) {
        errors.push('Cannot transfer to your own company');
      }
      if (selectedSupplier.email === user?.email) {
        errors.push('Cannot transfer to yourself - same company email');
      }
    }
    
    return errors;
  };

  // Transfer function with separate locations
  const transferToSupplier = async () => {
    try {
      setLoading(true);
      setMessage('');

      const validationErrors = validateTransfer();
      if (validationErrors.length > 0) {
        const errorMsg = `❌ Transfer validation failed: ${validationErrors.join(', ')}`;
        setMessage(errorMsg);
        setSnackbarOpen(true);
        addNotification('error', 'Transfer Validation Failed', errorMsg);
        return;
      }

      const selectedSupplier = suppliers.find(s => s._id === selectedSupplierId);
      if (!selectedSupplier) {
        const errorMsg = 'Selected supplier not found';
        setMessage(errorMsg);
        setSnackbarOpen(true);
        addNotification('error', 'Supplier Not Found', errorMsg);
        return;
      }

      if (selectedSupplier.walletAddress === currentWallet) {
        const errorMsg = '❌ Critical Error: Cannot transfer product to yourself. Please select a different supplier.';
        setMessage(errorMsg);
        setSnackbarOpen(true);
        addNotification('error', 'Self-Transfer Detected', errorMsg);
        return;
      }

      const transferData = {
        productId: selectedProductId,
        supplierId: selectedSupplierId,
        fromLocation: fromLocation,
        toLocation: toLocation,
        status: "Shipped to Supplier"
      };

      addNotification('info', 'Transfer Initiated', 'Processing product transfer...');

      const response = await axios.post(
        `${API_URL}/api/manufacturer/request-transfer`, 
        transferData, 
        {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        }
      );

      const successMsg = `✅ ${response.data.message}`;
      setMessage(successMsg);
      setSnackbarOpen(true);
      addNotification('success', 'Transfer Successful', successMsg);

      setSelectedProductId('');
      setSelectedSupplierId('');
      setFromLocation('');
      setToLocation('');

      const productsRes = await axios.get(`${API_URL}/api/manufacturer/my-products`, config);
      const processedProducts = processProducts(productsRes.data.products || []);
      setSubmittedProducts(processedProducts);

    } catch (err) {
      console.error('❌ Transfer error:', err);
      const errorMsg = err.response?.data?.message || err.message;
      setMessage(`Transfer failed: ${errorMsg}`);
      setSnackbarOpen(true);
      addNotification('error', 'Transfer Failed', errorMsg);
      
      if (err.response?.data?.error) {
        console.error('Detailed error:', err.response.data);
      }
    } finally {
      setLoading(false);
    }
  };

  // Filtered suppliers (excludes self)
  const filteredSuppliers = suppliers.filter(supplier => {
    if (supplier.walletAddress === currentWallet) return false;
    if (supplier._id === user?._id) return false;
    if (supplier.email === user?.email) return false;
    return true;
  });

  // Settings handlers
  const handleDarkModeToggle = () => {
    setDarkMode(!darkMode);
    addNotification('info', 'Theme Changed', `Switched to ${!darkMode ? 'dark' : 'light'} mode`);
  };

  const handleAutoRefreshToggle = () => {
    setAutoRefresh(!autoRefresh);
    addNotification('info', 'Auto Refresh', `${!autoRefresh ? 'Enabled' : 'Disabled'} auto refresh`);
  };

  const handleNotificationSoundToggle = () => {
    setNotificationSound(!notificationSound);
    addNotification('info', 'Notification Sound', `${!notificationSound ? 'Enabled' : 'Disabled'} sound`);
  };

  const handleLanguageChange = (event) => {
    setLanguage(event.target.value);
    addNotification('info', 'Language Changed', `Language set to ${event.target.value}`);
  };

  // Dashboard Stats
  const dashboardStats = [
    { label: 'Total Products', value: submittedProducts.length, icon: <Inventory />, color: 'primary' },
    { label: 'Verified Products', value: submittedProducts.filter(p => p.status === 'Verified').length, icon: <VerifiedUser />, color: 'success' },
    { label: 'Available Suppliers', value: filteredSuppliers.length, icon: <LocalShipping />, color: 'info' },
    { label: 'Pending Transfers', value: submittedProducts.filter(p => p.status === 'Pending Transfer').length, icon: <History />, color: 'warning' }
  ];

  return (
    <Box sx={{ 
      display: 'flex', 
      minHeight: '100vh',
      backgroundImage: `url(${iconBg})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundAttachment: 'fixed',
    }}>
      {/* Navigation Drawer - Simple Icons Only */}
      <Drawer
        variant={isMobile ? "temporary" : "permanent"}
        open={isMobile ? mobileDrawerOpen : true}
        onClose={() => setMobileDrawerOpen(false)}
        sx={{
          width: 72,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: 72,
            boxSizing: 'border-box',
            background: theme.palette.background.paper,
            color: theme.palette.text.primary,
            border: 'none',
            boxShadow: '2px 0 8px rgba(0,0,0,0.1)',
            alignItems: 'center',
            pt: 2,
          },
        }}
      >
        {/* Sidebar Header - Simple AccountTree Icon */}
        <Toolbar sx={{ justifyContent: 'center', py: 3, minHeight: 'auto' }}>
          <AccountTree sx={{ fontSize: 32, color: theme.palette.primary.main }} />
        </Toolbar>
        
        <Divider sx={{ borderColor: 'divider', width: '70%', mx: 'auto', mb: 2 }} />
        
        {/* Navigation Icons */}
        <List sx={{ width: '100%', py: 2, flexGrow: 1 }}>
          {navItems.map((item) => (
            <SidebarIcon
              key={item.id}
              icon={item.icon}
              label={item.label}
              selected={activeSection === item.id}
              onClick={() => handleNavigation(item.id)}
            />
          ))}
        </List>

        {/* Bottom Icons */}
        <Box sx={{ pb: 2, width: '100%' }}>
          <SidebarIcon
            icon={<Logout />}
            label="Logout"
            selected={false}
            onClick={handleLogout}
          />
        </Box>
      </Drawer>

      {/* Main Content */}
      <Box component="main" sx={{ 
        flexGrow: 1, 
        p: isMobile ? 2 : 3,
        ml: isMobile ? 0 : '72px',
        minHeight: '100vh'
      }}>
        {/* App Bar with Logo next to Dashboard title */}
        <GlassCard sx={{ mb: 3 }}>
          <Toolbar sx={{ px: { xs: 1, sm: 2 } }}>
            {isMobile && (
              <IconButton
                edge="start"
                sx={{ mr: 2 }}
                onClick={() => setMobileDrawerOpen(true)}
              >
                <MenuIcon />
              </IconButton>
            )}
            
            {/* Logo placed next to Dashboard title */}
            <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
              <Box
                component="img"
                src={logo}
                alt="Logo"
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: `2px solid ${theme.palette.primary.main}`,
                  marginRight: 2,
                }}
              />
              <Typography variant="h6" component="div" sx={{ 
                fontWeight: 700,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
                {navItems.find(item => item.id === activeSection)?.label || 'Dashboard'}
              </Typography>
            </Box>

            {/* Wallet Status */}
            <Chip
              icon={<AccountBalanceWallet />}
              label={currentWallet ? `${currentWallet.slice(0, 6)}...${currentWallet.slice(-4)}` : 'Connect Wallet'}
              color={currentWallet ? "success" : "default"}
              variant={currentWallet ? "filled" : "outlined"}
              onClick={currentWallet ? null : () => setWalletDialogOpen(true)}
              sx={{ mr: 2 }}
            />

            {/* Notifications */}
            <Tooltip title="Notifications">
              <IconButton 
                onClick={(e) => setNotificationAnchor(e.currentTarget)}
                sx={{ mr: 1 }}
              >
                <Badge badgeContent={notifications.length} color="error">
                  <Notifications />
                </Badge>
              </IconButton>
            </Tooltip>

            {/* User Profile - Only show on mobile when sidebar collapsed */}
            {isMobile && (
              <Avatar sx={{ width: 40, height: 40, bgcolor: 'primary.main' }}>
                {user?.name?.charAt(0) || 'M'}
              </Avatar>
            )}
          </Toolbar>
        </GlassCard>

        {/* Notifications Dialog */}
        <Dialog 
          open={Boolean(notificationAnchor)} 
          onClose={() => setNotificationAnchor(null)}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: { borderRadius: 3 }
          }}
        >
          <DialogTitle sx={{ 
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white'
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Notifications />
              Notifications ({notifications.length})
            </Box>
          </DialogTitle>
          <DialogContent sx={{ p: 0 }}>
            <NotificationSystem 
              notifications={notifications}
              onClearNotification={clearNotification}
            />
          </DialogContent>
        </Dialog>

        {/* Main Content Sections */}
        <Container maxWidth="xl" sx={{ mb: 4 }}>
          {/* Dashboard Section */}
          <Box id="dashboard" sx={{ display: activeSection === 'dashboard' ? 'block' : 'none', mb: 4 }}>
            <Box sx={{ mb: 4 }}>
              {/* Welcome Message */}
              <Typography variant="h4" fontWeight="bold" gutterBottom sx={{ color: 'text.primary', textAlign: 'center' }}>
                Welcome back, {user?.name || 'Manufacturer'}! 👋
              </Typography>
              <Typography variant="h6" color="text.secondary" sx={{ mb: 3, textAlign: 'center' }}>
                Here's what's happening with your supply chain today
              </Typography>

              {/* Stats Cards - NOW WITH SOLID BACKGROUNDS */}
              <Grid container spacing={3} sx={{ mb: 4 }}>
                {dashboardStats.map((stat, index) => (
                  <Grid item xs={12} sm={6} md={3} key={index}>
                    <StatCard color={stat.color}>
                      <CardContent sx={{ p: 3 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <Box>
                            <Typography variant="h3" fontWeight="bold" sx={{ color: 'white' }}>
                              {stat.value}
                            </Typography>
                            <Typography variant="body2" sx={{ mt: 1, color: 'rgba(255,255,255,0.9)' }}>
                              {stat.label}
                            </Typography>
                          </Box>
                          <Box sx={{ 
                            p: 1.5, 
                            borderRadius: 2,
                            background: 'rgba(255,255,255,0.2)'
                          }}>
                            {React.cloneElement(stat.icon, { 
                              sx: { 
                                fontSize: 28,
                                color: 'white'
                              } 
                            })}
                          </Box>
                        </Box>
                      </CardContent>
                    </StatCard>
                  </Grid>
                ))}
              </Grid>
            </Box>

            {/* Quick Actions */}
            <Grid container spacing={3}>
              <Grid item xs={12} md={8}>
                <GlassCard>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" fontWeight="bold" gutterBottom>
                      Quick Actions
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6}>
                        <Button
                          fullWidth
                          variant="contained"
                          startIcon={<Add />}
                          onClick={() => handleNavigation('products')}
                          sx={{ py: 1.5, borderRadius: 2 }}
                        >
                          Add New Product
                        </Button>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Button
                          fullWidth
                          variant="outlined"
                          startIcon={<LocalShipping />}
                          onClick={() => handleNavigation('transfers')}
                          sx={{ py: 1.5, borderRadius: 2 }}
                        >
                          Transfer Products
                        </Button>
                      </Grid>
                    </Grid>
                  </CardContent>
                </GlassCard>
              </Grid>
              <Grid item xs={12} md={4}>
                {/* Verification Status */}
                <GlassCard>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" fontWeight="bold" gutterBottom>
                      Verification Status
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar sx={{ 
                        width: 60, 
                        height: 60, 
                        bgcolor: verified ? 'success.main' : 'warning.main' 
                      }}>
                        {verified ? <VerifiedUser /> : <Warning />}
                      </Avatar>
                      <Box>
                        <Typography variant="body1" fontWeight="medium">
                          {verified ? 'Verified Manufacturer' : 'Pending Verification'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {verified ? 'Full access granted' : 'Submit documents for verification'}
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </GlassCard>
              </Grid>
            </Grid>
          </Box>

          {/* Products Section */}
          <Box id="products" sx={{ display: activeSection === 'products' ? 'block' : 'none' }}>
            {verified ? (
              <>
                {/* Product Registration */}
                <GlassCard sx={{ mb: 4 }}>
                  <CardContent sx={{ p: 4 }}>
                    <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Add />
                      Register New Product
                    </Typography>
                    
                    {/* Wallet Status */}
                    <Paper sx={{ p: 3, mb: 3, borderRadius: 2, backgroundColor: alpha('#ffffff', 0.9) }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <AccountBalanceWallet color={currentWallet ? "success" : "warning"} />
                          <Typography variant="body1">
                            {currentWallet ? 
                              `Connected: ${currentWallet.slice(0, 8)}...${currentWallet.slice(-6)}` : 
                              'Wallet Not Connected'
                            }
                          </Typography>
                        </Box>
                        {!currentWallet && (
                          <GradientButton
                            onClick={() => setWalletDialogOpen(true)}
                            startIcon={<AccountBalanceWallet />}
                          >
                            Connect Wallet
                          </GradientButton>
                        )}
                      </Box>
                    </Paper>

                    <Grid container spacing={3}>
                      <Grid item xs={12} md={4}>
                        <TextField 
                          label="Product ID *" 
                          name="localId" 
                          fullWidth 
                          value={product.localId} 
                          onChange={handleProductChange} 
                          placeholder="PROD-001"
                          variant="outlined"
                          sx={{ backgroundColor: alpha('#ffffff', 0.9) }}
                        />
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <TextField 
                          label="Product Name *" 
                          name="name" 
                          fullWidth 
                          value={product.name} 
                          onChange={handleProductChange} 
                          placeholder="Smartphone X200"
                          variant="outlined"
                          sx={{ backgroundColor: alpha('#ffffff', 0.9) }}
                        />
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <TextField 
                          label="Description" 
                          name="description" 
                          fullWidth 
                          value={product.description} 
                          onChange={handleProductChange} 
                          placeholder="High-performance smartphone"
                          variant="outlined"
                          multiline
                          rows={2}
                          sx={{ backgroundColor: alpha('#ffffff', 0.9) }}
                        />
                      </Grid>
                      
                      {/* Product Certificate Upload */}
                      <Grid item xs={12}>
                        <Paper sx={{ p: 3, mb: 3, borderRadius: 2, backgroundColor: alpha('#ffffff', 0.8) }}>
                          <Typography variant="subtitle1" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Description />
                            Product Certificate 
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                            <Button
                              variant={productCertificate ? "contained" : "outlined"}
                              component="label"
                              color={productCertificate ? "success" : "primary"}
                              startIcon={<CloudUpload />}
                              sx={{ borderRadius: 2 }}
                            >
                              {productCertificate ? 'Certificate Uploaded' : 'Upload Product Certificate'}
                              <input
                                type="file"
                                hidden
                                accept=".pdf,.jpg,.jpeg,.png,.gif,application/pdf,image/*"
                                onChange={handleProductCertificateChange}
                              />
                            </Button>
                            {productCertificate && (
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Description color="success" />
                                <Typography variant="body2" color="success.dark">
                                  {productCertificate.name}
                                </Typography>
                                <IconButton
                                  size="small"
                                  onClick={() => setProductCertificate(null)}
                                  sx={{ ml: 1 }}
                                >
                                  <Delete fontSize="small" />
                                </IconButton>
                              </Box>
                            )}
                          </Box>
                          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                            Upload quality certificates, compliance documents, or product specifications (PDF, JPG, PNG)
                          </Typography>
                        </Paper>
                      </Grid>

                      <Grid item xs={12}>
                        <GradientButton
                          onClick={submitProductDirect}
                          disabled={!currentWallet || loading || !product.localId || !product.name}
                          startIcon={loading ? <CircularProgress size={20} /> : <AccountTree />}
                        >
                          {loading ? 'Registering on Blockchain...' : 'Register on Blockchain'}
                        </GradientButton>
                      </Grid>
                    </Grid>
                  </CardContent>
                </GlassCard>

                {/* Product List */}
                {submittedProducts.length > 0 && (
                  <GlassCard>
                    <CardContent sx={{ p: 4 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                        <Typography variant="h5" fontWeight="bold" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Inventory />
                          My Products ({submittedProducts.length})
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Chip 
                            label={`${submittedProducts.filter(p => p.status === 'Verified').length} Verified`}
                            color="success"
                            size="small"
                          />
                          {/* NEW: Bulk QR Download Button */}
                          {submittedProducts.length > 0 && (
                            <Tooltip title="Download QR codes for all products">
                              <Button
                                variant="outlined"
                                size="small"
                                startIcon={<Download />}
                                onClick={handleBulkDownloadQR}
                                sx={{ ml: 1 }}
                              >
                                Bulk QR Download
                              </Button>
                            </Tooltip>
                          )}
                        </Box>
                      </Box>

                      <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, backgroundColor: alpha('#ffffff', 0.9) }}>
                        <Table>
                          <TableHead sx={{ backgroundColor: alpha(theme.palette.primary.light, 0.1) }}>
                            <TableRow>
                              <TableCell sx={{ fontWeight: 'bold' }}>Product ID</TableCell>
                              <TableCell sx={{ fontWeight: 'bold' }}>Product Name</TableCell>
                              <TableCell sx={{ fontWeight: 'bold' }} align="center">QR Code</TableCell>
                              <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                              <TableCell sx={{ fontWeight: 'bold' }} align="center">Actions</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {submittedProducts.map((p, index) => (
                              <TableRow key={index} hover sx={{ backgroundColor: alpha('#ffffff', 0.7) }}>
                                <TableCell>
                                  <Typography variant="body2" fontWeight="bold" color="primary">
                                    {p.localId}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Typography variant="body1" fontWeight="medium">
                                    {p.displayName || p.productName || p.name || 'Unknown Product'}
                                  </Typography>
                                </TableCell>
                                <TableCell align="center">
                                  {p.qrCode && (
                                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                                      <Tooltip title="Click to view QR code">
                                        <Box
                                          component="img"
                                          src={p.qrCode}
                                          alt="QR Code"
                                          sx={{
                                            width: 60,
                                            height: 60,
                                            border: '1px solid #e0e0e0',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            transition: 'transform 0.2s ease',
                                            backgroundColor: '#ffffff',
                                            '&:hover': {
                                              transform: 'scale(1.1)'
                                            }
                                          }}
                                          onClick={() => window.open(p.qrCode, '_blank')}
                                        />
                                      </Tooltip>
                                      {/* NEW: Download QR Code Button */}
                                      <Tooltip title="Download QR code">
                                        <IconButton
                                          size="small"
                                          onClick={() => handleDownloadQRCode(
                                            p.qrCode, 
                                            p.displayName || p.productName || p.name || p.localId
                                          )}
                                          sx={{ 
                                            color: 'primary.main',
                                            '&:hover': {
                                              backgroundColor: alpha(theme.palette.primary.main, 0.1)
                                            }
                                          }}
                                        >
                                          <Download fontSize="small" />
                                        </IconButton>
                                      </Tooltip>
                                    </Box>
                                  )}
                                </TableCell>
                                <TableCell>
                                  <Chip 
                                    label={p.status} 
                                    size="small"
                                    color={
                                      p.status === 'Verified' ? 'success' :
                                      p.status === 'Pending' ? 'warning' : 'default'
                                    }
                                  />
                                </TableCell>
                                <TableCell align="center">
                                  <Button 
                                    variant="contained" 
                                    size="small" 
                                    onClick={() => {
                                      setSelectedProductId(p._id || p.localId);
                                      handleNavigation('transfers');
                                    }}
                                    disabled={p.status !== 'Verified'}
                                    startIcon={<LocalShipping />}
                                  >
                                    Transfer
                                  </Button>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </CardContent>
                  </GlassCard>
                )}
              </>
            ) : (
              <GlassCard>
                <CardContent sx={{ p: 4, textAlign: 'center' }}>
                  <VerifiedUser sx={{ fontSize: 60, color: 'warning.main', mb: 2 }} />
                  <Typography variant="h5" gutterBottom>
                    Verification Required
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                    Your account is pending verification. Please contact the administrator.
                  </Typography>
                </CardContent>
              </GlassCard>
            )}
          </Box>

          {/* Transfers Section */}
          <Box id="transfers" sx={{ display: activeSection === 'transfers' ? 'block' : 'none' }}>
            {verified && suppliers.length > 0 && submittedProducts.length > 0 && (
              <GlassCard>
                <CardContent sx={{ p: 4 }}>
                  <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <LocalShipping />
                    Transfer Product to Supplier
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                    Transfer verified products to your registered suppliers
                  </Typography>

                  <Grid container spacing={3}>
                    {/* Product Selection */}
                    <Grid item xs={12} md={3}>
                      <FormControl fullWidth variant="outlined">
                        <InputLabel>Select Product</InputLabel>
                        <Select 
                          value={selectedProductId} 
                          label="Select Product" 
                          onChange={(e) => setSelectedProductId(e.target.value)}
                          sx={{ borderRadius: 2, backgroundColor: alpha('#ffffff', 0.9) }}
                        >
                          {submittedProducts
                            .filter(p => p.status === 'Verified')
                            .map(p => (
                              <MenuItem key={p._id || p.localId} value={p._id || p.localId}>
                                {p.displayName || p.productName || p.name} ({p.localId})
                              </MenuItem>
                            ))
                          }
                        </Select>
                      </FormControl>
                    </Grid>

                    {/* Supplier Selection */}
                    <Grid item xs={12} md={3}>
                      <FormControl fullWidth variant="outlined">
                        <InputLabel>Select Supplier</InputLabel>
                        <Select 
                          value={selectedSupplierId} 
                          label="Select Supplier" 
                          onChange={(e) => setSelectedSupplierId(e.target.value)}
                          sx={{ borderRadius: 2, backgroundColor: alpha('#ffffff', 0.9) }}
                        >
                          {filteredSuppliers.length > 0 ? (
                            filteredSuppliers.map(s => (
                              <MenuItem key={s._id} value={s._id}>
                                <Box>
                                  <Typography variant="body1">{s.name}</Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    {s.email} • {s.walletAddress ? `${s.walletAddress.slice(0, 8)}...` : 'No wallet'}
                                  </Typography>
                                </Box>
                              </MenuItem>
                            ))
                          ) : (
                            <MenuItem disabled>
                              <Typography variant="body2" color="text.secondary">
                                No available suppliers
                              </Typography>
                            </MenuItem>
                          )}
                        </Select>
                      </FormControl>
                    </Grid>

                    {/* From Location */}
                    <Grid item xs={12} md={3}>
                      <TextField 
                        label="From Location *" 
                        fullWidth 
                        value={fromLocation} 
                        onChange={(e) => setFromLocation(e.target.value)}
                        placeholder="Manufacturing Facility, City"
                        variant="outlined"
                        sx={{ backgroundColor: alpha('#ffffff', 0.9) }}
                      />
                    </Grid>

                    {/* To Location */}
                    <Grid item xs={12} md={3}>
                      <TextField 
                        label="To Location *" 
                        fullWidth 
                        value={toLocation} 
                        onChange={(e) => setToLocation(e.target.value)}
                        placeholder="Supplier Warehouse, City"
                        variant="outlined"
                        sx={{ backgroundColor: alpha('#ffffff', 0.9) }}
                      />
                    </Grid>

                    <Grid item xs={12}>
                      <GradientButton
                        onClick={transferToSupplier}
                        disabled={validateTransfer().length > 0 || loading}
                        startIcon={loading ? <CircularProgress size={20} /> : <LocalShipping />}
                      >
                        {loading ? 'Transferring...' : 'Transfer Product to Supplier'}
                      </GradientButton>
                      
                      {validateTransfer().length > 0 && (
                        <Alert severity="warning" sx={{ mt: 2, borderRadius: 2, backgroundColor: alpha('#fff3cd', 0.9) }}>
                          {validateTransfer().join('. ')}
                        </Alert>
                      )}
                    </Grid>
                  </Grid>
                </CardContent>
              </GlassCard>
            )}

            {verified && (!suppliers.length || !submittedProducts.length) && (
              <GlassCard>
                <CardContent sx={{ p: 4, textAlign: 'center' }}>
                  <LocalShipping sx={{ fontSize: 60, color: 'info.main', mb: 2 }} />
                  <Typography variant="h5" gutterBottom>
                    Transfer Requirements Not Met
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                    {!suppliers.length ? 'No suppliers available for transfer.' : 'No verified products available for transfer.'}
                  </Typography>
                  <Button 
                    variant="contained" 
                    onClick={() => handleNavigation(!suppliers.length ? 'products' : 'dashboard')}
                  >
                    Go to {!suppliers.length ? 'Products' : 'Dashboard'}
                  </Button>
                </CardContent>
              </GlassCard>
            )}
          </Box>

          {/* Analytics Section */}
          <Box id="analytics" sx={{ display: activeSection === 'analytics' ? 'block' : 'none' }}>
            <GlassCard>
              <CardContent sx={{ p: 4 }}>
                <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Analytics />
                  Analytics Dashboard
                </Typography>

                <Grid container spacing={3}>
                  {/* Monthly Products Chart */}
                  <Grid item xs={12} md={8}>
                    <GlassCard>
                      <CardContent>
                        <Typography variant="h6" gutterBottom>
                          Monthly Product Registrations
                        </Typography>
                        <Box sx={{ height: 200, mt: 2 }}>
                          {analyticsData.monthlyProducts.map((value, index) => (
                            <Box
                              key={index}
                              sx={{
                                display: 'inline-block',
                                width: '8%',
                                height: `${value}%`,
                                backgroundColor: '#667eea',
                                margin: '0 1%',
                                borderRadius: '4px 4px 0 0',
                                verticalAlign: 'bottom'
                              }}
                            />
                          ))}
                        </Box>
                      </CardContent>
                    </GlassCard>
                  </Grid>

                  {/* Supplier Performance */}
                  <Grid item xs={12} md={4}>
                    <GlassCard>
                      <CardContent>
                        <Typography variant="h6" gutterBottom>
                          Supplier Performance
                        </Typography>
                        {analyticsData.supplierPerformance.map((score, index) => (
                          <Box key={index} sx={{ mb: 2 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                              <Typography variant="body2">Supplier {index + 1}</Typography>
                              <Typography variant="body2">{score}%</Typography>
                            </Box>
                            <LinearProgress 
                              variant="determinate" 
                              value={score} 
                              sx={{ height: 8, borderRadius: 4 }}
                            />
                          </Box>
                        ))}
                      </CardContent>
                    </GlassCard>
                  </Grid>

                  {/* Product Categories */}
                  <Grid item xs={12}>
                    <GlassCard>
                      <CardContent>
                        <Typography variant="h6" gutterBottom>
                          Product Categories Distribution
                        </Typography>
                        <Grid container spacing={2}>
                          {analyticsData.productCategories.map((category, index) => (
                            <Grid item xs={12} sm={6} md={2.4} key={index}>
                              <Box sx={{ textAlign: 'center' }}>
                                <Box sx={{
                                  width: 80,
                                  height: 80,
                                  borderRadius: '50%',
                                  backgroundColor: category.color,
                                  margin: '0 auto 10px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  color: 'white',
                                  fontSize: 24,
                                  fontWeight: 'bold'
                                }}>
                                  {category.value}%
                                </Box>
                                <Typography variant="body2">{category.name}</Typography>
                              </Box>
                            </Grid>
                          ))}
                        </Grid>
                      </CardContent>
                    </GlassCard>
                  </Grid>
                </Grid>
              </CardContent>
            </GlassCard>
          </Box>

          {/* History Section */}
          <Box id="history" sx={{ display: activeSection === 'history' ? 'block' : 'none' }}>
            <GlassCard>
              <CardContent sx={{ p: 4 }}>
                <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <History />
                  Activity History
                </Typography>
                
                <List>
                  {[1, 2, 3, 4, 5].map((item) => (
                    <ListItem key={item} divider sx={{ backgroundColor: alpha('#ffffff', 0.7) }}>
                      <ListItemIcon>
                        {item % 3 === 0 ? <LocalShipping /> : item % 3 === 1 ? <Inventory /> : <VerifiedUser />}
                      </ListItemIcon>
                      <ListItemText
                        primary={`Activity ${item}`}
                        secondary={`${item} hours ago - Sample activity description`}
                      />
                      <Chip label="Completed" size="small" color="success" />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </GlassCard>
          </Box>

          {/* Profile Section */}
          <Box id="profile" sx={{ display: activeSection === 'profile' ? 'block' : 'none' }}>
            <GlassCard>
              <CardContent sx={{ p: 4 }}>
                <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Person />
                  My Profile
                </Typography>

                <Grid container spacing={3}>
                  <Grid item xs={12} md={4}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Avatar sx={{ 
                        width: 120, 
                        height: 120, 
                        bgcolor: 'primary.main',
                        fontSize: 48,
                        margin: '0 auto 20px'
                      }}>
                        {user?.name?.charAt(0) || 'M'}
                      </Avatar>
                      <Typography variant="h6">{user?.name || 'Manufacturer'}</Typography>
                      <Typography variant="body2" color="text.secondary">{user?.email || 'No email'}</Typography>
                      <Chip 
                        label={verified ? 'Verified' : 'Pending'} 
                        color={verified ? 'success' : 'warning'} 
                        sx={{ mt: 2 }}
                      />
                    </Box>
                  </Grid>

                  <Grid item xs={12} md={8}>
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="Company Name"
                          value={user?.name || ''}
                          InputProps={{ readOnly: true }}
                          sx={{ backgroundColor: alpha('#ffffff', 0.9) }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="Email"
                          value={user?.email || ''}
                          InputProps={{ readOnly: true }}
                          sx={{ backgroundColor: alpha('#ffffff', 0.9) }}
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          label="Wallet Address"
                          value={currentWallet || 'Not connected'}
                          InputProps={{ readOnly: true }}
                          sx={{ backgroundColor: alpha('#ffffff', 0.9) }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="Role"
                          value="Manufacturer"
                          InputProps={{ readOnly: true }}
                          sx={{ backgroundColor: alpha('#ffffff', 0.9) }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="Registration Date"
                          value={user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                          InputProps={{ readOnly: true }}
                          sx={{ backgroundColor: alpha('#ffffff', 0.9) }}
                        />
                      </Grid>
                    </Grid>
                  </Grid>
                </Grid>
              </CardContent>
            </GlassCard>
          </Box>

          {/* Settings Section */}
          <Box id="settings" sx={{ display: activeSection === 'settings' ? 'block' : 'none' }}>
            <GlassCard>
              <CardContent sx={{ p: 4 }}>
                <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Settings />
                  Settings
                </Typography>

                <Grid container spacing={3}>
                  {/* Appearance Settings */}
                  <Grid item xs={12} md={6}>
                    <GlassCard>
                      <CardContent>
                        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Palette />
                          Appearance
                        </Typography>
                        <FormControlLabel
                          control={
                            <Switch
                              checked={darkMode}
                              onChange={handleDarkModeToggle}
                              color="primary"
                            />
                          }
                          label="Dark Mode"
                        />
                        <Box sx={{ mt: 2 }}>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Theme Color
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 1 }}>
                            {['#667eea', '#764ba2', '#4CAF50', '#FF9800', '#E91E63'].map((color) => (
                              <Box
                                key={color}
                                sx={{
                                  width: 30,
                                  height: 30,
                                  borderRadius: '50%',
                                  backgroundColor: color,
                                  cursor: 'pointer',
                                  border: '2px solid transparent',
                                  '&:hover': {
                                    borderColor: 'primary.main'
                                  }
                                }}
                              />
                            ))}
                          </Box>
                        </Box>
                      </CardContent>
                    </GlassCard>
                  </Grid>

                  {/* Preferences */}
                  <Grid item xs={12} md={6}>
                    <GlassCard>
                      <CardContent>
                        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Settings />
                          Preferences
                        </Typography>
                        <FormControlLabel
                          control={
                            <Switch
                              checked={autoRefresh}
                              onChange={handleAutoRefreshToggle}
                              color="primary"
                            />
                          }
                          label="Auto Refresh Data"
                        />
                        <FormControlLabel
                          control={
                            <Switch
                              checked={notificationSound}
                              onChange={handleNotificationSoundToggle}
                              color="primary"
                            />
                          }
                          label="Notification Sound"
                        />
                        <Box sx={{ mt: 2 }}>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Language
                          </Typography>
                          <Select
                            value={language}
                            onChange={handleLanguageChange}
                            size="small"
                            sx={{ minWidth: 120, backgroundColor: alpha('#ffffff', 0.9) }}
                          >
                            <MenuItem value="en">English</MenuItem>
                            <MenuItem value="es">Spanish</MenuItem>
                            <MenuItem value="fr">French</MenuItem>
                            <MenuItem value="de">German</MenuItem>
                          </Select>
                        </Box>
                      </CardContent>
                    </GlassCard>
                  </Grid>

                  {/* Security Settings */}
                  <Grid item xs={12}>
                    <GlassCard>
                      <CardContent>
                        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Security />
                          Security
                        </Typography>
                        <Grid container spacing={2}>
                          <Grid item xs={12} sm={6}>
                            <Button
                              fullWidth
                              variant="outlined"
                              startIcon={<Lock />}
                              sx={{ mb: 1 }}
                            >
                              Change Password
                            </Button>
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <Button
                              fullWidth
                              variant="outlined"
                              startIcon={<PrivacyTip />}
                              sx={{ mb: 1 }}
                            >
                              Privacy Settings
                            </Button>
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <Button
                              fullWidth
                              variant="outlined"
                              startIcon={<Backup />}
                              sx={{ mb: 1 }}
                            >
                              Backup Data
                            </Button>
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <Button
                              fullWidth
                              variant="outlined"
                              color="error"
                              startIcon={<Delete />}
                            >
                              Delete Account
                            </Button>
                          </Grid>
                        </Grid>
                      </CardContent>
                    </GlassCard>
                  </Grid>

                  {/* API Settings */}
                  <Grid item xs={12}>
                    <GlassCard>
                      <CardContent>
                        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Api />
                          API & Integration
                        </Typography>
                        <TextField
                          fullWidth
                          label="API Key"
                          value="sk_live_**********"
                          InputProps={{
                            readOnly: true,
                            endAdornment: (
                              <InputAdornment position="end">
                                <IconButton>
                                  <Visibility />
                                </IconButton>
                              </InputAdornment>
                            )
                          }}
                          sx={{ mb: 2, backgroundColor: alpha('#ffffff', 0.9) }}
                        />
                        <Button
                          variant="contained"
                          startIcon={<IntegrationInstructions />}
                        >
                          Generate New API Key
                        </Button>
                      </CardContent>
                    </GlassCard>
                  </Grid>
                </Grid>
              </CardContent>
            </GlassCard>
          </Box>
        </Container>
      </Box>

      {/* Floating Action Button for Mobile */}
      {isMobile && (
        <Fab
          color="primary"
          aria-label="menu"
          sx={{
            position: 'fixed',
            bottom: 16,
            right: 16,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          }}
          onClick={() => setMobileDrawerOpen(true)}
        >
          <MenuIcon />
        </Fab>
      )}

      {/* Wallet Connection Dialog */}
      <Dialog 
        open={walletDialogOpen} 
        onClose={() => setWalletDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3 }
        }}
      >
        <DialogTitle sx={{ 
          textAlign: 'center',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white'
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
            <AccountBalanceWallet />
            Connect MetaMask Wallet
          </Box>
        </DialogTitle>
        <DialogContent sx={{ p: 3 }}>
          <Typography variant="body1" paragraph>
            You need to connect your MetaMask wallet to submit products. 
            This wallet will be used to sign your products on the blockchain.
          </Typography>
          <Alert severity="info" sx={{ borderRadius: 2 }}>
            <strong>Note:</strong> Make sure you're connected to the correct network and using your registered manufacturer wallet address.
          </Alert>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', pb: 3, px: 3 }}>
          <Button 
            onClick={() => setWalletDialogOpen(false)} 
            variant="outlined"
            sx={{ mr: 2, borderRadius: 2 }}
          >
            Cancel
          </Button>
          <GradientButton
            onClick={connectWallet} 
            disabled={walletConnecting}
            startIcon={walletConnecting ? <CircularProgress size={16} /> : <AccountBalanceWallet />}
          >
            {walletConnecting ? "Connecting..." : "Connect Wallet"}
          </GradientButton>
        </DialogActions>
      </Dialog>

      {/* SNACKBAR */}
      <Snackbar 
        open={snackbarOpen} 
        autoHideDuration={6000} 
        onClose={() => setSnackbarOpen(false)} 
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setSnackbarOpen(false)} 
          severity={
            message.includes('successfully') || message.includes('✅') ? 'success' :
            message.includes('error') || message.includes('failed') || message.includes('❌') ? 'error' : 'info'
          }
          sx={{ 
            width: '100%', 
            borderRadius: 2,
            boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
          }}
        >
          {message}
        </Alert>
      </Snackbar>
    </Box>
  );
}