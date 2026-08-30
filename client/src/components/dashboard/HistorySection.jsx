import { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import { Box, Typography, Grid, CircularProgress, Alert, Paper, Pagination, Stack } from '@mui/material';
import HistoryIcon from '@mui/icons-material/History';
import HistoryCard from './HistoryCard';
import axiosInstance from '../../api/axiosInstance';

const ITEMS_PER_PAGE = 6;

const HistorySection = ({ refreshKey = 0, onGetRemedy }) => {
  const [history, setHistory] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: ITEMS_PER_PAGE,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });
  const [stats, setStats] = useState({
    total: 0,
    healthyCount: 0,
    infectedCount: 0,
    avgConfidence: 0,
  });
  const [loading, setLoading] = useState(true);
  const [isPageChanging, setIsPageChanging] = useState(false);
  const [error, setError] = useState(null);

  const fetchHistory = useCallback(async (targetPage = 1, isInitial = false) => {
    if (isInitial) {
      setLoading(true);
    } else {
      setIsPageChanging(true);
    }
    setError(null);

    try {
      const response = await axiosInstance.get(`/diagnosis/history?page=${targetPage}&limit=${ITEMS_PER_PAGE}`, {
        withCredentials: true,
      });

      const data = response.data;
      if (data?.history && Array.isArray(data.history)) {
        setHistory(data.history);
        if (data.pagination) {
          setPagination(data.pagination);
        }
        if (data.stats) {
          setStats(data.stats);
        }
      } else if (Array.isArray(data)) {
        // Fallback for flat array response
        setHistory(data);
        setPagination({
          total: data.length,
          page: 1,
          limit: ITEMS_PER_PAGE,
          totalPages: Math.ceil(data.length / ITEMS_PER_PAGE) || 1,
          hasNextPage: false,
          hasPrevPage: false,
        });
      } else {
        setHistory([]);
      }
    } catch (err) {
      console.error('Error fetching history:', err);
      const backendMessage = err.response?.data?.message;
      setError(backendMessage || 'Failed to load diagnosis history.');
    } finally {
      setLoading(false);
      setIsPageChanging(false);
    }
  }, []);

  // When scan completes or refreshKey updates, reset to page 1
  useEffect(() => {
    setPage(1);
    fetchHistory(1, true);
  }, [refreshKey, fetchHistory]);

  const handlePageChange = (event, value) => {
    if (value === page) return;
    setPage(value);
    fetchHistory(value, false);

    const rootElement = document.getElementById('history-section-root');
    if (rootElement) {
      rootElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
        <Box sx={{ textAlign: 'center' }}>
          <CircularProgress sx={{ color: '#2e7d32', mb: 2 }} />
          <Typography color="text.secondary">Loading diagnosis history...</Typography>
        </Box>
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ borderRadius: 2, my: 3 }}>
        {error}
      </Alert>
    );
  }

  const startItem = (pagination.page - 1) * pagination.limit + 1;
  const endItem = Math.min(pagination.page * pagination.limit, pagination.total);

  return (
    <Box
      id="history-section-root"
      sx={{ mt: 5, mb: 5, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3, width: '100%', justifyContent: 'center' }}>
        <HistoryIcon sx={{ color: '#2e7d32', fontSize: 28 }} />
        <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#1b5e20' }}>
          Your Diagnosis History
        </Typography>
      </Box>

      {/* Global Stats Summary across all user history */}
      {stats.total > 0 && (
        <Grid container spacing={2} sx={{ mb: 4, display: 'flex', justifyContent: 'center', width: '100%' }}>
          <Grid item xs={12} sm={6} md={3}>
            <Paper
              sx={{
                p: 2,
                background: 'linear-gradient(135deg, rgba(46, 125, 50, 0.1) 0%, rgba(46, 125, 50, 0.05) 100%)',
                border: '1px solid rgba(46, 125, 50, 0.2)',
                borderRadius: 2,
                textAlign: 'center',
              }}
            >
              <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#2e7d32' }}>
                {stats.total}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Diagnoses
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper
              sx={{
                p: 2,
                background: 'linear-gradient(135deg, rgba(46, 125, 50, 0.1) 0%, rgba(46, 125, 50, 0.05) 100%)',
                border: '1px solid rgba(46, 125, 50, 0.2)',
                borderRadius: 2,
                textAlign: 'center',
              }}
            >
              <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#2e7d32' }}>
                {stats.healthyCount}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Healthy Plants
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper
              sx={{
                p: 2,
                background: 'linear-gradient(135deg, rgba(211, 47, 47, 0.1) 0%, rgba(211, 47, 47, 0.05) 100%)',
                border: '1px solid rgba(211, 47, 47, 0.2)',
                borderRadius: 2,
                textAlign: 'center',
              }}
            >
              <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#d32f2f' }}>
                {stats.infectedCount}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Infected Plants
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper
              sx={{
                p: 2,
                background: 'linear-gradient(135deg, rgba(46, 125, 50, 0.1) 0%, rgba(46, 125, 50, 0.05) 100%)',
                border: '1px solid rgba(46, 125, 50, 0.2)',
                borderRadius: 2,
                textAlign: 'center',
              }}
            >
              <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#2e7d32' }}>
                {stats.avgConfidence}%
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Avg Confidence
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      )}

      {/* History Cards or Empty State */}
      {history.length === 0 ? (
        <Paper
          sx={{
            p: 6,
            textAlign: 'center',
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(240, 253, 244, 0.9) 100%)',
            border: '1px solid rgba(46, 125, 50, 0.1)',
            borderRadius: 3,
            backdropFilter: 'blur(10px)',
            width: '100%',
            maxWidth: '600px',
          }}
        >
          <HistoryIcon sx={{ fontSize: 64, color: 'rgba(46, 125, 50, 0.2)', mb: 2 }} />
          <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1, color: '#666' }}>
            No Diagnoses Yet
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Upload a plant image above to get started with AI-powered disease detection!
          </Typography>
        </Paper>
      ) : (
        <Box sx={{ width: '100%', position: 'relative' }}>
          {isPageChanging && (
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                bgcolor: 'rgba(255, 255, 255, 0.6)',
                zIndex: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backdropFilter: 'blur(2px)',
                borderRadius: 3,
              }}
            >
              <CircularProgress color="success" />
            </Box>
          )}

          <Grid container spacing={3} sx={{ width: '100%', alignItems: 'stretch' }}>
            {history.map((diagnosis) => (
              <Grid item xs={12} sm={6} md={4} key={diagnosis._id} sx={{ display: 'flex', height: '100%' }}>
                <HistoryCard diagnosis={diagnosis} onGetRemedy={onGetRemedy} />
              </Grid>
            ))}
          </Grid>

          {/* Pagination Controls */}
          {pagination.totalPages > 1 && (
            <Stack
              spacing={2}
              alignItems="center"
              sx={{
                mt: 5,
                p: 3,
                bgcolor: 'rgba(255, 255, 255, 0.85)',
                backdropFilter: 'blur(8px)',
                borderRadius: 3,
                border: '1px solid rgba(46, 125, 50, 0.12)',
                boxShadow: '0 4px 20px rgba(46, 125, 50, 0.05)',
              }}
            >
              <Pagination
                count={pagination.totalPages}
                page={page}
                onChange={handlePageChange}
                variant="outlined"
                shape="rounded"
                size="large"
                color="success"
                sx={{
                  '& .MuiPaginationItem-root': {
                    fontWeight: 600,
                    borderRadius: '8px',
                    borderColor: 'rgba(46, 125, 50, 0.3)',
                    color: '#1b5e20',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      borderColor: '#2e7d32',
                      backgroundColor: 'rgba(46, 125, 50, 0.08)',
                    },
                  },
                  '& .MuiPaginationItem-root.Mui-selected': {
                    backgroundColor: '#2e7d32 !important',
                    color: '#ffffff !important',
                    borderColor: '#2e7d32 !important',
                    boxShadow: '0 2px 8px rgba(46, 125, 50, 0.25)',
                  },
                }}
              />
              <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                Showing {startItem}–{endItem} of {pagination.total} diagnoses (Page {pagination.page} of{' '}
                {pagination.totalPages})
              </Typography>
            </Stack>
          )}
        </Box>
      )}
    </Box>
  );
};

export default HistorySection;

HistorySection.propTypes = {
  refreshKey: PropTypes.number,
  onGetRemedy: PropTypes.func,
};