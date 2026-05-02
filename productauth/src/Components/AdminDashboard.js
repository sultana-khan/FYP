import React, { useEffect, useState, useCallback, useRef } from "react";
import axios from "axios";
import { ethers } from "ethers";
import io from "socket.io-client";
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  CircularProgress,
  Snackbar,
  Alert,
  Grid,
  Chip,
  Paper,
  Avatar,
  Stack,
  Tooltip,
  IconButton,
  Tabs,
  Tab,
  Badge,
  useMediaQuery,
  useTheme,
  Modal,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
  alpha,
  styled,
  TextField,
  InputAdornment,
  CardHeader,
  CardActions,
  TableContainer,
  TablePagination,
  List,
  ListItem,
  ListItemAvatar,
  Switch,
  FormControlLabel,
  Collapse,
  Fade,
  Zoom,
  LinearProgress,
  Container,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText
} from "@mui/material";
import { 
  CheckCircle, 
  Cancel, 
  Login, 
  Assignment, 
  Inventory, 
  Business, 
  Person,
  Verified,
  Speed,
  Security,
  Analytics,
  Visibility,
  Close,
  PictureAsPdf,
  Image,
  LocalShipping,
  Store,
  Refresh,
  Email,
  Phone,
  LocationOn,
  Description,
  Notifications,
  Dashboard,
  AccountBalanceWallet,
  Menu as MenuIcon,
  Warning,
  NewReleases,
  People,
  TrendingUp,
  Timeline,
  BarChart,
  PieChart,
  Download,
  FilterList,
  MoreVert,
  HowToReg,
  PendingActions,
  Groups,
  Search,
  ArrowUpward,
  ArrowDownward,
  RemoveRedEye,
  Edit,
  Delete,
  Block,
  Check,
  HourglassEmpty,
  Report,
  Add,
  Archive,
  History,
  Settings,
  Logout,
  ExpandMore,
  ExpandLess,
  DateRange,
  AccessTime,
  AttachMoney,
  ShoppingCart,
  Category,
  Tag,
  LocalOffer,
  TrendingFlat,
  FiberManualRecord,
  MoreHoriz,
  CorporateFare,
  Storefront,
  DeliveryDining,
  PersonAdd,
  VerifiedUser,
  Error,
  CloudUpload,
  VisibilityOff,
  Block as BlockIcon,
  NotificationsActive,
  TaskAlt,
  LocalMall,
  QrCodeScanner,
  CheckBox,
  NotificationsNone,
  AddAlert,
  Visibility as VisibilityIcon,
  History as HistoryIcon,
  ExpandCircleDown,
  KeyboardArrowDown,
  KeyboardArrowUp
} from "@mui/icons-material";

// Import your background image
import bgImage from '../assets/bg.png';

// Styled Components with modern theme
const StatCard = styled(Paper)(({ theme, color }) => ({
  padding: theme.spacing(2.5),
  borderRadius: theme.spacing(2),
  background: `linear-gradient(135deg, ${color} 0%, ${alpha(color, 0.9)} 100%)`,
  color: theme.palette.common.white,
  transition: 'all 0.3s ease',
  position: 'relative',
  overflow: 'hidden',
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: theme.shadows[8]
  },
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '4px',
    background: alpha(theme.palette.common.white, 0.3)
  }
}));

const DashboardCard = styled(Card)(({ theme }) => ({
  borderRadius: theme.spacing(2),
  background: theme.palette.background.paper,
  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
  transition: 'all 0.3s ease',
  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
  '&:hover': {
    boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
    borderColor: alpha(theme.palette.primary.main, 0.2)
  }
}));

const GradientButton = styled(Button)(({ theme }) => ({
  background: `linear-gradient(45deg, ${theme.palette.primary.main} 30%, ${theme.palette.primary.dark} 90%)`,
  border: 0,
  borderRadius: theme.spacing(1.5),
  color: 'white',
  height: 40,
  padding: '0 24px',
  boxShadow: '0 3px 5px 2px rgba(0, 119, 182, .3)',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 5px 10px 2px rgba(0, 119, 182, .3)',
  }
}));

// TabPanel component
function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      {...other}
    >
      {value === index && (
        <Fade in={value === index}>
          <Box sx={{ p: { xs: 1, sm: 2, md: 3 } }}>{children}</Box>
        </Fade>
      )}
    </div>
  );
}

// Notification types - UPDATED with more types
const NOTIFICATION_TYPES = {
  NEW_MANUFACTURER: 'new_manufacturer',
  NEW_SUPPLIER: 'new_supplier',
  NEW_RETAILER: 'new_retailer',
  NEW_PRODUCT: 'new_product',
  NEW_USER: 'new_user',
  APPLICATION_APPROVED: 'application_approved',
  APPLICATION_REJECTED: 'application_rejected',
  SYSTEM_ALERT: 'system_alert',
  PRODUCT_VERIFICATION: 'product_verification',
  PRODUCT_TRANSFER: 'product_transfer',
  CONSUMER_VERIFICATION: 'consumer_verification',
  PRODUCT_VERIFIED: 'product_verified',
  PRODUCT_REJECTED: 'product_rejected',
  WALLET_CONNECTED: 'wallet_connected',
  BLOCKCHAIN_EVENT: 'blockchain_event',
  SECURITY_ALERT: 'security_alert'
};

