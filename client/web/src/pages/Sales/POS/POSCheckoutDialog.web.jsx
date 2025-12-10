import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, Typography, Box, TextField, MenuItem, Paper,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow
} from '@mui/material';
import { useNotifyBar } from '../../Common/NotifyBarContext.web';
import axios from 'axios';

const API_URL = `${import.meta.env.VITE_CMS_BACKEND_URL}/api`;

export default function POSCheckoutDialog({ open, onClose, cart, totals, onCheckoutSuccess }) {
  const { showNotifyBar } = useNotifyBar();

  const initialPayment = { method: 'CASH', paid: '', note: '' };
  const [payment, setPayment] = useState(initialPayment);

  useEffect(() => {
    if (open) {
      setPayment(initialPayment);
    }
  }, [open]);

  const grandTotal = Number(totals.grandTotal || 0);
  const paid = Number(payment.paid || 0);
  const change = paid - grandTotal;

  const handleConfirm = async () => {
    try {
      if (!cart?.length) return;

      const payload = {
        items: cart.map(c => ({
          itemId: c.itemId,
          qty: c.qty,
          price: c.price
        })),
        totals,
        payment,
      };

      await axios.post(`${API_URL}/pos/checkout`, payload);
      showNotifyBar('✅ Sale completed', 'success');
      onCheckoutSuccess?.();
    } catch (err) {
      console.error(err);
      showNotifyBar('❌ Checkout failed', 'error');
    } finally {
      onClose();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="lg"
      PaperProps={{
        sx: {
          width: '70%',
          height: '90%',
          display: 'flex',
          flexDirection: 'column'
        },
      }}
    >
      {/* Title */}
      <DialogTitle sx={{ fontWeight: 'bold', fontSize: '1.6rem' }}>
        🛒 Checkout
      </DialogTitle>

      {/* Scrollable Content */}
      <DialogContent dividers sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Cart Items Table */}
        <TableContainer component={Paper} sx={{ flex: 1, overflowY: 'auto', mb: 2 }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                <TableCell><b>Item</b></TableCell>
                <TableCell align="center"><b>Qty</b></TableCell>
                <TableCell align="right"><b>Price (RM)</b></TableCell>
                <TableCell align="right"><b>Subtotal (RM)</b></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {cart.map((it) => (
                <TableRow
                  key={it.itemId}
                  sx={{
                    '&:nth-of-type(odd)': { backgroundColor: '#fafafa' },
                    '&:hover': { backgroundColor: '#f0f8ff' }
                  }}
                >
                  {/* Item Name */}
                  <TableCell>
                    <Typography variant="body2" fontWeight={500}>
                      {it.itemName}
                    </Typography>
                  </TableCell>

                  {/* Qty */}
                  <TableCell align="center">
                    {it.qty}
                  </TableCell>

                  {/* Price */}
                  <TableCell align="right">
                    {it.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </TableCell>

                  {/* Subtotal */}
                  <TableCell align="right">
                    <Typography fontWeight="bold">
                      {(it.qty * it.price).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Grand Total */}
        <Box mb={2} textAlign="right">
          <Typography variant="h5" fontWeight="bold" color="primary">
            Grand Total: RM {grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </Typography>
        </Box>
      </DialogContent>

      {/* Sticky Bottom Section */}
      <Box sx={{ p: 2, borderTop: '1px solid #eee' }}>
        {/* Payment Section */}
        <Box display="flex" gap={2} mb={2}>
          <TextField
            select
            label="Payment Method"
            value={payment.method}
            onChange={e => setPayment(p => ({ ...p, method: e.target.value }))}
            sx={{ width: '30%' }}
          >
            <MenuItem value="CASH">Cash</MenuItem>
            <MenuItem value="CARD">Card</MenuItem>
            <MenuItem value="EWALLET">E-Wallet</MenuItem>
            <MenuItem value="TRANSFER">Bank Transfer</MenuItem>
          </TextField>

          <TextField
            label="Amount Paid (RM)"
            type="number"
            value={payment.paid}
            onChange={e => setPayment(p => ({ ...p, paid: e.target.value }))}
            inputProps={{ min: 0, step: '0.01' }}
            sx={{ width: '30%' }}
          />
        </Box>

        {/* Note Field */}
        <TextField
          fullWidth
          label="Note (optional)"
          value={payment.note}
          onChange={e => setPayment(p => ({ ...p, note: e.target.value }))}
          multiline
          minRows={2}
          sx={{ mb: 2 }}
        />

        {/* Change / Short */}
        {payment.paid && (
          <Box textAlign="right" mb={1}>
            <Typography
              variant="subtitle1"
              color={change < 0 ? 'error' : 'success.main'}
              fontWeight="bold"
            >
              {change < 0
                ? `Short: RM ${Math.abs(change).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                : `Change: RM ${change.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            </Typography>
          </Box>
        )}

        {/* Actions */}
        <DialogActions>
          <Button onClick={onClose} color="inherit">
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            variant="contained"
            disabled={cart.length === 0}
          >
            Confirm
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
