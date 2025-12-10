import React, { useEffect, useMemo, useState } from 'react';
import {
  Box, Paper, TextField, IconButton, InputAdornment,
  Typography, Button, Divider, Tooltip
} from '@mui/material';
import ShoppingCartCheckoutIcon from '@mui/icons-material/ShoppingCartCheckout';
import SearchIcon from '@mui/icons-material/Search';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import RefreshIcon from '@mui/icons-material/Refresh';
import POSProductGrid from './POSProductGrid.web';
import POSCartPanel from './POSCartPanel.web';
import POSCheckoutDialog from './POSCheckoutDialog.web';
import QRBarcodeScanner from '../../Common/QRBarcodeScanner.web';
import { useNotifyBar } from '../../Common/NotifyBarContext.web';
import axios from 'axios';

const API_URL = `${import.meta.env.VITE_CMS_BACKEND_URL}/api`;

export default function POSPage() {
  const { showNotifyBar } = useNotifyBar();

  // products
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState('');
  const [scanOpen, setScanOpen] = useState(false);

  // cart
  const [cart, setCart] = useState([]); // [{itemId, itemName, price, qty, sku}]
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  /** Fetch items */
  const fetchItems = async (keyword = '') => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/items/getAllItems`);
      let allItems = res.data || [];

      // If keyword entered, filter items locally
      if (keyword.trim() !== '') {
        allItems = allItems.filter((item) =>
          (item.itemName?.toLowerCase() || '').includes(keyword.toLowerCase()) ||
          (item.sku?.toLowerCase() || '').includes(keyword.toLowerCase())
        );
      }

      setItems(allItems);
    } catch (err) {
      console.error(err);
      showNotifyBar('Failed to load items', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  /** Handlers */
  const handleSearch = (e) => {
    e?.preventDefault?.();
    fetchItems(query);
  };

  const handleScan = (value) => {
    setScanOpen(false);
    if (!value) return;
    const found = items.find(i =>
      String(i.sku) === String(value) || String(i.barcode) === String(value)
    );
    if (found) {
      addToCart(found);
    } else {
      fetchItems(value).then(() => {
        setTimeout(() => {
          const again = items.find(i =>
            String(i.sku) === String(value) || String(i.barcode) === String(value)
          );
          if (again) addToCart(again);
          else showNotifyBar('Item not found for scanned code.', 'warning');
        }, 0);
      });
    }
  };

  const addToCart = (prod) => {
    setCart(prev => {
      const idx = prev.findIndex(p => p.itemId === prod.id || p.itemId === prod.itemId);
      if (idx > -1) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + 1 };
        return copy;
      }
      return [
        ...prev,
        {
          itemId: prod.id ?? prod.itemId,
          itemName: prod.itemName,
          price: Number(prod.sellingPrice || 0),
          qty: 1,
          sku: prod.sku
        }
      ];
    });
  };

  const removeFromCart = (itemId) =>
    setCart(prev => prev.filter(x => x.itemId !== itemId));

  const updateQty = (itemId, qty) =>
    setCart(prev =>
      prev.map(x =>
        x.itemId === itemId ? { ...x, qty: Math.max(1, qty) } : x
      )
    );

  const clearCart = () => setCart([]);

  /** Totals */
  const totals = useMemo(() => {
    const subtotal = cart.reduce((s, x) => s + x.qty * x.price, 0);
    return { subtotal, grandTotal: subtotal };
  }, [cart]);

  return (
    <Box p={2} height="100%" display="flex" flexDirection="column" gap={2}>
      {/* Main content: fixed 60% + 40% */}
      <Box display="flex" flex={1} minHeight={0} gap={2}>
        {/* Products list (60%) */}
        <Box
          flex="0 0 60%"
          display="flex"
          flexDirection="column"
          minHeight={0}
        >
          <Paper
            sx={{
              display: 'flex',
              flexDirection: 'column',
              flex: 1,
              minHeight: 0,
            }}
          >
            {/* Sticky Search Bar */}
            <Box
              sx={{
                position: 'sticky',
                top: 0,
                zIndex: 2,
                bgcolor: 'background.paper',
                p: 2,
                borderBottom: 1,
                borderColor: 'divider',
              }}
            >
              <Box component="form" onSubmit={handleSearch} display="flex" gap={1}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Search item name / SKU / barcode"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon />
                      </InputAdornment>
                    ),
                  }}
                />
                <Button variant="contained" onClick={handleSearch}>
                  Search
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<QrCodeScannerIcon />}
                  onClick={() => setScanOpen(true)}
                >
                  Scan
                </Button>
                <Tooltip title="Reload products">
                  <IconButton onClick={() => fetchItems(query)}>
                    <RefreshIcon />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>

            {/* Auto-resizing Product Grid */}
            <Box
              sx={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                p: 2,
                minHeight: 0,
              }}
            >
              <POSProductGrid
                loading={loading}
                products={items}
                onAdd={addToCart}
              />
            </Box>
          </Paper>
        </Box>

        {/* Cart (40%) */}
        <Box flex="0 0 40%" height="100%">
          <Paper
            sx={{
              p: 2,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <POSCartPanel
              items={cart}
              totals={totals}
              onQtyChange={updateQty}
              onRemove={removeFromCart}
              onClear={clearCart}
            />

            <Divider sx={{ my: 2 }} />

            {/* Checkout Button */}
            <Button
              variant="contained"
              color="primary"
              fullWidth
              startIcon={<ShoppingCartCheckoutIcon />}
              sx={{ mt: 2, py: 1.2, fontWeight: 600 }}
              onClick={() => setCheckoutOpen(true)}
              disabled={cart.length === 0}
            >
              Checkout
            </Button>
          </Paper>
        </Box>
      </Box>

      {/* Barcode Scanner Modal */}
      {scanOpen && (
        <QRBarcodeScanner
          open={scanOpen}
          onClose={() => setScanOpen(false)}
          onDetected={handleScan}
        />
      )}

      {/* Checkout Modal */}
      <POSCheckoutDialog
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        cart={cart}
        totals={totals}
        onCheckoutSuccess={() => {
          setCheckoutOpen(false);
          clearCart();
        }}
      />
    </Box>
  );
}
