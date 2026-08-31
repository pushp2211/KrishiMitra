import { useState } from 'react';
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  Button, 
  Stack, 
  IconButton, 
  Drawer, 
  Box, 
  List, 
  ListItem, 
  ListItemButton, 
  ListItemIcon, 
  ListItemText, 
  Divider 
} from '@mui/material';
import SpaIcon from '@mui/icons-material/Spa';
import MenuIcon from '@mui/icons-material/Menu';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import CameraAltRoundedIcon from '@mui/icons-material/CameraAltRounded';
import BarChartRoundedIcon from '@mui/icons-material/BarChartRounded';
import LoginRoundedIcon from '@mui/icons-material/LoginRounded';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth || {});
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleDrawerToggle = () => {
    setMobileOpen((prevState) => !prevState);
  };

  const handleNavigation = (id) => {
    // If user is not on the landing page, navigate home first
    if (location.pathname !== '/') {
      navigate('/');
      // Wait a split second for the DOM to render, then scroll
      setTimeout(() => {
        const element = document.getElementById(id);
        if (element) element.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      // If already home, just smooth scroll
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleMobileNavClick = (id) => {
    setMobileOpen(false);
    handleNavigation(id);
  };

  const handleMobileActionClick = (path) => {
    setMobileOpen(false);
    navigate(path);
  };

  const navItems = [
    { label: 'Home', sectionId: 'home-section', icon: <HomeRoundedIcon sx={{ color: '#2e7d32' }} /> },
    { label: 'Live Scanner', sectionId: 'demo-section', icon: <CameraAltRoundedIcon sx={{ color: '#2e7d32' }} /> },
    { label: 'Metrics', sectionId: 'metrics-section', icon: <BarChartRoundedIcon sx={{ color: '#2e7d32' }} /> },
  ];

  return (
    <>
      <AppBar 
        position="fixed" 
        sx={{ 
          background: 'rgba(255, 255, 255, 0.85)', 
          backdropFilter: 'blur(12px)',
          boxShadow: '0 4px 30px rgba(0, 0, 0, 0.05)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.3)',
          zIndex: (theme) => theme.zIndex.drawer + 1,
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', maxWidth: 'lg', width: '100%', mx: 'auto' }}>
          {/* Brand Logo */}
          <Stack 
            direction="row" 
            spacing={1} 
            alignItems="center" 
            sx={{ cursor: 'pointer' }} 
            onClick={() => handleNavigation('home-section')}
          >
            <SpaIcon sx={{ color: '#2e7d32', fontSize: 28 }} />
            <Typography 
              variant="h6" 
              sx={{ 
                fontWeight: 800, 
                background: 'linear-gradient(45deg, #1b5e20, #4caf50)', 
                WebkitBackgroundClip: 'text', 
                WebkitTextFillColor: 'transparent',
                letterSpacing: '-0.3px',
              }}
            >
              KrishiMitra AI
            </Typography>
          </Stack>

          {/* Desktop Links and Actions (hidden on mobile, visible on md and up) */}
          <Stack 
            direction="row" 
            spacing={3} 
            alignItems="center" 
            sx={{ display: { xs: 'none', md: 'flex' } }}
          >
            <Button onClick={() => handleNavigation('home-section')} sx={{ color: '#334155', fontWeight: 600 }}>Home</Button>
            <Button onClick={() => handleNavigation('demo-section')} sx={{ color: '#334155', fontWeight: 600 }}>Live Scanner</Button>
            <Button onClick={() => handleNavigation('metrics-section')} sx={{ color: '#334155', fontWeight: 600 }}>Metrics</Button>
            
            {/* Action Button: Sign In / Access App */}
            <Button 
              variant="contained" 
              onClick={() => navigate(user ? '/dashboard' : '/login')}
              sx={{ 
                backgroundColor: '#2e7d32', 
                fontWeight: 700,
                borderRadius: 3,
                px: 3,
                textTransform: 'none',
                boxShadow: '0 4px 14px rgba(46, 125, 50, 0.3)',
                '&:hover': { backgroundColor: '#1b5e20' }
              }}
            >
              {user ? 'Dashboard' : 'Sign In'}
            </Button>
          </Stack>

          {/* Mobile Hamburger Menu Button (visible on xs/sm, hidden on md and up) */}
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="end"
            onClick={handleDrawerToggle}
            sx={{ 
              display: { xs: 'flex', md: 'none' },
              color: '#2e7d32',
              backgroundColor: 'rgba(46, 125, 50, 0.08)',
              borderRadius: 2,
              p: 1,
              '&:hover': {
                backgroundColor: 'rgba(46, 125, 50, 0.15)',
              }
            }}
          >
            <MenuIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      {/* Mobile Side Bar / Drawer (Only on smartphones / mobile screens) */}
      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        slotProps={{
          backdrop: {
            sx: {
              backdropFilter: 'blur(4px)',
              backgroundColor: 'rgba(0, 0, 0, 0.25)',
            },
          },
          paper: {
            sx: {
              width: { xs: '280px', sm: '320px' },
              boxSizing: 'border-box',
              background: 'linear-gradient(180deg, #ffffff 0%, #f8faf8 100%)',
              boxShadow: '-8px 0 30px rgba(0, 0, 0, 0.12)',
              p: 2.5,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              borderRadius:2
            },
          },
        }}
      >
        <Box
          sx={{
            mt: 7
          }}
        >
          {/* Navigation Links */}
          <List sx={{ px: 0 }}>
            {navItems.map((item) => (
              <ListItem key={item.label} disablePadding sx={{ mb: 1 }}>
                <ListItemButton 
                  onClick={() => handleMobileNavClick(item.sectionId)}
                  sx={{

                    borderRadius: 2.5,
                    py: 1.25,
                    px: 2,
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      backgroundColor: 'rgba(46, 125, 50, 0.08)',
                      transform: 'translateX(4px)',
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 40 }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText 
                    primary={item.label} 
                    slotProps={{ 
                      sx:{
                        fontWeight: 600, 
                        fontSize: '0.95rem',
                        color: '#1e293b' 
                      }
                    }}
                  />
                </ListItemButton>
                
              </ListItem>
              
            ))}
            <Divider/>
          </List>
            
        </Box>

        {/* Drawer Bottom Action: Sign In / Dashboard */}
        <Box sx={{ pt: 2 }}>
          <Divider sx={{ mb: 2.5, borderColor: 'rgba(0, 0, 0, 0.06)' }} />
          <Button
            variant="contained"
            fullWidth
            onClick={() => handleMobileActionClick(user ? '/dashboard' : '/login')}
            startIcon={user ? <DashboardRoundedIcon /> : <LoginRoundedIcon />}
            sx={{
              backgroundColor: '#2e7d32',
              fontWeight: 700,
              borderRadius: 3,
              py: 1.4,
              fontSize: '0.95rem',
              textTransform: 'none',
              boxShadow: '0 4px 14px rgba(46, 125, 50, 0.35)',
              '&:hover': { backgroundColor: '#1b5e20' },
            }}
          >
            {user ? 'Go to Dashboard' : 'Sign In'}
          </Button>
        </Box>
      </Drawer>
    </>
  );
};

export default Navbar;
