import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import {
  Container,
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  MenuItem,
  Alert,
  Stack,
  CircularProgress,
} from "@mui/material";
import { motion } from "framer-motion";
import LockIcon from "@mui/icons-material/Lock";
import bg from "../assets/product1.jpg";
import veri from "../assets/sign.jpg"; // add your side image

export default function LoginForm() {
  const [form, setForm] = useState({
    email: "",
    password: "",
    role: "Consumer",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      let endpoint = "/api/auth/login";
      if (form.role === "Consumer") endpoint = "/api/consumer/login";

      const res = await axios.post(`${API_URL}${endpoint}`, {
        email: form.email,
        password: form.password,
      });

      localStorage.setItem("token", res.data.token);

      // Store user data
      if (res.data.user) {
        localStorage.setItem("user", JSON.stringify(res.data.user));
      }

      const decoded = jwtDecode(res.data.token);
      const user = res.data.user || decoded;

      console.log("LOGIN SUCCESS - User:", user);

      // SIMPLE REDIRECT
      if (user.role === "Manufacturer") {
        console.log("Redirecting to manufacturer dashboard...");
        navigate("/manufacturer");
      } else if (user.role === "SuperAdmin") {
        navigate("/superadmin");
      } else if (user.role === "Consumer") {
        navigate("/consumer/verify");
      } else if (user.role === "Supplier") {
        navigate("/supplier");
      } else if (user.role === "Retailer") {
        navigate("/retailer");
      } else {
        alert("Unknown role");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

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
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        sx={{
          position: "relative",
          zIndex: 2,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
        }}
      >
        {/* Two-column layout: form + image */}
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            alignItems: "stretch",
            width: "100%",
            maxWidth: 1000,
            gap: 10, // gap between form and image
          }}
        >
          {/* Form card (wider) */}
          <Card
            elevation={8}
            sx={{
              borderRadius: 4,
              overflow: "hidden",
              width: "100%",
              flex: { xs: "0 0 100%", md: "10 1 0" }, // form
              backgroundColor: "white",
            }}
          >
            <CardContent sx={{ p: 5 }}>
              <Stack alignItems="center" spacing={2}>
                <Box
                  component={motion.div}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.5 }}
                  sx={{
                    bgcolor: "#007BFF",
                    borderRadius: "50%",
                    p: 1.5,
                    color: "white",
                  }}
                >
                  <LockIcon fontSize="large" />
                </Box>

                <Typography variant="h5" fontWeight="bold">
                  Welcome Back
                </Typography>
                <Typography variant="body2" color="text.secondary" textAlign="center">
                  Please log in to access your dashboard
                </Typography>
              </Stack>

              <Box
                component="form"
                onSubmit={handleSubmit}
                sx={{ mt: 4, display: "flex", flexDirection: "column", gap: 2 }}
              >
                <TextField
                  name="email"
                  label="Email Address"
                  type="email"
                  variant="outlined"
                  value={form.email}
                  onChange={handleChange}
                  fullWidth
                  required
                />
                <TextField
                  name="password"
                  label="Password"
                  type="password"
                  variant="outlined"
                  value={form.password}
                  onChange={handleChange}
                  fullWidth
                  required
                />
                <TextField
                  select
                  name="role"
                  label="Select Role"
                  value={form.role}
                  onChange={handleChange}
                  fullWidth
                >
                  <MenuItem value="Consumer">Consumer</MenuItem>
                  <MenuItem value="Manufacturer">Manufacturer</MenuItem>
                  <MenuItem value="Supplier">Supplier</MenuItem>
                  <MenuItem value="Retailer">Retailer</MenuItem>
                  <MenuItem value="SuperAdmin">SuperAdmin</MenuItem>
                </TextField>

                {error && (
                  <Alert severity="error" sx={{ mt: 1 }}>
                    {error}
                  </Alert>
                )}

                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  disabled={loading}
                  sx={{
                    mt: 1,
                    borderRadius: 3,
                    textTransform: "none",
                    fontWeight: "bold",
                    py: 1.3,
                    background: "linear-gradient(90deg, #007BFF 0%, #00C6FF 100%)",
                    "&:hover": {
                      background: "linear-gradient(90deg, #0062D1 0%, #00AEEF 100%)",
                    },
                  }}
                >
                  {loading ? <CircularProgress size={24} /> : "Login"}
                </Button>

                <Typography
                  variant="body2"
                  color="text.secondary"
                  textAlign="center"
                  mt={3}
                >
                  Don't have an account?{" "}
                  <Typography
                    component="span"
                    color="primary"
                    sx={{
                      cursor: "pointer",
                      fontWeight: "bold",
                    }}
                    onClick={() => navigate("/register")}
                  >
                    Register here
                  </Typography>
                </Typography>
              </Box>
            </CardContent>
          </Card>

          {/* Image box (70% of form box size -> smaller flex) */}
          <Box
            sx={{
              display: { xs: "none", md: "flex" },
              flex: { xs: "0 0 100%", md: "7 1 0" }, // image ~70% of form flex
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
              alt="Login Illustration"
              sx={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
              }}
            />
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
