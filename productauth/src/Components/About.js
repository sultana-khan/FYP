import React from "react";
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Stack,
  Chip,
  useMediaQuery,
  alpha,
} from "@mui/material";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

// Icons
import ShieldIcon from "@mui/icons-material/Shield";
import TimelineIcon from "@mui/icons-material/Timeline";
import GroupsIcon from "@mui/icons-material/Groups";
import RocketLaunchIcon from "@mui/icons-material/RocketLaunch";
import VerifiedIcon from "@mui/icons-material/Verified";
import EngineeringIcon from "@mui/icons-material/Engineering";
import SecurityIcon from "@mui/icons-material/Security";
import BlockchainIcon from "@mui/icons-material/AccountBalanceWallet";
import StorageIcon from "@mui/icons-material/Storage";
import CloudQueueIcon from "@mui/icons-material/CloudQueue";

// Professional color palette (same as home page)
const PRIMARY_COLOR = "#2563eb";
const SECONDARY_COLOR = "#1e40af";
const BACKGROUND_COLOR = "rgba(255, 255, 255, 0.85)";
const TEXT_PRIMARY = "#1e293b";
const TEXT_SECONDARY = "#475569";
const BORDER_COLOR = "rgba(226, 232, 240, 0.8)";
const ACCENT_COLOR = "#06b6d4";

// Background images
const BLOCKCHAIN_BG = "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=2000&q=80";

const fadeIn = {
  hidden: { opacity: 0, y: 30 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut"
    }
  },
};

