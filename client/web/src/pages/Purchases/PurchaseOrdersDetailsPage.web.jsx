import React, { useEffect, useState, useRef } from 'react';
import {
  Box, Typography, Button, IconButton, Tabs, Tab, useTheme
} from '@mui/material';
import { Close, Edit } from '@mui/icons-material';
import axios from 'axios';
import { useNotifyBar } from '../Common/NotifyBarContext.web';
import ListSideBar from '../Common/ListSideBar.web';
import { DataGrid } from '@mui/x-data-grid';

function PurchaseOrdersDetailsPage({ goTo, selectedOrderFromMain, setSelectedOrderFromMain }) {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedCodes, setSelectedCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');
  const [orderItems, setOrderItems] = useState([]);
  const [itemsLoading, setItemsLoading] = useState(true);
  const [scrolled, setScrolled] = useState(false);

  const scrollRef = useRef();
  const theme = useTheme();
  const { showNotifyBar } = useNotifyBar();

  useEffect(() => {
    fetchOrders();
    if (selectedOrderFromMain) setSelectedOrder(selectedOrderFromMain);
  }, []);

  useEffect(() => {
    const exists = orders.some((o) => o.orderCode === selectedOrderFromMain?.orderCode);
    if (!exists && selectedOrderFromMain) fetchOrders();
  }, [selectedOrderFromMain]);

  useEffect(() => {
    if (selectedOrder?.orderCode) fetchOrderItems(selectedOrder.orderCode);
  }, [selectedOrder]);

  useEffect(() => {
    const container = scrollRef.current;
    const handleScroll = () => setScrolled(container.scrollTop > 0);
    container?.addEventListener('scroll', handleScroll);
    return () => container?.removeEventListener('scroll', handleScroll);
  }, []);

  const fetchOrders = async (callback) => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_CMS_BACKEND_URL}/api/purchase-orders/getAll`);
      setOrders(res.data);
      if (callback) callback(res.data);
    } catch (err) {
      console.error('Failed to fetch orders', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrderItems = async (orderCode) => {
    try {
      setItemsLoading(true);
      const res = await axios.get(`${import.meta.env.VITE_CMS_BACKEND_URL}/api/purchase-orders/${orderCode}/items`);
      setOrderItems(res.data);
    } catch (err) {
      console.error('Error fetching order items:', err);
      setOrderItems([]);
    } finally {
      setItemsLoading(false);
    }
  };

  const handleItemClick = (order) => {
    setSelectedOrder(order);
    setSelectedOrderFromMain(order);
    setTab('overview');
  };

  const itemColumns = [
    { field: 'itemCode', headerName: 'Item Code', flex: 1 },
    { field: 'itemName', headerName: 'Name', flex: 2 },
    { field: 'quantity', headerName: 'Qty', flex: 1 },
    { field: 'unitPrice', headerName: 'Unit Price', flex: 1 },
    { field: 'discount', headerName: 'Discount', flex: 1 },
    { field: 'total', headerName: 'Total', flex: 1 },
  ];

  const formattedRows = orderItems.map((item, i) => ({
    id: i,
    ...item,
    total: ((item.unitPrice || 0) * (item.quantity || 0) - (item.discount || 0)).toFixed(2),
  }));

  return (
    <Box display="flex" height="100%">
      {/* Sidebar */}
      <Box width={300}>
        <ListSideBar
          title="Purchase Orders"
          items={orders}
          selectedItem={selectedOrder}
          selectedCodes={selectedCodes}
          onNew={() => goTo('form')}
          onItemToggle={(order) =>
            setSelectedCodes((prev) =>
              prev.includes(order.orderCode)
                ? prev.filter((code) => code !== order.orderCode)
                : [...prev, order.orderCode]
            )
          }
          onItemClick={handleItemClick}
          getItemLabel={(order) => `${order.orderCode} - ${order.supplierName}`}
          totalCount={orders.length}
          loading={loading}
        />
      </Box>

      {/* Main Content */}
      <Box flexGrow={1} overflow="auto" ref={scrollRef} position="relative">
        {!selectedOrder ? (
          <Box display="flex" justifyContent="center" alignItems="center" height="100%">
            <Typography variant="h3" color="text.secondary">
              Select a purchase order to view details
            </Typography>
          </Box>
        ) : (
          <>
            {/* Sticky Header */}
            <Box
              position="sticky"
              top={0}
              zIndex={3}
              sx={{
                backgroundColor: 'background.paper',
                boxShadow: scrolled ? theme.shadows[3] : 'none',
                transition: 'box-shadow 0.3s ease-in-out',
              }}
            >
              <Box display="flex" justifyContent="space-between" alignItems="center" p={2}>
                <Typography variant="h5">{selectedOrder.orderCode}</Typography>
                <Box display="flex" gap={1}>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => goTo('form', selectedOrder)}
                    startIcon={<Edit />}
                  >
                    Edit
                  </Button>
                  <IconButton onClick={() => goTo('main')} size="small">
                    <Close />
                  </IconButton>
                </Box>
              </Box>
              <Tabs
                value={tab}
                onChange={(e, v) => setTab(v)}
                sx={{ pl: 2, borderBottom: '1px solid #ccc' }}
              >
                <Tab value="overview" label="Overview" />
                <Tab value="items" label="Items" />
              </Tabs>
            </Box>

            {/* Tab Content */}
            <Box p={3}>
              {tab === 'overview' && (
                <Box display="grid" gridTemplateColumns="200px 1fr" rowGap={1.5}>
                  <Typography color="text.secondary">Supplier</Typography>
                  <Typography>{selectedOrder.supplierName ?? '-'}</Typography>

                  <Typography color="text.secondary">Order Date</Typography>
                  <Typography>{new Date(selectedOrder.orderDate).toLocaleDateString('en-CA')}</Typography>

                  <Typography color="text.secondary">Status</Typography>
                  <Typography>{selectedOrder.status}</Typography>

                  <Typography color="text.secondary">Remarks</Typography>
                  <Typography>{selectedOrder.remarks || '-'}</Typography>
                </Box>
              )}

              {tab === 'items' && (
                <Box mt={2}>
                  <Typography variant="h6" gutterBottom>
                    Order Items
                  </Typography>
                  <Box sx={{ height: 300, width: '100%' }}>
                    <DataGrid
                      rows={formattedRows}
                      columns={itemColumns}
                      loading={itemsLoading}
                      pageSize={5}
                      rowsPerPageOptions={[5, 10, 25]}
                      disableSelectionOnClick
                      sx={{
                        '& .MuiDataGrid-columnHeaders': {
                          backgroundColor: '#fafafa',
                          fontWeight: 'bold',
                        },
                      }}
                      localeText={{ noRowsLabel: 'No items found.' }}
                    />
                  </Box>
                </Box>
              )}
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
}

export default PurchaseOrdersDetailsPage;
