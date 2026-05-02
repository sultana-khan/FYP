import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Container,
  Typography,
  Button,
  Card,
  CardContent,
  Alert,
  Stack,
  Divider,
  Box,
  Grid,
  Modal,
  Checkbox,
  FormControlLabel,
  IconButton,
  useMediaQuery,
  alpha,
  Fade,
  Paper,
  Chip,
} from "@mui/material";
import { motion } from "framer-motion";

// Videos from assets
import adminVideo from "../assets/ADMIN.mp4";
import consumerVideo from "../assets/consumer.mp4";

// Images from assets (replace names if needed)
import blockchainBg from "../assets/transfer3.jpg";
import adminThumb from "../assets/admin.jpg";
import consumerThumb from "../assets/con1.jpg";

// Icons
import VerifiedIcon from "@mui/icons-material/Verified";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import StorageIcon from "@mui/icons-material/Storage";
import QrCodeScannerIcon from "@mui/icons-material/QrCodeScanner";
import ShieldIcon from "@mui/icons-material/Shield";
import SpeedIcon from "@mui/icons-material/Speed";
import ScaleIcon from "@mui/icons-material/Scale";
import BlockchainIcon from "@mui/icons-material/AccountBalanceWallet";
import TimelineIcon from "@mui/icons-material/Timeline";
import AnalyticsIcon from "@mui/icons-material/Analytics";
import HowToRegIcon from "@mui/icons-material/HowToReg";
import ApprovalIcon from "@mui/icons-material/Approval";
import AddBoxIcon from "@mui/icons-material/AddBox";
import UpdateIcon from "@mui/icons-material/Update";
import LaptopMacIcon from "@mui/icons-material/LaptopMac";
import DataObjectIcon from "@mui/icons-material/DataObject";
import CurrencyExchangeIcon from "@mui/icons-material/CurrencyExchange";
import CloudQueueIcon from "@mui/icons-material/CloudQueue";
import PlayCircleIcon from "@mui/icons-material/PlayCircle";
import PauseCircleIcon from "@mui/icons-material/PauseCircle";
import GitHubIcon from "@mui/icons-material/GitHub";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import TwitterIcon from "@mui/icons-material/Twitter";
import EmailIcon from "@mui/icons-material/Email";
import step1Img from "../assets/manu.jpg";
import step2Img from "../assets/admin.jpg";
import step3Img from "../assets/product1.jpg";
import step4Img from "../assets/transfer3.jpg";
import step5Img from "../assets/veri.jpg";


import AdminDashboard from "./AdminDashboard";

// Professional color palette
const PRIMARY_COLOR = "#2563eb";
const SECONDARY_COLOR = "#1e40af";
const BACKGROUND_COLOR = "rgba(255, 255, 255, 0.85)";
const CARD_BACKGROUND = "rgba(248, 250, 252, 0.95)";
const TEXT_PRIMARY = "#1e293b";
const TEXT_SECONDARY = "#475569";
const BORDER_COLOR = "rgba(226, 232, 240, 0.8)";
const ACCENT_COLOR = "#06b6d4";

// Use local background image instead of external URL
const BLOCKCHAIN_BG = blockchainBg;

