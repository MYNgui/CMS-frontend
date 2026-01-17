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
    if (open) setPayment(initialPayment);
  }, [open]);

  const grandTotal = Number(totals || 0);
  const paid = Number(payment.paid || 0);
  const change = paid - grandTotal;

  const handleConfirm = async () => {
    if (!cart?.length) return;

    try {
      const payload = {
        createdBy: '',
        contactCode: 'WALKIN',
        status: 'COMPLETED',
        totalAmount: totals,
        remarks: payment.note,
        orderDetails: cart.map(item => ({
          itemCode: item.itemCode,
          itemName: item.itemName,
          quantity: item.quantity,
          unitPrice: item.price,
          total: item.itemsubtotal,
        })),
      };

      const res = await axios.post(`${API_URL}/sales/pos/checkout`, payload);

      showNotifyBar({ message: 'Sale completed', type: 'success', duration: 5 });

      onCheckoutSuccess?.({
        orderCode: res.data.orderCode,
        invoiceCode: res.data.invoiceCode,
        paidAmount: paid,
        changeAmount: change,
      });

    } catch (err) {
      console.error(err);
      showNotifyBar({ message: 'Checkout failed', type: 'fail', duration: 5 });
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
        }
      }}
    >
      <DialogTitle sx={{ fontWeight: 'bold', fontSize: '1.6rem' }}>
        🛒 Checkout
      </DialogTitle>

      <DialogContent dividers sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Cart Items Table */}
        <TableContainer component={Paper} sx={{ flex: 1, overflowY: 'auto', mb: 2 }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                <TableCell><b>Item</b></TableCell>
                <TableCell align="center"><b>Quantity</b></TableCell>
                <TableCell align="right"><b>Price (RM)</b></TableCell>
                <TableCell align="right"><b>Subtotal (RM)</b></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {cart.map(it => (
                <TableRow key={it.itemId} sx={{
                  '&:nth-of-type(odd)': { backgroundColor: '#fafafa' },
                  '&:hover': { backgroundColor: '#f0f8ff' }
                }}>
                  <TableCell>{it.itemName}</TableCell>
                  <TableCell align="center">{it.quantity}</TableCell>
                  <TableCell align="right">{it.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                  <TableCell align="right">{(it.quantity * it.price).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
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

        {/* Note */}
        <TextField
          fullWidth
          label="Note (optional)"
          value={payment.note}
          onChange={e => setPayment(p => ({ ...p, note: e.target.value }))}
          multiline
          minRows={2}
          sx={{ mb: 2 }}
        />

        {/* Change Display */}
        {payment.paid && (
          <Box textAlign="right" mb={1}>
            <Typography variant="subtitle1" color={change < 0 ? 'error' : 'success.main'} fontWeight="bold">
              {change < 0
                ? `Short: RM ${Math.abs(change).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                : `Change: RM ${change.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            </Typography>
          </Box>
        )}

        <DialogActions>
          <Button onClick={onClose} color="inherit">Cancel</Button>
          <Button onClick={handleConfirm} variant="contained" disabled={cart.length === 0}>Confirm</Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
