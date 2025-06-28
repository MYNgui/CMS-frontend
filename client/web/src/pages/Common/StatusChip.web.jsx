import React from 'react';
import { Chip } from '@mui/material';
import {
  Edit as DraftIcon,
  Lock as ClosedIcon,
  CheckCircle as OpenIcon,
  Receipt as BilledIcon,
} from '@mui/icons-material';

const statusMap = {
  DRAFT: {
    label: 'Draft',
    icon: DraftIcon,
    bgColor: '#6c757d',
  },
  PENDING_QUOTATION: {
    label: 'Pending Quotation',
    icon: BilledIcon,
    bgColor: '#FFA500',
  },
  CLOSED: {
    label: 'Closed',
    icon: ClosedIcon,
    bgColor: '#6f42c1',
  },
  OPEN: {
    label: 'Open',
    icon: OpenIcon,
    bgColor: '#198754',
  },
  BILLED: {
    label: 'Billed',
    icon: BilledIcon,
    bgColor: '#fd7e14',
  },
};

const StatusChip = ({ status }) => {
  const current = statusMap[status] || {
    label: status,
    icon: null,
    bgColor: '#6c757d',
  };

  const Icon = current.icon;

  return (
    <Chip
      icon={Icon ? <Icon fontSize="small" /> : null}
      label={current.label}
      size="small"
      sx={{
        color: '#fff',
        fontWeight: 500,
        fontSize: '13px',
        px: 0.5,
        borderRadius: '20px',
        backgroundColor: current.bgColor,
        textTransform: 'capitalize',
        '.MuiChip-icon': {
          color: '#fff',
          marginLeft: '4px',
        },
      }}
    />
  );
};

export default StatusChip;