export default function AboutUs() {
  const isSmall = useMediaQuery("(max-width:900px)");

  // Team members data
  const teamMembers = [
    {
      name: "Dr. Sarah Chen",
      role: "Blockchain Architect",
      expertise: ["Solidity", "Ethereum", "Smart Contracts"],
      description: "Leading our blockchain development with 8+ years in decentralized systems",
      color: PRIMARY_COLOR
    },
    {
      name: "Marcus Rodriguez",
      role: "Full Stack Lead",
      expertise: ["React.js", "Node.js", "MongoDB"],
      description: "Architecting scalable solutions for enterprise authentication",
      color: ACCENT_COLOR
    },
    {
      name: "Priya Sharma",
      role: "Security Specialist",
      expertise: ["IPFS", "Cryptography", "Security Audits"],
      description: "Ensuring military-grade security across all system layers",
      color: "#10b981"
    },
    {
      name: "James Wilson",
      role: "Product Manager",
      expertise: ["Supply Chain", "UX Design", "Enterprise Solutions"],
      description: "Bridging technical innovation with real-world business needs",
      color: "#8b5cf6"
    }
  ];

  // Technology milestones
  const milestones = [
    {
      year: "2023",
      title: "Research & Development",
      description: "Initial concept development and blockchain architecture design",
      icon: "🔬",
      color: PRIMARY_COLOR
    },
    {
      year: "2024 Q1",
      title: "MVP Launch",
      description: "First working prototype with basic product registration and verification",
      icon: "🚀",
      color: ACCENT_COLOR
    },
    {
      year: "2024 Q2",
      title: "Enterprise Integration",
      description: "Partnerships with major manufacturers and supply chain providers",
      icon: "🏢",
      color: "#10b981"
    },
    {
      year: "2024 Q3",
      title: "Global Expansion",
      description: "Multi-language support and international compliance features",
      icon: "🌍",
      color: "#8b5cf6"
    }
  ];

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
        sx={{
          py: { xs: 8, md: 12 },
          background: "rgba(255, 255, 255, 0.7)",
          backdropFilter: "blur(10px)",
          position: "relative",
        }}
      >
        <Container maxWidth="lg" sx={{ px: { xs: 2, sm: 3, md: 4 } }}>
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeIn}
          >
            <Box sx={{ textAlign: "center", mb: 6 }}>
              <Typography
                variant="h1"
                sx={{
                  fontWeight: 800,
                  mb: 3,
                  background: `linear-gradient(135deg, ${PRIMARY_COLOR} 0%, ${ACCENT_COLOR} 100%)`,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  fontSize: { xs: "2.5rem", md: "3.5rem" },
                  lineHeight: 1.1,
                }}
              >
                About Authix
              </Typography>
              <Typography
                variant="h4"
                sx={{
                  color: TEXT_PRIMARY,
                  mb: 4,
                  fontWeight: 600,
                  lineHeight: 1.3,
                  fontSize: { xs: "1.25rem", md: "1.75rem" },
                }}
              >
                Pioneering Blockchain-Powered Product Authentication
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
                Founded at Fin-Reach Blockchain Lab, Authix represents the culmination of years of research 
                in blockchain technology, supply chain management, and product security. Our mission is to 
                eliminate counterfeiting through immutable verification systems.
              </Typography>
            </Box>
          </motion.div>
        </Container>
      </Box>

      {/* Mission & Vision Section */}
      <Box sx={{ py: { xs: 8, md: 12 } }}>
        <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 3, md: 4 } }}>
          <Grid container spacing={6} alignItems="stretch">
            <Grid item xs={12} md={6}>
              <motion.div
                initial="hidden"
                whileInView="visible"
                variants={fadeIn}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
              >
                <Card sx={{
                  background: alpha(BACKGROUND_COLOR, 0.8),
                  border: `1px solid ${alpha(BORDER_COLOR, 0.8)}`,
                  borderRadius: 3,
                  p: { xs: 3, md: 4 },
                  height: "100%",
                  backdropFilter: "blur(10px)",
                  boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)",
                }}>
                  <CardContent sx={{ textAlign: "center", p: 0 }}>
                    <Box sx={{
                      width: 80,
                      height: 80,
                      borderRadius: "50%",
                      background: `linear-gradient(135deg, ${PRIMARY_COLOR} 0%, ${alpha(PRIMARY_COLOR, 0.8)} 100%)`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      mx: "auto",
                      mb: 3,
                    }}>
                      <RocketLaunchIcon sx={{ fontSize: 36, color: "white" }} />
                    </Box>
                    <Typography
                      variant="h4"
                      sx={{
                        fontWeight: 700,
                        color: TEXT_PRIMARY,
                        mb: 3,
                        fontSize: { xs: "1.5rem", md: "2rem" }
                      }}
                    >
                      Our Mission
                    </Typography>
                    <Typography
                      sx={{
                        color: TEXT_SECONDARY,
                        fontSize: { xs: "1rem", md: "1.125rem" },
                        lineHeight: 1.7,
                        fontWeight: 500,
                      }}
                    >
                      To build trust in global commerce by providing an unbreakable link between physical products 
                      and their digital identities using blockchain technology. We empower brands to protect their 
                      intellectual property and enable consumers to verify authenticity with confidence.
                    </Typography>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>

            <Grid item xs={12} md={6}>
              <motion.div
                initial="hidden"
                whileInView="visible"
                variants={fadeIn}
                transition={{ duration: 0.8, delay: 0.2 }}
                viewport={{ once: true }}
              >
                <Card sx={{
                  background: alpha(BACKGROUND_COLOR, 0.8),
                  border: `1px solid ${alpha(BORDER_COLOR, 0.8)}`,
                  borderRadius: 3,
                  p: { xs: 3, md: 4 },
                  height: "100%",
                  backdropFilter: "blur(10px)",
                  boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)",
                }}>
                  <CardContent sx={{ textAlign: "center", p: 0 }}>
                    <Box sx={{
                      width: 80,
                      height: 80,
                      borderRadius: "50%",
                      background: `linear-gradient(135deg, ${ACCENT_COLOR} 0%, ${alpha(ACCENT_COLOR, 0.8)} 100%)`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      mx: "auto",
                      mb: 3,
                    }}>
                      <TimelineIcon sx={{ fontSize: 36, color: "white" }} />
                    </Box>
                    <Typography
                      variant="h4"
                      sx={{
                        fontWeight: 700,
                        color: TEXT_PRIMARY,
                        mb: 3,
                        fontSize: { xs: "1.5rem", md: "2rem" }
                      }}
                    >
                      Our Vision
                    </Typography>
                    <Typography
                      sx={{
                        color: TEXT_SECONDARY,
                        fontSize: { xs: "1rem", md: "1.125rem" },
                        lineHeight: 1.7,
                        fontWeight: 500,
                      }}
                    >
                      A world where every product can be instantly verified, supply chains are completely transparent, 
                      and counterfeiting is eliminated. We envision Authix becoming the global standard for product 
                      authentication across all industries.
                    </Typography>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Technology Stack Section */}
      <Box sx={{ 
        py: { xs: 8, md: 12 }, 
        background: "rgba(255, 255, 255, 0.7)",
        backdropFilter: "blur(10px)",
      }}>
        <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 3, md: 4 } }}>
          <motion.div
            initial="hidden"
            whileInView="visible"
            variants={fadeIn}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <Box sx={{ textAlign: "center", mb: { xs: 6, md: 8 } }}>
              <Typography
                variant="h2"
                sx={{
                  fontWeight: 700,
                  color: TEXT_PRIMARY,
                  mb: 3,
                  fontSize: { xs: "2rem", md: "2.5rem" }
                }}
              >
                Our Technology Foundation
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
                Built on a robust hybrid architecture that combines blockchain's immutability with 
                enterprise-grade performance for unparalleled security and scalability.
              </Typography>
            </Box>

            <Grid container spacing={4}>
              {[
                {
                  icon: BlockchainIcon,
                  title: "Ethereum Blockchain",
                  description: "Immutable smart contracts for permanent product registration and transfer records",
                  features: ["Smart Contracts", "Immutable Records", "Transparent Audit Trail"]
                },
                {
                  icon: StorageIcon,
                  title: "MongoDB Database",
                  description: "High-performance off-chain storage for rapid queries and enterprise scalability",
                  features: ["Real-time Access", "High Availability", "Auto Sync with Blockchain"]
                },
                {
                  icon: CloudQueueIcon,
                  title: "IPFS Storage",
                  description: "Decentralized file storage for product images and certificates with cryptographic verification",
                  features: ["Content Addressing", "Tamper-Evident", "Global Distribution"]
                },
                {
                  icon: SecurityIcon,
                  title: "Hybrid Security Model",
                  description: "Combining blockchain immutability with traditional security best practices",
                  features: ["Dual Verification", "Military-grade Encryption", "Regular Audits"]
                }
              ].map((tech, index) => (
                <Grid item xs={12} md={6} key={index}>
                  <motion.div
                    variants={fadeIn}
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Card sx={{
                      background: alpha(BACKGROUND_COLOR, 0.8),
                      border: `1px solid ${alpha(BORDER_COLOR, 0.8)}`,
                      borderRadius: 3,
                      p: { xs: 3, md: 4 },
                      height: "100%",
                      backdropFilter: "blur(10px)",
                      transition: "all 0.3s ease",
                      "&:hover": {
                        boxShadow: "0 15px 30px rgba(0, 0, 0, 0.15)",
                      }
                    }}>
                      <CardContent sx={{ p: 0 }}>
                        <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
                          <Box sx={{
                            width: 60,
                            height: 60,
                            borderRadius: "50%",
                            background: `linear-gradient(135deg, ${PRIMARY_COLOR} 0%, ${ACCENT_COLOR} 100%)`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            mr: 3,
                          }}>
                            <tech.icon sx={{ fontSize: 28, color: "white" }} />
                          </Box>
                          <Typography
                            variant="h5"
                            sx={{
                              fontWeight: 700,
                              color: TEXT_PRIMARY,
                              fontSize: { xs: "1.25rem", md: "1.5rem" }
                            }}
                          >
                            {tech.title}
                          </Typography>
                        </Box>
                        <Typography
                          sx={{
                            color: TEXT_SECONDARY,
                            lineHeight: 1.6,
                            mb: 3,
                            fontWeight: 500,
                          }}
                        >
                          {tech.description}
                        </Typography>
                        <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                          {tech.features.map((feature, idx) => (
                            <Chip
                              key={idx}
                              label={feature}
                              size="small"
                              sx={{
                                background: alpha(PRIMARY_COLOR, 0.1),
                                color: PRIMARY_COLOR,
                                fontWeight: 600,
                                fontSize: "0.75rem",
                                border: `1px solid ${alpha(PRIMARY_COLOR, 0.3)}`,
                              }}
                            />
                          ))}
                        </Stack>
                      </CardContent>
                    </Card>
                  </motion.div>
                </Grid>
              ))}
            </Grid>
          </motion.div>
        </Container>
      </Box>

      {/* Team Section */}
      <Box sx={{ py: { xs: 8, md: 12 } }}>
        <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 3, md: 4 } }}>
          <motion.div
            initial="hidden"
            whileInView="visible"
            variants={fadeIn}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <Box sx={{ textAlign: "center", mb: { xs: 6, md: 8 } }}>
              <Typography
                variant="h2"
                sx={{
                  fontWeight: 700,
                  color: TEXT_PRIMARY,
                  mb: 3,
                  fontSize: { xs: "2rem", md: "2.5rem" }
                }}
              >
                Meet Our Team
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
                A diverse team of blockchain experts, security specialists, and industry veterans 
                working together to build the future of product authentication.
              </Typography>
            </Box>

            <Grid container spacing={4}>
              {teamMembers.map((member, index) => (
                <Grid item xs={12} sm={6} md={3} key={index}>
                  <motion.div
                    variants={fadeIn}
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Card sx={{
                      background: alpha(BACKGROUND_COLOR, 0.8),
                      border: `1px solid ${alpha(BORDER_COLOR, 0.8)}`,
                      borderRadius: 3,
                      p: 3,
                      textAlign: "center",
                      height: "100%",
                      backdropFilter: "blur(10px)",
                      transition: "all 0.3s ease",
                      "&:hover": {
                        boxShadow: `0 15px 30px ${alpha(member.color, 0.2)}`,
                      }
                    }}>
                      <CardContent sx={{ p: 0 }}>
                        <Box sx={{
                          width: 80,
                          height: 80,
                          borderRadius: "50%",
                          background: `linear-gradient(135deg, ${member.color} 0%, ${alpha(member.color, 0.8)} 100%)`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          mx: "auto",
                          mb: 3,
                        }}>
                          <GroupsIcon sx={{ fontSize: 36, color: "white" }} />
                        </Box>
                        <Typography
                          variant="h5"
                          sx={{
                            fontWeight: 700,
                            color: TEXT_PRIMARY,
                            mb: 1,
                            fontSize: "1.25rem"
                          }}
                        >
                          {member.name}
                        </Typography>
                        <Typography
                          sx={{
                            color: member.color,
                            fontWeight: 600,
                            mb: 2,
                            fontSize: "0.9rem",
                          }}
                        >
                          {member.role}
                        </Typography>
                        <Typography
                          sx={{
                            color: TEXT_SECONDARY,
                            lineHeight: 1.5,
                            mb: 3,
                            fontSize: "0.85rem",
                            fontWeight: 500,
                          }}
                        >
                          {member.description}
                        </Typography>
                        <Stack direction="row" spacing={0.5} flexWrap="wrap" gap={0.5} justifyContent="center">
                          {member.expertise.map((skill, idx) => (
                            <Chip
                              key={idx}
                              label={skill}
                              size="small"
                              sx={{
                                background: alpha(member.color, 0.1),
                                color: member.color,
                                fontWeight: 600,
                                fontSize: "0.7rem",
                                border: `1px solid ${alpha(member.color, 0.3)}`,
                              }}
                            />
                          ))}
                        </Stack>
                      </CardContent>
                    </Card>
                  </motion.div>
                </Grid>
              ))}
            </Grid>
          </motion.div>
        </Container>
      </Box>

      {/* Timeline Section */}
      <Box sx={{ 
        py: { xs: 8, md: 12 }, 
        background: "rgba(255, 255, 255, 0.7)",
        backdropFilter: "blur(10px)",
      }}>
        <Container maxWidth="lg" sx={{ px: { xs: 2, sm: 3, md: 4 } }}>
          <motion.div
            initial="hidden"
            whileInView="visible"
            variants={fadeIn}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <Box sx={{ textAlign: "center", mb: { xs: 6, md: 8 } }}>
              <Typography
                variant="h2"
                sx={{
                  fontWeight: 700,
                  color: TEXT_PRIMARY,
                  mb: 3,
                  fontSize: { xs: "2rem", md: "2.5rem" }
                }}
              >
                Our Journey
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
                From concept to enterprise solution - our timeline of innovation and growth
              </Typography>
            </Box>

            <Box sx={{ position: "relative" }}>
              {/* Vertical Timeline Line */}
              <Box sx={{
                position: "absolute",
                left: { xs: 20, md: "50%" },
                top: 0,
                bottom: 0,
                width: 3,
                background: `linear-gradient(180deg, ${PRIMARY_COLOR} 0%, ${ACCENT_COLOR} 100%)`,
                transform: { xs: "none", md: "translateX(-50%)" },
                borderRadius: 2,
              }} />

              {/* Timeline Items */}
              <Stack spacing={4}>
                {milestones.map((milestone, index) => (
                  <motion.div
                    key={index}
                    variants={fadeIn}
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Box sx={{
                      display: "flex",
                      alignItems: "center",
                      position: "relative",
                      flexDirection: { xs: "column", md: index % 2 === 0 ? "row" : "row-reverse" },
                      textAlign: { xs: "center", md: index % 2 === 0 ? "left" : "right" },
                      gap: 3,
                    }}>
                      {/* Content Box */}
                      <Box sx={{
                        flex: 1,
                        order: { xs: 2, md: index % 2 === 0 ? 1 : 2 },
                        maxWidth: { md: "45%" },
                      }}>
                        <Card sx={{
                          background: alpha(BACKGROUND_COLOR, 0.9),
                          border: `1px solid ${alpha(BORDER_COLOR, 0.8)}`,
                          borderRadius: 3,
                          p: 3,
                          backdropFilter: "blur(10px)",
                          boxShadow: "0 8px 20px rgba(0, 0, 0, 0.1)",
                        }}>
                          <CardContent sx={{ p: 0 }}>
                            <Typography
                              variant="h5"
                              sx={{
                                fontWeight: 700,
                                color: milestone.color,
                                mb: 1,
                                fontSize: "1.25rem"
                              }}
                            >
                              {milestone.year}
                            </Typography>
                            <Typography
                              variant="h6"
                              sx={{
                                fontWeight: 600,
                                color: TEXT_PRIMARY,
                                mb: 2,
                                fontSize: "1.1rem"
                              }}
                            >
                              {milestone.title}
                            </Typography>
                            <Typography
                              sx={{
                                color: TEXT_SECONDARY,
                                lineHeight: 1.6,
                                fontWeight: 500,
                              }}
                            >
                              {milestone.description}
                            </Typography>
                          </CardContent>
                        </Card>
                      </Box>

                      {/* Timeline Dot */}
                      <Box sx={{
                        order: { xs: 1, md: 2 },
                        position: "relative",
                        zIndex: 2,
                      }}>
                        <Box sx={{
                          width: 40,
                          height: 40,
                          borderRadius: "50%",
                          background: `linear-gradient(135deg, ${milestone.color} 0%, ${alpha(milestone.color, 0.8)} 100%)`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          boxShadow: `0 4px 15px ${alpha(milestone.color, 0.3)}`,
                        }}>
                          <Typography sx={{ fontSize: "1.2rem", color: "white" }}>
                            {milestone.icon}
                          </Typography>
                        </Box>
                      </Box>

                      {/* Spacer for desktop layout */}
                      <Box sx={{
                        flex: 1,
                        order: { xs: 3, md: index % 2 === 0 ? 3 : 1 },
                        display: { xs: "none", md: "block" },
                      }} />
                    </Box>
                  </motion.div>
                ))}
              </Stack>
            </Box>
          </motion.div>
        </Container>
      </Box>

      {/* CTA Section */}
      <Box sx={{ 
        py: { xs: 8, md: 12 }, 
        background: `linear-gradient(135deg, ${alpha(PRIMARY_COLOR, 0.8)} 0%, ${alpha(SECONDARY_COLOR, 0.8)} 100%)`,
        backdropFilter: "blur(10px)",
      }}>
        <Container maxWidth="md" sx={{ textAlign: "center", px: { xs: 2, sm: 3, md: 4 } }}>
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
              Join Our Mission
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
              Be part of the movement to eliminate counterfeiting and build trust in global commerce. 
              Together, we can create a more transparent and secure future for products worldwide.
            </Typography>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={3} justifyContent="center" alignItems="center">
              <Box
                component={Link}
                to="/register"
                sx={{
                  textDecoration: "none",
                }}
              >
                <Box
                  sx={{
                    px: { xs: 4, md: 6 },
                    py: { xs: 1.5, md: 2 },
                    background: "white",
                    color: PRIMARY_COLOR,
                    fontWeight: 700,
                    borderRadius: 2,
                    fontSize: { xs: "1rem", md: "1.1rem" },
                    minWidth: { xs: "100%", sm: "200px" },
                    textAlign: "center",
                    "&:hover": {
                      background: "rgba(255,255,255,0.9)",
                      transform: "translateY(-2px)",
                      boxShadow: "0 8px 20px rgba(0,0,0,0.2)",
                    },
                    transition: "all 0.3s ease",
                  }}
                >
                  Get Started
                </Box>
              </Box>
              <Box
                component={Link}
                to="/contact"
                sx={{
                  textDecoration: "none",
                }}
              >
                <Box
                  sx={{
                    px: { xs: 4, md: 6 },
                    py: { xs: 1.5, md: 2 },
                    border: "2px solid white",
                    color: "white",
                    fontWeight: 700,
                    borderRadius: 2,
                    fontSize: { xs: "1rem", md: "1.1rem" },
                    minWidth: { xs: "100%", sm: "200px" },
                    textAlign: "center",
                    "&:hover": {
                      background: "rgba(255,255,255,0.1)",
                      borderColor: "rgba(255,255,255,0.8)",
                      transform: "translateY(-2px)",
                    },
                    transition: "all 0.3s ease",
                  }}
                >
                  Contact Us
                </Box>
              </Box>
            </Stack>
          </motion.div>
        </Container>
      </Box>
    </Box>
  );
}