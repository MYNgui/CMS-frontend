import React from 'react';
import { Box, CircularProgress } from '@mui/material';

const LoadingSpinner = ({ loading }) => {
  if (!loading) return null; // Don't render if loading is false

  let adjustedPositionValue =  0; //sidebarIsCollapsed ? 0 : (web.sidebarConfig.SIDE_BAR_EXPANDED_WIDTH - web.sidebarConfig.SIDE_BAR_COLLAPSED_WIDTH) / 2

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        position: 'absolute',
        top: 0,
        left: adjustedPositionValue,
        width: '100%',
        backgroundColor: 'rgba(255, 255, 255, 0.7)',
        zIndex: 999,
      }}
    >
      <CircularProgress size={60} />
    </Box>
  );
};

export default LoadingSpinner;
