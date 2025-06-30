import React, { useEffect, useState, useRef } from 'react';
import {
  Box, Typography, Button, IconButton, useTheme,
  Table, TableContainer, TableRow, TableHead, TableCell,
  TableBody, Divider, Paper, Skeleton, Grid
} from '@mui/material';
import { Close, Edit } from '@mui/icons-material';
import MailIcon from '@mui/icons-material/Mail';
import PrintIcon from '@mui/icons-material/Print';
import InboxIcon from '@mui/icons-material/MoveToInbox';
import axios from 'axios';
import ListSideBar from '../Common/ListSideBar.web';
import UploadPreviewImage from '../Common/UploadPreviewImage.web';
import YourCompositeIcon from '@mui/icons-material/Collections';
import { useNotifyBar } from '../Common/NotifyBarContext.web';
import StatusChip from '../Common/StatusChip.web';

function PurchaseOrdersDetailsPage({ goTo, selectedItemFromMain, setSelectedItemFromMain }) {
  const [items, setItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedCodes, setSelectedCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const scrollContainerRef = useRef(null);
  const theme = useTheme();
  const { showNotifyBar } = useNotifyBar();

  useEffect(() => {
    fetchItems();
    if (selectedItemFromMain) setSelectedItem(selectedItemFromMain);
  }, []);

  useEffect(() => {
    const exists = items.some(item => item.orderCode === selectedItemFromMain?.orderCode);
    if (!exists && selectedItemFromMain) fetchItems();
  }, [selectedItemFromMain]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    const handleScroll = () => setScrolled(container.scrollTop > 0);
    container?.addEventListener('scroll', handleScroll);
    return () => container?.removeEventListener('scroll', handleScroll);
  }, []);

  const fetchItems = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_CMS_BACKEND_URL}/api/orders/getAllOrders/PUR`);
      setItems(res.data);
    } catch (err) {
      console.error('Failed to fetch items', err);
    } finally {
      setLoading(false);
    }
  };

  const handleItemClick = (item) => {
    setSelectedItem(item);
    setSelectedItemFromMain(item);
  };

  const renderDetailRow = (label, value) => (
    <>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography>{value ?? '-'}</Typography>
    </>
  );

  const renderSkeleton = () => (
    <Box p={3}>
      <Skeleton variant="text" width="40%" height={40} />
      <Box mt={3}>
        <Skeleton variant="rectangular" width="100%" height={300} />
      </Box>
    </Box>
  );

  return (
    <Box display="flex" height="100%">
      {/* Sidebar */}
      <Box width={300}>
        <ListSideBar
          title="Purchase Orders"
          items={items}
          selectedItem={selectedItem}
          selectedCodes={selectedCodes}
          onNew={() => goTo('form', null, 'detail')}
          onItemToggle={(item) =>
            setSelectedCodes(prev =>
              prev.includes(item.orderCode)
                ? prev.filter(code => code !== item.orderCode)
                : [...prev, item.orderCode]
            )
          }
          onItemClick={handleItemClick}
          getItemCode={(item) => item.orderCode}
          getItemLabel={(item) => item.orderCode}
          getItemIcon={(item) =>
            item.orderCode?.toLowerCase().includes('composite') ? <YourCompositeIcon fontSize="small" /> : null
          }
          totalCount={items.length}
          loading={loading}
        />
      </Box>

      {/* Main Content */}
      <Box flexGrow={1} overflow="auto" ref={scrollContainerRef}>
        {!selectedItem ? (
          loading ? (
            renderSkeleton()
          ) : (
            <Box display="flex" justifyContent="center" alignItems="center" height="100%">
              <Box textAlign="center">
                <InboxIcon sx={{ fontSize: 80, color: 'text.disabled' }} />
                <Typography variant="h6" mt={2}>No Purchase Order selected</Typography>
                <Typography variant="body2" color="text.secondary">Choose from the left to begin.</Typography>
              </Box>
            </Box>
          )
        ) : (
          <>
            {/* Header */}
            <Box
              position="sticky"
              top={0}
              zIndex={3}
              sx={{
                background: 'linear-gradient(to bottom, #fff, #f8f8f8)',
                boxShadow: scrolled ? theme.shadows[3] : 'none',
                borderBottom: '1px solid #ddd',
              }}
            >
              <Box display="flex" justifyContent="space-between" alignItems="center" p={2}>
                <Typography variant="h5">{selectedItem.orderCode}</Typography>
                <Box display="flex" alignItems="center" gap={1}>
                  <Button variant="outlined" size="small" startIcon={<MailIcon />}>Send Mail</Button>
                  <Button variant="outlined" size="small" startIcon={<PrintIcon />}>PDF/Print</Button>
                  <Button variant="outlined" size="small" startIcon={<InboxIcon />}>Receive</Button>
                  <Button variant="outlined" size="small" startIcon={<Edit />} onClick={() => goTo('form', selectedItem, 'detail')}>Edit</Button>
                  <IconButton onClick={() => goTo('main', null)} size="small"><Close /></IconButton>
                </Box>
              </Box>
            </Box>

            {/* Body */}
            <Box p={3}>
              {/* PO Header */}
              <Typography variant="h5" fontWeight="bold" gutterBottom>Purchase Order #{selectedItem.orderCode}</Typography>
              <Typography variant="body2" color="text.secondary" mb={3}>Submitted By: {selectedItem.createdBy ?? '-'}</Typography>

              {/* Info Cards */}
              <Grid container spacing={3}>
                <Grid item xs={12} md={7} width="30%">
                  <Paper elevation={2} sx={{ p: 3 }}>
                    <Typography variant="h6" fontWeight="bold" gutterBottom>Order Info</Typography>
                    <Box display="grid" gridTemplateColumns="70% 1fr" rowGap={1.5} columnGap={2}>
                      {renderDetailRow('Order Date', new Date(selectedItem.orderDate).toLocaleDateString('en-CA'))}
                      {renderDetailRow('Expected Delivery Date', new Date(selectedItem.deliveryDate).toLocaleDateString('en-CA'))}
                      {renderDetailRow('Status', <StatusChip status={selectedItem.status} />)}
                      {renderDetailRow('Remarks', selectedItem.remarks)}
                    </Box>
                  </Paper>
                </Grid>
                <Grid item xs={12} md={5} width="30%">
                  <Paper elevation={2} sx={{ p: 3 }}>
                    <Typography variant="h6" fontWeight="bold" gutterBottom>Supplier Info</Typography>
                    <Box display="grid" gridTemplateColumns="70% 1fr" rowGap={1.5} columnGap={2}>
                      {renderDetailRow('Supplier Name', selectedItem.displayName)}
                      {renderDetailRow('Address', selectedItem.supplierContactDetails?.address1)}
                      {renderDetailRow('', selectedItem.supplierContactDetails?.address2)}
                      {renderDetailRow('', selectedItem.supplierContactDetails?.address3)}
                    </Box>
                  </Paper>
                </Grid>
              </Grid>

              {/* Item Table */}
              <Box mt={5}>
                <Typography variant="h6" fontWeight="bold" mb={2}>Order Items</Typography>
                <TableContainer sx={{ border: '1px solid #eee', borderRadius: 1 }}>
                  <Table size="small">
                    <TableHead sx={{ backgroundColor: '#fafafa' }}>
                      <TableRow>
                        <TableCell width={120}></TableCell>
                        <TableCell>Item</TableCell>
                        <TableCell>Qty</TableCell>
                        <TableCell>Unit Price</TableCell>
                        <TableCell align="right">Total (RM)</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {selectedItem.orderDetail.map((od) => (
                        <TableRow key={od.id} hover sx={{ '&:nth-of-type(odd)': { backgroundColor: '#fcfcfc' } }}>
                          <TableCell>
                            <UploadPreviewImage
                              frameWidth="100px"
                              frameHeight="100px"
                              recordId={'preview-' + od.id}
                              viewMode
                              imagePath={od.itemImage}
                            />
                          </TableCell>
                          <TableCell>{od.itemName}</TableCell>
                          <TableCell>{od.quantity}</TableCell>
                          <TableCell>{od.unitPrice}</TableCell>
                          <TableCell align="right">{(od.unitPrice * od.quantity).toFixed(2)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>

                {/* Totals */}
                <Paper elevation={0} sx={{ mt: 2, p: 2, width: '50%', ml: 'auto' }}>
                  <Box display="flex" justifyContent="space-between">
                    <Typography fontWeight="bold">Sub Total</Typography>
                    <Typography fontWeight="bold">
                      {selectedItem.orderDetail.reduce((sum, od) => sum + od.unitPrice * od.quantity, 0).toFixed(2)}
                    </Typography>
                  </Box>
                  <Box display="flex" justifyContent="space-between">
                    <Typography>Discount</Typography>
                    <Typography>
                      {selectedItem.orderDetail.reduce((sum, od) => sum + (od.unitPrice * od.quantity * (od.discount / 100)), 0).toFixed(2)}
                    </Typography>
                  </Box>
                  <Divider sx={{ my: 1 }} />
                  <Box display="flex" justifyContent="space-between">
                    <Typography fontWeight="bold">Total</Typography>
                    <Typography fontWeight="bold">
                      {selectedItem.orderDetail.reduce((sum, od) => sum + parseFloat(od.total || 0), 0).toFixed(2)}
                    </Typography>
                  </Box>
                </Paper>
              </Box>
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
}

export default PurchaseOrdersDetailsPage;
