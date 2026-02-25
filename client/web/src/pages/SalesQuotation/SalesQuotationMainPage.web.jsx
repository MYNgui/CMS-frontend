import React, { useState } from 'react';
import { DataGrid } from '@mui/x-data-grid';
import {
  Box,
  Typography,
  Button,
  Paper,
  LinearProgress,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { salesQuotationList } from './sqMockData';

const FLOW = ['DRAFT', 'SENT', 'ACCEPTED', 'CLOSED'];

const progress = (status) =>
  ((FLOW.indexOf(status) + 1) / FLOW.length) * 100;

function SalesQuotationMainPage({ goTo }) {
  const [rows] = useState(salesQuotationList);

  const columns = [
    { field: 'sqCode', headerName: 'SQ Code', width: 150 },
    { field: 'quotationDate', headerName: 'Date', width: 130 },
    {
      field: 'customerName',
      headerName: 'Customer',
      flex: 1,
    },
    {
      field: 'status',
      headerName: 'Progress',
      width: 200,
      renderCell: (p) => (
        <Box width="100%">
          <LinearProgress
            variant="determinate"
            value={progress(p.value)}
            sx={{ height: 6, mb: 0.5 }}
          />
          <Typography variant="caption">{p.value}</Typography>
        </Box>
      ),
    },
    {
      field: 'actions',
      headerName: '',
      width: 140,
      renderCell: (p) => (
        <Button
          variant="contained"
          size="small"
          onClick={() => goTo('detail', p.row)}
        >
          Details
        </Button>
      ),
    },
  ];

  return (
    <Box p={2}>
      <Box display="flex" justifyContent="space-between" mb={2}>
        <Typography variant="h6" fontWeight={600}>
          Sales Quotation
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => goTo('form', null, 'main')}
        >
          New Quotation
        </Button>
      </Box>

      <Paper>
        <DataGrid
          rows={rows}
          columns={columns}
          autoHeight
          disableRowSelectionOnClick
          sx={{
            '& .MuiDataGrid-cell:focus': { outline: 'none' },
            '& .MuiDataGrid-cell:focus-within': { outline: 'none' },
          }}
        />
      </Paper>
    </Box>
  );
}

export default SalesQuotationMainPage;
