import React, { useState, useEffect } from "react";
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  Button, 
  Stack, 
  Box,
  Chip,
  useTheme,
  useMediaQuery,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider
} from "@mui/material";
import { Link, useNavigate, useLocation } from "react-router-dom";
import HomeIcon from "@mui/icons-material/Home";
import LoginIcon from "@mui/icons-material/Login";
import AppRegistrationIcon from "@mui/icons-material/AppRegistration";
import DashboardIcon from "@mui/icons-material/Dashboard";
import LogoutIcon from "@mui/icons-material/Logout";
import InfoIcon from "@mui/icons-material/Info";
import ContactMailIcon from "@mui/icons-material/ContactMail";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import MenuIcon from "@mui/icons-material/Menu";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";

// Import your logo
import logo from "../assets/logo2.jpg";

// Professional color palette
const PRIMARY_COLOR = "#2563eb";
const SECONDARY_COLOR = "#1e40af";
const ACCENT_COLOR = "#06b6d4";

export default function Navbar({ account, setAccount }) {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'));
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const SUPERADMIN_ADDRESS = "0x321A7cbe4c4A8e2E3825aDb7A452cA4e3D14ece2".toLowerCase();

  useEffect(() => {
    const token = localStorage.getItem("token") || localStorage.getItem("superAdminToken");
    const loggedIn = !!(token && account);
    setIsLoggedIn(loggedIn);
  }, [account, location]);

  useEffect(() => {
    const checkAuthStatus = () => {
      const token = localStorage.getItem("token") || localStorage.getItem("superAdminToken");
      setIsLoggedIn(!!(token && account));
    };

    checkAuthStatus();
    window.addEventListener('storage', checkAuthStatus);
    return () => {
      window.removeEventListener('storage', checkAuthStatus);
    };
  }, [account]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("superAdminToken");
    setAccount(null);
    setIsLoggedIn(false);
    navigate("/");
    setDrawerOpen(false);
  };

  const getDashboardRoute = () => {
    if (!account) return "/";
    if (account.toLowerCase() === SUPERADMIN_ADDRESS) return "/superadmin";
    
    const roleMap = {
      manufacturer: "/manufacturer",
      supplier: "/supplier",
      retailer: "/retailer",
    };
    return roleMap.manufacturer;
  };

  const isDashboardPage = () => {
    const dashboardRoutes = [
      '/superadmin',
      '/admin', 
      '/manufacturer',
      '/supplier',
      '/retailer',
      '/consumer'
    ];
    return dashboardRoutes.some(route => location.pathname.startsWith(route));
  };

  const shouldShowLogout = React.useMemo(() => {
    return isLoggedIn && isDashboardPage();
  }, [isLoggedIn, location.pathname]);

  const navItems = [
    { label: 'Home', to: '/', icon: <HomeIcon /> },
    { label: 'About', to: '/about', icon: <InfoIcon /> },
    { label: 'Contact', to: '/contact', icon: <ContactMailIcon /> },
  ];

  const drawerContent = (
    <Box sx={{ width: 280 }}>
      <Box sx={{ px: 3, py: 3, borderBottom: `1px solid ${theme.palette.divider}` }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Box
            component="img"
            src={logo}
            alt="Authix Logo"
            sx={{
              height: 40,
              width: 40,
              objectFit: "contain",
            }}
          />
          <Typography 
            variant="h6"
            sx={{ 
              fontWeight: 700,
              background: `linear-gradient(135deg, #ffffff 0%, #e0f2fe 100%)`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Authix
          </Typography>
        </Box>
      </Box>
      
      <List sx={{ mt: 2 }}>
        {navItems.map((item) => (
          <ListItem key={item.label} disablePadding>
            <ListItemButton 
              component={Link} 
              to={item.to}
              onClick={() => setDrawerOpen(false)}
              sx={{
                borderRadius: 2,
                mx: 1,
                my: 0.5,
                "&:hover": {
                  backgroundColor: "rgba(255, 255, 255, 0.1)",
                }
              }}
            >
              <ListItemIcon sx={{ minWidth: 48, color: 'inherit' }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 600 }} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      <Divider sx={{ my: 2 }} />

      <List>
        {isLoggedIn ? (
          <>
            <ListItem disablePadding>
              <ListItemButton 
                component={Link}
                to={getDashboardRoute()}
                onClick={() => setDrawerOpen(false)}
                sx={{
                  borderRadius: 2,
                  mx: 1,
                  backgroundColor: "rgba(255, 255, 255, 0.08)",
                  "&:hover": {
                    backgroundColor: "rgba(255, 255, 255, 0.16)",
                  }
                }}
              >
                <ListItemIcon sx={{ minWidth: 48, color: 'inherit' }}>
                  <DashboardIcon />
                </ListItemIcon>
                <ListItemText primary="Dashboard" primaryTypographyProps={{ fontWeight: 600 }} />
              </ListItemButton>
            </ListItem>
            
            {shouldShowLogout && (
              <ListItem disablePadding>
                <ListItemButton 
                  onClick={handleLogout}
                  sx={{
                    borderRadius: 2,
                    mx: 1,
                    backgroundColor: "rgba(239, 68, 68, 0.16)",
                    "&:hover": {
                      backgroundColor: "rgba(239, 68, 68, 0.24)",
                    }
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 48, color: 'inherit' }}>
                    <LogoutIcon />
                  </ListItemIcon>
                  <ListItemText primary="Logout" primaryTypographyProps={{ fontWeight: 600 }} />
                </ListItemButton>
              </ListItem>
            )}
          </>
        ) : (
          <>
            <ListItem disablePadding>
              <ListItemButton 
                component={Link} 
                to="/login"
                onClick={() => setDrawerOpen(false)}
                sx={{ borderRadius: 2, mx: 1 }}
              >
                <ListItemIcon sx={{ minWidth: 48, color: 'inherit' }}>
                  <LoginIcon />
                </ListItemIcon>
                <ListItemText primary="Login" primaryTypographyProps={{ fontWeight: 600 }} />
              </ListItemButton>
            </ListItem>
            <ListItem disablePadding>
              <ListItemButton 
                component={Link} 
                to="/register"
                onClick={() => setDrawerOpen(false)}
                sx={{ 
                  borderRadius: 2, 
                  mx: 1,
                  background: `linear-gradient(135deg, ${ACCENT_COLOR} 0%, ${SECONDARY_COLOR} 100%)`,
                }}
              >
                <ListItemIcon sx={{ minWidth: 48, color: 'white' }}>
                  <AppRegistrationIcon />
                </ListItemIcon>
                <ListItemText 
                  primary="Register" 
                  primaryTypographyProps={{ fontWeight: 700, color: 'white' }} 
                />
              </ListItemButton>
            </ListItem>
          </>
        )}
      </List>
    </Box>
  );

  return (
    <AppBar 
      position="static" 
      sx={{ 
        background: `linear-gradient(135deg, ${PRIMARY_COLOR} 0%, ${SECONDARY_COLOR} 100%)`,
        boxShadow: "0 8px 32px rgba(37, 99, 235, 0.3)",
        backdropFilter: "blur(10px)",
        borderBottom: `1px solid rgba(255, 255, 255, 0.12)`,
      }}
    >
      <Toolbar sx={{ justifyContent: "space-between", py: { xs: 1, md: 1.5 } }}>
        {/* Logo/Brand */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Box
            component="img"
            src={logo}
            alt="Authix Logo"
            sx={{
              height: { xs: 36, sm: 40, md: 44 },
              width: { xs: 36, sm: 40, md: 44 },
              objectFit: "contain",
              filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.2))",
              borderRadius: 2,
            }}
          />
          <Typography 
            variant="h5" 
            sx={{ 
              fontWeight: 800,
              background: "linear-gradient(135deg, #ffffff 0%, #e0f2fe 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              fontSize: { xs: "1.25rem", sm: "1.5rem", md: "1.75rem" },
              letterSpacing: "-0.025em",
              display: { xs: 'none', sm: 'block' }
            }}
          >
            Authix
          </Typography>
        </Box>

        {/* Desktop Navigation */}
        {!isMobile ? (
          <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
            {navItems.map((item) => (
              <Button 
                key={item.label}
                color="inherit" 
                component={Link} 
                to={item.to}
                startIcon={item.icon}
                sx={{
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  borderRadius: 3,
                  px: 2.5,
                  py: 1,
                  minWidth: 'auto',
                  height: 48,
                  whiteSpace: 'nowrap',
                  "&:hover": {
                    background: "rgba(255, 255, 255, 0.12)",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                    transform: "translateY(-1px)",
                  },
                  transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
                }}
              >
                {item.label}
              </Button>
            ))}

            {isLoggedIn ? (
              <>
                <Button
                  color="inherit"
                  component={Link}
                  to={getDashboardRoute()}
                  startIcon={<DashboardIcon />}
                  sx={{
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    borderRadius: 3,
                    px: 2.5,
                    py: 1,
                    background: "rgba(255, 255, 255, 0.12)",
                    backdropFilter: "blur(10px)",
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                    "&:hover": {
                      background: "rgba(255, 255, 255, 0.2)",
                      boxShadow: "0 6px 20px rgba(0,0,0,0.2)",
                      transform: "translateY(-2px)",
                    },
                    transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
                  }}
                >
                  Dashboard
                </Button>

                {shouldShowLogout && (
                  <Button 
                    color="inherit" 
                    onClick={handleLogout} 
                    startIcon={<LogoutIcon />}
                    sx={{
                      fontWeight: 600,
                      fontSize: '0.875rem',
                      borderRadius: 3,
                      px: 2.5,
                      py: 1,
                      background: "rgba(239, 68, 68, 0.2)",
                      border: "1px solid rgba(239, 68, 68, 0.3)",
                      color: "white",
                      "&:hover": {
                        background: "rgba(239, 68, 68, 0.3)",
                        boxShadow: "0 4px 16px rgba(239, 68, 68, 0.3)",
                        transform: "translateY(-1px)",
                      },
                      transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
                    }}
                  >
                    Logout
                  </Button>
                )}
              </>
            ) : (
              <>
                <Button 
                  color="inherit" 
                  component={Link} 
                  to="/login"
                  startIcon={<LoginIcon />}
                  sx={{
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    borderRadius: 3,
                    px: 2.5,
                    py: 1,
                    background: "rgba(255, 255, 255, 0.12)",
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                    "&:hover": {
                      background: "rgba(255, 255, 255, 0.2)",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                      transform: "translateY(-1px)",
                    },
                    transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
                  }}
                >
                  Login
                </Button>
                
                <Button 
                  color="inherit" 
                  component={Link} 
                  to="/register"
                  startIcon={<AppRegistrationIcon />}
                  sx={{
                    fontWeight: 700,
                    fontSize: '0.875rem',
                    borderRadius: 3,
                    px: 2.5,
                    py: 1,
                    background: `linear-gradient(135deg, ${ACCENT_COLOR} 0%, ${SECONDARY_COLOR} 100%)`,
                    border: "1px solid rgba(255, 255, 255, 0.3)",
                    boxShadow: "0 4px 14px rgba(6, 182, 212, 0.3)",
                    color: "white",
                    "&:hover": {
                      transform: "translateY(-2px)",
                      boxShadow: "0 8px 25px rgba(6, 182, 212, 0.4)",
                      background: `linear-gradient(135deg, ${ACCENT_COLOR} 0%, ${SECONDARY_COLOR} 100%)`,
                    },
                    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                  }}
                >
                  Register
                </Button>
              </>
            )}
          </Stack>
        ) : (
          <IconButton
            color="inherit"
            edge="start"
            onClick={() => setDrawerOpen(true)}
            sx={{ 
              borderRadius: 2,
              p: 1.5,
              "&:hover": {
                backgroundColor: "rgba(255, 255, 255, 0.12)",
              }
            }}
          >
            <MenuIcon />
          </IconButton>
        )}

        {/* Account Info - Desktop */}
        {!isMobile && isLoggedIn && account && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Chip
              label={`${account.slice(0, 6)}...${account.slice(-4)}`}
              size="small"
              sx={{
                background: "rgba(255, 255, 255, 0.12)",
                backdropFilter: "blur(10px)",
                color: "white",
                fontWeight: 600,
                fontSize: '0.75rem',
                border: "1px solid rgba(255, 255, 255, 0.3)",
                height: 32,
                "& .MuiChip-label": { px: 1.5 }
              }}
            />
            {isDashboardPage() && (
              <Chip
                label="Connected"
                size="small"
                icon={<VerifiedUserIcon />}
                sx={{
                  background: "rgba(34, 197, 94, 0.2)",
                  backdropFilter: "blur(10px)",
                  color: "#4ade80",
                  fontWeight: 600,
                  fontSize: '0.75rem',
                  border: "1px solid rgba(34, 197, 94, 0.4)",
                  height: 32,
                  "& .MuiSvgIcon-root": {
                    fontSize: '1rem'
                  }
                }}
              />
            )}
          </Box>
        )}
      </Toolbar>

      {/* Mobile Drawer */}
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        sx={{
          "& .MuiDrawer-paper": {
            background: `linear-gradient(135deg, ${PRIMARY_COLOR} 0%, ${SECONDARY_COLOR} 100%)`,
            color: "white",
          }
        }}
      >
        {drawerContent}
        {isLoggedIn && account && (
          <Box sx={{ px: 3, py: 2, borderTop: `1px solid rgba(255,255,255,0.12)` }}>
            <Typography variant="caption" sx={{ opacity: 0.8, display: 'block', mb: 1 }}>
              Connected: {account.slice(0, 6)}...{account.slice(-4)}
            </Typography>
            {isDashboardPage() && (
              <Chip
                label="Connected"
                size="small"
                color="success"
                sx={{ fontWeight: 600 }}
              />
            )}
          </Box>
        )}
      </Drawer>
    </AppBar>
  );
}
