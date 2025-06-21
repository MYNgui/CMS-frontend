import React, { useEffect, useState, useMemo, useRef } from 'react';
import {
  Box, Typography, Button, IconButton, Tabs, Tab, useTheme
} from '@mui/material';
import { Close, Edit } from '@mui/icons-material';
import axios from 'axios';
import ListSideBar from '../../Common/ListSideBar.web';
import UploadPreviewImage from '../../Common/UploadPreviewImage.web';
import YourCompositeIcon from '@mui/icons-material/Collections';
import { DataGrid } from '@mui/x-data-grid';
import InventoryAdjustmentsFormPage from '../Adjustments/InventoryAdjustmentsFormPage.web';
import { useNotifyBar } from '../../Common/NotifyBarContext.web';

function ItemsDetailsPage({ goTo, selectedItemFromMain, setSelectedItemFromMain }) {
  const [items, setItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedCodes, setSelectedCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');
  const [adjustments, setAdjustments] = useState([]);
  const [adjustmentsLoading, setAdjustmentsLoading] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [showAdjustForm, setShowAdjustForm] = useState(false);

  const scrollContainerRef = useRef(null);
  const headerRef = useRef(null);
  const theme = useTheme();
  const { showNotifyBar } = useNotifyBar();

  useEffect(() => {
    fetchItems();
    if (selectedItemFromMain) setSelectedItem(selectedItemFromMain);
  }, []);

  useEffect(() => {
    const exists = items.some(item => item.itemCode === selectedItemFromMain?.itemCode);
    if (!exists && selectedItemFromMain) fetchItems();
  }, [selectedItemFromMain]);

  useEffect(() => {
    if (selectedItem?.itemCode) fetchAdjustments(selectedItem.itemCode);
  }, [selectedItem]);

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
      const res = await axios.get(`${import.meta.env.VITE_CMS_BACKEND_URL}/api/items/getAllItems`);
      setItems(res.data);

      if (callback) callback(res.data); // pass updated list to callback
    } catch (err) {
      console.error('Failed to fetch items', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAdjustments = async (itemCode) => {
    try {
      setAdjustmentsLoading(true);
      const res = await axios.get(`${import.meta.env.VITE_CMS_BACKEND_URL}/api/inventory/${itemCode}/adjustmentHistories`);
      setAdjustments(res.data);
    } catch (err) {
      console.error('Error fetching adjustments:', err);
      setAdjustments([]);
    } finally {
      setAdjustmentsLoading(false);
    }
  };

  const handleItemClick = (item) => {
    setSelectedItem(item);
    setSelectedItemFromMain(item);
    setTab('overview');
    setShowAdjustForm(false); // reset when item switches
  };

  const renderDetailRow = (label, value) => (
    <>
      <Typography color="text.secondary">{label}</Typography>
      <Typography>{value ?? '-'}</Typography>
    </>
  );

  const renderStockBox = (title, value) => (
    <Box sx={{
      width: 'calc(50% - 4px)', border: '1px solid #eee',
      borderRadius: 1, textAlign: 'center', py: 1
    }}>
      <Typography fontWeight="bold">{value}</Typography>
      <Typography fontSize="12px">{title}</Typography>
    </Box>
  );

  const adjustmentColumns = [
    { field: 'adjustedAt', headerName: 'Date', flex: 1, valueFormatter: (value ) => new Date(value).toLocaleDateString('en-CA') },
    { field: 'adjustmentType', headerName: 'Type', flex: 1 },
    { field: 'adjustedQuantity', headerName: 'Qty', flex: 1 },
    { field: 'reason', headerName: 'Reason', flex: 2 },
    { field: 'description', headerName: 'Desccription', flex: 2 },
    { field: 'adjustedBy', headerName: 'By', flex: 1 },
  ];

  const formattedAdjustments = useMemo(() => adjustments.map((adj, index) => ({
    id: index,
    ...adj
  })), [adjustments]);

  return (
    <Box display="flex" height="100%">

      {/* Sidebar */}
      <Box width={300} height="100%">
        <ListSideBar
          title="Items"
          items={items}
          selectedItem={selectedItem}
          selectedCodes={selectedCodes}
          onNew={() => goTo('form', null, 'detail')}
          onItemToggle={(item) => {
            setSelectedCodes(prev =>
              prev.includes(item.itemCode)
                ? prev.filter(code => code !== item.itemCode)
                : [...prev, item.itemCode]
            );
          }}
          onItemClick={handleItemClick}
          getItemLabel={(item) => item.itemName}
          getItemIcon={(item) =>
            item.itemName?.toLowerCase().includes('composite') ? <YourCompositeIcon fontSize="small" /> : null
          }
          totalCount={items.length}
          loading={loading}
        />
      </Box>

      {/* Main Content */}
      <Box flexGrow={1} overflow="auto" ref={scrollContainerRef} position="relative">
        {!selectedItem ? (
          <Box display="flex" justifyContent="center" alignItems="center" height="100%">
            <Typography variant="h3" color="text.secondary">Select an item to view details</Typography>
          </Box>
        ) : showAdjustForm ? (
          <InventoryAdjustmentsFormPage
            item={selectedItem}
            adjustmentMethod="single"
            onSuccess={() => {
              showNotifyBar({ message: "Item's inventory adjusted successfully.", type: 'success', duration: 5 });
              setShowAdjustForm(false);
              fetchAdjustments(selectedItem.itemCode);
              fetchItems((updatedList) => {
                const latest = updatedList.find(item => item.itemCode === selectedItem.itemCode);
                if (latest) setSelectedItem({ ...latest }); // force re-render
              });
            }}
            onClose={() => setShowAdjustForm(false)}
          />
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
              <Box display="flex" justifyContent="space-between" alignItems="center" p={2}>
                <Typography variant="h5">{selectedItem.itemName}</Typography>
                <Box display="flex" alignItems="center" gap={1}>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => goTo('form', selectedItem, 'detail')}
                    startIcon={<Edit />}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="contained"
                    size="small"
                    onClick={() => setShowAdjustForm(true)}
                  >
                    Adjust Stock
                  </Button>
                  <IconButton onClick={() => goTo('main', null)} size="small">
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
                <Tab value="transactions" label="Transactions" />
                <Tab value="history" label="History" />
              </Tabs>
            </Box>

            {/* Tab Content */}
            <Box p={3}>
              {tab === 'overview' && (
                <>
                  <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} gap={4}>
                    <Box flex={1}>
                      <Box display="grid" gridTemplateColumns="150px 1fr" rowGap={1.5}>
                        {renderDetailRow('Description', selectedItem.description)}
                        {renderDetailRow('SKU', selectedItem.sku)}
                        {renderDetailRow('Unit', selectedItem.unit)}
                        {renderDetailRow('Sales Tax', '-')}
                      </Box>

                      <Box mt={6}>
                        <Typography variant="h6" gutterBottom>Sales Information</Typography>
                        <Box display="grid" gridTemplateColumns="150px 1fr" rowGap={1.5}>
                          {renderDetailRow('Selling Price', `RM ${selectedItem.sellingPrice}`)}
                        </Box>
                      </Box>

                      <Box mt={6}>
                        <Typography variant="h6" gutterBottom>Purchase Information</Typography>
                        <Box display="grid" gridTemplateColumns="150px 1fr" rowGap={1.5}>
                          {renderDetailRow('Cost Price', `RM ${selectedItem.costPrice}`)}
                        </Box>
                      </Box>
                    </Box>

                    <Box minHeight="300px" borderRadius={2} display="flex" p={2} sx={{ maxWidth: 300, width: '100%' }}>
                      {selectedItem.itemImage ? (
                        <UploadPreviewImage
                          frameWidth="250px"
                          frameHeight="250px"
                          recordId={'preview-' + selectedItem.id}
                          viewMode
                          imagePath={selectedItem.itemImage}
                        />
                      ) : (
                        <Typography variant="body2" color="text.secondary">No image(s) available</Typography>
                      )}
                    </Box>

                    <Box sx={{ border: '1px solid #ccc', borderRadius: 2, p: 2, minWidth: 300 }}>
                      <Typography variant="subtitle2" fontWeight="bold" mb={1}>
                        Opening Stock: {selectedItem?.openingStock ?? '-'}
                      </Typography>
                      <Typography fontWeight="bold" mt={2}>Accounting Stock</Typography>
                      <Typography>Stock on Hand: {(selectedItem?.availableStock ?? 0) + (selectedItem?.reservedStock ?? 0)}</Typography>
                      <Typography>Reserved Stock: {selectedItem?.reservedStock ?? '-'}</Typography>
                      <Typography>Available for Sale: {selectedItem?.availableStock ?? '-'}</Typography>

                      <Box display="flex" flexWrap="wrap" gap={1} mt={2}>
                        {renderStockBox('To be Shipped', 0)}
                        {renderStockBox('To be Received', 0)}
                        {renderStockBox('Qty To be Invoiced', '')}
                        {renderStockBox('Qty To be Billed', '')}
                      </Box>

                      <Typography mt={2}><b>Reorder Point</b><br />{selectedItem?.reorderLevel ?? '-'}</Typography>
                    </Box>
                  </Box>

                  <Box mt={8}>
                    <Typography variant="h6" gutterBottom>Adjustment History</Typography>
                    <Box sx={{ height: 300, width: '100%', border: '1px solid #ccc', borderRadius: 1 }}>
                      <DataGrid
                        rows={formattedAdjustments}
                        columns={adjustmentColumns}
                        loading={adjustmentsLoading}
                        pageSize={5}
                        rowsPerPageOptions={[5, 10, 25, 100]}
                        disableSelectionOnClick
                        sx={{
                          '& .MuiDataGrid-columnHeaders': {
                            backgroundColor: '#fafafa',
                            fontWeight: 'bold'
                          },
                          border: 'none',
                        }}
                        localeText={{ noRowsLabel: 'No record found.' }}
                      />
                    </Box>
                  </Box>
                </>
              )}

              {tab === 'transactions' && (
                <Typography color="text.secondary">Transactions content goes here.</Typography>
              )}
              {tab === 'history' && (
                <Typography color="text.secondary">History content goes here.</Typography>
              )}
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
}

export default ItemsDetailsPage;
