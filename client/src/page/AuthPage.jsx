import { useState, useEffect } from 'react';
import { Box, Paper, TextField, Button, Typography, Stack, Checkbox, FormControlLabel, CircularProgress, Alert } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser, loginUser, clearAuthError } from '../redux/slices/authSlice.js';

const AuthPage = ({ initialMode = "login" }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { isLoading, error, user } = useSelector((state) => state.auth || {});
  const [isSignUp, setIsSignUp] = useState(initialMode === "signup");
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [verificationNotice, setVerificationNotice] = useState(
    location.state?.needsVerification
      ? {
          email: location.state?.registeredEmail || '',
          message: location.state?.message || '',
        }
      : null
  );

  useEffect(() => {
    if(user){
      navigate('/dashboard');
    }
  }, [user, navigate]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    const isSignupMode = initialMode === "signup";
    setIsSignUp(isSignupMode);

    if (isSignupMode) {
      setVerificationNotice(null);
      setFormData({ name: '', email: '', password: '' });
    } else if (location.state?.needsVerification) {
      setVerificationNotice({
        email: location.state?.registeredEmail || '',
        message: location.state?.message || '',
      });
      if (location.state?.registeredEmail) {
        setFormData((prev) => ({ ...prev, email: location.state.registeredEmail, password: '' }));
      }
    }

    dispatch(clearAuthError());
    setShowPassword(false);
  }, [initialMode, location.state, dispatch]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) {
      dispatch(clearAuthError());
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if(isSignUp){
      try {
        const registeredEmail = formData.email.trim();
        // Use .unwrap() to catch the success directly in the component
        const result = await dispatch(registerUser({
          name: formData.name,
          email: registeredEmail,
          password: formData.password,
        })).unwrap();

        if (result?.devVerificationLink) {
          window.location.href = result.devVerificationLink;
          return;
        }
        
        const successMessage = result?.message || `A verification link has been sent to your email. Please verify your email before logging in.`;

        // On success: clear password, set guidance banner, switch to login mode, and navigate
        setVerificationNotice({
          email: registeredEmail,
          message: successMessage,
        });
        setFormData({ name: '', email: registeredEmail, password: '' });
        setIsSignUp(false);
        navigate('/login', {
          state: {
            registeredEmail,
            message: successMessage,
            needsVerification: true,
          },
          replace: true,
        });
        
      } catch (err) {
        console.error("Signup failed", err);
      }
    }
    else {
      try {
        await dispatch(loginUser({
          email: formData.email,
          password: formData.password,
        })).unwrap();

        navigate('/dashboard');
      } catch (err) {
        console.error("Login failed:", err);
      }
    }
  };

  return (
    <Box 
      sx={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        p: 2,
        background: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)',
        position: 'relative'
      }}
    >
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate('/')}
        sx={{ position: 'absolute', top: 24, left: 24, color: '#2e7d32', fontWeight: 700 }}
      >
        Back to Home
      </Button>

      <Paper 
        elevation={0}
        sx={{ 
          maxWidth: 440, 
          width: '100%', 
          p: { xs: 3, sm: 4 }, 
          borderRadius: 6,
          backgroundColor: 'rgba(255, 255, 255, 0.85)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(255, 255, 255, 0.5)',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.05)',
          textAlign: 'center'
        }}
      >
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, color: '#1e293b' }}>
          {isSignUp ? "Create Account" : "Welcome Back"}
        </Typography>
        <Typography variant="body2" sx={{ color: '#64748b', mb: 3 }}>
          {isSignUp ? "Join us to save your crop history updates" : "Access your local plant remedy tracking dashboard"}
        </Typography>

        {/* Verification Guidance Banner */}
        {!isSignUp && verificationNotice && (
          <Alert
            severity="success"
            icon={<MarkEmailReadOutlinedIcon sx={{ fontSize: 24, color: '#2e7d32' }} />}
            onClose={() => setVerificationNotice(null)}
            sx={{
              mb: 3,
              textAlign: 'left',
              borderRadius: 3,
              backgroundColor: 'rgba(46, 125, 50, 0.08)',
              border: '1px solid rgba(46, 125, 50, 0.25)',
              color: '#1b5e20',
              '& .MuiAlert-message': {
                width: '100%',
              },
            }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1b5e20', mb: 0.5 }}>
              Verification Email Sent!
            </Typography>
            <Typography variant="body2" sx={{ color: '#2e7d32', lineHeight: 1.5, fontSize: '0.875rem' }}>
              We have sent a verification link to{' '}
              {verificationNotice.email ? <strong>{verificationNotice.email}</strong> : 'your email address'}.
              Please check your inbox (and spam folder) and click the verification link before signing in.
            </Typography>
          </Alert>
        )}

        {/* Redux Errors Alert */}
        {error && (
          <Alert
            severity={error.toLowerCase().includes('verify') ? 'warning' : 'error'}
            onClose={() => dispatch(clearAuthError())}
            sx={{
              mb: 3,
              textAlign: 'left',
              borderRadius: 3,
              ...(error.toLowerCase().includes('verify')
                ? {
                    backgroundColor: 'rgba(237, 108, 2, 0.08)',
                    border: '1px solid rgba(237, 108, 2, 0.3)',
                    color: '#b45309',
                  }
                : {}),
            }}
          >
            <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.875rem' }}>
              {error}
            </Typography>
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <Stack spacing={2.5}>
            {isSignUp && (
              <TextField
                label="Full Name"
                name="name"
                autoComplete="name"
                variant="outlined"
                fullWidth
                required
                value={formData.name}
                onChange={handleChange}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
              />
            )}
            
            <TextField
              label="Email Address"
              name="email"
              type="email"
              autoComplete="email"
              variant="outlined"
              fullWidth
              required
              value={formData.email}
              onChange={handleChange}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
            />
            
            <TextField
              label="Password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              variant="outlined"
              fullWidth
              required
              value={formData.password}
              onChange={handleChange}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
            />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: -1.5 }}>
              <FormControlLabel
                control={
                  <Checkbox 
                    checked={showPassword} 
                    onChange={(e) => setShowPassword(e.target.checked)} 
                    sx={{
                      color: '#2e7d32',
                      '&.Mui-checked': { color: '#2e7d32' },
                    }}
                  />
                }
                label={<Typography variant="body2" sx={{ color: '#64748b' }}>Show Password</Typography>}
              />

              {!isSignUp && (
                <Typography 
                  variant="body2" 
                  onClick={() => navigate('/forgot-password')}
                  sx={{ 
                    color: '#2e7d32', 
                    fontWeight: 600, 
                    cursor: 'pointer',
                    '&:hover': { textDecoration: 'underline' }
                  }}
                >
                  Forgot Password?
                </Typography>
              )}
            </Box>

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={isLoading}
              sx={{
                backgroundColor: '#2e7d32',
                py: 1.5,
                borderRadius: 3,
                fontWeight: 700,
                fontSize: '1rem',
                textTransform: 'none',
                boxShadow: '0 4px 14px rgba(46, 125, 50, 0.3)',
                '&:hover': { backgroundColor: '#1b5e20' }
              }}
            >
              {isLoading ? <CircularProgress size={24} color="inherit" /> : (isSignUp ? "Sign Up" : "Sign In")}
            </Button>
          </Stack>
        </form>

        <Typography variant="body2" sx={{ color: '#64748b', mt: 4 }}>
          {isSignUp ? "Already have an account? " : "New to KrishiMitra? "}
          <span 
            onClick={() => {
              dispatch(clearAuthError());
              setVerificationNotice(null);
              setFormData({ name: '', email: '', password: '' });
              setIsSignUp(!isSignUp);
              navigate(isSignUp ? '/login' : '/signup');
            }} 
            style={{ color: '#2e7d32', fontWeight: 700, cursor: 'pointer', textDecoration: 'underline' }}
          >
            {isSignUp ? "Sign In" : "Create one"}
          </span>
        </Typography>
      </Paper>
    </Box>
  );
};

export default AuthPage;
