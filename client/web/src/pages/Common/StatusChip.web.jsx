import React from 'react';
import { Chip } from '@mui/material';
import * as MuiIcons from '@mui/icons-material';

const StatusChip = ({ status, size = 'small' }) => {
  const Icon = status?.statusIcon && MuiIcons[status.statusIcon];

  const sizeStyles = {
    small: {
      fontSize: '13px',
      px: 0.5,
      height: 24,
    },
    medium: {
      fontSize: '14px',
      px: 1,
      height: 32,
    },
  };

  const currentSize = sizeStyles[size] || sizeStyles.small;

  return (
    <Chip
      icon={Icon ? <Icon fontSize="small" /> : null}
      label={status.statusLabel || status.statusCode}
      size={size}
      sx={{
        color: '#fff',
        fontWeight: 500,
        borderRadius: '20px',
        backgroundColor: status.colorHex || '#6c757d',
        textTransform: 'capitalize',
        '.MuiChip-icon': {
          color: '#fff',
          marginLeft: '4px',
        },
        ...currentSize,
      }}
    />
  );
};

export default StatusChip;
