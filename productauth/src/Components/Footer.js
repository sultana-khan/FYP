import React from "react";
import {
  Box,
  Typography,
  Stack,
  Link,
  Grid,
  IconButton,
} from "@mui/material";

// Icons
import TwitterIcon from "@mui/icons-material/Twitter";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import GitHubIcon from "@mui/icons-material/GitHub";
import YouTubeIcon from "@mui/icons-material/YouTube";

// Footer image
import manuImage from "../assets/manu.jpg";

export default function Footer() {
  const fbBlue = "#1877F2"; // Facebook blue
  const textColor = "#FFFFFF";

  return (
    <Box
      component="footer"
      sx={{
        backgroundColor: fbBlue,
        color: textColor,
        py: 8,
        px: { xs: 4, md: 12 },
      }}
    >
      <Grid container spacing={8} alignItems="flex-start">
        {/* Brand + Description */}
        <Grid item xs={12} md={4}>
          <Typography variant="h3" sx={{ fontWeight: 800, mb: 2 }}>
            Authix
          </Typography>
          <Typography
            variant="body1"
            sx={{ fontWeight: 300, lineHeight: 1.7, mb: 3 }}
          >
            Blockchain-Powered Product Authentication System.
            Protecting brands and consumers through immutable
            verification technology.
          </Typography>

          {/* Social Icons */}
          <Stack direction="row" spacing={2}>
            {[TwitterIcon, LinkedInIcon, GitHubIcon, YouTubeIcon].map(
              (Icon, i) => (
                <IconButton
                  key={i}
                  sx={{
                    color: textColor,
                    border: "1px solid white",
                    "&:hover": {
                      backgroundColor: "#0A4BFF",
                    },
                  }}
                >
                  <Icon />
                </IconButton>
              )
            )}
          </Stack>
        </Grid>

        {/* Footer Sections */}
        <FooterSection
          title="Product"
          links={["Features", "Security", "Pricing", "Demo"]}
          textColor={textColor}
        />
        <FooterSection
          title="Company"
          links={["About", "Blog", "Careers", "Contact"]}
          textColor={textColor}
        />
        <FooterSection
          title="Resources"
          links={["Documentation", "API", "Support", "Status"]}
          textColor={textColor}
        />
        <FooterSection
          title="Legal"
          links={["Privacy", "Terms", "Security", "Compliance"]}
          textColor={textColor}
        />

        {/* Right-side Image */}
        <Grid
          item
          xs={12}
          md={3}
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: { xs: "center", md: "flex-start" },
            mt: { xs: 4, md: 0 },
          }}
        >
          <Box
            component="img"
            src={manuImage}
            alt="Manufacturer Logo"
            sx={{
              width: "100%",
              maxWidth: { md: "400px", lg: "450px" },
              height: "auto",
              borderRadius: "8px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
              objectFit: "contain",
            }}
          />
        </Grid>
      </Grid>

      {/* Bottom Section */}
      <Box
        sx={{
          borderTop: "1px solid rgba(255,255,255,0.4)",
          mt: 6,
          pt: 4,
          textAlign: "center",
        }}
      >
        <Typography variant="body1" sx={{ color: textColor, mb: 1 }}>
          © 2025 <strong>Authix by Fin-Reach Blockchain Lab</strong>. All
          rights reserved.
        </Typography>
        <Typography variant="body2" sx={{ color: textColor }}>
          Built with <strong>React</strong>, <strong>Node.js</strong>,{" "}
          <strong>MongoDB</strong>, <strong>Ethereum</strong> &{" "}
          <strong>IPFS</strong>.
        </Typography>
      </Box>
    </Box>
  );
}

// Footer Section Component
function FooterSection({ title, links, textColor }) {
  return (
    <Grid item xs={6} sm={4} md={2}>
      <Typography
        variant="h6"
        sx={{ fontWeight: 700, color: textColor, mb: 2 }}
      >
        {title}
      </Typography>
      <Stack spacing={1.3}>
        {links.map((text) => (
          <Link
            key={text}
            href="#"
            underline="none"
            sx={{
              color: textColor,
              fontSize: "1rem",
              "&:hover": { textDecoration: "underline" },
            }}
          >
            {text}
          </Link>
        ))}
      </Stack>
    </Grid>
  );
}
