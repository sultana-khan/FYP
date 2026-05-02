import React, { useState, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

// Components
import Navbar from "./Components/nav-bar.js";
import Footer from "./Components/Footer";
import Home from "./Components/home";
import Login from "./Components/LoginForm";
import Register from "./Components/Registration";
import ManufacturerDashboard from "./Components/ManufacturerDashboard";
import SupplierDashboard from "./Components/Supplier";
import RetailerDashboard from "./Components/Retailer";
import SuperAdminDashboard from "./Components/AdminDashboard";
import ConsumerVerification from "./Components/ConsumerVerification";
import About from "./Components/About.js";
import Contact from "./Components/Contact.js";

function App() {
  const [account, setAccount] = useState(null);
  const location = useLocation();

  // Load connected account on mount
  useEffect(() => {
    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("superAdminToken");

    if (token) {
      setAccount("0x0ef691870fe5d8972d0bb4c28067afa2c1fef75e");
    }
  }, []);

  // ❌ Do NOT show Navbar & Footer on login/register pages
  const hideLayout =
    location.pathname === "/login" || location.pathname === "/register";

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      
      {/* Navbar */}
      {!hideLayout && <Navbar account={account} setAccount={setAccount} />}

      {/* Routes */}
      <Routes>
        <Route path="/" element={<Home account={account} setAccount={setAccount} />} />
        <Route path="/login" element={<Login setAccount={setAccount} />} />
        <Route path="/register" element={<Register />} />
        <Route path="/manufacturer" element={<ManufacturerDashboard />} />
        <Route path="/supplier" element={<SupplierDashboard />} />
        <Route path="/retailer" element={<RetailerDashboard />} />
        <Route path="/superadmin" element={<SuperAdminDashboard />} />
        <Route path="/consumer/verify" element={<ConsumerVerification />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
      </Routes>

      {/* Footer */}
      {!hideLayout && <Footer />}
    </div>
  );
}

export default App;
