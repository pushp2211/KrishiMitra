import { AppBar, Toolbar, Typography, Button, Box, Avatar, CircularProgress, Snackbar, Alert } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../../redux/slices/authSlice';
import SpaIcon from '@mui/icons-material/Spa';
import PersonIcon from '@mui/icons-material/Person';
import LogoutIcon from '@mui/icons-material/Logout';
import { useState } from 'react';


const DashboardNavbar = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, isLoading } = useSelector((state) => state.auth || {});
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogout = async () => {
    const resultAction = await dispatch(logoutUser());

    if (logoutUser.fulfilled.match(resultAction)) {
      navigate('/');
    } else if (logoutUser.rejected.match(resultAction)) {
      setErrorMessage(resultAction.payload || 'Logout timed out / failed.');
    }
  };

  const initial = user?.name ? user.name[0].toUpperCase() : 'U';

  return (
    <>
    <AppBar 
      position="static" 
      sx={{
        background: 'linear-gradient(135deg, #2e7d32 0%, #1b5e20 100%)',
        boxShadow: '0 4px 20px rgba(46, 125, 50, 0.15)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid rgba(46, 125, 50, 0.2)'
      }}
    >
      <Toolbar sx={{ py: 1.5 }}>
        <Box 
          sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 1.5, 
            cursor: 'pointer',
            flexGrow: 1
          }}
          onClick={() => navigate('/dashboard')}
        >
          <SpaIcon sx={{ fontSize: 28, color: '#fff' }} />
          <Typography 
            variant="h6" 
            component="div" 
            sx={{ 
              fontWeight: '800',
              fontSize: '1.25rem',
              letterSpacing: '-0.5px',
              color: '#fff'
            }}
          >
            PlantCare AI
          </Typography>
        </Box>
        
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Button
            onClick={() => navigate('/profile')}
            startIcon={
              <Avatar 
                sx={{ 
                  bgcolor: 'rgba(255, 255, 255, 0.25)',
                  border: '2px solid rgba(255, 255, 255, 0.4)',
                  width: 32,
                  height: 32,
                  fontSize: '0.875rem',
                  fontWeight: 700,
                  color: '#fff'
                }}
              >
                {initial}
              </Avatar>
            }
            sx={{
              color: '#fff',
              textTransform: 'none',
              fontWeight: 600,
              '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.1)' },
              borderRadius: 3,
              px: 1.5
            }}
          >
            Profile
          </Button>

          <Button 
            color="inherit" 
            variant="outlined"
            disabled={isLoading}
            endIcon={isLoading ? <CircularProgress size={18} color="inherit" /> : <LogoutIcon />}
            onClick={handleLogout}
            sx={{
              borderColor: 'rgba(255, 255, 255, 0.3)',
              '&:hover': {
                borderColor: 'rgba(255, 255, 255, 0.8)',
                backgroundColor: 'rgba(255, 255, 255, 0.1)'
              },
              textTransform: 'none',
              fontWeight: 600
            }}
          >
            {isLoading ? 'Logging out...' : 'Logout'}
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
        <Snackbar
        open={Boolean(errorMessage)}
        autoHideDuration={5000}
        onClose={() => setErrorMessage('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setErrorMessage('')} severity="error" variant="filled" sx={{ width: '100%' }}>
          {errorMessage}
        </Alert>
      </Snackbar>
    </>
  );
};

export default DashboardNavbar;
