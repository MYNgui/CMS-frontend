import React, { useEffect, useRef, useState } from 'react';
import { Box, Typography, Button, CircularProgress } from '@mui/material';
import PrintIcon from '@mui/icons-material/Print';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useParams, useNavigate } from 'react-router-dom';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

const API_URL = `${import.meta.env.VITE_CMS_BACKEND_URL}/api`;

export default function InvoicePrintPage() {
  const { invoiceCode } = useParams();
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const [loading, setLoading] = useState(true);

  const pdfUrl = `${API_URL}/invoice/pdf/${invoiceCode}`;

  useEffect(() => {
    if (!canvasRef.current) return;

    let cancelled = false;

    const loadPdf = async () => {
      try {
        setLoading(true);

        const pdf = await pdfjsLib.getDocument(pdfUrl).promise;
        const page = await pdf.getPage(1);

        if (cancelled) return;

        // Base viewport
        const baseViewport = page.getViewport({ scale: 1 });

        // A4-like preview width
        const containerWidth = 800;
        const scale = containerWidth / baseViewport.width;
        const viewport = page.getViewport({ scale });

        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        await page.render({
          canvasContext: context,
          viewport
        }).promise;
      } catch (err) {
        console.error('PDF render error', err);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadPdf();

    return () => {
      cancelled = true;
    };
  }, [pdfUrl]);

  const handlePrint = () => {
    const win = window.open(pdfUrl, '_blank');
    win?.focus();
  };

  return (
    <Box sx={{ width: '100%', textAlign: 'center', mt: 3 }}>
      {/* HEADER */}
      <Typography variant="h6" fontWeight="bold">
        TAX INVOICE
      </Typography>
      <Typography sx={{ mb: 2 }}>
        Invoice Code: {invoiceCode}
      </Typography>

      {/* PREVIEW */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          mt: 2,
        }}
      >
        <Box
          sx={{
            width: '420px',
            background: '#e0e0e0',
            p: 2,
            borderRadius: 2,
            position: 'relative',
          }}
        >
          {loading && (
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 10,
                background: 'rgba(255,255,255,0.7)',
              }}
            >
              <CircularProgress />
            </Box>
          )}

          <Box
            sx={{
              background: '#fff',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              overflow: 'hidden',
            }}
          >
            <canvas
              ref={canvasRef}
              style={{
                width: '100%',
                height: 'auto',
                display: 'block'
              }}
            />
          </Box>
        </Box>
      </Box>

      {/* ACTION BUTTONS */}
      <Box
        sx={{
          width: '80%',
          mx: 'auto',
          mt: 3,
          display: 'flex',
          gap: 2
        }}
      >
        <Button
          fullWidth
          variant="outlined"
          startIcon={<PrintIcon />}
          onClick={handlePrint}
        >
          Print Invoice
        </Button>

        <Button
          fullWidth
          variant="contained"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/order/sales/pos')}
        >
          Back to POS
        </Button>
      </Box>
    </Box>
  );
}