export default function Home({ account, setAccount }) {
  const [error, setError] = useState("");
  const [showTerms, setShowTerms] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [checked, setChecked] = useState(false);
  const [metaConnected, setMetaConnected] = useState(false);
  const [hoveredFeature, setHoveredFeature] = useState(null);
  const [activeDemo, setActiveDemo] = useState("consumer");
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const termsRef = useRef();
  const heroRef = useRef();
  const demoRef = useRef();
  const videoRef = useRef(null);
  const SUPERADMIN_ADDRESS =
    "0x0eF691870fe5d8972d0Bb4c28067afa2C1feF75E".toLowerCase();

  const isSmall = useMediaQuery("(max-width:900px)");
  const isExtraSmall = useMediaQuery("(max-width:600px)");
  const isLarge = useMediaQuery("(min-width:1200px)");

  const connectMetaMask = async () => {
    try {
      if (!window.ethereum) {
        setError("MetaMask is not installed!");
        return;
      }
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });
      setAccount(accounts[0]);
      setMetaConnected(true);
    } catch (err) {
      console.error(err);
      setError("Connection to MetaMask failed.");
    }
  };

  useEffect(() => {
    if (window.ethereum) {
      const handleAccountsChanged = (accounts) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          setMetaConnected(true);
        } else {
          setAccount(null);
          setMetaConnected(false);
        }
      };
      window.ethereum.on("accountsChanged", handleAccountsChanged);
      return () =>
        window.ethereum.removeListener(
          "accountsChanged",
          handleAccountsChanged
        );
    }
  }, [setAccount]);

  useEffect(() => {
    const acceptedBefore = localStorage.getItem("authix_terms_accepted");
    if (acceptedBefore === "true") {
      setAccepted(true);
      setShowTerms(false);
    } else {
      setShowTerms(true);
    }
  }, []);

  useEffect(() => {
    if (accepted) return;
    const heroEl = heroRef.current;
    if (!heroEl || !("IntersectionObserver" in window)) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            setShowTerms(true);
          }
        });
      },
      { root: null, threshold: 0.1 }
    );

    io.observe(heroEl);
    return () => io.disconnect();
  }, [accepted]);

  // Auto-play video when component mounts or demo changes
  useEffect(() => {
    if (videoRef.current) {
      const playVideo = async () => {
        try {
          videoRef.current.currentTime = 0;
          await videoRef.current.play();
          setIsVideoPlaying(true);
        } catch (error) {
          console.error("Error auto-playing video:", error);
          setIsVideoPlaying(false);
        }
      };

      playVideo();
    }
  }, [activeDemo]);

  const handleAccept = () => {
    if (!checked) return;
    localStorage.setItem("authix_terms_accepted", "true");
    setAccepted(true);
    setShowTerms(false);
  };

  const handleDemoChange = (demo) => {
    setActiveDemo(demo);
    setIsVideoPlaying(true);
  };

  const toggleVideoPlayback = () => {
    if (videoRef.current) {
      if (isVideoPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch((error) => {
          console.error("Error playing video:", error);
        });
      }
    }
  };

  const handleVideoPlay = () => {
    setIsVideoPlaying(true);
  };

  const handleVideoPause = () => {
    setIsVideoPlaying(false);
  };

  if (account?.toLowerCase() === SUPERADMIN_ADDRESS) {
    return <AdminDashboard account={account} />;
  }

  const fadeIn = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: "easeOut",
      },
    },
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const slideIn = {
    hidden: { opacity: 0, x: -50 },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        duration: 0.6,
        ease: "easeOut",
      },
    },
  };

  // Security features data
  const securityFeatures = [
    {
      icon: BlockchainIcon,
      title: "Immutable Blockchain Records",
      description:
        "Every product registration and transfer is permanently recorded on Ethereum blockchain. Smart contracts ensure data integrity and prevent tampering.",
      features: ["Ethereum Smart Contracts", "Immutable History", "Transparent Audit Trail"],
      color: PRIMARY_COLOR,
    },
    {
      icon: CloudUploadIcon,
      title: "Decentralized IPFS Storage",
      description:
        "Product images and certificates stored on IPFS with cryptographic hashing. Any alteration changes the content identifier, making tampering detectable.",
      features: ["Content Addressing", "Tamper-Evident Files", "Global Distribution"],
      color: ACCENT_COLOR,
    },
    {
      icon: AnalyticsIcon,
      title: "Hybrid Database Performance",
      description:
        "MongoDB provides lightning-fast queries for real-time verification while maintaining synchronization with blockchain records.",
      features: ["Real-time Access", "High Availability", "Auto Synchronization"],
      color: "#10b981",
    },
    {
      icon: TimelineIcon,
      title: "End-to-End Traceability",
      description:
        "Track every product movement through the supply chain with timestamps and participant addresses for complete provenance.",
      features: ["Supply Chain Visibility", "Real-time Tracking", "Provenance Verification"],
      color: "#8b5cf6",
    },
  ];

  // Workflow steps data
  const workflowSteps = [
  {
    title: "Manufacturer Registers",
    description: "Brand owners register their products in the system",
    image: step1Img,
  },
  {
    title: "Admin Approves",
    description: "System administrators verify and approve product registration",
    image: step2Img,
  },
  {
    title: "Product Added",
    description: "Approved products are stored on blockchain with unique IDs",
    image: step3Img,
  },
  {
    title: "Supply Chain Updates",
    description: "Suppliers & retailers update shipment and movement data",
    image: step4Img,
  },
  {
    title: "Consumer Verifies",
    description: "End consumers scan QR codes to verify product authenticity",
    image: step5Img,
  },
];


  // Technology stack data
  const techStack = [
    { name: "React.js", icon: LaptopMacIcon, description: "Frontend", color: PRIMARY_COLOR },
    { name: "Node.js + Express", icon: DataObjectIcon, description: "Backend", color: ACCENT_COLOR },
    { name: "MongoDB", icon: StorageIcon, description: "Database", color: "#10b981" },
    {
      name: "Ethereum + Solidity",
      icon: CurrencyExchangeIcon,
      description: "Blockchain Smart Contract",
      color: "#8b5cf6",
    },
    {
      name: "IPFS via Pinata",
      icon: CloudQueueIcon,
      description: "Decentralized Storage",
      color: "#f59e0b",
    },
  ];

  // Demo videos data using local thumbnails
  const demoVideos = {
    admin: {
      title: "Admin Dashboard",
      description: "Manage product registrations and monitor supply chain movements",
      videoUrl: adminVideo,
      thumbnail: adminThumb,
    },
    consumer: {
      title: "Consumer Verification",
      description: "Scan QR codes and verify product authenticity in seconds",
      videoUrl: consumerVideo,
      thumbnail: consumerThumb,
    },
    overview: {
      title: "Platform Overview",
      description: "See how Authix combines blockchain technology with enterprise-grade security",
      videoUrl: consumerVideo,
      thumbnail: consumerThumb,
    },
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: `linear-gradient(135deg, rgba(37, 99, 235, 0.1) 0%, rgba(6, 182, 212, 0.1) 100%), url(${BLOCKCHAIN_BG})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
        display: "flex",
        flexDirection: "column",
        overflowY: "auto",
        color: TEXT_PRIMARY,
        position: "relative",
      }}
    >
      {/* Hero Section */}
      <Box
        ref={heroRef}
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          position: "relative",
          overflow: "hidden",
          py: { xs: 4, md: 0 },
          background: "rgba(255, 255, 255, 0.7)",
          backdropFilter: "blur(10px)",
        }}
      >
        <Container
          maxWidth="xl"
          sx={{ px: { xs: 2, sm: 3, md: 4 }, position: "relative", zIndex: 1 }}
        >
          <motion.div initial="hidden" animate="visible" variants={fadeIn}>
            <Grid
              container
              spacing={{ xs: 4, md: 6 }}
              alignItems="center"
              sx={{ flexDirection: { xs: "column-reverse", md: "row" } }}
            >
              <Grid item xs={12} md={6}>
                <Box sx={{ textAlign: { xs: "center", md: "left" } }}>
                  <Typography
                    variant="h1"
                    sx={{
                      fontWeight: 800,
                      mb: 2,
                      background: `linear-gradient(135deg, ${PRIMARY_COLOR} 0%, ${ACCENT_COLOR} 100%)`,
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      fontSize: { xs: "2.5rem", sm: "3rem", md: "3.5rem" },
                      lineHeight: 1.1,
                    }}
                  >
                    Authix
                  </Typography>

                  <Typography
                    variant="h4"
                    sx={{
                      color: TEXT_PRIMARY,
                      mb: 3,
                      fontWeight: 600,
                      lineHeight: 1.3,
                      fontSize: { xs: "1.25rem", md: "1.5rem" },
                    }}
                  >
                    Blockchain-Powered Product Authentication
                  </Typography>

                  <Typography
                    sx={{
                      color: TEXT_SECONDARY,
                      mb: 4,
                      fontWeight: 500,
                      lineHeight: 1.7,
                      fontSize: { xs: "1rem", md: "1.125rem" },
                      maxWidth: 600,
                    }}
                  >
                    Eliminate counterfeiting with our hybrid authentication system.
                    Leverage Ethereum blockchain for immutable records, IPFS for secure storage,
                    and real-time verification to protect your brand and consumers.
                  </Typography>

                  <Stack
                    direction="row"
                    spacing={2}
                    sx={{
                      mb: 4,
                      justifyContent: { xs: "center", md: "flex-start" },
                      flexWrap: "wrap",
                      gap: 2,
                    }}
                  >
                    {[
                      { icon: ShieldIcon, text: "Immutable Records", color: PRIMARY_COLOR },
                      { icon: SpeedIcon, text: "Real-time Verification", color: ACCENT_COLOR },
                      { icon: ScaleIcon, text: "Enterprise Scale", color: PRIMARY_COLOR },
                    ].map((item, index) => (
                      <Box
                        key={index}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          color: TEXT_PRIMARY,
                          fontSize: { xs: "0.8rem", md: "0.9rem" },
                          whiteSpace: "nowrap",
                          background: alpha(item.color, 0.12),
                          px: { xs: 1.5, md: 2 },
                          py: { xs: 0.8, md: 1 },
                          borderRadius: 2,
                          border: `1px solid ${alpha(item.color, 0.3)}`,
                          backdropFilter: "blur(10px)",
                        }}
                      >
                        <item.icon
                          sx={{ fontSize: { xs: 16, md: 20 }, color: item.color, mr: 1 }}
                        />
                        {item.text}
                      </Box>
                    ))}
                  </Stack>

                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={2}
                    sx={{
                      justifyContent: { xs: "center", md: "flex-start" },
                      alignItems: { xs: "stretch", sm: "center" },
                      maxWidth: { xs: "100%", sm: "500px" },
                      mx: { xs: "auto", md: 0 },
                    }}
                  >
                    <Button
                      component={Link}
                      to="/register"
                      variant="contained"
                      size="large"
                      sx={{
                        px: { xs: 4, md: 5 },
                        py: { xs: 1.5, md: 1.8 },
                        background: `linear-gradient(135deg, ${PRIMARY_COLOR} 0%, ${SECONDARY_COLOR} 100%)`,
                        color: "white",
                        fontWeight: 600,
                        borderRadius: 2,
                        fontSize: { xs: "1rem", md: "1.1rem" },
                        flex: { xs: "none", sm: 1 },
                        "&:hover": {
                          transform: "translateY(-2px)",
                          boxShadow: `0 8px 25px ${alpha(PRIMARY_COLOR, 0.3)}`,
                        },
                        transition: "all 0.3s ease",
                      }}
                    >
                      Start Free Trial
                    </Button>
                    <Button
                      component={Link}
                      to="/login"
                      variant="outlined"
                      size="large"
                      sx={{
                        px: { xs: 4, md: 5 },
                        py: { xs: 1.5, md: 1.8 },
                        borderColor: alpha(BORDER_COLOR, 0.8),
                        color: PRIMARY_COLOR,
                        fontWeight: 600,
                        borderRadius: 2,
                        fontSize: { xs: "1rem", md: "1.1rem" },
                        flex: { xs: "none", sm: 1 },
                        background: alpha(BACKGROUND_COLOR, 0.7),
                        backdropFilter: "blur(10px)",
                        "&:hover": {
                          borderColor: PRIMARY_COLOR,
                          background: alpha(PRIMARY_COLOR, 0.08),
                          transform: "translateY(-2px)",
                        },
                        transition: "all 0.3s ease",
                      }}
                    >
                      Enterprise Login
                    </Button>
                  </Stack>
                </Box>
              </Grid>

              <Grid item xs={12} md={6}>
                <Box sx={{ position: "relative" }}>
                  {/* Platform Access Card */}
                  <Card
                    sx={{
                      background: alpha(BACKGROUND_COLOR, 0.8),
                      border: `1px solid ${alpha(BORDER_COLOR, 0.8)}`,
                      borderRadius: 3,
                      p: { xs: 3, md: 4 },
                      boxShadow:
                        "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 5px 10px -5px rgba(0, 0, 0, 0.04)",
                      maxWidth: { xs: "100%", md: "550px" },
                      mx: { xs: "auto", md: 0 },
                      ml: { md: "auto" },
                      position: "relative",
                      overflow: "hidden",
                      backdropFilter: "blur(10px)",
                      "&::before": {
                        content: '""',
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        height: "4px",
                        background: `linear-gradient(90deg, ${PRIMARY_COLOR}, ${ACCENT_COLOR})`,
                      },
                    }}
                  >
                    <CardContent sx={{ p: 0 }}>
                      <Typography
                        variant="h5"
                        sx={{
                          fontWeight: 700,
                          color: TEXT_PRIMARY,
                          mb: 3,
                          textAlign: "center",
                          fontSize: { xs: "1.25rem", md: "1.5rem" },
                        }}
                      >
                        Platform Access
                      </Typography>

                      {/* Verification Flow */}
                      <Box
                        sx={{
                          mb: 4,
                          p: { xs: 2, md: 3 },
                          background: alpha(PRIMARY_COLOR, 0.05),
                          borderRadius: 2,
                          border: `1px solid ${alpha(BORDER_COLOR, 0.6)}`,
                        }}
                      >
                        <Grid
                          container
                          spacing={2}
                          alignItems="center"
                          justifyContent="center"
                        >
                          {[
                            { icon: QrCodeScannerIcon, label: "Scan", color: PRIMARY_COLOR },
                            { icon: BlockchainIcon, label: "Verify", color: ACCENT_COLOR },
                            { icon: VerifiedIcon, label: "Authentic", color: "#10b981" },
                          ].map((step, index) => (
                            <React.Fragment key={index}>
                              <Grid item xs={4}>
                                <Box sx={{ textAlign: "center" }}>
                                  <Box
                                    sx={{
                                      width: { xs: 50, md: 60 },
                                      height: { xs: 50, md: 60 },
                                      borderRadius: "50%",
                                      background: `linear-gradient(135deg, ${step.color} 0%, ${alpha(
                                        step.color,
                                        0.8
                                      )} 100%)`,
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                      mx: "auto",
                                      mb: 1,
                                      position: "relative",
                                    }}
                                  >
                                    <step.icon
                                      sx={{
                                        fontSize: { xs: 24, md: 28 },
                                        color: "white",
                                      }}
                                    />
                                  </Box>
                                  <Typography
                                    variant="caption"
                                    sx={{
                                      color: TEXT_SECONDARY,
                                      fontWeight: 600,
                                      fontSize: { xs: "0.7rem", md: "0.75rem" },
                                    }}
                                  >
                                    {step.label}
                                  </Typography>
                                </Box>
                              </Grid>
                              {index < 2 && (
                                <Grid item xs="auto">
                                  <Box
                                    sx={{
                                      width: { xs: 20, md: 30 },
                                      height: "2px",
                                      background: `linear-gradient(90deg, ${
                                        step.color
                                      }, ${
                                        [
                                          {
                                            icon: QrCodeScannerIcon,
                                            label: "Scan",
                                            color: PRIMARY_COLOR,
                                          },
                                          {
                                            icon: BlockchainIcon,
                                            label: "Verify",
                                            color: ACCENT_COLOR,
                                          },
                                          {
                                            icon: VerifiedIcon,
                                            label: "Authentic",
                                            color: "#10b981",
                                          },
                                        ][index + 1].color
                                      })`,
                                      borderRadius: 1,
                                    }}
                                  />
                                </Grid>
                              )}
                            </React.Fragment>
                          ))}
                        </Grid>

                        {/* Status Indicator */}
                        <Box
                          sx={{
                            mt: 3,
                            p: 2,
                            background: alpha(ACCENT_COLOR, 0.08),
                            borderRadius: 2,
                            border: `1px solid ${alpha(ACCENT_COLOR, 0.3)}`,
                          }}
                        >
                          <Stack direction="row" alignItems="center" spacing={2}>
                            <Box
                              sx={{
                                width: 8,
                                height: 8,
                                borderRadius: "50%",
                                background: "#10b981",
                                animation: "pulse 2s infinite",
                              }}
                            />
                            <Typography
                              variant="body2"
                              sx={{
                                color: TEXT_SECONDARY,
                                fontWeight: 600,
                                fontSize: { xs: "0.75rem", md: "0.875rem" },
                              }}
                            >
                              System Status:{" "}
                              <Box component="span" sx={{ color: "#10b981" }}>
                                LIVE
                              </Box>
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{
                                color: TEXT_SECONDARY,
                                ml: "auto",
                                fontSize: { xs: "0.7rem", md: "0.75rem" },
                              }}
                            >
                              Last check: 2s ago
                            </Typography>
                          </Stack>
                        </Box>
                      </Box>

                      {/* Access Buttons */}
                      <Stack spacing={3}>
                        <Stack
                          direction={{ xs: "column", sm: "row" }}
                          spacing={2}
                          sx={{ alignItems: "stretch" }}
                        >
                          <Link
                            to="/login"
                            style={{ textDecoration: "none", flex: 1 }}
                          >
                            <Button
                              variant="contained"
                              fullWidth
                              sx={{
                                py: { xs: 1.5, md: 1.8 },
                                background: PRIMARY_COLOR,
                                color: "white",
                                fontWeight: 600,
                                borderRadius: 2,
                                fontSize: { xs: "0.9rem", md: "1rem" },
                                "&:hover": {
                                  background: SECONDARY_COLOR,
                                  transform: "translateY(-1px)",
                                },
                                transition: "all 0.2s ease",
                              }}
                            >
                              Manufacturer Login
                            </Button>
                          </Link>
                          <Link
                            to="/register"
                            style={{ textDecoration: "none", flex: 1 }}
                          >
                            <Button
                              variant="outlined"
                              fullWidth
                              sx={{
                                py: { xs: 1.5, md: 1.8 },
                                borderColor: alpha(BORDER_COLOR, 0.8),
                                color: PRIMARY_COLOR,
                                fontWeight: 600,
                                borderRadius: 2,
                                fontSize: { xs: "0.9rem", md: "1rem" },
                                background: alpha(BACKGROUND_COLOR, 0.7),
                                "&:hover": {
                                  borderColor: PRIMARY_COLOR,
                                  background: alpha(PRIMARY_COLOR, 0.08),
                                  transform: "translateY(-1px)",
                                },
                                transition: "all 0.2s ease",
                              }}
                            >
                              Register Brand
                            </Button>
                          </Link>
                        </Stack>

                        <Divider sx={{ borderColor: alpha(BORDER_COLOR, 0.6) }}>
                          <Typography
                            variant="caption"
                            sx={{
                              color: TEXT_SECONDARY,
                              px: 2,
                              fontSize: { xs: "0.7rem", md: "0.8rem" },
                            }}
                          >
                            Admin Access
                          </Typography>
                        </Divider>

                        <Button
                          variant="contained"
                          onClick={connectMetaMask}
                          fullWidth
                          startIcon={<ShieldIcon />}
                          sx={{
                            py: { xs: 1.5, md: 1.8 },
                            background: `linear-gradient(135deg, #7c3aed 0%, #5b21b6 100%)`,
                            color: "white",
                            fontWeight: 600,
                            borderRadius: 2,
                            fontSize: { xs: "0.9rem", md: "1rem" },
                            "&:hover": {
                              transform: "translateY(-1px)",
                              boxShadow: `0 8px 20px ${alpha("#7c3aed", 0.3)}`,
                            },
                            transition: "all 0.2s ease",
                          }}
                        >
                          Connect MetaMask as SuperAdmin
                        </Button>

                        {error && (
                          <Alert
                            severity="error"
                            sx={{
                              mt: 2,
                              borderRadius: 2,
                              fontSize: { xs: "0.8rem", md: "0.875rem" },
                            }}
                          >
                            {error}
                          </Alert>
                        )}
                        {account && account.toLowerCase() !== SUPERADMIN_ADDRESS && (
                          <Alert
                            severity="warning"
                            sx={{
                              mt: 2,
                              borderRadius: 2,
                              fontSize: { xs: "0.8rem", md: "0.875rem" },
                            }}
                          >
                            Connected account is not SuperAdmin
                          </Alert>
                        )}
                      </Stack>
                    </CardContent>
                  </Card>
                </Box>
              </Grid>
            </Grid>
          </motion.div>
        </Container>
      </Box>

      {/* Stats Section */}
      <Container
        maxWidth="lg"
        sx={{ py: { xs: 6, md: 8 }, px: { xs: 2, sm: 3, md: 4 } }}
      >
        <motion.div
          initial="hidden"
          whileInView="visible"
          variants={fadeIn}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <Grid
            container
            spacing={{ xs: 2, md: 4 }}
            justifyContent="center"
          >
            {[
              {
                number: "99.9%",
                label: "Authentication Accuracy",
                icon: VerifiedIcon,
                color: PRIMARY_COLOR,
              },
              {
                number: "<2s",
                label: "Verification Time",
                icon: SpeedIcon,
                color: ACCENT_COLOR,
              },
              {
                number: "100K+",
                label: "Products Secured",
                icon: ShieldIcon,
                color: PRIMARY_COLOR,
              },
              {
                number: "24/7",
                label: "Blockchain Monitoring",
                icon: BlockchainIcon,
                color: ACCENT_COLOR,
              },
            ].map((stat, index) => (
              <Grid item xs={6} md={3} key={index}>
                <motion.div variants={fadeIn}>
                  <Card
                    sx={{
                      background: alpha(BACKGROUND_COLOR, 0.6),
                      backdropFilter: "blur(10px)",
                      border: `1px solid ${alpha(BORDER_COLOR, 0.6)}`,
                      borderRadius: 3,
                      p: { xs: 2, md: 3 },
                      textAlign: "center",
                      transition: "all 0.3s ease",
                      height: "100%",
                      minHeight: { xs: "140px", md: "160px" },
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      "&:hover": {
                        transform: "translateY(-4px)",
                        boxShadow: "0 12px 28px rgba(0, 0, 0, 0.15)",
                      },
                    }}
                  >
                    <stat.icon
                      sx={{
                        fontSize: { xs: 28, md: 32 },
                        color: stat.color,
                        mb: 1,
                      }}
                    />
                    <Typography
                      variant="h3"
                      sx={{
                        fontWeight: 700,
                        color: TEXT_PRIMARY,
                        my: { xs: 1, md: 1 },
                        background: `linear-gradient(135deg, ${PRIMARY_COLOR} 0%, ${ACCENT_COLOR} 100%)`,
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        fontSize: { xs: "1.25rem", md: "1.75rem" },
                      }}
                    >
                      {stat.number}
                    </Typography>
                    <Typography
                      sx={{
                        color: TEXT_SECONDARY,
                        fontSize: { xs: "0.7rem", md: "0.8rem" },
                        fontWeight: 500,
                        lineHeight: 1.4,
                      }}
                    >
                      {stat.label}
                    </Typography>
                  </Card>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        </motion.div>
      </Container>

 {/* How It Works Section */}
<Box
  sx={{
    py: { xs: 8, md: 12 },
    background: "rgba(255, 255, 255, 0.7)",
    backdropFilter: "blur(10px)",
    position: "relative",
  }}
>
  <Container
    maxWidth="xl"
    sx={{ px: { xs: 2, sm: 3, md: 4 } }}
  >
    <motion.div
      initial="hidden"
      whileInView="visible"
      variants={fadeIn}
      transition={{ duration: 0.8 }}
      viewport={{ once: true }}
    >
      <Box
        sx={{ textAlign: "center", mb: { xs: 6, md: 8 } }}
      >
        <Typography
          variant="h2"
          sx={{
            fontWeight: 700,
            color: TEXT_PRIMARY,
            mb: 3,
            fontSize: { xs: "2rem", md: "2.5rem" },
          }}
        >
          How It Works
        </Typography>
        <Typography
          sx={{
            color: TEXT_SECONDARY,
            fontSize: { xs: "1rem", md: "1.125rem" },
            maxWidth: 800,
            mx: "auto",
            lineHeight: 1.7,
          }}
        >
          Our streamlined process ensures complete product authentication from manufacturer to consumer
        </Typography>
      </Box>

      {/* Horizontal image timeline */}
      <Box
        sx={{
          overflowX: "auto",
          pb: 2,
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
            gap: { xs: 3, md: 4 },
            minWidth: "min-content",
          }}
        >
          {workflowSteps.map((step, index) => (
            <motion.div
              key={step.title}
              variants={slideIn}
              whileHover={{ y: -4, scale: 1.02 }}
            >
              <Box
                sx={{
                  width: { xs: 220, sm: 240, md: 260 },   // same width for all
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                {/* Image container with fixed height => same size for all */}
                <Box
                  sx={{
                    width: "100%",
                    height: 160,
                    borderRadius: 3,
                    overflow: "hidden",
                    boxShadow: "0 10px 25px rgba(15,23,42,0.15)",
                    mb: 2,
                    backgroundColor: CARD_BACKGROUND,
                  }}
                >
                  <Box
                    component="img"
                    src={step.image}
                    alt={step.title}
                    sx={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      display: "block",
                    }}
                  />
                </Box>

                {/* Step number */}
                <Typography
                  sx={{
                    fontSize: "0.8rem",
                    fontWeight: 600,
                    color: PRIMARY_COLOR,
                    mb: 0.5,
                    textTransform: "uppercase",
                    letterSpacing: 1,
                  }}
                >
                  Step {index + 1}
                </Typography>

                {/* Title */}
                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: 700,
                    color: TEXT_PRIMARY,
                    textAlign: "center",
                    mb: 0.5,
                  }}
                >
                  {step.title}
                </Typography>

                {/* Description */}
                <Typography
                  sx={{
                    fontSize: "0.9rem",
                    color: TEXT_SECONDARY,
                    textAlign: "center",
                    lineHeight: 1.5,
                  }}
                >
                  {step.description}
                </Typography>
              </Box>
            </motion.div>
          ))}
        </Box>
      </Box>s
    </motion.div>
  </Container>
</Box>


     
      {/* Demo Video Section */}
      <Box
        sx={{
          py: { xs: 8, md: 12 },
          background: "rgba(255, 255, 255, 0.7)",
          backdropFilter: "blur(10px)",
          position: "relative",
        }}
      >
        <Container
          maxWidth="xl"
          sx={{ px: { xs: 2, sm: 3, md: 4 } }}
        >
          <motion.div
            initial="hidden"
            whileInView="visible"
            variants={fadeIn}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <Box
              sx={{ textAlign: "center", mb: { xs: 6, md: 8 } }}
            >
              <Typography
                variant="h2"
                sx={{
                  fontWeight: 700,
                  color: TEXT_PRIMARY,
                  mb: 3,
                  fontSize: { xs: "2rem", md: "2.5rem" },
                }}
              >
                Platform Demo
              </Typography>
              <Typography
                sx={{
                  color: TEXT_SECONDARY,
                  fontSize: { xs: "1rem", md: "1.125rem" },
                  maxWidth: 800,
                  mx: "auto",
                  lineHeight: 1.7,
                }}
              >
                See Authix in action with our interactive demos for different user roles
              </Typography>
            </Box>

            <Card
              sx={{
                background: alpha(BACKGROUND_COLOR, 0.8),
                border: `1px solid ${alpha(BORDER_COLOR, 0.8)}`,
                borderRadius: 3,
                overflow: "hidden",
                boxShadow: "0 20px 40px rgba(0, 0, 0, 0.1)",
                backdropFilter: "blur(10px)",
                mb: 4,
              }}
            >
              <CardContent sx={{ p: 0 }}>
                <Box
                  sx={{
                    position: "relative",
                    width: "100%",
                    paddingTop: "56.25%",
                    backgroundColor: "#000",
                  }}
                >
                  <video
                    ref={videoRef}
                    key={activeDemo}
                    controls
                    autoPlay
                    muted
                    poster={demoVideos[activeDemo].thumbnail}
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                      backgroundColor: "#000",
                    }}
                    onPlay={handleVideoPlay}
                    onPause={handleVideoPause}
                    onEnded={handleVideoPause}
                  >
                    <source
                      src={demoVideos[activeDemo].videoUrl}
                      type="video/mp4"
                    />
                    Your browser does not support the video tag.
                  </video>
                </Box>

                <Box sx={{ p: { xs: 3, md: 4 } }}>
                  <Typography
                    variant="h4"
                    sx={{
                      fontWeight: 700,
                      color: TEXT_PRIMARY,
                      mb: 2,
                      textAlign: "center",
                      fontSize: { xs: "1.5rem", md: "2rem" },
                    }}
                  >
                    {demoVideos[activeDemo].title}
                  </Typography>
                  <Typography
                    sx={{
                      color: TEXT_SECONDARY,
                      fontSize: { xs: "1rem", md: "1.125rem" },
                      textAlign: "center",
                      lineHeight: 1.6,
                      maxWidth: 800,
                      mx: "auto",
                    }}
                  >
                    {demoVideos[activeDemo].description}
                  </Typography>

                  <Box sx={{ mt: 3, textAlign: "center" }}>
                    <Button
                      variant="contained"
                      size="large"
                      startIcon={
                        isVideoPlaying ? (
                          <PauseCircleIcon />
                        ) : (
                          <PlayCircleIcon />
                        )
                      }
                      onClick={toggleVideoPlayback}
                      sx={{
                        background: `linear-gradient(135deg, ${PRIMARY_COLOR} 0%, ${ACCENT_COLOR} 100%)`,
                        px: 4,
                        py: 1.5,
                        fontSize: "1.1rem",
                        fontWeight: 600,
                        borderRadius: "50px",
                        boxShadow: `0 4px 15px ${alpha(PRIMARY_COLOR, 0.3)}`,
                        position: "relative",
                        overflow: "hidden",
                        "&:before": {
                          content: '""',
                          position: "absolute",
                          top: 0,
                          left: "-100%",
                          width: "100%",
                          height: "100%",
                          background:
                            "linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)",
                          transition: "left 0.5s",
                        },
                        "&:hover": {
                          transform: "translateY(-2px)",
                          boxShadow: `0 8px 25px ${alpha(
                            PRIMARY_COLOR,
                            0.4
                          )}`,
                          "&:before": {
                            left: "100%",
                          },
                        },
                        transition:
                          "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                      }}
                    >
                      {isVideoPlaying ? "Pause Demo" : "Play Demo"}
                    </Button>
                  </Box>
                </Box>
              </CardContent>
            </Card>

            <Box sx={{ textAlign: "center" }}>
              <Typography
                variant="h6"
                sx={{
                  color: TEXT_PRIMARY,
                  mb: 3,
                  fontWeight: 600,
                }}
              >
                Select Demo Type
              </Typography>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                justifyContent="center"
                alignItems="center"
                flexWrap="wrap"
              >
                {Object.keys(demoVideos).map((demoKey) => (
                  <motion.div
                    key={demoKey}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button
                      onClick={() => handleDemoChange(demoKey)}
                      variant={
                        activeDemo === demoKey ? "contained" : "outlined"
                      }
                      sx={{
                        background:
                          activeDemo === demoKey
                            ? `linear-gradient(135deg, ${PRIMARY_COLOR} 0%, ${SECONDARY_COLOR} 100%)`
                            : "transparent",
                        color:
                          activeDemo === demoKey ? "white" : PRIMARY_COLOR,
                        border: `2px solid ${PRIMARY_COLOR}`,
                        fontWeight: 600,
                        fontSize: { xs: "0.8rem", md: "0.9rem" },
                        px: 3,
                        py: 1.5,
                        borderRadius: "50px",
                        minWidth: "140px",
                        position: "relative",
                        overflow: "hidden",
                        transition:
                          "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                        "&:hover": {
                          background:
                            activeDemo === demoKey
                              ? `linear-gradient(135deg, ${SECONDARY_COLOR} 0%, ${PRIMARY_COLOR} 100%)`
                              : alpha(PRIMARY_COLOR, 0.1),
                          transform: "translateY(-2px)",
                          boxShadow:
                            activeDemo === demoKey
                              ? `0 8px 25px ${alpha(
                                  PRIMARY_COLOR,
                                  0.4
                                )}`
                              : `0 4px 15px ${alpha(
                                  PRIMARY_COLOR,
                                  0.2
                                )}`,
                        },
                        "&::after": {
                          content: '""',
                          position: "absolute",
                          top: "50%",
                          left: "50%",
                          width: "0",
                          height: "0",
                          background: "rgba(255, 255, 255, 0.2)",
                          borderRadius: "50%",
                          transform: "translate(-50%, -50%)",
                          transition: "width 0.3s, height 0.3s",
                        },
                        "&:active::after": {
                          width: "100px",
                          height: "100px",
                        },
                      }}
                    >
                      {demoVideos[demoKey].title}
                    </Button>
                  </motion.div>
                ))}
              </Stack>
            </Box>
          </motion.div>
        </Container>
      </Box>

      {/* Security Features Section */}
      <Box
        sx={{
          py: { xs: 8, md: 12 },
          position: "relative",
          background: "rgba(255, 255, 255, 0.7)",
          backdropFilter: "blur(10px)",
        }}
      >
        <Container
          maxWidth="xl"
          sx={{ px: { xs: 2, sm: 3, md: 4 } }}
        >
          <motion.div
            initial="hidden"
            whileInView="visible"
            variants={fadeIn}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <Box
              sx={{ textAlign: "center", mb: { xs: 6, md: 8 } }}
            >
              <Typography
                variant="h2"
                sx={{
                  fontWeight: 700,
                  color: TEXT_PRIMARY,
                  mb: 3,
                  fontSize: { xs: "2rem", md: "2.5rem" },
                }}
              >
                Enterprise-Grade Security Features
              </Typography>
              <Typography
                sx={{
                  color: TEXT_SECONDARY,
                  fontSize: { xs: "1rem", md: "1.125rem" },
                  maxWidth: 800,
                  mx: "auto",
                  lineHeight: 1.7,
                  fontWeight: 500,
                }}
              >
                Our multi-layered security approach combines blockchain's immutability with enterprise-grade performance for unparalleled product authentication.
              </Typography>
            </Box>

            <Card
              sx={{
                background: alpha(BACKGROUND_COLOR, 0.7),
                border: `1px solid ${alpha(BORDER_COLOR, 0.6)}`,
                borderRadius: 3,
                p: { xs: 3, md: 4 },
                boxShadow: "0 20px 40px rgba(0, 0, 0, 0.1)",
                backdropFilter: "blur(10px)",
                overflow: "hidden",
              }}
            >
              <Grid
                container
                spacing={4}
                alignItems="stretch"
              >
                {securityFeatures.map((feature, index) => (
                  <Grid item xs={12} key={index}>
                    <motion.div
                      variants={fadeIn}
                      whileHover={{ scale: 1.02 }}
                      transition={{ duration: 0.3 }}
                      style={{ height: "100%" }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: { xs: "column", md: "row" },
                          alignItems: { xs: "center", md: "flex-start" },
                          gap: { xs: 3, md: 4 },
                          p: { xs: 3, md: 4 },
                          background: alpha(feature.color, 0.03),
                          borderRadius: 2,
                          border: `2px solid ${alpha(feature.color, 0.1)}`,
                          transition: "all 0.3s ease",
                          height: "100%",
                          "&:hover": {
                            background: alpha(feature.color, 0.08),
                            borderColor: alpha(feature.color, 0.3),
                            transform: "translateY(-2px)",
                          },
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            minWidth: { xs: "auto", md: 120 },
                            textAlign: "center",
                          }}
                        >
                          <Box
                            sx={{
                              width: 80,
                              height: 80,
                              borderRadius: "50%",
                              background: `linear-gradient(135deg, ${feature.color} 0%, ${alpha(
                                feature.color,
                                0.8
                              )} 100%)`,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              mb: 2,
                              boxShadow: `0 8px 20px ${alpha(
                                feature.color,
                                0.3
                              )}`,
                            }}
                          >
                            <feature.icon
                              sx={{
                                fontSize: 36,
                                color: "white",
                              }}
                            />
                          </Box>
                          <Typography
                            variant="h6"
                            sx={{
                              fontWeight: 700,
                              color: feature.color,
                              fontSize: "1rem",
                              textAlign: "center",
                            }}
                          >
                            {feature.title}
                          </Typography>
                        </Box>

                        <Box
                          sx={{
                            flex: 1,
                            textAlign: { xs: "center", md: "left" },
                          }}
                        >
                          <Typography
                            sx={{
                              color: TEXT_SECONDARY,
                              lineHeight: 1.6,
                              fontSize: { xs: "0.9rem", md: "1rem" },
                              mb: 3,
                              fontWeight: 500,
                            }}
                          >
                            {feature.description}
                          </Typography>

                          <Stack
                            direction="row"
                            spacing={1}
                            flexWrap="wrap"
                            gap={1}
                            justifyContent={{
                              xs: "center",
                              md: "flex-start",
                            }}
                          >
                            {feature.features.map((feat, idx) => (
                              <Chip
                                key={idx}
                                label={feat}
                                size="small"
                                sx={{
                                  background: alpha(feature.color, 0.1),
                                  color: feature.color,
                                  fontWeight: 600,
                                  fontSize: "0.75rem",
                                  border: `1px solid ${alpha(
                                    feature.color,
                                    0.3
                                  )}`,
                                  "&:hover": {
                                    background: alpha(feature.color, 0.2),
                                  },
                                }}
                              />
                            ))}
                          </Stack>
                        </Box>
                      </Box>
                    </motion.div>
                  </Grid>
                ))}
              </Grid>
            </Card>
          </motion.div>
        </Container>
      </Box>

      {/* Technology Stack Section */}
      <Box
        sx={{
          py: { xs: 8, md: 12 },
          background: "rgba(255, 255, 255, 0.7)",
          backdropFilter: "blur(10px)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Container
          maxWidth="lg"
          sx={{ px: { xs: 2, sm: 3, md: 4 } }}
        >
          <motion.div
            initial="hidden"
            whileInView="visible"
            variants={fadeIn}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <Box
              sx={{ textAlign: "center", mb: { xs: 6, md: 8 } }}
            >
              <Typography
                variant="h2"
                sx={{
                  fontWeight: 700,
                  color: TEXT_PRIMARY,
                  mb: 3,
                  fontSize: { xs: "2rem", md: "2.5rem" },
                }}
              >
                Technology Stack
              </Typography>
              <Typography
                sx={{
                  color: TEXT_SECONDARY,
                  fontSize: { xs: "1rem", md: "1.125rem" },
                  maxWidth: 800,
                  mx: "auto",
                  lineHeight: 1.7,
                  fontWeight: 500,
                }}
              >
                Built with modern technologies for scalability, security, and performance in enterprise-level product authentication.
              </Typography>
            </Box>

            <Box
              sx={{
                position: "relative",
                height: "120px",
                background: `linear-gradient(90deg, ${PRIMARY_COLOR}, ${ACCENT_COLOR}, ${PRIMARY_COLOR})`,
                backgroundSize: "200% 100%",
                animation: "shimmer 3s infinite linear",
                overflow: "hidden",
                borderRadius: 3,
                mb: 6,
                "@keyframes shimmer": {
                  "0%": { backgroundPosition: "-200% 0" },
                  "100%": { backgroundPosition: "200% 0" },
                },
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  animation: "scroll 30s linear infinite",
                  whiteSpace: "nowrap",
                  alignItems: "center",
                  height: "100%",
                  "@keyframes scroll": {
                    "0%": { transform: "translateX(100%)" },
                    "100%": { transform: "translateX(-100%)" },
                  },
                }}
              >
                {[...techStack, ...techStack].map((tech, index) => (
                  <Box
                    key={index}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      mx: 4,
                      color: "white",
                      fontWeight: 700,
                      fontSize: "1.2rem",
                    }}
                  >
                    <tech.icon sx={{ mr: 2, fontSize: 32 }} />
                    {tech.name}
                  </Box>
                ))}
              </Box>
            </Box>

            <Box sx={{ textAlign: "center" }}>
              <Typography
                variant="h6"
                sx={{
                  color: TEXT_PRIMARY,
                  mb: 3,
                  fontWeight: 600,
                }}
              >
                Our Technology Ecosystem
              </Typography>
              <Typography
                sx={{
                  color: TEXT_SECONDARY,
                  fontSize: "1rem",
                  lineHeight: 1.7,
                  fontWeight: 500,
                  maxWidth: 800,
                  mx: "auto",
                }}
              >
                We leverage a powerful combination of React.js for responsive frontend experiences,
                Node.js with Express for robust backend services, MongoDB for high-performance data management,
                Ethereum blockchain with Solidity for immutable smart contracts, and IPFS for decentralized secure file storage.
              </Typography>
            </Box>
          </motion.div>
        </Container>
      </Box>

      {/* Why It Matters / Impact Section */}
      <Box
        sx={{
          py: { xs: 8, md: 12 },
          background: `linear-gradient(135deg, ${alpha(
            PRIMARY_COLOR,
            0.8
          )} 0%, ${alpha(SECONDARY_COLOR, 0.8)} 100%)`,
          position: "relative",
          overflow: "hidden",
          backdropFilter: "blur(10px)",
        }}
      >
        <Container
          maxWidth="xl"
          sx={{
            px: { xs: 2, sm: 3, md: 4 },
            position: "relative",
            zIndex: 1,
          }}
        >
          <motion.div
            initial="hidden"
            whileInView="visible"
            variants={fadeIn}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <Box
              sx={{ textAlign: "center", mb: { xs: 6, md: 8 } }}
            >
              <Typography
                variant="h2"
                sx={{
                  fontWeight: 800,
                  color: "white",
                  mb: 3,
                  fontSize: { xs: "2rem", md: "2.5rem" },
                }}
              >
                Why It Matters
              </Typography>
              <Typography
                sx={{
                  color: "rgba(255,255,255,0.95)",
                  mb: 4,
                  fontSize: { xs: "1rem", md: "1.125rem" },
                  lineHeight: 1.7,
                  fontWeight: 500,
                  maxWidth: 1000,
                  mx: "auto",
                }}
              >
                Over 10% of global trade involves counterfeit products. Our blockchain-powered verification system builds consumer trust, protects brand reputation, and ensures product integrity at every step.
              </Typography>
            </Box>

            <Grid container spacing={4} alignItems="stretch">
              <Grid item xs={12} md={6}>
                <Card
                  sx={{
                    background: alpha(BACKGROUND_COLOR, 0.8),
                    backdropFilter: "blur(10px)",
                    border: `1px solid ${alpha(BORDER_COLOR, 0.6)}`,
                    borderRadius: 3,
                    p: { xs: 3, md: 4 },
                    height: "100%",
                  }}
                >
                  <Typography
                    variant="h5"
                    sx={{
                      fontWeight: 700,
                      color: TEXT_PRIMARY,
                      mb: 4,
                      textAlign: "center",
                    }}
                  >
                    Impact Statistics
                  </Typography>
                  <Grid container spacing={3}>
                    {[
                      {
                        number: "99%",
                        label: "Tamper-Proof Verification",
                        color: "#10b981",
                        icon: "🛡️",
                      },
                      {
                        number: "10%",
                        label: "Global Counterfeit Trade",
                        color: "#f59e0b",
                        icon: "🌍",
                      },
                      {
                        number: "$2T",
                        label: "Annual Counterfeit Loss",
                        color: "#ef4444",
                        icon: "💰",
                      },
                      {
                        number: "100K+",
                        label: "Products Secured",
                        color: PRIMARY_COLOR,
                        icon: "📦",
                      },
                    ].map((stat, index) => (
                      <Grid item xs={6} key={index}>
                        <Box sx={{ textAlign: "center", p: 2 }}>
                          <Typography sx={{ fontSize: "2rem", mb: 1 }}>
                            {stat.icon}
                          </Typography>
                          <Typography
                            variant="h4"
                            sx={{
                              fontWeight: 800,
                              color: stat.color,
                              mb: 1,
                              fontSize: {
                                xs: "1.5rem",
                                md: "1.75rem",
                              },
                            }}
                          >
                            {stat.number}
                          </Typography>
                          <Typography
                            sx={{
                              color: TEXT_SECONDARY,
                              fontSize: "0.8rem",
                              fontWeight: 600,
                              lineHeight: 1.3,
                            }}
                          >
                            {stat.label}
                          </Typography>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                </Card>
              </Grid>

              <Grid item xs={12} md={6}>
                <Card
                  sx={{
                    background: alpha(BACKGROUND_COLOR, 0.8),
                    backdropFilter: "blur(10px)",
                    border: `1px solid ${alpha(BORDER_COLOR, 0.6)}`,
                    borderRadius: 3,
                    p: { xs: 3, md: 4 },
                    height: "100%",
                  }}
                >
                  <Typography
                    variant="h5"
                    sx={{
                      fontWeight: 700,
                      color: TEXT_PRIMARY,
                      mb: 4,
                      textAlign: "center",
                    }}
                  >
                    Key Benefits
                  </Typography>
                  <Grid container spacing={2}>
                    {[
                      {
                        icon: "🛡️",
                        text: "Builds consumer trust and brand loyalty",
                        color: PRIMARY_COLOR,
                      },
                      {
                        icon: "📈",
                        text: "Protects revenue and market share",
                        color: ACCENT_COLOR,
                      },
                      {
                        icon: "🔍",
                        text: "Provides complete supply chain transparency",
                        color: "#10b981",
                      },
                      {
                        icon: "⚡",
                        text: "Enables real-time product verification",
                        color: "#8b5cf6",
                      },
                      {
                        icon: "💰",
                        text: "Reduces losses from counterfeit products",
                        color: "#f59e0b",
                      },
                      {
                        icon: "🌐",
                        text: "Global brand protection coverage",
                        color: "#ef4444",
                      },
                    ].map((benefit, index) => (
                      <Grid item xs={6} key={index}>
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1.5,
                            p: 1.5,
                            background: alpha(benefit.color, 0.05),
                            borderRadius: 2,
                            border: `1px solid ${alpha(
                              benefit.color,
                              0.1
                            )}`,
                            height: "100%",
                          }}
                        >
                          <Typography sx={{ fontSize: "1.5rem" }}>
                            {benefit.icon}
                          </Typography>
                          <Typography
                            sx={{
                              color: TEXT_SECONDARY,
                              lineHeight: 1.4,
                              fontWeight: 500,
                              fontSize: "0.8rem",
                            }}
                          >
                            {benefit.text}
                          </Typography>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                </Card>
              </Grid>
            </Grid>
          </motion.div>
        </Container>
      </Box>

      {/* CTA Section */}
      <Box
        sx={{
          background: `linear-gradient(135deg, ${alpha(
            PRIMARY_COLOR,
            0.8
          )} 0%, ${alpha(SECONDARY_COLOR, 0.8)} 100%)`,
          py: { xs: 10, md: 12 },
          position: "relative",
          overflow: "hidden",
          backdropFilter: "blur(10px)",
        }}
      >
        <Container
          maxWidth="md"
          sx={{
            textAlign: "center",
            px: { xs: 2, sm: 3, md: 4 },
            position: "relative",
            zIndex: 1,
          }}
        >
          <motion.div
            initial="hidden"
            whileInView="visible"
            variants={fadeIn}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <Typography
              variant="h2"
              sx={{
                fontWeight: 800,
                color: "white",
                mb: 3,
                fontSize: { xs: "2rem", md: "2.5rem" },
              }}
            >
              Ready to Secure Your Products?
            </Typography>
            <Typography
              sx={{
                color: "rgba(255,255,255,0.95)",
                mb: 4,
                fontSize: { xs: "1rem", md: "1.125rem" },
                maxWidth: 600,
                mx: "auto",
                lineHeight: 1.7,
                fontWeight: 500,
              }}
            >
              Join industry leaders in the fight against counterfeiting with Authix.
              Protect your brand reputation with immutable blockchain verification.
            </Typography>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={3}
              justifyContent="center"
              alignItems="center"
            >
              <Button
                component={Link}
                to="/register"
                variant="contained"
                size="large"
                sx={{
                  px: { xs: 4, md: 6 },
                  py: { xs: 1.5, md: 2 },
                  background: "white",
                  color: PRIMARY_COLOR,
                  fontWeight: 700,
                  borderRadius: "50px",
                  fontSize: { xs: "1rem", md: "1.1rem" },
                  minWidth: { xs: "100%", sm: "200px" },
                  position: "relative",
                  overflow: "hidden",
                  "&:hover": {
                    background: "rgba(255,255,255,0.9)",
                    transform: "translateY(-2px)",
                    boxShadow: "0 8px 25px rgba(0,0,0,0.2)",
                  },
                  transition:
                    "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                }}
              >
                Start Free Trial
              </Button>
              <Button
                component={Link}
                to="/login"
                variant="outlined"
                size="large"
                sx={{
                  px: { xs: 4, md: 6 },
                  py: { xs: 1.5, md: 2 },
                  borderColor: "white",
                  color: "white",
                  fontWeight: 700,
                  borderRadius: "50px",
                  fontSize: { xs: "1rem", md: "1.1rem" },
                  minWidth: { xs: "100%", sm: "200px" },
                  "&:hover": {
                    background: "rgba(255,255,255,0.1)",
                    borderColor: "rgba(255,255,255,0.8)",
                    transform: "translateY(-2px)",
                  },
                  transition:
                    "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                }}
              >
                Schedule Demo
              </Button>
            </Stack>
            <Typography
              sx={{
                color: "rgba(255,255,255,0.8)",
                mt: 3,
                fontSize: { xs: "0.8rem", md: "0.9rem" },
                fontWeight: 500,
              }}
            >
              No credit card required • 30-day free trial • Enterprise support included
            </Typography>
          </motion.div>
        </Container>
      </Box>

      {/* Terms Modal */}
      <Modal
        open={showTerms}
        onClose={() => {
          if (accepted) setShowTerms(false);
        }}
        aria-labelledby="terms-title"
      >
        <Box
          ref={termsRef}
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: { xs: "90%", sm: 500, md: 600 },
            bgcolor: "white",
            color: TEXT_PRIMARY,
            borderRadius: 3,
            p: { xs: 3, md: 4 },
            border: `1px solid ${BORDER_COLOR}`,
            outline: "none",
            boxShadow:
              "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
            maxHeight: "90vh",
            overflow: "auto",
          }}
        >
          <Stack spacing={3}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
            >
              <Typography
                variant="h5"
                sx={{ fontWeight: 700, color: TEXT_PRIMARY }}
              >
                Terms & Conditions
              </Typography>
              <IconButton
                onClick={() => {
                  if (accepted) setShowTerms(false);
                }}
                size="small"
                disabled={!accepted}
                sx={{
                  color: TEXT_SECONDARY,
                  "&:hover": { color: TEXT_PRIMARY },
                }}
              >
                ✖
              </IconButton>
            </Stack>

            <Typography
              sx={{
                color: TEXT_SECONDARY,
                lineHeight: 1.7,
                fontSize: { xs: "0.875rem", md: "1rem" },
                fontWeight: 500,
              }}
            >
              By using Authix, you agree to provide accurate product data, adhere to verification policies,
              and accept that blockchain actions are permanent and publicly traceable. Authix and affiliated
              parties are not responsible for incorrect data uploaded by unverified manufacturers.

              {"\n\n"}
              All blockchain transactions are immutable and cannot be reversed. Product registration fees,
              gas costs, and other blockchain-related expenses are the responsibility of the registered manufacturer.
            </Typography>

            <FormControlLabel
              control={
                <Checkbox
                  checked={checked}
                  onChange={(e) => setChecked(e.target.checked)}
                  sx={{
                    color: PRIMARY_COLOR,
                    "&.Mui-checked": { color: PRIMARY_COLOR },
                  }}
                />
              }
              label={
                <Typography
                  sx={{
                    color: TEXT_PRIMARY,
                    fontSize: { xs: "0.875rem", md: "1rem" },
                    fontWeight: 500,
                  }}
                >
                  I understand and agree to the Terms & Conditions
                </Typography>
              }
            />

            <Stack
              direction="row"
              spacing={2}
              justifyContent="flex-end"
            >
              <Button
                variant="outlined"
                onClick={() => {}}
                sx={{
                  borderColor: BORDER_COLOR,
                  color: TEXT_PRIMARY,
                  borderRadius: "50px",
                  px: 4,
                  "&:hover": {
                    borderColor: PRIMARY_COLOR,
                    background: alpha(PRIMARY_COLOR, 0.04),
                  },
                }}
              >
                Read Later
              </Button>
              <Button
                variant="contained"
                onClick={handleAccept}
                disabled={!checked}
                sx={{
                  background: `linear-gradient(135deg, ${PRIMARY_COLOR} 0%, ${SECONDARY_COLOR} 100%)`,
                  color: "white",
                  borderRadius: "50px",
                  px: 4,
                  "&:hover": {
                    background: `linear-gradient(135deg, ${SECONDARY_COLOR} 0%, ${PRIMARY_COLOR} 100%)`,
                  },
                }}
              >
                Accept & Continue
              </Button>
            </Stack>
          </Stack>
        </Box>
      </Modal>
    </Box>
  );
}