export default function AdminDashboard({ account, setAccount }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));
  
  // State Management
  const [applications, setApplications] = useState([]);
  const [verifiedCompanies, setVerifiedCompanies] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [retailers, setRetailers] = useState([]);
  const [pendingSuppliers, setPendingSuppliers] = useState([]);
  const [pendingRetailers, setPendingRetailers] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [superAdminLoggedIn, setSuperAdminLoggedIn] = useState(false);
  const [toast, setToast] = useState({ open: false, message: "", severity: "info" });
  
  const [stats, setStats] = useState({
    pendingManufacturers: 0,
    pendingSuppliers: 0,
    pendingRetailers: 0,
    verifiedManufacturers: 0,
    totalProducts: 0,
    blockchainRegistered: 0,
    totalUsers: 0,
    activeUsers: 0,
    userGrowth: 0
  });
  
  const [userStats, setUserStats] = useState({
    total: 0,
    manufacturers: 0,
    suppliers: 0,
    retailers: 0,
    consumers: 0,
    verified: 0,
    pending: 0,
    rejected: 0,
    todayRegistrations: 0,
    weekGrowth: 12.5,
    monthGrowth: 28.3
  });
  
  const [recentUsers, setRecentUsers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  
  const [loading, setLoading] = useState({
    stats: false,
    companies: false,
    suppliers: false,
    retailers: false,
    pendingSuppliers: false,
    pendingRetailers: false,
    products: false,
    all: false,
    documents: false,
    users: false,
    notifications: false
  });
  
  const [certificateModal, setCertificateModal] = useState({ 
    open: false, 
    application: null, 
    certificateType: '' 
  });
  
  const [documentModal, setDocumentModal] = useState({
    open: false,
    user: null,
    documents: null,
    userType: ''
  });

  const [userDetailModal, setUserDetailModal] = useState({
    open: false,
    user: null
  });

  const [rejectDialog, setRejectDialog] = useState({
    open: false,
    type: '',
    id: null,
    name: ''
  });
  
  const [notificationAnchor, setNotificationAnchor] = useState(null);
  const [userMenuAnchor, setUserMenuAnchor] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [sortConfig, setSortConfig] = useState({ key: 'createdAt', direction: 'desc' });
  const [showFilters, setShowFilters] = useState(false);
  
  // ==================== ENHANCED: Socket.io state ====================
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [notificationSoundEnabled, setNotificationSoundEnabled] = useState(true);
  const [verificationNotifications, setVerificationNotifications] = useState([]);
  const [showVerificationSection, setShowVerificationSection] = useState(true);
  const [webSocketInitialized, setWebSocketInitialized] = useState(false);
  
  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
  const socketRef = useRef(null);
  const initializationAttempted = useRef(false);

  const showToast = (message, severity = "info") => {
    setToast({ open: true, message, severity });
  };

  // ==================== ENHANCED: Play notification sound ====================
  const playNotificationSound = useCallback((type = 'default') => {
    if (!notificationSoundEnabled) return;
    
    try {
      // Create different sounds for different notification types
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      // Different frequencies for different notification types
      if (type === NOTIFICATION_TYPES.PRODUCT_VERIFICATION) {
        oscillator.frequency.value = 1000; // Higher pitch for verification
        oscillator.type = 'sine';
      } else if (type === NOTIFICATION_TYPES.SECURITY_ALERT) {
        oscillator.frequency.value = 600; // Lower pitch for alerts
        oscillator.type = 'square';
      } else {
        oscillator.frequency.value = 800; // Default
        oscillator.type = 'sine';
      }
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
      console.log('Notification sound error:', error);
    }
  }, [notificationSoundEnabled]);

  // ==================== ENHANCED: Add notification with better categorization ====================
  const addNotification = useCallback((title, message, type = NOTIFICATION_TYPES.SYSTEM_ALERT, priority = 'medium', data = {}) => {
    const newNotification = {
      id: Date.now(),
      title,
      message,
      type,
      priority,
      data,
      timestamp: new Date(),
      read: false
    };
    
    setNotifications(prev => [newNotification, ...prev.slice(0, 49)]);
    setUnreadNotifications(prev => prev + 1);
    
    // Play sound based on priority and type
    if (priority === 'high' || type === NOTIFICATION_TYPES.PRODUCT_VERIFICATION) {
      playNotificationSound(type);
      
      // Show toast for important notifications
      let toastSeverity = 'info';
      if (priority === 'high') toastSeverity = 'warning';
      if (type === NOTIFICATION_TYPES.PRODUCT_VERIFICATION) toastSeverity = 'success';
      if (type === NOTIFICATION_TYPES.SECURITY_ALERT) toastSeverity = 'error';
      
      showToast(`${title}: ${message}`, toastSeverity);
    }
    
    // Store verification notifications separately for display
    if (type === NOTIFICATION_TYPES.PRODUCT_VERIFICATION || 
        type === NOTIFICATION_TYPES.CONSUMER_VERIFICATION ||
        type === NOTIFICATION_TYPES.PRODUCT_VERIFIED) {
      const verificationNotification = {
        ...newNotification,
        type: 'verification',
        status: data.isVerified ? 'verified' : 'failed'
      };
      setVerificationNotifications(prev => [verificationNotification, ...prev.slice(0, 49)]);
    }
    
    return newNotification;
  }, [playNotificationSound, showToast]);

  // ==================== NEW: Add verification notification function ====================
  const addVerificationNotification = useCallback((data) => {
    const { 
      productId, 
      productName, 
      manufacturerName, 
      isVerified, 
      timestamp, 
      verificationMethod,
      walletConnected,
      userAgent,
      ipAddress
    } = data;
    
    const title = isVerified ? '✅ Product Verified' : '❌ Product Verification Failed';
    const message = isVerified 
      ? `Consumer verified product "${productName}" from ${manufacturerName}`
      : `Product "${productName}" verification failed`;
    
    const notification = addNotification(
      title,
      message,
      NOTIFICATION_TYPES.PRODUCT_VERIFICATION,
      'high',
      {
        productId,
        productName,
        manufacturerName,
        isVerified,
        timestamp: timestamp || new Date().toISOString(),
        verificationMethod,
        walletConnected,
        userAgent,
        ipAddress
      }
    );
    
    return notification;
  }, [addNotification]);

  // ==================== ENHANCED: Mark notifications as read ====================
  const markNotificationsAsRead = async () => {
    try {
      // Mark all as read locally first
      setNotifications(prev => 
        prev.map(notification => ({ ...notification, read: true }))
      );
      setUnreadNotifications(0);
      
      // Try to sync with backend
      await axios.post(`${API_URL}/api/admin/notifications/mark-all-read`, {}, getConfig());
    } catch (err) {
      console.error('Mark notifications as read error:', err);
      // Already handled locally, so we don't show error
    }
  };

  // ==================== ENHANCED: Mark single notification as read ====================
  const markNotificationAsRead = async (notificationId) => {
    try {
      // Mark as read locally first
      setNotifications(prev => 
        prev.map(notification => 
          notification.id === notificationId 
            ? { ...notification, read: true }
            : notification
        )
      );
      setUnreadNotifications(prev => Math.max(0, prev - 1));
      
      // Try to sync with backend
      await axios.post(`${API_URL}/api/admin/notifications/${notificationId}/read`, {}, getConfig());
    } catch (err) {
      console.error('Mark notification as read error:', err);
      // Already handled locally, so we don't show error
    }
  };

  // ==================== ENHANCED: Get notification icon ====================
  const getNotificationIcon = (type) => {
    switch (type) {
      case NOTIFICATION_TYPES.NEW_MANUFACTURER:
        return <Business color="primary" />;
      case NOTIFICATION_TYPES.NEW_SUPPLIER:
        return <LocalShipping color="info" />;
      case NOTIFICATION_TYPES.NEW_RETAILER:
        return <Store color="secondary" />;
      case NOTIFICATION_TYPES.NEW_PRODUCT:
        return <Inventory color="success" />;
      case NOTIFICATION_TYPES.NEW_USER:
        return <PersonAdd color="info" />;
      case NOTIFICATION_TYPES.APPLICATION_APPROVED:
        return <CheckCircle color="success" />;
      case NOTIFICATION_TYPES.APPLICATION_REJECTED:
        return <Cancel color="error" />;
      case NOTIFICATION_TYPES.PRODUCT_VERIFICATION:
      case NOTIFICATION_TYPES.CONSUMER_VERIFICATION:
      case NOTIFICATION_TYPES.PRODUCT_VERIFIED:
        return <QrCodeScanner color="info" />;
      case NOTIFICATION_TYPES.PRODUCT_TRANSFER:
        return <LocalShipping color="warning" />;
      case NOTIFICATION_TYPES.PRODUCT_REJECTED:
        return <Error color="error" />;
      case NOTIFICATION_TYPES.WALLET_CONNECTED:
        return <AccountBalanceWallet color="info" />;
      case NOTIFICATION_TYPES.SECURITY_ALERT:
        return <Warning color="error" />;
      default:
        return <Notifications color="primary" />;
    }
  };

  // ==================== ENHANCED: Get notification color ====================
  const getNotificationColor = (type, priority) => {
    if (priority === 'high') return theme.palette.error.main;
    if (type === NOTIFICATION_TYPES.PRODUCT_VERIFICATION || 
        type === NOTIFICATION_TYPES.CONSUMER_VERIFICATION ||
        type === NOTIFICATION_TYPES.PRODUCT_VERIFIED) 
      return theme.palette.info.main;
    if (type === NOTIFICATION_TYPES.APPLICATION_APPROVED) 
      return theme.palette.success.main;
    if (type === NOTIFICATION_TYPES.APPLICATION_REJECTED || type === NOTIFICATION_TYPES.PRODUCT_REJECTED) 
      return theme.palette.error.main;
    if (type === NOTIFICATION_TYPES.SECURITY_ALERT) 
      return theme.palette.error.dark;
    return theme.palette.primary.main;
  };

  // ==================== ENHANCED: Fetch notifications from API ====================
  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(prev => ({ ...prev, notifications: true }));
      const res = await axios.get(`${API_URL}/api/admin/notifications`, getConfig());
      if (res.data.success) {
        // Transform API notifications to match frontend format
        const apiNotifications = res.data.notifications.map(notif => ({
          id: notif._id || notif.id,
          title: notif.title,
          message: notif.message,
          type: notif.type,
          priority: notif.priority || 'medium',
          data: notif.data || {},
          timestamp: new Date(notif.timestamp),
          read: notif.read || false
        }));
        
        setNotifications(apiNotifications);
        setUnreadNotifications(res.data.unreadCount || 0);
        
        // Filter verification notifications
        const verifications = apiNotifications.filter(n => 
          n.type === NOTIFICATION_TYPES.PRODUCT_VERIFICATION || 
          n.type === NOTIFICATION_TYPES.CONSUMER_VERIFICATION ||
          n.type === NOTIFICATION_TYPES.PRODUCT_VERIFIED
        ).map(n => ({
          ...n,
          type: 'verification',
          status: n.data?.isVerified ? 'verified' : 'failed'
        }));
        setVerificationNotifications(verifications.slice(0, 50));
      }
    } catch (err) {
      console.error('Fetch notifications error:', err);
    } finally {
      setLoading(prev => ({ ...prev, notifications: false }));
    }
  }, [API_URL]);

  // Contract instance
  const [contract, setContract] = useState(null);

  // Initialize contract
  useEffect(() => {
    const initializeContract = async () => {
      if (window.ethereum && process.env.REACT_APP_CONTRACT_ADDRESS) {
        try {
          const provider = new ethers.BrowserProvider(window.ethereum);
          const signer = await provider.getSigner();
          const contractInstance = new ethers.Contract(
            process.env.REACT_APP_CONTRACT_ADDRESS,
            [
              "function registerAgent(address agentAddress, uint8 role, string memory name) public",
              "function accountRoles(address) public view returns (uint8)",
              "function agentNames(address) public view returns (string memory)",
            ],
            signer
          );
          setContract(contractInstance);
          
          addNotification(
            'Blockchain Connected',
            'Smart contract integration active',
            NOTIFICATION_TYPES.BLOCKCHAIN_EVENT,
            'low'
          );
        } catch (error) {
          console.error("Contract initialization error:", error);
          addNotification(
            'Blockchain Connection Failed',
            'Unable to connect to blockchain. Some features may be limited.',
            NOTIFICATION_TYPES.SYSTEM_ALERT,
            'medium'
          );
        }
      }
    };

    if (superAdminLoggedIn) {
      initializeContract();
    }
  }, [superAdminLoggedIn, addNotification]);

  // MetaMask Connection
  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        showToast("Please install MetaMask!", "warning");
        return null;
      }
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      const account = accounts[0];
      setAccount(account);
      
      addNotification(
        'Wallet Connected',
        `MetaMask wallet ${account.slice(0, 6)}...${account.slice(-4)} connected`,
        NOTIFICATION_TYPES.WALLET_CONNECTED,
        'low'
      );
      
      return account;
    } catch (err) {
      console.error(err);
      showToast("Failed to connect wallet", "error");
      return null;
    }
  };

  // SuperAdmin Login
  const loginSuperAdmin = async () => {
    try {
      const wallet = account || (await connectWallet());
      if (!wallet) return;

      const loginRes = await axios.post(`${API_URL}/api/admin-auth/simple-login`, {
        walletAddress: wallet
      });

      const token = loginRes.data.token;
      localStorage.setItem("superAdminToken", token);
      setSuperAdminLoggedIn(true);

      await fetchAllData();
      showToast("Admin logged in successfully", "success");
      
      addNotification(
        'Admin Login', 
        `Successfully logged in as admin from ${wallet.slice(0, 6)}...${wallet.slice(-4)}`, 
        NOTIFICATION_TYPES.SYSTEM_ALERT,
        'medium'
      );
    } catch (err) {
      console.error("Login error:", err);
      const errorMsg = err.response?.data?.message || err.message;
      showToast(errorMsg, "error");
    }
  };

  // Logout function
  const handleLogout = () => {
    localStorage.removeItem("superAdminToken");
    setSuperAdminLoggedIn(false);
    
    // Disconnect WebSocket
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
      setSocket(null);
      setIsConnected(false);
      setWebSocketInitialized(false);
      initializationAttempted.current = false;
    }
    
    showToast("Logged out successfully", "info");
    
    addNotification(
      'Admin Logout',
      'Admin session ended',
      NOTIFICATION_TYPES.SYSTEM_ALERT,
      'low'
    );
  };

  // Config for API calls
  const getConfig = () => {
    const token = localStorage.getItem("superAdminToken");
    if (!token) {
      throw new Error('No token found');
    }
    return { 
      headers: { Authorization: `Bearer ${token}` },
      timeout: 10000
    };
  };

  // FIXED: Enhanced Fetch All Users including Consumers
  const fetchAllUsers = async () => {
    try {
      setLoading(prev => ({ ...prev, users: true }));
      
      // First try to fetch from all-users endpoint
      try {
        const res = await axios.get(`${API_URL}/api/admin/all-users`, getConfig());
        if (res.data.success) {
          const users = res.data.users || [];
          setAllUsers(users);
          return users;
        }
      } catch (err) {
        console.log("All-users endpoint failed, trying individual endpoints:", err.message);
      }
      
      // Fallback: Try to get all users from individual endpoints
      const [manufacturersRes, suppliersRes, retailersRes] = await Promise.all([
        axios.get(`${API_URL}/api/admin/manufacturers`, getConfig()).catch(() => ({ data: { manufacturers: [] } })),
        axios.get(`${API_URL}/api/admin/suppliers`, getConfig()).catch(() => ({ data: { suppliers: [] } })),
        axios.get(`${API_URL}/api/admin/retailers`, getConfig()).catch(() => ({ data: { retailers: [] } }))
      ]);
      
      // Get consumers separately
      const consumersRes = await axios.get(`${API_URL}/api/consumer/verified-companies`, getConfig())
        .catch(() => ({ data: { companies: [] } }));
      
      // Extract consumers from the response
      const consumers = (consumersRes.data.companies || []).filter(user => 
        user.role === 'Consumer' || !user.role // Some might not have role field
      ).map(user => ({
        ...user,
        role: 'Consumer'
      }));
      
      const allUsers = [
        ...(manufacturersRes.data.manufacturers || []).map(u => ({ ...u, role: 'Manufacturer' })),
        ...(suppliersRes.data.suppliers || []).map(u => ({ ...u, role: 'Supplier' })),
        ...(retailersRes.data.retailers || []).map(u => ({ ...u, role: 'Retailer' })),
        ...consumers
      ];
      
      setAllUsers(allUsers);
      return allUsers;
      
    } catch (err) {
      console.error("Fetch all users error:", err);
      showToast("Failed to fetch user data", "warning");
      return [];
    } finally {
      setLoading(prev => ({ ...prev, users: false }));
    }
  };

  // FIXED: Enhanced User Statistics
  const calculateUserStats = (users) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayRegistrations = users.filter(u => {
      const regDate = new Date(u.createdAt || u.registeredAt || u.updatedAt);
      return regDate >= today;
    }).length;
    
    const stats = {
      total: users.length,
      manufacturers: users.filter(u => u.role === 'Manufacturer').length,
      suppliers: users.filter(u => u.role === 'Supplier').length,
      retailers: users.filter(u => u.role === 'Retailer').length,
      consumers: users.filter(u => u.role === 'Consumer').length,
      verified: users.filter(u => u.status === 'Verified' || u.status === 'verified').length,
      pending: users.filter(u => u.status === 'Pending' || u.status === 'pending').length,
      rejected: users.filter(u => u.status === 'Rejected' || u.status === 'rejected').length,
      todayRegistrations,
      weekGrowth: 12.5,
      monthGrowth: 28.3
    };
    
    return stats;
  };

  // FIXED: Enhanced User Stats Fetching
  const fetchUserStats = async () => {
    try {
      const users = await fetchAllUsers();
      const calculatedStats = calculateUserStats(users);
      setUserStats(calculatedStats);
      
      // Set recent users (last 5 registrations)
      const recent = [...users]
        .sort((a, b) => new Date(b.createdAt || b.registeredAt || b.updatedAt) - new Date(a.createdAt || a.registeredAt || a.updatedAt))
        .slice(0, 5);
      setRecentUsers(recent);
      
      // Add notification for new registrations
      if (calculatedStats.todayRegistrations > 0) {
        addNotification(
          'New User Registrations',
          `${calculatedStats.todayRegistrations} new user(s) registered today`,
          NOTIFICATION_TYPES.NEW_USER,
          'low'
        );
      }
      
    } catch (err) {
      console.error("Fetch user stats error:", err);
      // Use fallback stats
      const fallbackStats = {
        total: allUsers.length,
        manufacturers: verifiedCompanies.length,
        suppliers: suppliers.length,
        retailers: retailers.length,
        consumers: allUsers.filter(u => u.role === 'Consumer').length,
        verified: verifiedCompanies.length + suppliers.filter(s => s.status === 'Verified').length + retailers.filter(r => r.status === 'Verified').length,
        pending: applications.length + pendingSuppliers.length + pendingRetailers.length,
        rejected: 0,
        todayRegistrations: 0,
        weekGrowth: 12.5,
        monthGrowth: 28.3
      };
      setUserStats(fallbackStats);
    }
  };

  // FIXED: Stats Fetching
  const fetchStats = async () => {
    try {
      setLoading(prev => ({ ...prev, stats: true }));
      const res = await axios.get(`${API_URL}/api/admin/stats`, getConfig());
      if (res.data.success) {
        setStats(res.data.stats);
      }
    } catch (err) {
      console.error("Fetch stats error:", err);
      // Enhanced fallback stats
      setStats({
        pendingManufacturers: applications.length,
        pendingSuppliers: pendingSuppliers.length,
        pendingRetailers: pendingRetailers.length,
        verifiedManufacturers: verifiedCompanies.filter(c => c.status === 'Verified').length,
        totalProducts: allProducts.length,
        blockchainRegistered: verifiedCompanies.filter(c => c.blockchainRegistered).length + 
                             suppliers.filter(s => s.contractRegistered).length + 
                             retailers.filter(r => r.contractRegistered).length,
        totalUsers: userStats.total,
        activeUsers: 0,
        userGrowth: userStats.weekGrowth
      });
    } finally {
      setLoading(prev => ({ ...prev, stats: false }));
    }
  };

  // ==================== NEW: Fetch verification history ====================
  const fetchVerificationHistory = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/admin/verification-history`, getConfig());
      if (res.data.success) {
        const history = res.data.verifications || [];
        // Convert to notifications format
        const notifications = history.map(verif => ({
          id: verif._id || Date.now(),
          title: verif.isVerified ? '✅ Product Verified' : '❌ Verification Failed',
          message: `Product "${verif.productName}" verified by consumer`,
          type: NOTIFICATION_TYPES.PRODUCT_VERIFICATION,
          priority: 'medium',
          data: verif,
          timestamp: new Date(verif.timestamp || verif.createdAt),
          read: true
        })).map(n => ({
          ...n,
          type: 'verification',
          status: n.data?.isVerified ? 'verified' : 'failed'
        }));
        setVerificationNotifications(notifications.slice(0, 50));
      }
    } catch (err) {
      console.error('Fetch verification history error:', err);
    }
  };

  // ==================== ENHANCED: fetchAllData ====================
  const fetchAllData = async () => {
    if (loading.all) return;
    
    setLoading(prev => ({ ...prev, all: true }));
    
    try {
      await Promise.all([
        fetchApplications(),
        fetchPendingSuppliers(),
        fetchPendingRetailers(),
        fetchVerifiedCompanies(),
        fetchSuppliers(),
        fetchRetailers(),
        fetchAllProducts(),
        fetchUserStats(), // This calls fetchAllUsers internally
        fetchStats(),
        fetchNotifications(),
        fetchVerificationHistory() // NEW: Fetch verification history
      ]);
      
      showToast("Dashboard data refreshed", "success");
      addNotification(
        'Data Refreshed',
        'All dashboard data has been updated',
        NOTIFICATION_TYPES.SYSTEM_ALERT,
        'low'
      );
      
    } catch (error) {
      console.error("Error in fetchAllData:", error);
      if (error.message === 'No token found') {
        handleSessionExpired();
      } else {
        showToast("Some data failed to load", "warning");
      }
    } finally {
      setLoading(prev => ({ ...prev, all: false }));
    }
  };

  // Data fetching functions
  const fetchApplications = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/admin/pending-manufacturers`, getConfig());
      const newApplications = res.data.applications || [];
      
      if (applications.length > 0 && newApplications.length > applications.length) {
        const newCount = newApplications.length - applications.length;
        addNotification(
          'New Manufacturer Applications',
          `${newCount} new manufacturer application(s) require review`,
          NOTIFICATION_TYPES.NEW_MANUFACTURER,
          'high'
        );
      }
      
      setApplications(newApplications);
    } catch (err) {
      console.error("Fetch applications error:", err);
      if (err.response?.status === 401) {
        handleSessionExpired();
      }
    }
  };

  const fetchPendingSuppliers = async () => {
    try {
      setLoading(prev => ({ ...prev, pendingSuppliers: true }));
      const res = await axios.get(`${API_URL}/api/admin/pending-suppliers`, getConfig());
      if (res.data.success) {
        const newSuppliers = res.data.suppliers || [];
        
        if (pendingSuppliers.length > 0 && newSuppliers.length > pendingSuppliers.length) {
          const newCount = newSuppliers.length - pendingSuppliers.length;
          addNotification(
            'New Supplier Applications',
            `${newCount} new supplier application(s) require approval`,
            NOTIFICATION_TYPES.NEW_SUPPLIER,
            'medium'
          );
        }
        
        setPendingSuppliers(newSuppliers);
      }
    } catch (err) {
      console.error("Fetch pending suppliers error:", err);
    } finally {
      setLoading(prev => ({ ...prev, pendingSuppliers: false }));
    }
  };

  const fetchPendingRetailers = async () => {
    try {
      setLoading(prev => ({ ...prev, pendingRetailers: true }));
      const res = await axios.get(`${API_URL}/api/admin/pending-retailers`, getConfig());
      if (res.data.success) {
        const newRetailers = res.data.retailers || [];
        
        if (pendingRetailers.length > 0 && newRetailers.length > pendingRetailers.length) {
          const newCount = newRetailers.length - pendingRetailers.length;
          addNotification(
            'New Retailer Applications',
            `${newCount} new retailer application(s) require approval`,
            NOTIFICATION_TYPES.NEW_RETAILER,
            'medium'
          );
        }
        
        setPendingRetailers(newRetailers);
      }
    } catch (err) {
      console.error("Fetch pending retailers error:", err);
    } finally {
      setLoading(prev => ({ ...prev, pendingRetailers: false }));
    }
  };

  const fetchVerifiedCompanies = async () => {
    try {
      setLoading(prev => ({ ...prev, companies: true }));
      const res = await axios.get(`${API_URL}/api/admin/manufacturers`, getConfig());
      if (res.data.success) {
        setVerifiedCompanies(res.data.manufacturers || []);
      }
    } catch (err) {
      console.error("Fetch verified companies error:", err);
    } finally {
      setLoading(prev => ({ ...prev, companies: false }));
    }
  };

  const fetchSuppliers = async () => {
    try {
      setLoading(prev => ({ ...prev, suppliers: true }));
      const res = await axios.get(`${API_URL}/api/admin/suppliers`, getConfig());
      if (res.data.success) {
        setSuppliers(res.data.suppliers || []);
      }
    } catch (err) {
      console.error("Fetch suppliers error:", err);
    } finally {
      setLoading(prev => ({ ...prev, suppliers: false }));
    }
  };

  const fetchRetailers = async () => {
    try {
      setLoading(prev => ({ ...prev, retailers: true }));
      const res = await axios.get(`${API_URL}/api/admin/retailers`, getConfig());
      if (res.data.success) {
        setRetailers(res.data.retailers || []);
      }
    } catch (err) {
      console.error("Fetch retailers error:", err);
    } finally {
      setLoading(prev => ({ ...prev, retailers: false }));
    }
  };

  const fetchAllProducts = async () => {
    try {
      setLoading(prev => ({ ...prev, products: true }));
      const res = await axios.get(`${API_URL}/api/admin/products`, getConfig());
      if (res.data.success) {
        const newProducts = res.data.products || [];
        
        if (allProducts.length > 0 && newProducts.length > allProducts.length) {
          const newCount = newProducts.length - allProducts.length;
          addNotification(
            'New Products Added',
            `${newCount} new product(s) have been registered in the system`,
            NOTIFICATION_TYPES.NEW_PRODUCT,
            'low'
          );
        }
        
        setAllProducts(newProducts);
      }
    } catch (err) {
      console.error("Fetch all products error:", err);
    } finally {
      setLoading(prev => ({ ...prev, products: false }));
    }
  };

  const fetchUserDocuments = async (userId, userType) => {
    try {
      setLoading(prev => ({ ...prev, documents: true }));
      const res = await axios.get(`${API_URL}/api/admin/user-documents/${userId}`, getConfig());
      if (res.data.success) {
        setDocumentModal({
          open: true,
          user: res.data.user,
          documents: res.data.documents,
          userType: userType
        });
      }
    } catch (err) {
      console.error("Fetch documents error:", err);
      showToast("Failed to fetch user documents", "error");
    } finally {
      setLoading(prev => ({ ...prev, documents: false }));
    }
  };

  const handleSessionExpired = () => {
    showToast("Session expired. Please login again.", "warning");
    setSuperAdminLoggedIn(false);
    localStorage.removeItem("superAdminToken");
  };

  // Manufacturer Approval
  const approveManufacturer = async (appId) => {
    try {
      const application = applications.find(app => app._id === appId);
      
      if (!application) {
        showToast("Application not found", "error");
        return;
      }

      const companyName = application?.userId?.name || 'Unknown company';
      
      const res = await axios.post(
        `${API_URL}/api/admin/approve-manufacturer/${appId}`,
        { adminMessage: "Approved by Admin" },
        getConfig()
      );
      
      if (res.data.success) {
        showToast(`Manufacturer approved successfully`, "success");
        
        addNotification(
          `Manufacturer Approved`,
          `${companyName} has been approved`,
          NOTIFICATION_TYPES.APPLICATION_APPROVED,
          'medium',
          { companyName, applicationId: appId }
        );

        // Refresh data
        await fetchApplications();
        await fetchVerifiedCompanies();
        await fetchStats();
        await fetchUserStats();
      }
    } catch (err) {
      console.error("Approve manufacturer error:", err);
      const errorMsg = err.response?.data?.message || "Failed to approve manufacturer application";
      showToast(errorMsg, "error");
    }
  };

  // Manufacturer Rejection
  const rejectManufacturer = async (appId) => {
    try {
      const application = applications.find(app => app._id === appId);
      
      if (!application) {
        showToast("Application not found", "error");
        return;
      }

      const companyName = application?.userId?.name || 'Unknown company';
      
      const res = await axios.post(
        `${API_URL}/api/admin/reject-manufacturer/${appId}`,
        { adminMessage: "Rejected by Admin" },
        getConfig()
      );
      
      if (res.data.success) {
        showToast(`Manufacturer rejected successfully`, "info");
        
        addNotification(
          `Manufacturer Rejected`,
          `${companyName} has been rejected`,
          NOTIFICATION_TYPES.APPLICATION_REJECTED,
          'medium',
          { companyName, applicationId: appId }
        );

        // Refresh data
        await fetchApplications();
        await fetchVerifiedCompanies();
        await fetchStats();
        await fetchUserStats();
      }
    } catch (err) {
      console.error("Reject manufacturer error:", err);
      const errorMsg = err.response?.data?.message || "Failed to reject manufacturer application";
      showToast(errorMsg, "error");
    }
  };

  // Supplier Approval
  const approveSupplier = async (supplierId) => {
    try {
      const supplier = pendingSuppliers.find(s => s._id === supplierId);
      
      if (!supplier) {
        showToast("Supplier not found", "error");
        return;
      }

      const res = await axios.post(
        `${API_URL}/api/admin/approve-supplier/${supplierId}`,
        { adminMessage: "Approved by Admin" },
        getConfig()
      );
      
      if (res.data.success) {
        showToast("Supplier approved successfully", "success");
        
        addNotification(
          'Supplier Approved',
          `${supplier?.name || 'Unknown supplier'} has been approved`,
          NOTIFICATION_TYPES.APPLICATION_APPROVED,
          'medium',
          { supplierName: supplier.name, supplierId }
        );

        await fetchPendingSuppliers();
        await fetchSuppliers();
        await fetchStats();
        await fetchUserStats();
      }
    } catch (err) {
      console.error("Approve supplier error:", err);
      const errorMsg = err.response?.data?.message || err.message || "Failed to approve supplier";
      showToast(errorMsg, "error");
    }
  };

  // Retailer Approval
  const approveRetailer = async (retailerId) => {
    try {
      const retailer = pendingRetailers.find(r => r._id === retailerId);
      
      if (!retailer) {
        showToast("Retailer not found", "error");
        return;
      }

      const res = await axios.post(
        `${API_URL}/api/admin/approve-retailer/${retailerId}`,
        { adminMessage: "Approved by Admin" },
        getConfig()
      );
      
      if (res.data.success) {
        showToast("Retailer approved successfully", "success");
        
        addNotification(
          'Retailer Approved',
          `${retailer?.name || 'Unknown retailer'} has been approved`,
          NOTIFICATION_TYPES.APPLICATION_APPROVED,
          'medium',
          { retailerName: retailer.name, retailerId }
        );

        await fetchPendingRetailers();
        await fetchRetailers();
        await fetchStats();
        await fetchUserStats();
      }
    } catch (err) {
      console.error("Approve retailer error:", err);
      const errorMsg = err.response?.data?.message || err.message || "Failed to approve retailer";
      showToast(errorMsg, "error");
    }
  };

  // Supplier Rejection
  const rejectSupplier = async (supplierId) => {
    try {
      const supplier = pendingSuppliers.find(s => s._id === supplierId);
      
      if (!supplier) {
        showToast("Supplier not found", "error");
        return;
      }

      const res = await axios.post(
        `${API_URL}/api/admin/reject-supplier/${supplierId}`,
        { adminMessage: "Rejected by Admin" },
        getConfig()
      );
      
      if (res.data.success) {
        showToast("Supplier rejected successfully", "info");
        
        addNotification(
          'Supplier Rejected',
          `${supplier?.name || 'Unknown supplier'} has been rejected`,
          NOTIFICATION_TYPES.APPLICATION_REJECTED,
          'medium',
          { supplierName: supplier.name, supplierId }
        );

        // Refresh data
        await fetchPendingSuppliers();
        await fetchSuppliers();
        await fetchStats();
        await fetchUserStats();
        
        setRejectDialog({ open: false, type: '', id: null, name: '' });
      }
    } catch (err) {
      console.error(`Reject supplier error:`, err);
      const errorMsg = err.response?.data?.message || `Failed to reject supplier`;
      showToast(errorMsg, "error");
    }
  };

  // Retailer Rejection
  const rejectRetailer = async (retailerId) => {
    try {
      const retailer = pendingRetailers.find(r => r._id === retailerId);
      
      if (!retailer) {
        showToast("Retailer not found", "error");
        return;
      }

      const res = await axios.post(
        `${API_URL}/api/admin/reject-retailer/${retailerId}`,
        { adminMessage: "Rejected by Admin" },
        getConfig()
      );
      
      if (res.data.success) {
        showToast("Retailer rejected successfully", "info");
        
        addNotification(
          'Retailer Rejected',
          `${retailer?.name || 'Unknown retailer'} has been rejected`,
          NOTIFICATION_TYPES.APPLICATION_REJECTED,
          'medium',
          { retailerName: retailer.name, retailerId }
        );

        // Refresh data
        await fetchPendingRetailers();
        await fetchRetailers();
        await fetchStats();
        await fetchUserStats();
        
        setRejectDialog({ open: false, type: '', id: null, name: '' });
      }
    } catch (err) {
      console.error(`Reject retailer error:`, err);
      const errorMsg = err.response?.data?.message || `Failed to reject retailer`;
      showToast(errorMsg, "error");
    }
  };

  // Unified reject handler
  const handleReject = async (type, id) => {
    if (type === 'supplier') {
      await rejectSupplier(id);
    } else if (type === 'retailer') {
      await rejectRetailer(id);
    } else if (type === 'manufacturer') {
      await rejectManufacturer(id);
    }
  };

  // ==================== FIXED: Initialize WebSocket connection ====================
  const initializeWebSocket = useCallback(() => {
    if (!superAdminLoggedIn || initializationAttempted.current) return;

    console.log('🔌 Initializing WebSocket connection for admin dashboard...');
    initializationAttempted.current = true;
    
    try {
      // Get the admin token
      const token = localStorage.getItem("superAdminToken");
      if (!token) {
        console.error('No authentication token found');
        return;
      }
      
      // Connect with authentication and proper configuration
      const newSocket = io(API_URL, {
        transports: ['websocket', 'polling'],
        auth: {
          token: token
        },
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        timeout: 20000,
        withCredentials: true
      });

      socketRef.current = newSocket;

      newSocket.on('connect', () => {
        console.log('✅ WebSocket connected to admin server');
        setIsConnected(true);
        setWebSocketInitialized(true);
        
        // Join admin-specific room
        newSocket.emit('join-admin-room');
        
        // Send connection confirmation
        newSocket.emit('admin-connected', {
          adminId: account,
          timestamp: new Date().toISOString()
        });
        
        // Add connection notification (only once)
        addNotification(
          'WebSocket Connected',
          'Real-time notifications are now active',
          NOTIFICATION_TYPES.SYSTEM_ALERT,
          'low'
        );
      });

      // ==================== ENHANCED: Consumer Verification Events ====================
      newSocket.on('consumer-verification', (data) => {
        console.log('📢 Consumer verification event received:', data);
        
        // Add to notifications
        const notification = addVerificationNotification({
          ...data,
          type: NOTIFICATION_TYPES.CONSUMER_VERIFICATION
        });
        
        // Update verification notifications list
        setVerificationNotifications(prev => [{
          ...notification,
          type: 'verification',
          status: data.isVerified ? 'verified' : 'failed'
        }, ...prev.slice(0, 49)]);
        
        // Update stats if needed
        fetchStats();
      });

      // ==================== NEW: Product Verification Event (from consumer app) ====================
      newSocket.on('product-verified', (data) => {
        console.log('✅ Product verification from consumer:', data);
        
        const notification = addVerificationNotification(data);
        
        // Show detailed toast
        showToast(
          `Product Verified: ${data.productName} by consumer`,
          data.isVerified ? 'success' : 'error'
        );
        
        // Add to verification history
        setVerificationNotifications(prev => [{
          ...notification,
          type: 'verification',
          status: data.isVerified ? 'verified' : 'failed'
        }, ...prev.slice(0, 49)]);
      });

      // ==================== NEW: Consumer Activity Events ====================
      newSocket.on('consumer-activity', (data) => {
        console.log('👤 Consumer activity:', data);
        
        addNotification(
          `Consumer Activity`,
          `${data.action || 'Activity'} from consumer`,
          NOTIFICATION_TYPES.NEW_USER,
          'low',
          data
        );
      });

      // ==================== NEW: Blockchain Events ====================
      newSocket.on('blockchain-event', (data) => {
        console.log('⛓️ Blockchain event:', data);
        
        addNotification(
          `Blockchain Event`,
          `${data.eventType || 'Transaction'} on ${data.network || 'blockchain'}`,
          NOTIFICATION_TYPES.BLOCKCHAIN_EVENT,
          'medium',
          data
        );
      });

      // ==================== NEW: System Health Events ====================
      newSocket.on('system-health', (data) => {
        console.log('🩺 System health update:', data);
        
        if (data.status === 'critical') {
          addNotification(
            'System Alert',
            data.message || 'System requires attention',
            NOTIFICATION_TYPES.SECURITY_ALERT,
            'high',
            data
          );
        }
      });

      // ==================== ENHANCED: Admin-specific events ====================
      newSocket.on('admin-message', (data) => {
        console.log('📨 Admin message:', data);
        
        addNotification(
          data.title || 'Admin Message',
          data.message,
          NOTIFICATION_TYPES.SYSTEM_ALERT,
          data.priority || 'medium',
          data
        );
      });

      newSocket.on('disconnect', (reason) => {
        console.log('❌ WebSocket disconnected:', reason);
        setIsConnected(false);
        
        // Only show notification for unexpected disconnections
        if (reason !== 'io client disconnect') {
          addNotification(
            'Connection Lost',
            'Real-time notifications disconnected. Reconnecting...',
            NOTIFICATION_TYPES.SYSTEM_ALERT,
            'medium'
          );
        }
      });

      newSocket.on('connect_error', (error) => {
        console.error('WebSocket connection error:', error);
        setIsConnected(false);
      });

      newSocket.on('reconnect', (attemptNumber) => {
        console.log(`🔄 WebSocket reconnected after ${attemptNumber} attempts`);
        setIsConnected(true);
        
        addNotification(
          'Connection Restored',
          'Real-time notifications reconnected',
          NOTIFICATION_TYPES.SYSTEM_ALERT,
          'low'
        );
      });

      newSocket.on('reconnect_attempt', (attemptNumber) => {
        console.log(`🔄 Attempting to reconnect (${attemptNumber})...`);
      });

      newSocket.on('reconnect_error', (error) => {
        console.error('WebSocket reconnection error:', error);
      });

      newSocket.on('reconnect_failed', () => {
        console.error('WebSocket reconnection failed');
        setIsConnected(false);
        
        addNotification(
          'Connection Failed',
          'Unable to restore real-time notifications',
          NOTIFICATION_TYPES.SYSTEM_ALERT,
          'high'
        );
      });

      setSocket(newSocket);

    } catch (error) {
      console.error('WebSocket initialization error:', error);
      initializationAttempted.current = false;
      addNotification(
        'WebSocket Error',
        'Failed to initialize real-time notifications',
        NOTIFICATION_TYPES.SYSTEM_ALERT,
        'high'
      );
    }
  }, [superAdminLoggedIn, account, API_URL, addNotification, addVerificationNotification, showToast, fetchStats]);

  // ==================== ENHANCED: Clean up WebSocket connection ====================
  useEffect(() => {
    return () => {
      if (socketRef.current) {
        console.log('🧹 Cleaning up WebSocket connection');
        socketRef.current.disconnect();
        socketRef.current = null;
        initializationAttempted.current = false;
        setWebSocketInitialized(false);
      }
    };
  }, []);

  // ==================== FIXED: Initialize WebSocket when admin logs in ====================
  useEffect(() => {
    if (superAdminLoggedIn && !webSocketInitialized && !initializationAttempted.current) {
      console.log('🔄 Initializing WebSocket for admin...');
      // Small delay to ensure token is set
      const timeoutId = setTimeout(() => {
        initializeWebSocket();
      }, 1000);
      
      return () => clearTimeout(timeoutId);
    } else if (!superAdminLoggedIn && socketRef.current) {
      console.log('🔌 Disconnecting WebSocket on logout');
      socketRef.current.disconnect();
      socketRef.current = null;
      setSocket(null);
      setIsConnected(false);
      setWebSocketInitialized(false);
      initializationAttempted.current = false;
    }
  }, [superAdminLoggedIn, webSocketInitialized, initializeWebSocket]);

  // ==================== ENHANCED: Send test notification via WebSocket ====================
  const sendTestNotification = useCallback(() => {
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit('test-notification', {
        title: 'Test Notification',
        message: 'This is a test notification from the admin dashboard',
        type: 'test',
        timestamp: new Date().toISOString()
      });
      showToast('Test notification sent', 'success');
    } else {
      showToast('WebSocket not connected', 'error');
    }
  }, [showToast]);

  const handleRefreshAll = async () => {
    await fetchAllData();
  };

  // UI Helper Functions
  const viewCertificate = (application, certificateType) => {
    setCertificateModal({ open: true, application, certificateType });
  };

  const viewUserDocuments = (user, userType) => {
    fetchUserDocuments(user._id, userType);
  };

  const viewUserDetails = (user) => {
    setUserDetailModal({ open: true, user });
  };

  const getCertificateFileName = (filePath) => {
    if (!filePath) return 'No file';
    return filePath.split('/').pop() || filePath.split('\\').pop() || 'Certificate';
  };

  const getFileIcon = (filePath) => {
    if (!filePath) return <Image />;
    const extension = filePath.split('.').pop()?.toLowerCase();
    return extension === 'pdf' ? <PictureAsPdf /> : <Image />;
  };

  const getProductStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'verified': return 'success';
      case 'approved': return 'success';
      case 'pending': return 'warning';
      case 'rejected': return 'error';
      case 'shipped': return 'info';
      case 'delivered': return 'success';
      default: return 'default';
    }
  };

  const getUserRoleColor = (role) => {
    switch (role?.toLowerCase()) {
      case 'manufacturer': return 'primary';
      case 'supplier': return 'info';
      case 'retailer': return 'secondary';
      case 'consumer': return 'success';
      case 'admin': return 'error';
      default: return 'default';
    }
  };

  const getUserStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'verified': return 'success';
      case 'pending': return 'warning';
      case 'rejected': return 'error';
      case 'active': return 'success';
      case 'inactive': return 'default';
      default: return 'default';
    }
  };

  const formatNumber = (num) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Sort functions
  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Filtered and sorted users
  const filteredUsers = allUsers.filter(user => 
    user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.role?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.status?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.walletAddress?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedUsers = [...filteredUsers].sort((a, b) => {
    const aValue = a[sortConfig.key] || '';
    const bValue = b[sortConfig.key] || '';
    
    if (aValue < bValue) {
      return sortConfig.direction === 'asc' ? -1 : 1;
    }
    if (aValue > bValue) {
      return sortConfig.direction === 'asc' ? 1 : -1;
    }
    return 0;
  });

  // Paginated users
  const paginatedUsers = sortedUsers.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  // ==================== ENHANCED: Initialize on component mount ====================
  useEffect(() => {
    const token = localStorage.getItem("superAdminToken");
    if (token) {
      setSuperAdminLoggedIn(true);
      setTimeout(() => {
        fetchAllData();
      }, 500);
    }
    
    // Auto-refresh every 5 minutes
    const interval = setInterval(() => {
      if (superAdminLoggedIn) {
        fetchAllData();
      }
    }, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, [superAdminLoggedIn]);

  // ==================== ENHANCED: WebSocket reconnection on network changes ====================
  useEffect(() => {
    const handleOnline = () => {
      if (superAdminLoggedIn && !isConnected && !initializationAttempted.current) {
        console.log('🌐 Network restored, reconnecting WebSocket...');
        initializationAttempted.current = false;
        initializeWebSocket();
      }
    };

    window.addEventListener('online', handleOnline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
    };
  }, [superAdminLoggedIn, isConnected, initializeWebSocket]);

  // ==================== FIXED: Verification Notifications Component ====================
  const VerificationNotifications = () => {
    const [localShowSection, setLocalShowSection] = useState(showVerificationSection);

    const handleToggleSection = () => {
      const newValue = !localShowSection;
      setLocalShowSection(newValue);
      setShowVerificationSection(newValue);
    };

    return (
      <DashboardCard sx={{ mt: 3 }}>
        <CardHeader
          title={
            <Box 
              sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between', 
                width: '100%',
                cursor: 'pointer'
              }}
              onClick={handleToggleSection}
            >
              <Typography variant="subtitle1" fontWeight={600} sx={{ display: 'flex', alignItems: 'center' }}>
                <QrCodeScanner sx={{ mr: 1, color: 'info.main' }} />
                Recent Product Verifications
                <Chip 
                  label={verificationNotifications.length} 
                  size="small" 
                  color="info"
                  sx={{ ml: 1, height: 22 }}
                />
              </Typography>
              <Box>
                <IconButton 
                  size="small" 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleSection();
                  }}
                  sx={{ mr: 1 }}
                >
                  {localShowSection ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
                </IconButton>
                <Button 
                  size="small" 
                  startIcon={<HistoryIcon />}
                  onClick={(e) => {
                    e.stopPropagation();
                    fetchVerificationHistory();
                  }}
                >
                  View All
                </Button>
              </Box>
            </Box>
          }
        />
        <Collapse in={localShowSection}>
          <CardContent>
            {verificationNotifications.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 3 }}>
                <Typography variant="body2" color="text.secondary">
                  No verification activity yet
                </Typography>
              </Box>
            ) : (
              <List>
                {verificationNotifications.slice(0, 5).map((notification, index) => (
                  <ListItem 
                    key={notification.id}
                    sx={{ 
                      borderLeft: `4px solid ${getNotificationColor(notification.type, notification.priority)}`,
                      mb: 1,
                      borderRadius: 1,
                      bgcolor: 'grey.50',
                      '&:hover': {
                        bgcolor: 'action.hover'
                      }
                    }}
                  >
                    <ListItemIcon>
                      {getNotificationIcon(notification.type)}
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Typography variant="subtitle2" fontWeight={600}>
                          {notification.data?.productName || 'Unknown Product'}
                        </Typography>
                      }
                      secondary={
                        <Box>
                          <Typography variant="caption" display="block">
                            {notification.message}
                          </Typography>
                          {notification.data?.manufacturerName && (
                            <Typography variant="caption" color="text.secondary" display="block">
                              Manufacturer: {notification.data.manufacturerName}
                            </Typography>
                          )}
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 0.5 }}>
                            <Chip 
                              label={notification.data?.isVerified ? 'Verified' : 'Failed'} 
                              size="small" 
                              color={notification.data?.isVerified ? 'success' : 'error'}
                              sx={{ height: 18 }}
                            />
                            <Typography variant="caption" color="text.secondary">
                              {formatDateTime(notification.timestamp)}
                            </Typography>
                          </Box>
                        </Box>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            )}
            {verificationNotifications.length > 5 && (
              <Box sx={{ textAlign: 'center', mt: 2 }}>
                <Button 
                  size="small" 
                  onClick={() => setActiveTab(6)}
                  sx={{ textTransform: 'none' }}
                >
                  View all {verificationNotifications.length} verifications
                </Button>
              </Box>
            )}
          </CardContent>
        </Collapse>
      </DashboardCard>
    );
  };

  // Login Screen
  if (!superAdminLoggedIn) {
    return (
      <Box sx={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: `linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.7)), url(${bgImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        p: 2
      }}>
        <DashboardCard sx={{ 
          maxWidth: 450, 
          width: '100%',
          mx: "auto", 
          p: { xs: 3, sm: 4 }, 
          textAlign: "center",
          position: 'relative',
          overflow: 'hidden',
          background: 'rgba(255, 255, 255, 0.95)'
        }}>
          <Avatar sx={{ 
            bgcolor: "primary.main", 
            width: 80, 
            height: 80, 
            mx: 'auto',
            mb: 3,
            background: 'linear-gradient(45deg, #0077B6 30%, #0096C7 90%)',
            boxShadow: '0 4px 20px rgba(0, 119, 182, 0.3)'
          }}>
            <Security sx={{ fontSize: 40 }} />
          </Avatar>
          
          <Typography variant="h4" fontWeight={800} gutterBottom sx={{ color: 'primary.main' }}>
            SupplyChain Admin
          </Typography>
          <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 4, fontWeight: 500 }}>
            Secure Blockchain Supply Chain Management
          </Typography>
          
          <GradientButton
            onClick={loginSuperAdmin}
            startIcon={<VerifiedUser />}
            fullWidth
            sx={{ 
              mb: 2,
              py: 1.5,
              fontSize: '1rem',
              background: 'linear-gradient(45deg, #0077B6 30%, #0096C7 90%)'
            }}
          >
            Connect Wallet & Login
          </GradientButton>
          
          <Typography variant="caption" color="text.secondary" sx={{ 
            mt: 3, 
            display: 'block',
            opacity: 0.8 
          }}>
            <VerifiedUser sx={{ fontSize: 12, mr: 0.5 }} />
            Requires MetaMask and Admin privileges
          </Typography>
          
          <Box sx={{ mt: 4, pt: 3, borderTop: 1, borderColor: 'divider' }}>
            <Typography variant="body2" color="text.secondary">
              Blockchain-powered secure supply chain tracking system
            </Typography>
          </Box>
        </DashboardCard>
      </Box>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ 
      minHeight: '100vh', 
      py: { xs: 1, sm: 2 },
      background: `linear-gradient(rgba(248, 250, 252, 0.9), rgba(241, 245, 249, 0.9)), url(${bgImage})`,
      backgroundSize: 'cover',
      backgroundAttachment: 'fixed'
    }}>
      {/* ==================== FIXED: Connection Status Bar ==================== */}
      <Box sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        mb: 2,
        p: 1.5,
        borderRadius: 1,
        bgcolor: isConnected ? 'success.light' : 'warning.light',
        border: `1px solid ${isConnected ? 'success.main' : 'warning.main'}`,
        animation: isConnected ? 'pulse 3s infinite' : 'none',
        '@keyframes pulse': {
          '0%': { boxShadow: '0 0 0 0 rgba(76, 175, 80, 0.4)' },
          '70%': { boxShadow: '0 0 0 10px rgba(76, 175, 80, 0)' },
          '100%': { boxShadow: '0 0 0 0 rgba(76, 175, 80, 0)' }
        }
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <FiberManualRecord sx={{ 
            mr: 1, 
            color: isConnected ? 'success.main' : 'warning.main',
            fontSize: 12,
            animation: isConnected ? 'blink 2s infinite' : 'none',
            '@keyframes blink': {
              '0%, 100%': { opacity: 1 },
              '50%': { opacity: 0.5 }
            }
          }} />
          <Typography variant="body2" fontWeight={500}>
            {isConnected ? '✅ Live Notifications Active' : '⚠️ Notifications Offline'}
          </Typography>
          {isConnected && (
            <Chip 
              label="Real-time" 
              size="small" 
              color="success"
              sx={{ ml: 1, height: 20 }}
            />
          )}
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="Send Test Notification">
            <IconButton 
              size="small" 
              onClick={sendTestNotification}
              sx={{ 
                bgcolor: 'rgba(0, 0, 0, 0.1)',
                '&:hover': { bgcolor: 'rgba(0, 0, 0, 0.2)' }
              }}
            >
              <AddAlert fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title={notificationSoundEnabled ? "Mute Sounds" : "Unmute Sounds"}>
            <IconButton 
              size="small" 
              onClick={() => setNotificationSoundEnabled(!notificationSoundEnabled)}
              sx={{ 
                bgcolor: 'rgba(0, 0, 0, 0.1)',
                '&:hover': { bgcolor: 'rgba(0, 0, 0, 0.2)' }
              }}
            >
              {notificationSoundEnabled ? 
                <NotificationsActive fontSize="small" /> : 
                <NotificationsNone fontSize="small" />}
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Header */}
      <DashboardCard sx={{ mb: 3 }}>
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          p: { xs: 2, sm: 3 },
          background: 'linear-gradient(45deg, #0077B6 0%, #0096C7 100%)',
          borderRadius: '12px 12px 0 0',
          color: 'white'
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {isMobile && (
              <IconButton 
                sx={{ mr: 1, color: 'white' }}
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                <MenuIcon />
              </IconButton>
            )}
            <Avatar sx={{ 
              bgcolor: 'white', 
              mr: 2,
              width: { xs: 40, sm: 50 },
              height: { xs: 40, sm: 50 },
              background: 'linear-gradient(45deg, #FFFFFF 30%, #E3F2FD 90%)'
            }}>
              <Dashboard sx={{ color: '#0077B6' }} />
            </Avatar>
            <Box>
              <Typography 
                variant={isMobile ? "h6" : "h5"} 
                fontWeight={800} 
                sx={{ color: 'white' }}
              >
                Admin Dashboard
              </Typography>
              <Typography variant="body2" sx={{ 
                display: 'flex', 
                alignItems: 'center',
                opacity: 0.9 
              }}>
                <FiberManualRecord sx={{ fontSize: 8, mr: 1, color: isConnected ? '#4CAF50' : '#FF9800' }} />
                {loading.all ? 'Loading...' : isConnected ? 'Real-time Monitoring Active' : 'Reconnecting...'}
                {isConnected && (
                  <Box sx={{ display: 'flex', alignItems: 'center', ml: 1 }}>
                    <NotificationsActive sx={{ fontSize: 12, mr: 0.5 }} />
                    <Typography variant="caption">Live Notifications</Typography>
                  </Box>
                )}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {/* Search Bar */}
            {!isMobile && (
              <TextField
                size="small"
                placeholder="Search users, products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                sx={{ 
                  width: 250,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    background: 'rgba(255, 255, 255, 0.9)',
                    '&:hover': {
                      background: 'white'
                    }
                  }
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                }}
              />
            )}

            {/* Connection Status Indicator */}
            <Tooltip title={isConnected ? "WebSocket Connected" : "WebSocket Disconnected"}>
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center',
                bgcolor: isConnected ? 'rgba(76, 175, 80, 0.2)' : 'rgba(255, 152, 0, 0.2)',
                borderRadius: 1,
                px: 1,
                py: 0.5,
                border: `1px solid ${isConnected ? 'rgba(76, 175, 80, 0.5)' : 'rgba(255, 152, 0, 0.5)'}`
              }}>
                <FiberManualRecord sx={{ 
                  fontSize: 10, 
                  mr: 0.5, 
                  color: isConnected ? '#4CAF50' : '#FF9800',
                  animation: isConnected ? 'pulse 2s infinite' : 'none'
                }} />
                <Typography variant="caption" sx={{ color: 'white', fontWeight: 500 }}>
                  {isConnected ? 'Live' : 'Offline'}
                </Typography>
              </Box>
            </Tooltip>

            {/* Notifications Bell */}
            <Tooltip title="Notifications">
              <IconButton 
                onClick={(e) => setNotificationAnchor(e.currentTarget)}
                size={isMobile ? "small" : "medium"}
                sx={{ 
                  position: 'relative',
                  color: 'white',
                  '&::after': unreadNotifications > 0 ? {
                    content: '""',
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    bgcolor: '#FF4081',
                    animation: 'pulse 2s infinite'
                  } : {}
                }}
              >
                <Badge badgeContent={unreadNotifications} color="error" max={99}>
                  <Notifications />
                </Badge>
              </IconButton>
            </Tooltip>

            <Tooltip title="Refresh Data">
              <IconButton 
                onClick={handleRefreshAll}
                disabled={loading.all}
                size={isMobile ? "small" : "medium"}
                sx={{
                  animation: loading.all ? 'spin 2s linear infinite' : 'none',
                  color: 'white',
                  '@keyframes spin': {
                    '0%': { transform: 'rotate(0deg)' },
                    '100%': { transform: 'rotate(360deg)' }
                  }
                }}
              >
                <Refresh />
              </IconButton>
            </Tooltip>

            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Chip 
                icon={<AccountBalanceWallet />}
                label={isMobile ? `${account?.slice(0, 4)}...` : `${account?.slice(0, 6)}...${account?.slice(-4)}`}
                variant="filled"
                sx={{ 
                  fontWeight: 600,
                  background: 'rgba(255, 255, 255, 0.2)',
                  color: 'white',
                  '&:hover': {
                    background: 'rgba(255, 255, 255, 0.3)'
                  }
                }}
              />
              <IconButton
                onClick={(e) => setUserMenuAnchor(e.currentTarget)}
                size="small"
                sx={{ ml: 1, color: 'white' }}
              >
                <MoreVert />
              </IconButton>
            </Box>
          </Box>
        </Box>

        {/* User Statistics Overview */}
        <CardContent>
          <Typography variant="h6" fontWeight={600} sx={{ mb: 3, display: 'flex', alignItems: 'center' }}>
            <Analytics sx={{ mr: 1, color: 'primary.main' }} />
            System Overview
            {unreadNotifications > 0 && (
              <Chip 
                label={`${unreadNotifications} new`}
                size="small"
                color="error"
                sx={{ ml: 2, height: 22 }}
              />
            )}
          </Typography>
          
          <Grid container spacing={2} sx={{ mb: 3 }}>
            {/* Total Users */}
            <Grid item xs={6} sm={4} md={2.4}>
              <StatCard color="#0077B6">
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <People sx={{ mr: 1, fontSize: 20 }} />
                  <Typography variant="caption" sx={{ opacity: 0.9 }}>
                    Total Users
                  </Typography>
                </Box>
                <Typography variant={isMobile ? "h5" : "h4"} fontWeight={700}>
                  {loading.users ? <CircularProgress size={24} color="inherit" /> : formatNumber(userStats.total)}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1 }}>
                  <Typography variant="caption">
                    {userStats.todayRegistrations} new today
                  </Typography>
                  {userStats.todayRegistrations > 0 && (
                    <ArrowUpward sx={{ fontSize: 14 }} />
                  )}
                </Box>
              </StatCard>
            </Grid>

            {/* Verified Users */}
            <Grid item xs={6} sm={4} md={2.4}>
              <StatCard color="#4CAF50">
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Verified sx={{ mr: 1, fontSize: 20 }} />
                  <Typography variant="caption" sx={{ opacity: 0.9 }}>
                    Verified
                  </Typography>
                </Box>
                <Typography variant={isMobile ? "h5" : "h4"} fontWeight={700}>
                  {loading.users ? <CircularProgress size={24} color="inherit" /> : formatNumber(userStats.verified)}
                </Typography>
                <Typography variant="caption">
                  {userStats.total > 0 ? Math.round((userStats.verified / userStats.total) * 100) : 0}% of total
                </Typography>
              </StatCard>
            </Grid>

            {/* Pending Users */}
            <Grid item xs={6} sm={4} md={2.4}>
              <StatCard color="#FF9800">
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <PendingActions sx={{ mr: 1, fontSize: 20 }} />
                  <Typography variant="caption" sx={{ opacity: 0.9 }}>
                    Pending
                  </Typography>
                </Box>
                <Typography variant={isMobile ? "h5" : "h4"} fontWeight={700}>
                  {loading.users ? <CircularProgress size={24} color="inherit" /> : formatNumber(userStats.pending)}
                </Typography>
                <Typography variant="caption">
                  Awaiting approval
                </Typography>
              </StatCard>
            </Grid>

            {/* Blockchain Registered */}
            <Grid item xs={6} sm={4} md={2.4}>
              <StatCard color="#2196F3">
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <AccountBalanceWallet sx={{ mr: 1, fontSize: 20 }} />
                  <Typography variant="caption" sx={{ opacity: 0.9 }}>
                    On Blockchain
                  </Typography>
                </Box>
                <Typography variant={isMobile ? "h5" : "h4"} fontWeight={700}>
                  {loading.users ? <CircularProgress size={24} color="inherit" /> : formatNumber(stats.blockchainRegistered || 0)}
                </Typography>
                <Typography variant="caption">
                  Registered on chain
                </Typography>
              </StatCard>
            </Grid>

            {/* Growth Rate */}
            <Grid item xs={6} sm={4} md={2.4}>
              <StatCard color="#9C27B0">
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <TrendingUp sx={{ mr: 1, fontSize: 20 }} />
                  <Typography variant="caption" sx={{ opacity: 0.9 }}>
                    Monthly Growth
                  </Typography>
                </Box>
                <Typography variant={isMobile ? "h5" : "h4"} fontWeight={700}>
                  {loading.users ? <CircularProgress size={24} color="inherit" /> : `${userStats.monthGrowth}%`}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <ArrowUpward sx={{ fontSize: 14, mr: 0.5 }} />
                  <Typography variant="caption">
                    From last month
                  </Typography>
                </Box>
              </StatCard>
            </Grid>
          </Grid>

          {/* Role Distribution */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" fontWeight={600} gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <Groups sx={{ mr: 1, color: 'primary.main' }} />
              User Role Distribution
            </Typography>
            <Grid container spacing={2}>
              {[
                { 
                  label: 'Manufacturers', 
                  value: userStats.manufacturers, 
                  color: '#0077B6', 
                  icon: <CorporateFare />,
                  description: 'Product creators'
                },
                { 
                  label: 'Suppliers', 
                  value: userStats.suppliers, 
                  color: '#2196F3', 
                  icon: <LocalShipping />,
                  description: 'Distribution partners'
                },
                { 
                  label: 'Retailers', 
                  value: userStats.retailers, 
                  color: '#FF9800', 
                  icon: <Storefront />,
                  description: 'Sales outlets'
                },
                { 
                  label: 'Consumers', 
                  value: userStats.consumers, 
                  color: '#4CAF50', 
                  icon: <Person />,
                  description: 'End customers'
                }
              ].map((role, index) => (
                <Grid item xs={12} sm={6} md={3} key={index}>
                  <Box sx={{ 
                    p: 2, 
                    borderRadius: 2,
                    background: alpha(role.color, 0.1),
                    border: `1px solid ${alpha(role.color, 0.2)}`,
                    height: '100%'
                  }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Avatar sx={{ 
                        bgcolor: role.color, 
                        width: 40, 
                        height: 40,
                        mr: 2
                      }}>
                        {role.icon}
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle2" fontWeight={600}>
                          {role.label}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {role.description}
                        </Typography>
                      </Box>
                    </Box>
                    <Typography variant="h4" fontWeight={700} sx={{ mb: 1 }}>
                      {role.value}
                    </Typography>
                    <LinearProgress 
                      variant="determinate" 
                      value={userStats.total > 0 ? (role.value / userStats.total) * 100 : 0}
                      sx={{ 
                        height: 6, 
                        borderRadius: 3,
                        bgcolor: alpha(role.color, 0.2),
                        '& .MuiLinearProgress-bar': {
                          bgcolor: role.color
                        }
                      }}
                    />
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                      {userStats.total > 0 ? Math.round((role.value / userStats.total) * 100) : 0}% of total users
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Box>
        </CardContent>
      </DashboardCard>

      {/* User Menu */}
      <Menu
        anchorEl={userMenuAnchor}
        open={Boolean(userMenuAnchor)}
        onClose={() => setUserMenuAnchor(null)}
        sx={{ mt: 1 }}
      >
        <MenuItem onClick={() => { 
          setNotificationSoundEnabled(!notificationSoundEnabled);
          setUserMenuAnchor(null);
          showToast(`Notification sounds ${notificationSoundEnabled ? 'disabled' : 'enabled'}`, 'info');
        }}>
          <ListItemIcon>
            {notificationSoundEnabled ? <NotificationsActive /> : <NotificationsNone />}
          </ListItemIcon>
          <ListItemText>
            {notificationSoundEnabled ? 'Disable Sounds' : 'Enable Sounds'}
          </ListItemText>
        </MenuItem>
        <MenuItem onClick={() => { 
          setUserMenuAnchor(null);
          sendTestNotification();
        }}>
          <ListItemIcon>
            <AddAlert />
          </ListItemIcon>
          <ListItemText>Test Notification</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => { setUserMenuAnchor(null); }}>
          <ListItemIcon>
            <Settings fontSize="small" />
          </ListItemIcon>
          <ListItemText>Settings</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => { setUserMenuAnchor(null); handleLogout(); }}>
          <ListItemIcon>
            <Logout fontSize="small" />
          </ListItemIcon>
          <ListItemText>Logout</ListItemText>
        </MenuItem>
      </Menu>

      {/* ==================== ENHANCED: Notifications Menu ==================== */}
      <Menu
        anchorEl={notificationAnchor}
        open={Boolean(notificationAnchor)}
        onClose={() => setNotificationAnchor(null)}
        sx={{ mt: 1 }}
        PaperProps={{
          sx: { 
            width: 450, 
            maxWidth: '90vw',
            maxHeight: 500 
          }
        }}
      >
        <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight={600}>
            Notifications
            {unreadNotifications > 0 && (
              <Chip 
                label={unreadNotifications} 
                size="small" 
                color="error"
                sx={{ ml: 1, height: 20 }}
              />
            )}
          </Typography>
          <Box>
            {unreadNotifications > 0 && (
              <Button 
                size="small" 
                onClick={markNotificationsAsRead}
                sx={{ mr: 1 }}
                startIcon={<CheckBox />}
              >
                Mark all read
              </Button>
            )}
            <IconButton 
              size="small" 
              onClick={() => setNotificationAnchor(null)}
            >
              <Close />
            </IconButton>
          </Box>
        </Box>
        <Divider />
        
        <Box sx={{ maxHeight: 400, overflow: 'auto' }}>
          {loading.notifications ? (
            <Box sx={{ p: 3, textAlign: 'center' }}>
              <CircularProgress size={32} />
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                Loading notifications...
              </Typography>
            </Box>
          ) : notifications.length === 0 ? (
            <Box sx={{ p: 3, textAlign: 'center' }}>
              <Notifications sx={{ fontSize: 48, color: 'text.secondary', mb: 2, opacity: 0.5 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No notifications
              </Typography>
              <Typography variant="body2" color="text.secondary">
                You're all caught up!
              </Typography>
            </Box>
          ) : (
            notifications.map((notification) => (
              <MenuItem 
                key={notification.id}
                onClick={() => markNotificationAsRead(notification.id)}
                sx={{ 
                  borderLeft: `4px solid ${getNotificationColor(notification.type, notification.priority)}`,
                  bgcolor: notification.read ? 'transparent' : alpha(theme.palette.primary.main, 0.04),
                  mb: 1,
                  borderRadius: 1,
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    bgcolor: alpha(theme.palette.primary.main, 0.08)
                  }
                }}
              >
                <ListItemIcon>
                  {getNotificationIcon(notification.type)}
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Typography variant="subtitle2" fontWeight={600}>
                        {notification.title}
                      </Typography>
                      {!notification.read && (
                        <Box sx={{ 
                          width: 8, 
                          height: 8, 
                          borderRadius: '50%', 
                          bgcolor: 'primary.main',
                          ml: 1 
                        }} />
                      )}
                    </Box>
                  }
                  secondary={
                    <Box>
                      <Typography variant="body2" color="text.primary">
                        {notification.message}
                      </Typography>
                      {notification.data?.productId && (
                        <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                          Product ID: {notification.data.productId}
                        </Typography>
                      )}
                      {notification.data?.productName && (
                        <Typography variant="caption" color="text.secondary" display="block">
                          Product: {notification.data.productName}
                        </Typography>
                      )}
                      {notification.data?.manufacturerName && (
                        <Typography variant="caption" color="text.secondary" display="block">
                          Manufacturer: {notification.data.manufacturerName}
                        </Typography>
                      )}
                      {notification.data?.verificationMethod && (
                        <Typography variant="caption" color="text.secondary" display="block">
                          Method: {notification.data.verificationMethod}
                        </Typography>
                      )}
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1 }}>
                        <Typography variant="caption" color="text.secondary">
                          {formatDateTime(notification.timestamp)}
                        </Typography>
                        {notification.type === NOTIFICATION_TYPES.PRODUCT_VERIFICATION && (
                          <Chip 
                            label="Verification" 
                            size="small" 
                            color="info"
                            sx={{ height: 18, fontSize: '0.6rem' }}
                          />
                        )}
                        {notification.priority === 'high' && (
                          <Chip 
                            label="Important" 
                            size="small" 
                            color="error"
                            sx={{ height: 18, fontSize: '0.6rem', ml: 0.5 }}
                          />
                        )}
                      </Box>
                    </Box>
                  }
                />
              </MenuItem>
            ))
          )}
        </Box>
        
        {notifications.length > 0 && (
          <>
            <Divider />
            <Box sx={{ p: 1, display: 'flex', justifyContent: 'center' }}>
              <Button 
                size="small" 
                onClick={() => {
                  setNotifications([]);
                  setUnreadNotifications(0);
                  setVerificationNotifications([]);
                }}
              >
                Clear All
              </Button>
            </Box>
          </>
        )}
      </Menu>

      {/* Reject Confirmation Dialog */}
      <Dialog
        open={rejectDialog.open}
        onClose={() => setRejectDialog({ open: false, type: '', id: null, name: '' })}
      >
        <DialogTitle>Reject Application</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to reject {rejectDialog.name}'s application? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectDialog({ open: false, type: '', id: null, name: '' })}>
            Cancel
          </Button>
          <Button 
            onClick={() => handleReject(rejectDialog.type, rejectDialog.id)} 
            color="error"
            variant="contained"
          >
            Reject Application
          </Button>
        </DialogActions>
      </Dialog>

      {/* ==================== NEW: Verification Notifications Section ==================== */}
      <VerificationNotifications />

      {/* Main Content */}
      <DashboardCard>
        <Tabs 
          value={activeTab} 
          onChange={(e, newValue) => setActiveTab(newValue)}
          variant={isMobile ? "scrollable" : "standard"}
          scrollButtons={isMobile ? "auto" : false}
          sx={{ 
            borderBottom: '1px solid',
            borderColor: 'divider',
            '& .MuiTab-root': { 
              fontWeight: 600,
              textTransform: 'none',
              fontSize: { xs: '0.75rem', sm: '0.875rem' },
              minHeight: 48,
              minWidth: { xs: 'auto', sm: 120 },
              '&.Mui-selected': {
                color: 'primary.main',
              }
            }
          }}
        >
          <Tab 
            icon={isMobile ? <Assignment /> : null} 
            label={
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                {!isMobile && <Assignment sx={{ mr: 1, fontSize: 18 }} />}
                <span>Manufacturers</span>
                {stats.pendingManufacturers > 0 && (
                  <Chip 
                    label={stats.pendingManufacturers} 
                    size="small" 
                    color="error"
                    sx={{ ml: 1, height: 18, fontSize: '0.6rem', minWidth: 20 }}
                  />
                )}
              </Box>
            } 
          />
          <Tab 
            icon={isMobile ? <LocalShipping /> : null} 
            label={
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                {!isMobile && <LocalShipping sx={{ mr: 1, fontSize: 18 }} />}
                <span>Suppliers</span>
                {stats.pendingSuppliers > 0 && (
                  <Chip 
                    label={stats.pendingSuppliers} 
                    size="small" 
                    color="warning"
                    sx={{ ml: 1, height: 18, fontSize: '0.6rem', minWidth: 20 }}
                  />
                )}
              </Box>
            } 
          />
          <Tab 
            icon={isMobile ? <Store /> : null} 
            label={
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                {!isMobile && <Store sx={{ mr: 1, fontSize: 18 }} />}
                <span>Retailers</span>
                {stats.pendingRetailers > 0 && (
                  <Chip 
                    label={stats.pendingRetailers} 
                    size="small" 
                    color="warning"
                    sx={{ ml: 1, height: 18, fontSize: '0.6rem', minWidth: 20 }}
                  />
                )}
              </Box>
            } 
          />
          <Tab 
            icon={isMobile ? <Business /> : null} 
            label={
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                {!isMobile && <Business sx={{ mr: 1, fontSize: 18 }} />}
                <span>Companies</span>
              </Box>
            } 
          />
          <Tab 
            icon={isMobile ? <Analytics /> : null} 
            label={
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                {!isMobile && <Analytics sx={{ mr: 1, fontSize: 18 }} />}
                <span>Products</span>
                <Chip 
                  label={stats.totalProducts} 
                  size="small" 
                  color="info"
                  sx={{ ml: 1, height: 18, fontSize: '0.6rem', minWidth: 20 }}
                />
              </Box>
            } 
          />
          {/* New User Analytics Tab */}
          <Tab 
            icon={isMobile ? <People /> : null} 
            label={
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                {!isMobile && <People sx={{ mr: 1, fontSize: 18 }} />}
                <span>Users</span>
                <Chip 
                  label={userStats.total} 
                  size="small" 
                  color="primary"
                  sx={{ ml: 1, height: 18, fontSize: '0.6rem', minWidth: 20 }}
                />
              </Box>
            } 
          />
          {/* New Verification History Tab */}
          <Tab 
            icon={isMobile ? <HistoryIcon /> : null} 
            label={
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                {!isMobile && <HistoryIcon sx={{ mr: 1, fontSize: 18 }} />}
                <span>Verifications</span>
                <Chip 
                  label={verificationNotifications.length} 
                  size="small" 
                  color="info"
                  sx={{ ml: 1, height: 18, fontSize: '0.6rem', minWidth: 20 }}
                />
              </Box>
            } 
          />
        </Tabs>

        {/* Manufacturer Applications Tab */}
        <TabPanel value={activeTab} index={0}>
          <Box sx={{ maxHeight: { xs: 400, sm: 500 }, overflow: 'auto' }}>
            {applications.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <CheckCircle sx={{ fontSize: 48, color: 'success.main', mb: 2, opacity: 0.5 }} />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  All Applications Processed
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  No pending manufacturer applications
                </Typography>
              </Box>
            ) : (
              <TableContainer>
                <Table size={isMobile ? "small" : "medium"}>
                  <TableHead sx={{ bgcolor: 'grey.50' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Company</TableCell>
                      {!isMobile && <TableCell sx={{ fontWeight: 600 }}>Documents</TableCell>}
                      <TableCell sx={{ fontWeight: 600 }} align="center">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {applications.map((app) => (
                      <TableRow key={app._id} sx={{ '&:hover': { bgcolor: 'grey.50' } }}>
                        <TableCell>
                          <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                            {app.userId?.name || 'Unknown Company'}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" display="block">
                            {app.userId?.email}
                          </Typography>
                          {isMobile && (
                            <Stack spacing={0.5} sx={{ mt: 1 }}>
                              <Button
                                variant="outlined"
                                size="small"
                                startIcon={getFileIcon(app.secpCertificate)}
                                onClick={() => viewCertificate(app, 'SECP')}
                                sx={{ textTransform: 'none' }}
                              >
                                SECP
                              </Button>
                              <Button
                                variant="outlined"
                                size="small"
                                startIcon={getFileIcon(app.ntnCertificate)}
                                onClick={() => viewCertificate(app, 'NTN')}
                                sx={{ textTransform: 'none' }}
                              >
                                NTN
                              </Button>
                            </Stack>
                          )}
                        </TableCell>
                        {!isMobile && (
                          <TableCell>
                            <Stack spacing={0.5}>
                              <Button
                                variant="outlined"
                                size="small"
                                startIcon={getFileIcon(app.secpCertificate)}
                                onClick={() => viewCertificate(app, 'SECP')}
                                sx={{ justifyContent: 'flex-start', textTransform: 'none' }}
                              >
                                SECP Certificate
                              </Button>
                              <Button
                                variant="outlined"
                                size="small"
                                startIcon={getFileIcon(app.ntnCertificate)}
                                onClick={() => viewCertificate(app, 'NTN')}
                                sx={{ justifyContent: 'flex-start', textTransform: 'none' }}
                              >
                                NTN Certificate
                              </Button>
                            </Stack>
                          </TableCell>
                        )}
                        <TableCell align="center">
                          <Stack direction={isMobile ? "column" : "row"} spacing={0.5} justifyContent="center">
                            <Tooltip title="Approve Manufacturer">
                              <Button
                                variant="contained"
                                color="success"
                                size="small"
                                onClick={() => approveManufacturer(app._id)}
                                startIcon={<CheckCircle />}
                                fullWidth={isMobile}
                              >
                                {isMobile ? 'Approve' : 'Approve'}
                              </Button>
                            </Tooltip>
                            <Tooltip title="Reject Application">
                              <Button
                                variant="outlined"
                                color="error"
                                size="small"
                                onClick={() => rejectManufacturer(app._id)}
                                startIcon={<Cancel />}
                                fullWidth={isMobile}
                              >
                                {isMobile ? 'Reject' : 'Reject'}
                              </Button>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>
        </TabPanel>

        {/* Pending Suppliers Tab */}
        <TabPanel value={activeTab} index={1}>
          <Box sx={{ maxHeight: { xs: 400, sm: 500 }, overflow: 'auto' }}>
            {loading.pendingSuppliers ? (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <CircularProgress size={32} />
                <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                  Loading suppliers...
                </Typography>
              </Box>
            ) : pendingSuppliers.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <CheckCircle sx={{ fontSize: 48, color: 'success.main', mb: 2, opacity: 0.5 }} />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  All Suppliers Approved
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  No pending supplier applications
                </Typography>
              </Box>
            ) : (
              <TableContainer>
                <Table size={isMobile ? "small" : "medium"}>
                  <TableHead sx={{ bgcolor: 'grey.50' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Supplier</TableCell>
                      {!isMobile && <TableCell sx={{ fontWeight: 600 }}>Contact</TableCell>}
                      <TableCell sx={{ fontWeight: 600 }} align="center">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {pendingSuppliers.map((supplier) => (
                      <TableRow key={supplier._id} sx={{ '&:hover': { bgcolor: 'grey.50' } }}>
                        <TableCell>
                          <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                            {supplier.name}
                          </Typography>
                          <Chip 
                            label="Pending" 
                            size="small" 
                            color="warning"
                            sx={{ height: 20, fontSize: '0.7rem' }}
                          />
                        </TableCell>
                        {!isMobile && (
                          <TableCell>
                            <Typography variant="body2">
                              {supplier.email}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {supplier.phone || 'No phone'}
                            </Typography>
                          </TableCell>
                        )}
                        <TableCell align="center">
                          <Stack direction={isMobile ? "column" : "row"} spacing={0.5} justifyContent="center">
                            <Tooltip title="Approve Supplier">
                              <Button
                                variant="contained"
                                color="success"
                                size="small"
                                onClick={() => approveSupplier(supplier._id)}
                                startIcon={<CheckCircle />}
                                fullWidth={isMobile}
                              >
                                Approve
                              </Button>
                            </Tooltip>
                            <Tooltip title="View Documents">
                              <Button
                                variant="outlined"
                                size="small"
                                startIcon={<Visibility />}
                                onClick={() => viewUserDocuments(supplier, 'Supplier')}
                                fullWidth={isMobile}
                              >
                                Documents
                              </Button>
                            </Tooltip>
                            <Tooltip title="Reject Application">
                              <Button
                                variant="outlined"
                                color="error"
                                size="small"
                                startIcon={<Cancel />}
                                fullWidth={isMobile}
                                onClick={() => {
                                  setRejectDialog({
                                    open: true,
                                    type: 'supplier',
                                    id: supplier._id,
                                    name: supplier.name
                                  });
                                }}
                              >
                                Reject
                              </Button>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>
        </TabPanel>

        {/* Pending Retailers Tab */}
        <TabPanel value={activeTab} index={2}>
          <Box sx={{ maxHeight: { xs: 400, sm: 500 }, overflow: 'auto' }}>
            {loading.pendingRetailers ? (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <CircularProgress size={32} />
                <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                  Loading retailers...
                </Typography>
              </Box>
            ) : pendingRetailers.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <CheckCircle sx={{ fontSize: 48, color: 'success.main', mb: 2, opacity: 0.5 }} />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  All Retailers Approved
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  No pending retailer applications
                </Typography>
              </Box>
            ) : (
              <TableContainer>
                <Table size={isMobile ? "small" : "medium"}>
                  <TableHead sx={{ bgcolor: 'grey.50' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Retailer</TableCell>
                      {!isMobile && <TableCell sx={{ fontWeight: 600 }}>Contact</TableCell>}
                      <TableCell sx={{ fontWeight: 600 }} align="center">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {pendingRetailers.map((retailer) => (
                      <TableRow key={retailer._id} sx={{ '&:hover': { bgcolor: 'grey.50' } }}>
                        <TableCell>
                          <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                            {retailer.name}
                          </Typography>
                          <Chip 
                            label="Pending" 
                            size="small" 
                            color="warning"
                            sx={{ height: 20, fontSize: '0.7rem' }}
                          />
                        </TableCell>
                        {!isMobile && (
                          <TableCell>
                            <Typography variant="body2">
                              {retailer.email}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {retailer.phone || 'No phone'}
                            </Typography>
                          </TableCell>
                        )}
                        <TableCell align="center">
                          <Stack direction={isMobile ? "column" : "row"} spacing={0.5} justifyContent="center">
                            <Tooltip title="Approve Retailer">
                              <Button
                                variant="contained"
                                color="success"
                                size="small"
                                onClick={() => approveRetailer(retailer._id)}
                                startIcon={<CheckCircle />}
                                fullWidth={isMobile}
                              >
                                Approve
                              </Button>
                            </Tooltip>
                            <Tooltip title="View Documents">
                              <Button
                                variant="outlined"
                                size="small"
                                startIcon={<Visibility />}
                                onClick={() => viewUserDocuments(retailer, 'Retailer')}
                                fullWidth={isMobile}
                              >
                                Documents
                              </Button>
                            </Tooltip>
                            <Tooltip title="Reject Application">
                              <Button
                                variant="outlined"
                                color="error"
                                size="small"
                                startIcon={<Cancel />}
                                fullWidth={isMobile}
                                onClick={() => {
                                  setRejectDialog({
                                    open: true,
                                    type: 'retailer',
                                    id: retailer._id,
                                    name: retailer.name
                                  });
                                }}
                              >
                                Reject
                              </Button>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>
        </TabPanel>

        {/* Verified Companies Tab */}
        <TabPanel value={activeTab} index={3}>
          <Box sx={{ maxHeight: { xs: 400, sm: 500 }, overflow: 'auto' }}>
            {loading.companies ? (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <CircularProgress size={32} />
                <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                  Loading companies...
                </Typography>
              </Box>
            ) : verifiedCompanies.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <Business sx={{ fontSize: 48, color: 'text.secondary', mb: 2, opacity: 0.5 }} />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  No Verified Companies
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Verified companies will appear here
                </Typography>
              </Box>
            ) : (
              <TableContainer>
                <Table size={isMobile ? "small" : "medium"}>
                  <TableHead sx={{ bgcolor: 'grey.50' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Company</TableCell>
                      {!isMobile && <TableCell sx={{ fontWeight: 600 }}>Contact</TableCell>}
                      <TableCell sx={{ fontWeight: 600 }} align="center">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {verifiedCompanies.map((company) => (
                      <TableRow key={company._id} sx={{ '&:hover': { bgcolor: 'grey.50' } }}>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Avatar 
                              sx={{ 
                                bgcolor: 'primary.main', 
                                mr: 1,
                                width: 32,
                                height: 32
                              }}
                            >
                              <Business sx={{ fontSize: 16 }} />
                            </Avatar>
                            <Box>
                              <Typography variant="subtitle2" fontWeight={600}>
                                {company.name}
                              </Typography>
                              <Chip 
                                label="Verified" 
                                size="small" 
                                color="success"
                                sx={{ height: 18, fontSize: '0.6rem' }}
                              />
                            </Box>
                          </Box>
                        </TableCell>
                        {!isMobile && (
                          <TableCell>
                            <Typography variant="body2" fontWeight={500}>
                              {company.email}
                            </Typography>
                            {company.phone && (
                              <Typography variant="caption" color="text.secondary">
                                {company.phone}
                              </Typography>
                            )}
                          </TableCell>
                        )}
                        <TableCell align="center">
                          <Tooltip title="View Documents">
                            <Button
                              variant="contained"
                              color="primary"
                              size="small"
                              startIcon={<Description />}
                              onClick={() => viewUserDocuments(company, 'Manufacturer')}
                              sx={{ borderRadius: 1 }}
                            >
                              Documents
                            </Button>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>
        </TabPanel>

        {/* All Products Tab */}
        <TabPanel value={activeTab} index={4}>
          <Box sx={{ maxHeight: { xs: 400, sm: 500 }, overflow: 'auto' }}>
            {allProducts.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <Inventory sx={{ fontSize: 48, color: 'text.secondary', mb: 2, opacity: 0.5 }} />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  No Products Found
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Products will appear here once submitted
                </Typography>
              </Box>
            ) : (
              <TableContainer>
                <Table size={isMobile ? "small" : "medium"}>
                  <TableHead sx={{ bgcolor: 'grey.50' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Product ID</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                      {!isMobile && <TableCell sx={{ fontWeight: 600 }}>Created</TableCell>}
                      {!isMobile && <TableCell sx={{ fontWeight: 600 }}>Blockchain</TableCell>}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {allProducts.map((product) => (
                      <TableRow key={product._id} sx={{ '&:hover': { bgcolor: 'grey.50' } }}>
                        <TableCell>
                          <Typography variant="body2" fontWeight={600} sx={{ fontFamily: 'monospace' }}>
                            {product.localId?.slice(0, 12)}...
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={product.status} 
                            size="small" 
                            color={getProductStatusColor(product.status)}
                          />
                        </TableCell>
                        {!isMobile && (
                          <TableCell>
                            <Typography variant="caption">
                              {formatDate(product.createdAt)}
                            </Typography>
                          </TableCell>
                        )}
                        {!isMobile && (
                          <TableCell>
                            <Chip 
                              label={product.txHash ? "On Chain" : "Off Chain"} 
                              size="small" 
                              color={product.txHash ? "success" : "default"}
                              sx={{ fontSize: '0.7rem' }}
                            />
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>
        </TabPanel>

        {/* Users Tab - Enhanced with Data Table */}
        <TabPanel value={activeTab} index={5}>
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" fontWeight={600}>
                User Management
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button 
                  startIcon={<FilterList />}
                  size="small"
                  onClick={() => setShowFilters(!showFilters)}
                  variant={showFilters ? "contained" : "outlined"}
                >
                  Filters
                </Button>
                <Button 
                  variant="contained"
                  startIcon={<Download />}
                  size="small"
                  onClick={() => {/* Export users */}}
                >
                  Export
                </Button>
              </Box>
            </Box>

            <Collapse in={showFilters}>
              <Box sx={{ p: 2, mb: 2, borderRadius: 1, bgcolor: 'grey.50' }}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6} md={3}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Search />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <TextField
                      select
                      fullWidth
                      size="small"
                      label="Role"
                      defaultValue=""
                    >
                      <MenuItem value="">All Roles</MenuItem>
                      <MenuItem value="Manufacturer">Manufacturer</MenuItem>
                      <MenuItem value="Supplier">Supplier</MenuItem>
                      <MenuItem value="Retailer">Retailer</MenuItem>
                      <MenuItem value="Consumer">Consumer</MenuItem>
                      <MenuItem value="Admin">Admin</MenuItem>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <TextField
                      select
                      fullWidth
                      size="small"
                      label="Status"
                      defaultValue=""
                    >
                      <MenuItem value="">All Status</MenuItem>
                      <MenuItem value="Verified">Verified</MenuItem>
                      <MenuItem value="Pending">Pending</MenuItem>
                      <MenuItem value="Rejected">Rejected</MenuItem>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Registered After"
                      type="date"
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>
                </Grid>
              </Box>
            </Collapse>

            {loading.users ? (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <CircularProgress size={40} />
                <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                  Loading user data...
                </Typography>
            </Box>
            ) : allUsers.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <People sx={{ fontSize: 48, color: 'text.secondary', mb: 2, opacity: 0.5 }} />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  No Users Found
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  User data will appear here once available
                </Typography>
              </Box>
            ) : (
              <>
                <TableContainer sx={{ maxHeight: 500 }}>
                  <Table stickyHeader size={isMobile ? "small" : "medium"}>
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 600 }}>
                          <Button 
                            size="small" 
                            onClick={() => handleSort('name')}
                            sx={{ textTransform: 'none', fontWeight: 600 }}
                          >
                            User
                            {sortConfig.key === 'name' && (
                              sortConfig.direction === 'asc' ? <ArrowUpward sx={{ ml: 0.5, fontSize: 14 }} /> : <ArrowDownward sx={{ ml: 0.5, fontSize: 14 }} />
                            )}
                          </Button>
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>
                          <Button 
                            size="small" 
                            onClick={() => handleSort('role')}
                            sx={{ textTransform: 'none', fontWeight: 600 }}
                          >
                            Role
                            {sortConfig.key === 'role' && (
                              sortConfig.direction === 'asc' ? <ArrowUpward sx={{ ml: 0.5, fontSize: 14 }} /> : <ArrowDownward sx={{ ml: 0.5, fontSize: 14 }} />
                            )}
                          </Button>
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>
                          <Button 
                            size="small" 
                            onClick={() => handleSort('status')}
                            sx={{ textTransform: 'none', fontWeight: 600 }}
                          >
                            Status
                            {sortConfig.key === 'status' && (
                              sortConfig.direction === 'asc' ? <ArrowUpward sx={{ ml: 0.5, fontSize: 14 }} /> : <ArrowDownward sx={{ ml: 0.5, fontSize: 14 }} />
                            )}
                          </Button>
                        </TableCell>
                        {!isMobile && (
                          <TableCell sx={{ fontWeight: 600 }}>
                            <Button 
                              size="small" 
                              onClick={() => handleSort('createdAt')}
                              sx={{ textTransform: 'none', fontWeight: 600 }}
                            >
                              Registered
                              {sortConfig.key === 'createdAt' && (
                                sortConfig.direction === 'asc' ? <ArrowUpward sx={{ ml: 0.5, fontSize: 14 }} /> : <ArrowDownward sx={{ ml: 0.5, fontSize: 14 }} />
                              )}
                            </Button>
                          </TableCell>
                        )}
                        <TableCell sx={{ fontWeight: 600 }} align="center">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {paginatedUsers.map((user) => (
                        <TableRow 
                          key={user._id} 
                          sx={{ 
                            '&:hover': { bgcolor: 'action.hover' },
                            transition: 'all 0.2s ease'
                          }}
                        >
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <Avatar 
                                sx={{ 
                                  mr: 2,
                                  width: 32,
                                  height: 32,
                                  bgcolor: getUserRoleColor(user.role)
                                }}
                              >
                                {user.role === 'Manufacturer' && <Business />}
                                {user.role === 'Supplier' && <LocalShipping />}
                                {user.role === 'Retailer' && <Store />}
                                {user.role === 'Consumer' && <Person />}
                                {user.role === 'Admin' && <Security />}
                              </Avatar>
                              <Box>
                                <Typography variant="subtitle2" fontWeight={600}>
                                  {user.name || 'Unknown User'}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {user.email || 'No email'}
                                </Typography>
                              </Box>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Chip 
                              label={user.role || 'Unknown'} 
                              size="small" 
                              color={getUserRoleColor(user.role)}
                              sx={{ fontWeight: 500 }}
                            />
                          </TableCell>
                          <TableCell>
                            <Chip 
                              label={user.status || 'Unknown'} 
                              size="small" 
                              color={getUserStatusColor(user.status)}
                              sx={{ fontWeight: 500 }}
                            />
                          </TableCell>
                          {!isMobile && (
                            <TableCell>
                              <Typography variant="body2">
                                {formatDate(user.createdAt || user.registeredAt || user.updatedAt)}
                              </Typography>
                            </TableCell>
                          )}
                          <TableCell align="center">
                            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                              <Tooltip title="View Details">
                                <IconButton 
                                  size="small" 
                                  onClick={() => viewUserDetails(user)}
                                  color="primary"
                                >
                                  <RemoveRedEye />
                                </IconButton>
                              </Tooltip>
                              {user.role !== 'Consumer' && user.status === 'Pending' && (
                                <Tooltip title="Approve">
                                  <IconButton 
                                    size="small" 
                                    color="success"
                                    onClick={() => {
                                      if (user.role === 'Supplier') approveSupplier(user._id);
                                      else if (user.role === 'Retailer') approveRetailer(user._id);
                                      else if (user.role === 'Manufacturer') approveManufacturer(user._id);
                                      else showToast("Approval not implemented for this role", "info");
                                    }}
                                  >
                                    <Check />
                                  </IconButton>
                                </Tooltip>
                              )}
                              {user.role !== 'Consumer' && user.status === 'Pending' && (
                                <Tooltip title="Reject">
                                  <IconButton 
                                    size="small" 
                                    color="error"
                                    onClick={() => {
                                      const type = user.role === 'Supplier' ? 'supplier' : 
                                                  user.role === 'Retailer' ? 'retailer' : 
                                                  user.role === 'Manufacturer' ? 'manufacturer' : '';
                                      if (type) {
                                        if (type === 'manufacturer') {
                                          rejectManufacturer(user._id);
                                        } else {
                                          setRejectDialog({
                                            open: true,
                                            type: type,
                                            id: user._id,
                                            name: user.name
                                          });
                                        }
                                      }
                                    }}
                                  >
                                    <BlockIcon />
                                  </IconButton>
                                </Tooltip>
                              )}
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
                <TablePagination
                  rowsPerPageOptions={[5, 10, 25, 50]}
                  component="div"
                  count={filteredUsers.length}
                  rowsPerPage={rowsPerPage}
                  page={page}
                  onPageChange={handleChangePage}
                  onRowsPerPageChange={handleChangeRowsPerPage}
                />
              </>
            )}

            {/* Recent Users Card */}
            {recentUsers.length > 0 && (
              <DashboardCard sx={{ mt: 3 }}>
                <CardHeader
                  title={
                    <Typography variant="subtitle1" fontWeight={600}>
                      <NewReleases sx={{ mr: 1, fontSize: 20, color: 'primary.main' }} />
                      Recently Registered Users
                    </Typography>
                  }
                />
                <CardContent>
                  <List>
                    {recentUsers.map((user, index) => (
                      <Box key={user._id}>
                        <Box sx={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          p: 2,
                          borderBottom: index < recentUsers.length - 1 ? '1px solid' : 'none',
                          borderColor: 'divider'
                        }}>
                          <ListItemAvatar>
                            <Avatar sx={{ bgcolor: getUserRoleColor(user.role) }}>
                              {user.role === 'Manufacturer' && <Business />}
                              {user.role === 'Supplier' && <LocalShipping />}
                              {user.role === 'Retailer' && <Store />}
                              {user.role === 'Consumer' && <Person />}
                              {user.role === 'Admin' && <Security />}
                            </Avatar>
                          </ListItemAvatar>
                          <Box sx={{ flexGrow: 1 }}>
                            <Typography variant="subtitle2" fontWeight={600}>
                              {user.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {user.email}
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                              <Chip 
                                label={user.role} 
                                size="small" 
                                color={getUserRoleColor(user.role)}
                                sx={{ height: 20 }}
                              />
                              <Chip 
                                label={user.status} 
                                size="small" 
                                color={getUserStatusColor(user.status)}
                                sx={{ height: 20 }}
                              />
                            </Box>
                          </Box>
                          <Typography variant="caption" color="text.secondary">
                            {formatDate(user.createdAt || user.registeredAt || user.updatedAt)}
                          </Typography>
                        </Box>
                      </Box>
                    ))}
                  </List>
                </CardContent>
              </DashboardCard>
            )}
          </Box>
        </TabPanel>

        {/* ==================== NEW: Verification History Tab ==================== */}
        <TabPanel value={activeTab} index={6}>
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" fontWeight={600} sx={{ display: 'flex', alignItems: 'center' }}>
                <HistoryIcon sx={{ mr: 1, color: 'info.main' }} />
                Product Verification History
              </Typography>
              <Button 
                variant="contained" 
                startIcon={<Refresh />}
                onClick={fetchVerificationHistory}
                size="small"
              >
                Refresh
              </Button>
            </Box>
            
            {verificationNotifications.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <QrCodeScanner sx={{ fontSize: 48, color: 'text.secondary', mb: 2, opacity: 0.5 }} />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  No Verification History
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Consumer verifications will appear here in real-time
                </Typography>
              </Box>
            ) : (
              <TableContainer>
                <Table size={isMobile ? "small" : "medium"}>
                  <TableHead sx={{ bgcolor: 'grey.50' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Product</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Manufacturer</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                      {!isMobile && <TableCell sx={{ fontWeight: 600 }}>Method</TableCell>}
                      <TableCell sx={{ fontWeight: 600 }}>Time</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {verificationNotifications.map((notification) => (
                      <TableRow 
                        key={notification.id} 
                        sx={{ 
                          '&:hover': { bgcolor: 'grey.50' },
                          borderLeft: notification.data?.isVerified ? 
                            '4px solid #4CAF50' : '4px solid #F44336'
                        }}
                      >
                        <TableCell>
                          <Typography variant="subtitle2" fontWeight={600}>
                            {notification.data?.productName || 'Unknown'}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" display="block">
                            ID: {notification.data?.productId?.slice(0, 12)}...
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {notification.data?.manufacturerName || 'Unknown'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={notification.data?.isVerified ? 'Verified' : 'Failed'} 
                            size="small" 
                            color={notification.data?.isVerified ? 'success' : 'error'}
                            icon={notification.data?.isVerified ? <CheckCircle /> : <Cancel />}
                          />
                        </TableCell>
                        {!isMobile && (
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <Typography variant="caption">
                                {notification.data?.verificationMethod || 'N/A'}
                              </Typography>
                              {notification.data?.walletConnected && (
                                <Chip 
                                  label="Wallet" 
                                  size="small" 
                                  sx={{ height: 18, fontSize: '0.6rem', ml: 0.5 }}
                                />
                              )}
                            </Box>
                          </TableCell>
                        )}
                        <TableCell>
                          <Typography variant="caption" display="block">
                            {formatDateTime(notification.timestamp)}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" display="block">
                            {new Date(notification.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
            
            <Box sx={{ mt: 3, textAlign: 'center' }}>
              <Button 
                variant="outlined" 
                startIcon={<Refresh />}
                onClick={fetchVerificationHistory}
              >
                Refresh History
              </Button>
            </Box>
          </Box>
        </TabPanel>
      </DashboardCard>

      {/* Certificate View Modal */}
      <Modal
        open={certificateModal.open}
        onClose={() => setCertificateModal({ open: false, application: null, certificateType: '' })}
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <Box sx={{ 
          width: '95%', 
          maxWidth: 600, 
          maxHeight: '90vh',
          bgcolor: 'background.paper',
          borderRadius: 2,
          boxShadow: 24,
          p: 0,
          overflow: 'hidden'
        }}>
          <Box sx={{ 
            p: 2, 
            borderBottom: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            bgcolor: 'grey.50'
          }}>
            <Typography variant="h6" fontWeight={600}>
              {certificateModal.certificateType} Certificate
            </Typography>
            <IconButton 
              onClick={() => setCertificateModal({ open: false, application: null, certificateType: '' })}
            >
              <Close />
            </IconButton>
          </Box>
          
          <Box sx={{ p: 3 }}>
            {certificateModal.application && (
              <Box>
                <Typography variant="body1" gutterBottom>
                  <strong>Company:</strong> {certificateModal.application.userId?.name || 'Unknown'}
                </Typography>
                
                <Box sx={{ mt: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    Certificate File:
                  </Typography>
                  <Button
                    variant="contained"
                    component="a"
                    href={`${API_URL}/${certificateModal.certificateType === 'SECP' ? certificateModal.application.secpCertificate : certificateModal.application.ntnCertificate}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    startIcon={<PictureAsPdf />}
                    sx={{ mt: 1 }}
                  >
                    View {certificateModal.certificateType} Certificate
                  </Button>
                </Box>
              </Box>
            )}
          </Box>
        </Box>
      </Modal>

      {/* User Documents Modal */}
      <Modal
        open={documentModal.open}
        onClose={() => setDocumentModal({ open: false, user: null, documents: null, userType: '' })}
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <Box sx={{ 
          width: '95%', 
          maxWidth: 600, 
          maxHeight: '90vh',
          bgcolor: 'background.paper',
          borderRadius: 2,
          boxShadow: 24,
          p: 0,
          overflow: 'hidden'
        }}>
          <Box sx={{ 
            p: 2, 
            borderBottom: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            bgcolor: 'grey.50'
          }}>
            <Typography variant="h6" fontWeight={600}>
              {documentModal.userType} Documents
            </Typography>
            <IconButton 
              onClick={() => setDocumentModal({ open: false, user: null, documents: null, userType: '' })}
            >
              <Close />
            </IconButton>
          </Box>
          
          <Box sx={{ p: 3 }}>
            {documentModal.user && documentModal.documents && (
              <Box>
                <Typography variant="body1" gutterBottom>
                  <strong>Company:</strong> {documentModal.user.name}
                </Typography>
                <Typography variant="body1" gutterBottom>
                  <strong>Email:</strong> {documentModal.user.email}
                </Typography>
                
                <Box sx={{ mt: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    Submitted Documents:
                  </Typography>
                  <Stack spacing={1}>
                    {Object.entries(documentModal.documents).map(([docType, filePath]) => (
                      filePath && (
                        <Button
                          key={docType}
                          variant="outlined"
                          fullWidth
                          startIcon={getFileIcon(filePath)}
                          component="a"
                          href={`${API_URL}/${filePath}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          sx={{ justifyContent: 'flex-start', textTransform: 'none' }}
                        >
                          {docType.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                        </Button>
                      )
                    ))}
                  </Stack>
                </Box>
              </Box>
            )}
          </Box>
        </Box>
      </Modal>

      {/* User Detail Modal */}
      <Modal
        open={userDetailModal.open}
        onClose={() => setUserDetailModal({ open: false, user: null })}
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <Box sx={{ 
          width: '95%', 
          maxWidth: 500, 
          maxHeight: '90vh',
          bgcolor: 'background.paper',
          borderRadius: 2,
          boxShadow: 24,
          p: 0,
          overflow: 'hidden'
        }}>
          {userDetailModal.user && (
            <>
              <Box sx={{ 
                p: 2, 
                borderBottom: '1px solid',
                borderColor: 'divider',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                bgcolor: 'grey.50'
              }}>
                <Typography variant="h6" fontWeight={600}>
                  User Details
                </Typography>
                <IconButton 
                  onClick={() => setUserDetailModal({ open: false, user: null })}
                >
                  <Close />
                </IconButton>
              </Box>
              
              <Box sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                  <Avatar 
                    sx={{ 
                      mr: 2,
                      width: 60,
                      height: 60,
                      bgcolor: getUserRoleColor(userDetailModal.user.role)
                    }}
                  >
                    {userDetailModal.user.role === 'Manufacturer' && <Business />}
                    {userDetailModal.user.role === 'Supplier' && <LocalShipping />}
                    {userDetailModal.user.role === 'Retailer' && <Store />}
                    {userDetailModal.user.role === 'Consumer' && <Person />}
                    {userDetailModal.user.role === 'Admin' && <Security />}
                  </Avatar>
                  <Box>
                    <Typography variant="h6" fontWeight={600}>
                      {userDetailModal.user.name}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                      <Chip 
                        label={userDetailModal.user.role} 
                        size="small" 
                        color={getUserRoleColor(userDetailModal.user.role)}
                      />
                      <Chip 
                        label={userDetailModal.user.status} 
                        size="small" 
                        color={getUserStatusColor(userDetailModal.user.status)}
                      />
                    </Box>
                  </Box>
                </Box>

                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Contact Information
                    </Typography>
                    <Box sx={{ pl: 1 }}>
                      <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <Email sx={{ mr: 1, fontSize: 16, color: 'text.secondary' }} />
                        {userDetailModal.user.email || 'No email'}
                      </Typography>
                      {userDetailModal.user.phone && (
                        <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                          <Phone sx={{ mr: 1, fontSize: 16, color: 'text.secondary' }} />
                          {userDetailModal.user.phone}
                        </Typography>
                      )}
                      {userDetailModal.user.address && (
                        <Typography variant="body2" sx={{ display: 'flex', alignItems: 'flex-start', mb: 1 }}>
                          <LocationOn sx={{ mr: 1, fontSize: 16, color: 'text.secondary', mt: 0.25 }} />
                          {userDetailModal.user.address}
                        </Typography>
                      )}
                    </Box>
                  </Grid>

                  <Grid item xs={12}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Registration Details
                    </Typography>
                    <Box sx={{ pl: 1 }}>
                      <Typography variant="body2" sx={{ mb: 1 }}>
                        <strong>Registered:</strong> {formatDateTime(userDetailModal.user.createdAt || userDetailModal.user.registeredAt || userDetailModal.user.updatedAt)}
                      </Typography>
                      <Typography variant="body2" sx={{ mb: 1 }}>
                        <strong>Blockchain:</strong> {userDetailModal.user.blockchainRegistered || userDetailModal.user.contractRegistered ? 'Registered' : 'Not Registered'}
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>

                <Box sx={{ mt: 3, display: 'flex', gap: 1 }}>
                  {userDetailModal.user.role !== 'Consumer' && (
                    <Button
                      variant="contained"
                      fullWidth
                      startIcon={<Description />}
                      onClick={() => viewUserDocuments(userDetailModal.user, userDetailModal.user.role)}
                    >
                      View Documents
                    </Button>
                  )}
                </Box>
              </Box>
            </>
          )}
        </Box>
      </Modal>

      <Snackbar 
        open={toast.open} 
        autoHideDuration={4000} 
        onClose={() => setToast({ ...toast, open: false })} 
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert 
          onClose={() => setToast({ ...toast, open: false })} 
          severity={toast.severity} 
          variant="filled"
          sx={{ width: '100%' }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}