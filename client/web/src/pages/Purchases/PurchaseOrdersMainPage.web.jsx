import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Button,
  CircularProgress,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import axios from 'axios';
import StatusChip from '../Common/StatusChip.web';

function PurchaseOrdersMainPage({ goTo }) {
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPurchaseOrders();
  }, []);

  const fetchPurchaseOrders = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_CMS_BACKEND_URL}/api/orders/getAllOrders/PUR`);
      setPurchaseOrders(response.data);
    } catch (error) {
      console.error('Failed to fetch purchase orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRowClick = (params, event) => {
    const isCheckbox = event.target.closest('input[type="checkbox"]');
    if (isCheckbox) return;
    goTo('detail', params.row);
  };

  const columns = [
    { field: 'orderCode', headerName: 'PO Number', flex: 1 },
    { field: 'orderDate', headerName: 'Date', flex: 1, valueFormatter: (value) => new Date(value).toLocaleDateString('en-CA'), },
    { field: 'displayName', headerName: 'Supplier Name', flex: 1, renderCell: (params) => params.row.supplierContactDetails.displayName, },
    { field: 'status', headerName: 'Status', width: 200, renderCell: (params) => <StatusChip status={params.value} /> },
    { field: 'totalAmount', headerName: 'Total Amount', flex: 1, type: 'number' },
  ];

  return (
    <Box display="flex" flexDirection="column" height="100%">
      {/* Header */}
      <Box
        px={3}
        py={2}
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        sx={{ position: 'sticky', top: 0, bgcolor: 'background.paper', zIndex: 1 }}
      >
        <Typography variant="h5" fontWeight="bold">
          Purchase Orders
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => goTo('form', null, 'main')}
        >
          New
        </Button>
      </Box>

      {/* Content */}
      <Box flex={1} overflow="auto" px={3} py={2}>
        {loading ? (
          <Box display="flex" justifyContent="center" alignItems="center" height="60vh">
            <CircularProgress />
          </Box>
        ) : (
          <DataGrid
            rows={purchaseOrders}
            columns={columns}
            getRowId={(row) => row.id}
            autoHeight
            checkboxSelection
            pageSize={25}
            rowsPerPageOptions={[25, 50, 100]}
            onRowClick={handleRowClick}
            components={{ Toolbar: GridToolbar }}
            sx={{
              '& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within': { outline: 'none' },
              '& .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within': { outline: 'none' },
            }}
          />
        )}
      </Box>
    </Box>
  );
}

export default PurchaseOrdersMainPage;
