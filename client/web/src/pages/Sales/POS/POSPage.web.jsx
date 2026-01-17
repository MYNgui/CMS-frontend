import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useNavigate } from "react-router-dom";
import {
  Box, Paper, TextField, IconButton, InputAdornment,
  Button, Divider, Tooltip, Typography
} from '@mui/material';
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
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
import { io } from 'socket.io-client';

const API_URL = `${import.meta.env.VITE_CMS_BACKEND_URL}/api`;
const socket = io(import.meta.env.VITE_CMS_BACKEND_URL);

const SUCCESS_GREEN = "#2ECC71";

export default function POSPage() {
  const { showNotifyBar } = useNotifyBar();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState('');
  const [scanOpen, setScanOpen] = useState(false);
  const [cart, setCart] = useState([]);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutSummary, setCheckoutSummary] = useState(null);

  /* =========================
     FETCH ITEMS
  ========================= */
  const fetchItems = useCallback(async (keyword = '') => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/items/getAllItems`);
      let data = res.data || [];

      if (keyword.trim()) {
        const q = keyword.toLowerCase();
        data = data.filter(i =>
          i.itemName?.toLowerCase().includes(q) ||
          i.sku?.toLowerCase().includes(q)
        );
      }
      setItems(data);
    } catch {
      showNotifyBar('Failed to load items', 'error');
    } finally {
      setLoading(false);
    }
  }, [showNotifyBar]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  /* =========================
     CART LOGIC
  ========================= */
  const addToCart = (prod) => {
    setCart(prev => {
      const found = prev.find(p => p.itemCode === prod.itemCode);
      if (found) {
        return prev.map(p =>
          p.itemCode === prod.itemCode
            ? { ...p, quantity: p.quantity + 1, itemsubtotal: (p.quantity + 1) * Number(prod.sellingPrice) }
            : p
        );
      }
      return [
        ...prev,
        {
          itemId: prod.id,
          itemCode: prod.itemCode,
          itemName: prod.itemName,
          price: Number(prod.sellingPrice || 0),
          quantity: 1,
          sku: prod.sku,
          itemsubtotal: Number(prod.sellingPrice || 0),
        }
      ];
    });
  };

  const removeFromCart = (itemId) =>
    setCart(prev => prev.filter(i => i.itemId !== itemId));

  const updateQuantity = (itemId, qty) =>
    setCart(prev =>
      prev.map(i =>
        i.itemId === itemId
          ? { ...i, quantity: Math.max(1, qty), itemsubtotal: Math.max(1, qty) * i.price }
          : i
      )
    );

  const clearCart = () => {
    setCart([]);
    socket.emit("POS_CLEAR_CART");
  };

  /* =========================
     TOTALS
  ========================= */
  const totals = useMemo(() => {
    return cart.reduce((sum, i) => sum + i.quantity * i.price, 0);
  }, [cart]);

  /* =========================
     CUSTOMER DISPLAY SYNC
  ========================= */
  useEffect(() => {
    if (!cart.length) {
      socket.emit("POS_CLEAR_CART");
      return;
    }

    socket.emit("POS_DISPLAY_UPDATE", {
      items: cart,
      total: totals,
    });
  }, [cart, totals]);

  /* =========================
     BARCODE SCAN
  ========================= */
  const handleScan = (value) => {
    setScanOpen(false);
    if (!value) return;

    const found = items.find(i =>
      String(i.sku) === String(value) ||
      String(i.barcode) === String(value)
    );

    found
      ? addToCart(found)
      : showNotifyBar('Item not found', 'warning');
  };

  /* =========================
     CHECKOUT SUCCESS HANDLER
  ========================= */
  const handleCheckoutSuccess = ({ orderCode, invoiceCode, paidAmount, changeAmount }) => {
    // Notify customer display
    socket.emit("POS_DISPLAY_STATE", {
      mode: "CHECKOUT",
      data: { total: totals, paid: paidAmount, change: changeAmount }
    });

    // Show staff overlay
    setCheckoutSummary({ orderCode, invoiceCode, paidAmount, changeAmount, total: totals });

    // Clear cart
    // setCart([]);
  };

  /* =========================
     RENDER
  ========================= */
  return (
    <Box p={2} height="100%" display="flex" flexDirection="column" gap={2}>
      <Box display="flex" flex={1} minHeight={0} gap={2}>
        {/* PRODUCTS */}
        <Box flex="0 0 60%" display="flex" flexDirection="column">
          <Paper sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ p: 2, borderBottom: 1 }}>
              <Box display="flex" gap={1}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Search item / SKU"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  InputProps={{ startAdornment: (<InputAdornment position="start"><SearchIcon /></InputAdornment>) }}
                />
                <Button onClick={() => fetchItems(query)} variant="contained">Search</Button>
                <Button variant="outlined" startIcon={<QrCodeScannerIcon />} onClick={() => setScanOpen(true)}>Scan</Button>
                <Tooltip title="Reload">
                  <IconButton onClick={() => fetchItems()}><RefreshIcon /></IconButton>
                </Tooltip>
              </Box>
            </Box>

            <Box sx={{ flex: 1, p: 2 }}>
              <POSProductGrid loading={loading} products={items} onAdd={addToCart} />
            </Box>
          </Paper>
        </Box>

        {/* CART */}
        <Box flex="0 0 40%">
          <Paper sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
            <POSCartPanel
              items={cart}
              totals={totals}
              onQuantityChange={updateQuantity}
              onRemove={removeFromCart}
              onClear={clearCart}
            />

            <Divider sx={{ my: 2 }} />

            <Button
              fullWidth
              variant="contained"
              startIcon={<ShoppingCartCheckoutIcon />}
              disabled={!cart.length}
              onClick={() => setCheckoutOpen(true)}
            >
              Checkout
            </Button>
          </Paper>
        </Box>
      </Box>

      {/* SCANNER */}
      {scanOpen && <QRBarcodeScanner open={scanOpen} onClose={() => setScanOpen(false)} onDetected={handleScan} />}

      {/* CHECKOUT DIALOG */}
      <POSCheckoutDialog
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        cart={cart}
        totals={totals}
        onCheckoutSuccess={handleCheckoutSuccess}
      />

      {/* STAFF OVERLAY AFTER CHECKOUT */}
      {checkoutSummary && (
        <Box
          position="fixed"
          top={0}
          left={0}
          width="100%"
          height="100%"
          bgcolor="rgba(0,0,0,0.8)"
          display="flex"
          justifyContent="center"
          alignItems="center"
          zIndex={9999}
        >
          <Paper sx={{ p: 4, width: 400 }}>
            {/* ICON */}
            <Box display="flex" justifyContent="center" mb={2}>
              <CheckCircleIcon
                sx={{
                  fontSize: "5rem",
                  color: SUCCESS_GREEN,
                }}
              />
            </Box>
        
            <Typography variant="h4" fontWeight="bold" mb={3} textAlign="center">
              PAYMENT SUCCESS
            </Typography>
        
            {/* Grid container for totals */}
            <Box display="grid" gridTemplateColumns="1fr 40px 100px" rowGap={1} mb={3}>
              {/* Total */}
              <Typography sx={{ fontSize: '1.5rem' }}>Total:</Typography>
              <Typography textAlign="center" fontWeight="bold" sx={{ fontSize: '1.5rem' }}>
                RM
              </Typography>
              <Typography textAlign="right" fontWeight="bold" sx={{ fontSize: '1.5rem' }}>
                {checkoutSummary.total.toFixed(2)}
              </Typography>
        
              {/* Paid */}
              <Typography sx={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Paid:</Typography>
              <Typography textAlign="center" fontWeight="bold" sx={{ fontSize: '1.5rem' }}>
                RM
              </Typography>
              <Typography textAlign="right" fontWeight="bold" sx={{ fontSize: '1.5rem' }}>
                {checkoutSummary.paidAmount.toFixed(2)}
              </Typography>
        
              {/* Change */}
              <Typography sx={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Change:</Typography>
              <Typography textAlign="center" fontWeight="bold" sx={{ fontSize: '1.5rem' }}>
                RM
              </Typography>
              <Typography textAlign="right" fontWeight="bold" sx={{ fontSize: '1.5rem' }}>
                {checkoutSummary.changeAmount.toFixed(2)}
              </Typography>
            </Box>
        
            <Button
              variant="contained"
              fullWidth
              sx={{ mb: 1, fontSize: '1.25rem' }}
              onClick={() => {
                navigate(`/order/sales/pos/receipt/${checkoutSummary.orderCode}`);
                socket.emit("POS_DISPLAY_CLEAR");
                setCheckoutSummary(null);
              }}
            >
              Go to Receipt
            </Button>

            <Button
              variant="contained"
              fullWidth
              sx={{ mb: 1, fontSize: '1.25rem' }}
              onClick={() => {
                navigate(`/invoice/print/${checkoutSummary.invoiceCode}`);
                socket.emit("POS_DISPLAY_CLEAR");
                setCheckoutSummary(null);
              }}
            >
              Go to Invoice
            </Button>
        
            <Button
              variant="outlined"
              fullWidth
              sx={{ fontSize: '1.25rem' }}
              onClick={() => {
                socket.emit("POS_DISPLAY_CLEAR");
                setCheckoutSummary(null);
                setCart([]);
              }}
            >
              Back to POS
            </Button>
          </Paper>
        </Box>      
      )}
    </Box>
  );
}
