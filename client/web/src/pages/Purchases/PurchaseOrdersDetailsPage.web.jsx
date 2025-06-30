import React, { useEffect, useState, useMemo, useRef } from 'react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  useTheme,
  Table,
  TableContainer,
  TableRow,
  TableHead,
  TableCell,
  TableBody,
  Divider,
} from '@mui/material';
import { Close, Edit } from '@mui/icons-material';
import MailIcon from '@mui/icons-material/Mail';
import PrintIcon from '@mui/icons-material/Print';
import InboxIcon from '@mui/icons-material/MoveToInbox';
import MoreVertIcon from '@mui/icons-material/MoreVert';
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
  const headerRef = useRef(null);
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
    const handleScroll = () => {
      setScrolled(container.scrollTop > 0);
    };
    container?.addEventListener('scroll', handleScroll);
    return () => container?.removeEventListener('scroll', handleScroll);
  }, []);

  const fetchItems = async (callback) => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_CMS_BACKEND_URL}/api/orders/getAllOrders/PUR`);
      setItems(res.data);
      if (callback) callback(res.data);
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
      <Typography color="text.secondary">{label}</Typography>
      <Typography>{value ?? '-'}</Typography>
    </>
  );

  return (
    <Box display="flex" height="100%">
      {/* Sidebar */}
      <Box width={300} height="100%">
        <ListSideBar
          title="Purchase Orders"
          items={items}
          selectedItem={selectedItem}
          selectedCodes={selectedCodes}
          onNew={() => goTo('form', null, 'detail')}
          onItemToggle={(item) => {
            setSelectedCodes(prev =>
              prev.includes(item.orderCode)
                ? prev.filter(code => code !== item.orderCode)
                : [...prev, item.orderCode]
            );
          }}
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
      <Box flexGrow={1} overflow="auto" ref={scrollContainerRef} position="relative">
        {!selectedItem ? (
          <Box display="flex" justifyContent="center" alignItems="center" height="100%">
            <Typography variant="h3" color="text.secondary">Select a Purchase Order to view details</Typography>
          </Box>
        ) : (
          <>
            {/* Sticky Header */}
            <Box
              ref={headerRef}
              position="sticky"
              top={0}
              zIndex={3}
              sx={{
                backgroundColor: 'background.paper',
                transition: 'box-shadow 0.3s ease-in-out',
                boxShadow: scrolled ? theme.shadows[3] : 'none'
              }}
            >
              <Box display="flex" justifyContent="space-between" alignItems="center" p={2} gap={1}
                sx={{
                  borderTop: '1px solid #eee',
                  borderBottom: '1px solid #eee',
                  backgroundColor: '#fafafa',
                }}>
                <Typography variant="h5">{selectedItem.orderCode}</Typography>
                <Box display="flex" alignItems="center" gap={1}>
                  <Button variant="outlined" size="small" startIcon={<MailIcon />}>
                    Send Mail
                  </Button>
                  <Button variant="outlined" size="small" startIcon={<PrintIcon />}>
                    PDF/Print
                  </Button>
                  <Button variant="outlined" size="small" startIcon={<InboxIcon />}>
                    Receive
                  </Button>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => goTo('form', selectedItem, 'detail')}
                    startIcon={<Edit />}
                  >
                    Edit
                  </Button>
                  <IconButton onClick={() => goTo('main', null)} size="small">
                    <Close />
                  </IconButton>
                </Box>
              </Box>
            </Box>

            {/* Main Body */}
            <Box p={3}>
              <Box>
                <Box display="flex" flexDirection="row" justifyContent="space-between">
                  <Box>
                    <Typography variant='h5'>Purchase Order #{selectedItem.orderCode}</Typography>
                  </Box>
                  <Box>
                    Submitted By: {selectedItem.createdBy ?? ''}
                  </Box>
                </Box>

                <Box my={10} />

                <Box width="100%">
                  <Box display="flex" flexDirection="row" mx="auto" width="80%">
                    <Box display="grid" gridTemplateColumns="200px 1fr" rowGap={1.5} columnGap={5.5}>
                      {renderDetailRow('Order Date', selectedItem.orderDate ? new Date(selectedItem.orderDate).toLocaleDateString('en-CA') : '-')}
                      {renderDetailRow('Expected Delivery Date', selectedItem.deliveryDate ? new Date(selectedItem.deliveryDate).toLocaleDateString('en-CA') : '-')}
                      {renderDetailRow('Status', <StatusChip status={selectedItem.status} />)}
                      {renderDetailRow('Remarks', selectedItem.remarks)}
                    </Box>
                    <Box mx={15} />
                    <Box display="grid" gridTemplateColumns="200px 1fr" rowGap={1.5} columnGap={5.5}>
                      {renderDetailRow('Supplier Name', selectedItem.displayName)}
                      {renderDetailRow('Supplier Address', selectedItem.supplierContactDetails?.address1)}
                      {renderDetailRow('', selectedItem.supplierContactDetails?.address2)}
                      {renderDetailRow('', selectedItem.supplierContactDetails?.address3)}
                    </Box>
                  </Box>

                  <Box my={10} />

                  <Box display="flex" flexDirection="column" mx="auto" width="80%">
                    <TableContainer>
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell width="150px"></TableCell>
                            <TableCell>Items</TableCell>
                            <TableCell>Ordered</TableCell>
                            <TableCell>Unit Price</TableCell>
                            <TableCell align='right'>Total (RM)</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {selectedItem.orderDetail.map((od) => (
                            <TableRow key={od.id}>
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
                              <TableCell align='right'>{parseFloat(od.unitPrice * od.quantity).toFixed(2)}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>

                    <Box my={1} />

                    <Box display="flex" flexDirection="row" justifyContent="space-between" width="100%">
                      <Box width="50%" />
                      <Box display="flex" flexDirection="column" width="50%">
                        <Box display="flex" flexDirection="column" width="100%" p={2}>
                          <Box display="flex" flexDirection="row" justifyContent="space-between" ml="auto" width="90%">
                            <Typography variant='h6'>Sub Total</Typography>
                            <Typography variant='h6'>
                              {selectedItem.orderDetail.reduce((sum, od) => sum + parseFloat((od.unitPrice * od.quantity) || 0), 0).toFixed(2)}
                            </Typography>
                          </Box>
                          <Box display="flex" flexDirection="row" justifyContent="space-between" ml="auto" width="90%">
                            <Typography variant='caption'>Total Quantity</Typography>
                            <Typography variant='caption'>
                              {selectedItem.orderDetail.reduce((sum, od) => sum + (od.quantity || 0), 0)}
                            </Typography>
                          </Box>

                          <Box my={1} />

                          <Box display="flex" flexDirection="row" justifyContent="space-between" ml="auto" width="90%">
                            <Typography>Discount</Typography>
                            <Typography>
                              {selectedItem.orderDetail.reduce((sum, od) => sum + parseFloat((od.unitPrice * od.quantity * (od.discount / 100)) || 0), 0).toFixed(2)}
                            </Typography>
                          </Box>
                        </Box>

                        <Box my={1}>
                          <Divider />
                        </Box>

                        <Box display="flex" flexDirection="column" width="100%" p={2}>
                          <Box display="flex" flexDirection="row" justifyContent="space-between" ml="auto" width="90%">
                            <Typography variant='h5' fontWeight="bold">Total</Typography>
                            <Typography variant='h5' fontWeight="bold">
                              {selectedItem.orderDetail.reduce((sum, od) => sum + parseFloat(od.total || 0), 0).toFixed(2)}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
}

export default PurchaseOrdersDetailsPage;
