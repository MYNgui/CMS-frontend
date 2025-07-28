// Scanner.js
import React, { useState } from "react";
import { Dialog, DialogActions, DialogContent, DialogTitle, Button } from "@mui/material";
import QrReader from "react-qr-barcode-scanner";
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';

const QRBarcodeScanner = ({ onScan, containerStyle, scannerTitle }) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [scannedData, setScannedData] = useState("");

  const handleScan = (err, data) => {
    if (err) {
      return;
    }

    if (data) {
      //console.log(data);
      setScannedData(data.toString());
      onScan(data.toString()); // Pass the scanned data to the parent
      closeDialog(); // Close the dialog after a successful scan
    }
  };

  const handleError = (err) => {
    console.error("Scanner Error:", err);
  };

  const openDialog = () => {
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
  };

  return (
    <div
    style={containerStyle ? containerStyle : null}
    >
      <Button variant="contained" color="primary" onClick={openDialog}>
        <QrCodeScannerIcon style={{marginRight: '10px'}} />
        Open Scanner
      </Button>

      <Dialog open={isDialogOpen} onClose={closeDialog} fullWidth maxWidth="sm">
        <DialogTitle>{scannerTitle}</DialogTitle>
        <DialogContent>
          <QrReader
            onError={handleError}
            onUpdate={handleScan}
            style={{ width: "100%" }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDialog} color="secondary">
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {scannedData && <p>Scanned Data: {scannedData}</p>}
    </div>
  );
};

export default QRBarcodeScanner;
