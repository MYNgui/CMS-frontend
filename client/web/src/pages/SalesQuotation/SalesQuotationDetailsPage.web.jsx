import React from "react";
import {
  Box,
  Typography,
  Paper,
  Chip,
  Divider,
  Button
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";

function SalesQuotationDetailsPage({ data, goTo }) {

  const columns = [
    { field: "itemCode", headerName: "Item Code", width: 140 },
    { field: "description", headerName: "Description", flex: 1 },
    { field: "quantity", headerName: "Qty", width: 100 },
    { field: "unitSellingPrice", headerName: "Unit Price", width: 130 },
    { field: "taxRate", headerName: "Tax %", width: 90 },
    { field: "lineTotal", headerName: "Line Total", width: 150 }
  ];

  return (
    <Box p={4}>

      {/* PAGE HEADER */}
      <Box display="flex" justifyContent="space-between" mb={4}>
        <Typography variant="h4" fontWeight={700}>
          Sales Quotation {data?.sqCode}
        </Typography>
        <Chip label={data?.status} color="primary" />
      </Box>

      {/* 50% + 50% */}
      <Box display="flex" gap={4} mb={4}>

        <Paper sx={{ p: 4, width: "50%", borderRadius: 3 }}>
          <Typography
            variant="h6"
            fontWeight={700}
            sx={{ borderBottom: "3px solid #1976d2", pb: 1, mb: 3 }}
          >
            Customer Details
          </Typography>

          <Typography><b>Customer:</b> {data?.contactCode}</Typography>
          <Typography><b>Customer PO No:</b> {data?.customerPONo}</Typography>
        </Paper>

        <Paper sx={{ p: 4, width: "50%", borderRadius: 3 }}>
          <Typography
            variant="h6"
            fontWeight={700}
            sx={{ borderBottom: "3px solid #1976d2", pb: 1, mb: 3 }}
          >
            Quotation Details
          </Typography>

          <Typography><b>Quotation Date:</b> {data?.quotationDate}</Typography>
          <Typography><b>Valid Until:</b> {data?.validUntil}</Typography>
          <Typography><b>Expected Delivery:</b> {data?.expectedDeliveryDate}</Typography>
          <Typography><b>Currency:</b> {data?.currency}</Typography>
          <Typography><b>Payment Terms:</b> {data?.paymentTerms}</Typography>
          <Typography><b>Shipping Terms:</b> {data?.shippingTerms}</Typography>
        </Paper>

      </Box>

      {/* ITEMS TABLE */}
      <Paper sx={{ p: 3, borderRadius: 3, mb: 4 }}>
        <Typography fontWeight={700} mb={2}>
          Items
        </Typography>

        <Box sx={{ height: 350 }}>
          <DataGrid
            rows={data?.items || []}
            columns={columns}
            getRowId={(row) => row.id}
            disableRowSelectionOnClick
            sx={{
              "& .MuiDataGrid-cell:focus": { outline: "none" },
              "& .MuiDataGrid-columnHeader:focus": { outline: "none" }
            }}
          />
        </Box>
      </Paper>

      {/* SUMMARY */}
      <Box display="flex" justifyContent="flex-end" mb={4}>
        <Paper sx={{ p: 3, width: 350, borderRadius: 3 }}>
          <Typography fontWeight={700} mb={2}>
            Summary
          </Typography>

          <Box display="flex" justifyContent="space-between">
            <Typography>Subtotal</Typography>
            <Typography>{data?.subtotal}</Typography>
          </Box>

          <Box display="flex" justifyContent="space-between">
            <Typography>Tax</Typography>
            <Typography>{data?.taxAmount}</Typography>
          </Box>

          <Divider sx={{ my: 1 }} />

          <Box display="flex" justifyContent="space-between">
            <Typography fontWeight={700}>Total</Typography>
            <Typography fontWeight={700}>
              {data?.totalAmount}
            </Typography>
          </Box>
        </Paper>
      </Box>

      <Box display="flex" justifyContent="flex-end">
        <Button variant="outlined" onClick={() => goTo("main")}>
          Back
        </Button>
      </Box>

    </Box>
  );
}

export default SalesQuotationDetailsPage;
