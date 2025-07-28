import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Button,
  CircularProgress,
  TextField,
  Stack,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import axios from 'axios';
import StatusChip from '../Common/StatusChip.web';

const STATUS_OPTIONS = [
  { value: '', label: 'All' },
  { value: 'DRAFT', label: 'Draft' },
  { value: 'SUBMITTED', label: 'Submitted' },
  { value: 'REVISED', label: 'Revised' },
  { value: 'QUOTATION_RECEIVED', label: 'Quotation Received' },
  { value: 'PENDING_QUOTATION', label: 'Pending Quotation' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'INVOICED', label: 'Invoiced' },
  { value: 'PAID', label: 'Paid' },
  { value: 'PARTIALLY_RECEIVED', label: 'Partially Received' },
  { value: 'FULLY_RECEIVED', label: 'Fully Received' },
  { value: 'CLOSED', label: 'Closed' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

function PurchaseOrdersMainPage({ goTo }) {
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    orderCode: '',
    displayName: '',
    status: '',
  });

  useEffect(() => {
    fetchPurchaseOrders();
    fetchStatuses();
  }, []);

  const fetchPurchaseOrders = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_CMS_BACKEND_URL}/api/orders/getAllOrders/PUR`);
      setPurchaseOrders(response.data);
      setFilteredOrders(response.data);
    } catch (error) {
      console.error('Failed to fetch purchase orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStatuses = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_CMS_BACKEND_URL}/api/status/purchase_order`);
      setStatuses(response.data);
    } catch (error) {
      console.error('Failed to fetch statuses', error);
    }
  };

  const handleSearch = () => {
    const { orderCode, displayName, status } = filters;
    const filtered = purchaseOrders.filter((po) => {
      const codeMatch = po.orderCode.toLowerCase().includes(orderCode.toLowerCase());
      const supplierMatch = po.supplierContactDetails?.displayName?.toLowerCase().includes(displayName.toLowerCase());
      const statusMatch = status ? po.status === status : true;
      return codeMatch && supplierMatch && statusMatch;
    });
    setFilteredOrders(filtered);
  };

  const handleClear = () => {
    const cleared = { orderCode: '', displayName: '', status: '' };
    setFilters(cleared);
    setFilteredOrders(purchaseOrders);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const columns = [
    {
      field: 'orderCode',
      headerName: 'PO Number',
      flex: 1,
      renderCell: (params) => (
        <Box
          display="flex"
          alignItems="center"
          width="100%"
          height="100%"
        >
          <Typography
            variant="body2"
            color="primary"
            sx={{ cursor: 'pointer' }}
            onClick={(e) => {
              e.stopPropagation();
              goTo('detail', params.row);
            }}
          >
            {params.value}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'orderDate',
      headerName: 'Date',
      flex: 1,
      valueFormatter: (value) => new Date(value).toLocaleDateString('en-CA'),
    },
    {
      field: 'displayName',
      headerName: 'Supplier Name',
      flex: 1,
      renderCell: (params) => params.row.supplierContactDetails?.displayName ?? '-',
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 180,
      renderCell: (params) => (
        <StatusChip status={statuses.find(status => status.statusCode === params.value)} />
      ),
    },
    {
      field: 'totalAmount',
      headerName: 'Total Amount',
      flex: 1,
      type: 'number',
    },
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
        <Typography variant="h5" fontWeight="bold">Purchase Orders</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => goTo('form', null, 'main')}>
          New
        </Button>
      </Box>

      {/* Filters */}
      <Box px={3} pt={1}>
        <Stack direction="row" spacing={2} flexWrap="wrap" alignItems="center" mb={2}>
          <TextField
            variant="outlined"
            size="small"
            label="PO Number"
            name="orderCode"
            value={filters.orderCode}
            onChange={handleInputChange}
          />
          <TextField
            variant="outlined"
            size="small"
            label="Supplier Name"
            name="displayName"
            value={filters.displayName}
            onChange={handleInputChange}
          />
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel shrink>Status</InputLabel>
            <Select
              name="status"
              value={filters.status}
              label="Status"
              onChange={handleInputChange}
              displayEmpty
              renderValue={(selected) => {
                if (!selected) return 'All';
                //console.log(statuses);
                const match = statuses.find((s) => s.statusCode === selected);
                return match ? match.statusLabel : selected;
              }}
            >
              <MenuItem key="" value="">All</MenuItem>
              {statuses.map((status) => (
                <MenuItem key={status.statusCode} value={status.statusCode}>
                  {status.statusLabel}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Button variant="outlined" startIcon={<SearchIcon />} onClick={handleSearch}>
            Search
          </Button>
          <Button variant="text" startIcon={<ClearIcon />} onClick={handleClear}>
            Clear
          </Button>
        </Stack>
      </Box>

      {/* Table */}
      <Box flex={1} overflow="auto" px={3} pb={2}>
        {loading ? (
          <Box display="flex" justifyContent="center" alignItems="center" height="60vh">
            <CircularProgress />
          </Box>
        ) : (
          <>
            <DataGrid
              rows={filteredOrders}
              columns={columns}
              getRowId={(row) => row.id}
              autoHeight
              checkboxSelection
              pageSize={25}
              rowsPerPageOptions={[25, 50, 100]}
              components={{ Toolbar: GridToolbar }}
              sx={{
                '& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within': { outline: 'none' },
                '& .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within': { outline: 'none' },
              }}
            />
            <Box mt={2} px={1}>
              <Typography variant="body2" color="text.secondary" fontStyle="italic">
                Tip: Click on a PO Number to view details.
              </Typography>
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
}

export default PurchaseOrdersMainPage;
