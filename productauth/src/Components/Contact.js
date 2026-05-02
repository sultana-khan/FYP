import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  Paper,
  Stack,
  Alert,
  Snackbar,
  useTheme,
  useMediaQuery,
  Chip,
  Divider
} from '@mui/material';
import {
  Email,
  Phone,
  LocationOn,
  Schedule,
  Send,
  Business,
  SupportAgent,
  CheckCircle,
  Facebook,
  Twitter,
  LinkedIn,
  Instagram
} from '@mui/icons-material';

// Professional color palette (matching your navbar)
const PRIMARY_COLOR = "#2563eb";
const SECONDARY_COLOR = "#1e40af";
const ACCENT_COLOR = "#06b6d4";

const ContactPage = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!formData.subject.trim()) {
      newErrors.subject = 'Subject is required';
    }
    
    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    } else if (formData.message.length < 10) {
      newErrors.message = 'Message must be at least 10 characters';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      setIsSubmitting(true);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      console.log('Form submitted:', formData);
      
      // Show success message
      setOpenSnackbar(true);
      setIsSubmitting(false);
      
      // Reset form
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: ''
      });
    }
  };

  const contactInfo = [
    {
      icon: <Email sx={{ fontSize: 28, color: 'white' }} />,
      title: 'Email Us',
      details: 'support@authix.com',
      description: 'Send us an email anytime',
      gradient: `linear-gradient(135deg, ${ACCENT_COLOR} 0%, #0891b2 100%)`
    },
    {
      icon: <Phone sx={{ fontSize: 28, color: 'white' }} />,
      title: 'Call Us',
      details: '+1 (555) 123-4567',
      description: 'Mon-Fri from 9am to 6pm',
      gradient: `linear-gradient(135deg, ${PRIMARY_COLOR} 0%, ${SECONDARY_COLOR} 100%)`
    },
    {
      icon: <LocationOn sx={{ fontSize: 28, color: 'white' }} />,
      title: 'Visit Us',
      details: '123 Tech Park, SF, CA 94105',
      description: 'Come say hello at our office',
      gradient: `linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)`
    },
    {
      icon: <SupportAgent sx={{ fontSize: 28, color: 'white' }} />,
      title: 'Live Chat',
      details: 'Available 24/7',
      description: 'Get instant support',
      gradient: `linear-gradient(135deg, #10b981 0%, #059669 100%)`
    }
  ];

  const features = [
    "24/7 Customer Support",
    "Enterprise Grade Security",
    "99.9% Uptime Guarantee",
    "Dedicated Account Manager"
  ];

  const socialLinks = [
    { icon: <Facebook />, name: 'Facebook', color: '#1877F2' },
    { icon: <Twitter />, name: 'Twitter', color: '#1DA1F2' },
    { icon: <LinkedIn />, name: 'LinkedIn', color: '#0A66C2' },
    { icon: <Instagram />, name: 'Instagram', color: '#E4405F' }
  ];

  const stats = [
    { number: '24h', label: 'Average Response Time' },
    { number: '99%', label: 'Customer Satisfaction' },
    { number: '50+', label: 'Team Members' },
    { number: '5★', label: 'Rated Service' }
  ];

  return (
    <Box sx={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 50%, #e2e8f0 100%)',
      py: { xs: 4, md: 8 }
    }}>
      <Container maxWidth="lg">
        {/* Header Section */}
        <Box textAlign="center" mb={{ xs: 6, md: 8 }}>
          <Chip 
            label="Contact Us" 
            sx={{ 
              mb: 3,
              background: `linear-gradient(135deg, ${PRIMARY_COLOR} 0%, ${ACCENT_COLOR} 100%)`,
              color: 'white',
              fontWeight: 600,
              px: 2,
              py: 1,
              fontSize: '0.9rem'
            }}
          />
          <Typography 
            variant="h1" 
            gutterBottom
            sx={{
              fontWeight: 800,
              background: `linear-gradient(135deg, ${PRIMARY_COLOR} 0%, ${ACCENT_COLOR} 100%)`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontSize: { xs: '2.5rem', sm: '3rem', md: '3.5rem' },
              lineHeight: 1.1,
              mb: 2
            }}
          >
            Let's Start a Conversation
          </Typography>
          <Typography 
            variant="h6" 
            color="text.secondary" 
            sx={{ 
              maxWidth: '600px', 
              mx: 'auto',
              fontSize: { xs: '1rem', md: '1.2rem' },
              fontWeight: 400
            }}
          >
            Ready to take your business to the next level? Our team is here to help you succeed with innovative solutions.
          </Typography>
        </Box>

        <Grid container spacing={{ xs: 4, md: 6 }}>
          {/* Contact Information */}
          <Grid item xs={12} lg={5}>
            <Box sx={{ position: isMobile ? 'static' : 'sticky', top: 100 }}>
              <Typography 
                variant="h3" 
                gutterBottom 
                sx={{ 
                  fontWeight: 700, 
                  color: SECONDARY_COLOR, 
                  mb: 4,
                  fontSize: { xs: '2rem', md: '2.25rem' }
                }}
              >
                Get in Touch
              </Typography>
              
              <Stack spacing={3} mb={4}>
                {contactInfo.map((item, index) => (
                  <Card 
                    key={index}
                    sx={{
                      border: 'none',
                      background: item.gradient,
                      color: 'white',
                      borderRadius: 3,
                      transition: 'all 0.3s ease',
                      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15)'
                      }
                    }}
                  >
                    <CardContent sx={{ p: 3 }}>
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                        <Box sx={{ 
                          p: 1.5, 
                          borderRadius: 2, 
                          background: 'rgba(255, 255, 255, 0.2)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          {item.icon}
                        </Box>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, fontSize: '1.1rem' }}>
                            {item.title}
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 600, mb: 0.5, fontSize: '1rem' }}>
                            {item.details}
                          </Typography>
                          <Typography variant="body2" sx={{ opacity: 0.9, fontSize: '0.9rem' }}>
                            {item.description}
                          </Typography>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </Stack>

              {/* Features */}
              <Paper 
                sx={{ 
                  p: 3,
                  background: 'white',
                  borderRadius: 3,
                  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                  border: '1px solid rgba(0, 0, 0, 0.05)',
                  mb: 4
                }}
              >
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: SECONDARY_COLOR, mb: 3 }}>
                  Why Choose Authix?
                </Typography>
                <Stack spacing={2}>
                  {features.map((feature, index) => (
                    <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <CheckCircle sx={{ fontSize: 20, color: ACCENT_COLOR }} />
                      <Typography variant="body2" color="text.primary" sx={{ fontWeight: 500 }}>
                        {feature}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </Paper>

              {/* Social Links */}
              <Box sx={{ textAlign: isMobile ? 'center' : 'left' }}>
                <Typography variant="body2" color="text.secondary" gutterBottom sx={{ fontWeight: 600 }}>
                  Follow us on social media
                </Typography>
                <Stack direction="row" spacing={1} justifyContent={isMobile ? 'center' : 'flex-start'}>
                  {socialLinks.map((social, index) => (
                    <Button
                      key={index}
                      sx={{
                        minWidth: 'auto',
                        width: 44,
                        height: 44,
                        borderRadius: 2,
                        background: `rgba(${parseInt(social.color.slice(1, 3), 16)}, ${parseInt(social.color.slice(3, 5), 16)}, ${parseInt(social.color.slice(5, 7), 16)}, 0.1)`,
                        color: social.color,
                        '&:hover': {
                          background: `rgba(${parseInt(social.color.slice(1, 3), 16)}, ${parseInt(social.color.slice(3, 5), 16)}, ${parseInt(social.color.slice(5, 7), 16)}, 0.2)`,
                          transform: 'translateY(-2px)'
                        },
                        transition: 'all 0.2s ease'
                      }}
                    >
                      {social.icon}
                    </Button>
                  ))}
                </Stack>
              </Box>
            </Box>
          </Grid>

          {/* Contact Form */}
          <Grid item xs={12} lg={7}>
            <Card 
              sx={{
                border: 'none',
                background: 'white',
                boxShadow: '0 8px 40px rgba(0, 0, 0, 0.12)',
                borderRadius: 3,
                overflow: 'hidden',
                mb: 4
              }}
            >
              <CardContent sx={{ p: { xs: 3, sm: 4, md: 5 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
                  <Box sx={{ 
                    p: 2, 
                    borderRadius: 2, 
                    background: `linear-gradient(135deg, ${PRIMARY_COLOR} 0%, ${ACCENT_COLOR} 100%)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Business sx={{ fontSize: 24, color: 'white' }} />
                  </Box>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: SECONDARY_COLOR, fontSize: { xs: '1.5rem', md: '2rem' } }}>
                      Send us a Message
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                      Fill out the form below and we'll get back to you within 24 hours
                    </Typography>
                  </Box>
                </Box>

                <form onSubmit={handleSubmit}>
                  <Grid container spacing={3}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Full Name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        error={!!errors.name}
                        helperText={errors.name}
                        variant="outlined"
                        placeholder="Enter your full name"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '&:hover fieldset': {
                              borderColor: PRIMARY_COLOR,
                            },
                            '&.Mui-focused fieldset': {
                              borderColor: PRIMARY_COLOR,
                              borderWidth: 2,
                            },
                          }
                        }}
                      />
                    </Grid>
                    
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Email Address"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        error={!!errors.email}
                        helperText={errors.email}
                        variant="outlined"
                        placeholder="your.email@example.com"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '&:hover fieldset': {
                              borderColor: PRIMARY_COLOR,
                            },
                            '&.Mui-focused fieldset': {
                              borderColor: PRIMARY_COLOR,
                              borderWidth: 2,
                            },
                          }
                        }}
                      />
                    </Grid>
                    
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        error={!!errors.subject}
                        helperText={errors.subject}
                        variant="outlined"
                        placeholder="What is this regarding?"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '&:hover fieldset': {
                              borderColor: PRIMARY_COLOR,
                            },
                            '&.Mui-focused fieldset': {
                              borderColor: PRIMARY_COLOR,
                              borderWidth: 2,
                            },
                          }
                        }}
                      />
                    </Grid>
                    
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Your Message"
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        error={!!errors.message}
                        helperText={errors.message}
                        multiline
                        rows={5}
                        variant="outlined"
                        placeholder="Tell us about your project or inquiry..."
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '&:hover fieldset': {
                              borderColor: PRIMARY_COLOR,
                            },
                            '&.Mui-focused fieldset': {
                              borderColor: PRIMARY_COLOR,
                              borderWidth: 2,
                            },
                          }
                        }}
                      />
                    </Grid>
                    
                    <Grid item xs={12}>
                      <Button
                        type="submit"
                        variant="contained"
                        size="large"
                        disabled={isSubmitting}
                        endIcon={isSubmitting ? null : <Send />}
                        sx={{
                          background: `linear-gradient(135deg, ${PRIMARY_COLOR} 0%, ${SECONDARY_COLOR} 100%)`,
                          borderRadius: 2,
                          py: 1.5,
                          px: 4,
                          fontSize: '1rem',
                          fontWeight: 600,
                          textTransform: 'none',
                          boxShadow: '0 4px 20px rgba(37, 99, 235, 0.3)',
                          '&:hover': {
                            transform: 'translateY(-2px)',
                            boxShadow: '0 6px 25px rgba(37, 99, 235, 0.4)',
                            background: `linear-gradient(135deg, ${SECONDARY_COLOR} 0%, ${PRIMARY_COLOR} 100%)`,
                          },
                          '&:disabled': {
                            background: '#94a3b8',
                            transform: 'none',
                            boxShadow: 'none'
                          },
                          transition: 'all 0.3s ease',
                          minWidth: 180
                        }}
                      >
                        {isSubmitting ? 'Sending...' : 'Send Message'}
                      </Button>
                    </Grid>
                  </Grid>
                </form>
              </CardContent>
            </Card>

            {/* Stats Section */}
            <Grid container spacing={2}>
              {stats.map((stat, index) => (
                <Grid item xs={6} sm={3} key={index}>
                  <Paper 
                    sx={{ 
                      p: 2, 
                      textAlign: 'center',
                      background: 'white',
                      borderRadius: 2,
                      boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
                      border: '1px solid rgba(0, 0, 0, 0.05)'
                    }}
                  >
                    <Typography 
                      variant="h5" 
                      sx={{ 
                        fontWeight: 800,
                        background: `linear-gradient(135deg, ${PRIMARY_COLOR} 0%, ${ACCENT_COLOR} 100%)`,
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        mb: 0.5
                      }}
                    >
                      {stat.number}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500, fontSize: '0.8rem' }}>
                      {stat.label}
                    </Typography>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Grid>
        </Grid>
      </Container>

      {/* Success Snackbar */}
      <Snackbar
        open={openSnackbar}
        autoHideDuration={6000}
        onClose={() => setOpenSnackbar(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setOpenSnackbar(false)} 
          severity="success" 
          sx={{ 
            width: '100%',
            borderRadius: 2,
            boxShadow: '0 4px 20px rgba(34, 197, 94, 0.3)',
            fontWeight: 500
          }}
          icon={<CheckCircle fontSize="large" />}
        >
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
            Message Sent Successfully!
          </Typography>
          <Typography variant="body2">
            Thank you for contacting us. We'll get back to you within 24 hours.
          </Typography>
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ContactPage;