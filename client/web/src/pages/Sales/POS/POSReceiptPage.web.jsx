import React, { useEffect, useState, useRef } from 'react';
import {
  Box,
  Typography,
  Button
} from '@mui/material';
import PrintIcon from '@mui/icons-material/Print';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';

const API_URL = `${import.meta.env.VITE_CMS_BACKEND_URL}/api`;
const LINE = '**************************************************';

const printStyles = `
@media print {
  body {
    margin: 0;
    background: white;
  }

  body * {
    visibility: hidden;
  }

  .print-area, .print-area * {
    visibility: visible;
  }

  .print-area {
    position: fixed;
    top: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 100%;
    max-width: 80mm;   /* auto-scale for thermal printers */
    margin-top: 8mm;
    box-sizing: border-box;
  }

  button {
    display: none !important;
  }

  .receipt-line {
    white-space: nowrap;
    overflow: hidden;
    max-width: 100%;
    display: block;
  }
}
`;

export default function POSReceiptPage() {
  const { orderCode } = useParams();
  const navigate = useNavigate();
  const [receipt, setReceipt] = useState(null);
  const printRef = useRef();

  useEffect(() => {
    if (orderCode) {
      axios
        .get(`${API_URL}/sales/pos/receipt/${orderCode}`)
        .then(res => setReceipt(res.data));
    }
  }, [orderCode]);

  if (!receipt) return null;

  return (
    <>
      {/* PRINT STYLES */}
      <style>{printStyles}</style>

      <Box sx={{ width: 350, mx: 'auto', my: 3, fontFamily: 'monospace' }}>

        {/* RECEIPT */}
        <Box
          ref={printRef}
          className="print-area"
          sx={{
            border: '1px solid #000',
            p: 2,
            textAlign: 'center',
            backgroundColor: '#fff'
          }}
        >

          {/* HEADER */}
          <Typography fontWeight="bold">
            {receipt.shop.name}
          </Typography>
          <Typography variant="body2">
            Address: {receipt.shop.address}
          </Typography>
          <Typography variant="body2">
            Tel: {receipt.shop.tel}
          </Typography>

          <Typography className="receipt-line">{LINE}</Typography>

          <Typography>
            SALES RECEIPT
          </Typography>

          <Typography className="receipt-line">{LINE}</Typography>

          {/* TABLE HEADER */}
          <Box display="flex" justifyContent="space-between">
            <Typography fontWeight="bold">Item</Typography>
            <Typography fontWeight="bold">Price</Typography>
          </Box>

          {/* ITEMS */}
          {receipt.items.map((it, idx) => (
            <Box key={idx} display="flex" justifyContent="space-between">
              <Typography>
                {it.name} x{it.qty}
              </Typography>
              <Typography>
                {it.total.toFixed(2)}
              </Typography>
            </Box>
          ))}

          <Typography className="receipt-line">{LINE}</Typography>

          {/* TOTALS */}
          <Box display="flex" justifyContent="space-between">
            <Typography fontWeight="bold">Total</Typography>
            <Typography fontWeight="bold">
              {receipt.totals.subtotal.toFixed(2)}
            </Typography>
          </Box>

          <Box display="flex" justifyContent="space-between">
            <Typography>Cash</Typography>
            <Typography>{receipt.totals.paid.toFixed(2)}</Typography>
          </Box>

          <Box display="flex" justifyContent="space-between">
            <Typography>Change</Typography>
            <Typography>{receipt.totals.change.toFixed(2)}</Typography>
          </Box>

          <Typography className="receipt-line">{LINE}</Typography>

          {/* FOOTER */}
          <Typography sx={{ mt: 1 }}>
            {receipt.footer}
          </Typography>
        </Box>

        {/* PRINT BUTTON */}
        <Button
          fullWidth
          variant="outlined"
          startIcon={<PrintIcon />}
          sx={{ mt: 2 }}
          onClick={() => window.print()}
        >
          Print
        </Button>

        {/* BACK BUTTON */}
        <Button
          fullWidth
          variant="contained"
          startIcon={<ArrowBackIcon />}
          sx={{ mt: 2 }}
          onClick={() => navigate('/order/sales/pos')}
        >
          Back
        </Button>

      </Box>
    </>
  );
}
