import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  IconButton,
  Divider,
  Grid,
  Autocomplete,
  Chip,
  useTheme,
  Stack,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  FormControlLabel,
  Switch,
} from "@mui/material";
import {
  Add,
  Delete,
  ArrowBack,
  UploadFile as UploadFileIcon,
} from "@mui/icons-material";

/* ================================
   Mock Master Data
================================ */
const itemOptions = [
  { itemCode: "ITM-001", description: "Fertilizer A — 50kg bag", unitPrice: 256.25 },
  { itemCode: "ITM-002", description: "Spare Part X — Bolt set", unitPrice: 250.5 },
  { itemCode: "ITM-003", description: "Lubricant Oil — 1L", unitPrice: 256.25 },
];

// Mock customer list – in real app this would come from an API
const customerOptions = [
  {
    contactCode: "CUST001",
    name: "Brian Woods - Local Community Church",
    email: "brianwoods76@gmail.com",
  },
  {
    contactCode: "CUST002",
    name: "Acme Corporation",
    email: "billing@acme.com",
  },
  {
    contactCode: "CUST003",
    name: "TechStart Solutions",
    email: "purchasing@techstart.io",
  },
];

/* ================================
   Calculation Helpers
================================ */
const calculateLineTotal = (item, priceIncludesTax) => {
  const qty = Number(item.quantity) || 0;
  const price = Number(item.unitSellingPrice) || 0;
  const discount = Number(item.discountRate) || 0;
  const tax = Number(item.taxRate) || 0;

  let net = qty * price * (1 - discount / 100);
  if (!priceIncludesTax) net += net * (tax / 100);
  return net;
};

const calculateTotals = (items, priceIncludesTax) => {
  let subtotal = 0;
  let taxAmount = 0;

  items.forEach((item) => {
    const qty = Number(item.quantity) || 0;
    const price = Number(item.unitSellingPrice) || 0;
    const discount = Number(item.discountRate) || 0;
    const tax = Number(item.taxRate) || 0;

    let net = qty * price * (1 - discount / 100);
    subtotal += net;

    if (!priceIncludesTax) {
      taxAmount += net * (tax / 100);
    }
  });

  const total = priceIncludesTax ? subtotal : subtotal + taxAmount;
  return { subtotal, taxAmount, total };
};

/* ================================
   Component – Fully aligned with DB schema
================================ */
function SalesQuotationFormPage({
  sq,                // selected quotation (null for create)
  previousPage,      // not used, kept for compatibility
  onClose,           // navigation function
  onSuccess,         // callback after successful save
}) {
  const theme = useTheme();
  const isEdit = !!sq;
  const tableRef = useRef(null);

  // Form state – directly mirrors sales_quotation columns + UI‑only email
  const [form, setForm] = useState({
    // DB fields
    sqCode: "",
    contactCode: "",        // foreign key to customer master
    customerPONo: "",
    quotationDate: "",
    validUntil: "",
    expectedDeliveryDate: "",
    currency: "MYR",
    priceIncludesTax: false,
    paymentTerms: "",
    shippingTerms: "",
    remarks: "",
    status: "DRAFT",

    // UI‑only field (not persisted in sales_quotation, used for auto‑fill)
    customerEmail: "",
  });

  const [items, setItems] = useState([]);
  const [uploadedFile, setUploadedFile] = useState(null); // future AI

  /* ================= Load existing ================= */
  useEffect(() => {
    if (sq) {
      setForm({
        sqCode: sq.sqCode || "",
        contactCode: sq.contactCode || "",
        customerPONo: sq.customerPONo || "",
        quotationDate: sq.quotationDate || "",
        validUntil: sq.validUntil || "",
        expectedDeliveryDate: sq.expectedDeliveryDate || "",
        currency: sq.currency || "MYR",
        priceIncludesTax: sq.priceIncludesTax || false,
        paymentTerms: sq.paymentTerms || "",
        shippingTerms: sq.shippingTerms || "",
        remarks: sq.remarks || "",
        status: sq.status || "DRAFT",
        customerEmail: "", // not persisted; can be auto-filled from customerOptions if needed
      });

      // Auto-fill email from customerOptions based on contactCode
      if (sq.contactCode) {
        const selectedCustomer = customerOptions.find(
          (c) => c.contactCode === sq.contactCode
        );
        if (selectedCustomer) {
          setForm((prev) => ({
            ...prev,
            customerEmail: selectedCustomer.email,
          }));
        }
      }

      setItems(sq.items || []);
    } else {
      setItems([
        {
          id: Date.now(),
          itemCode: "",
          description: "",
          quantity: 1,
          unitSellingPrice: 0,
          discountRate: 0,
          taxRate: 0,
        },
      ]);
    }
  }, [sq]);

  /* ================= Item Handlers ================= */
  const updateItem = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;
    setItems(updated);
  };

  const addItem = () => {
    setItems([
      ...items,
      {
        id: Date.now(),
        itemCode: "",
        description: "",
        quantity: 1,
        unitSellingPrice: 0,
        discountRate: 0,
        taxRate: 0,
      },
    ]);
    setTimeout(() => {
      if (tableRef.current) {
        tableRef.current.scrollTop = tableRef.current.scrollHeight;
      }
    }, 100);
  };

  const removeItem = (index) => {
    const updated = [...items];
    updated.splice(index, 1);
    setItems(updated);
  };

  const { subtotal, taxAmount, total } = useMemo(
    () => calculateTotals(items, form.priceIncludesTax),
    [items, form.priceIncludesTax]
  );

  /* ================= Submit handler ================= */
  const handleSubmit = () => {
    const quotationData = {
      ...form,
      items,
      subtotal,
      taxAmount,
      totalAmount: total,
    };
    // Remove UI‑only field before sending
    delete quotationData.customerEmail;

    if (isEdit) {
      Object.assign(sq, quotationData);
      onSuccess("U");
    } else {
      onClose("form", quotationData, previousPage || "main");
      onSuccess("C");
    }
  };

  /* ================= File Upload ================= */
  const handleFileUpload = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      console.log("File uploaded:", file.name); // Future AI integration
    }
  };

  /* ================= Customer selection ================= */
  const handleCustomerChange = (event, value) => {
    if (value) {
      setForm({
        ...form,
        contactCode: value.contactCode,
        customerEmail: value.email,
      });
    } else {
      setForm({
        ...form,
        contactCode: "",
        customerEmail: "",
      });
    }
  };

  /* ================= Reusable Section Wrapper ================= */
  const Section = ({ title, children, sx = {} }) => (
    <Paper
      variant="outlined"
      sx={{
        p: 3,
        mb: 4,
        borderRadius: 2,
        borderWidth: 2,
        ...sx,
      }}
    >
      <Box
        sx={{
          mb: 3,
          pb: 1,
          borderBottom: 3,
          borderColor: "primary.main",
        }}
      >
        <Typography variant="h6" fontWeight={700} color="primary">
          {title}
        </Typography>
      </Box>
      {children}
    </Paper>
  );

  /* =========================== Render =========================== */
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        bgcolor: "background.default",
      }}
    >
      {/* ========== Fixed Header ========== */}
      <Box
        sx={{
          px: { xs: 2, md: 4 },
          py: 2,
          borderBottom: 1,
          borderColor: "divider",
          bgcolor: "background.paper",
          position: "sticky",
          top: 0,
          zIndex: 10,
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Stack direction="row" alignItems="center" spacing={2}>
            {onClose && (
              <IconButton onClick={() => onClose("main")}>
                <ArrowBack />
              </IconButton>
            )}
            <Typography variant="h5" fontWeight={700}>
              {isEdit ? "Edit Sales Quotation" : "Create Sales Quotation"}
            </Typography>
            <Chip
              label={isEdit ? "Edit Mode" : "New"}
              color={isEdit ? "info" : "success"}
            />
          </Stack>
          <Stack direction="row" spacing={2}>
            <Button
              component="label"
              variant="outlined"
              startIcon={<UploadFileIcon />}
            >
              Upload RFQ
              <input
                type="file"
                hidden
                accept=".pdf,.doc,.docx,.txt,image/*"
                onChange={handleFileUpload}
              />
            </Button>
            <Button variant="contained" onClick={handleSubmit}>
              Save
            </Button>
          </Stack>
        </Stack>
      </Box>

      {/* ========== Scrollable Content ========== */}
      <Box
        sx={{
          flex: 1,
          overflowY: "auto",
          px: { xs: 2, md: 4 },
          py: 3,
        }}
      >
        {/* ================= QUOTATION INFORMATION ================= */}
        <Section title="QUOTATION INFORMATION">
          {/* Header fields – all DB columns except contactCode (handled separately) */}
          <Grid container spacing={3}>
            {/* Row 1: SQ Code, Customer PO No. */}
            <Grid item xs={12} md={6}>
              <TextField
                label="SQ Code"
                fullWidth
                size="small"
                value={form.sqCode}
                onChange={(e) => setForm({ ...form, sqCode: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                label="Customer PO No."
                fullWidth
                size="small"
                value={form.customerPONo}
                onChange={(e) =>
                  setForm({ ...form, customerPONo: e.target.value })
                }
              />
            </Grid>

            {/* Row 2: Quotation Date, Valid Until, Expected Delivery */}
            <Grid item xs={12} md={4}>
              <TextField
                label="Quotation Date"
                type="date"
                fullWidth
                size="small"
                InputLabelProps={{ shrink: true }}
                value={form.quotationDate}
                onChange={(e) =>
                  setForm({ ...form, quotationDate: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                label="Valid Until"
                type="date"
                fullWidth
                size="small"
                InputLabelProps={{ shrink: true }}
                value={form.validUntil}
                onChange={(e) =>
                  setForm({ ...form, validUntil: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                label="Expected Delivery"
                type="date"
                fullWidth
                size="small"
                InputLabelProps={{ shrink: true }}
                value={form.expectedDeliveryDate}
                onChange={(e) =>
                  setForm({ ...form, expectedDeliveryDate: e.target.value })
                }
              />
            </Grid>

            {/* Row 3: Currency, Payment Terms, Shipping Terms */}
            <Grid item xs={12} md={4}>
              <TextField
                label="Currency"
                fullWidth
                size="small"
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                label="Payment Terms"
                fullWidth
                size="small"
                value={form.paymentTerms}
                onChange={(e) =>
                  setForm({ ...form, paymentTerms: e.target.value })
                }
                placeholder="e.g. Net 30"
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                label="Shipping Terms"
                fullWidth
                size="small"
                value={form.shippingTerms}
                onChange={(e) =>
                  setForm({ ...form, shippingTerms: e.target.value })
                }
                placeholder="e.g. FOB Origin"
              />
            </Grid>

            {/* Row 4: Price Includes Tax, Status */}
            <Grid item xs={12} md={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={form.priceIncludesTax}
                    onChange={(e) =>
                      setForm({ ...form, priceIncludesTax: e.target.checked })
                    }
                    color="primary"
                  />
                }
                label="Price Includes Tax"
                sx={{ mt: 1 }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth size="small">
                <InputLabel id="status-label">Status</InputLabel>
                <Select
                  labelId="status-label"
                  label="Status"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <MenuItem value="DRAFT">Draft</MenuItem>
                  <MenuItem value="SENT">Sent</MenuItem>
                  <MenuItem value="ACCEPTED">Accepted</MenuItem>
                  <MenuItem value="REJECTED">Rejected</MenuItem>
                  <MenuItem value="EXPIRED">Expired</MenuItem>
                  <MenuItem value="CONVERTED_TO_ORDER">
                    Converted to Order
                  </MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          {/* ========== PROPOSAL RECIPIENT (single row) ========== */}
          <Box
            sx={{
              mt: 4,
              border: 1,
              borderColor: "divider",
              borderRadius: 1.5,
              p: 2.5,
              bgcolor: "background.paper",
            }}
          >
            <Typography
              variant="subtitle1"
              fontWeight={700}
              sx={{ mb: 2, color: "primary.main" }}
            >
              PROPOSAL RECIPIENT
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6} width="40%">
                <Autocomplete
                  size="small"
                  options={customerOptions}
                  getOptionLabel={(option) =>
                    `${option.contactCode} - ${option.name}`
                  }
                  value={
                    customerOptions.find(
                      (o) => o.contactCode === form.contactCode
                    ) || null
                  }
                  onChange={handleCustomerChange}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Customer"
                      fullWidth
                      variant="outlined"
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} md={6} width="50%">
                <TextField
                  label="Customer Email"
                  fullWidth
                  size="small"
                  value={form.customerEmail}
                  onChange={(e) =>
                    setForm({ ...form, customerEmail: e.target.value })
                  }
                  placeholder="Auto-filled from customer selection"
                />
              </Grid>
            </Grid>
          </Box>
        </Section>

        {/* ================= ITEMS ================= */}
        <Section title="ITEMS">
          <Box
            ref={tableRef}
            sx={{
              maxHeight: 320,
              overflow: "auto",
              border: 2,
              borderColor: "divider",
              borderRadius: 1,
            }}
          >
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                minWidth: 1000,
              }}
            >
              <thead>
                <tr>
                  {[
                    "Item Code",
                    "Description",
                    "Unit Price",
                    "Qty",
                    "Disc %",
                    "Tax %",
                    "Line Total",
                    "",
                  ].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: 10,
                        border: `1px solid ${theme.palette.divider}`,
                        background: theme.palette.primary.main,
                        color: theme.palette.primary.contrastText,
                        fontWeight: 600,
                        textAlign: h === "Description" ? "left" : "center",
                        position: "sticky",
                        top: 0,
                        zIndex: 2,
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.map((item, i) => (
                  <tr key={item.id}>
                    <td
                      style={{
                        border: `1px solid ${theme.palette.divider}`,
                        padding: 8,
                      }}
                    >
                      <Autocomplete
                        size="small"
                        options={itemOptions}
                        getOptionLabel={(opt) => opt.itemCode}
                        value={
                          itemOptions.find(
                            (o) => o.itemCode === item.itemCode
                          ) || null
                        }
                        onChange={(_, val) => {
                          updateItem(i, "itemCode", val?.itemCode || "");
                          updateItem(i, "description", val?.description || "");
                          updateItem(
                            i,
                            "unitSellingPrice",
                            val?.unitPrice || 0
                          );
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            variant="outlined"
                            size="small"
                          />
                        )}
                      />
                    </td>
                    <td
                      style={{
                        border: `1px solid ${theme.palette.divider}`,
                        padding: 8,
                      }}
                    >
                      <TextField
                        value={item.description}
                        onChange={(e) =>
                          updateItem(i, "description", e.target.value)
                        }
                        fullWidth
                        multiline
                        size="small"
                      />
                    </td>
                    <td
                      style={{
                        border: `1px solid ${theme.palette.divider}`,
                        padding: 8,
                      }}
                    >
                      <TextField
                        type="number"
                        size="small"
                        value={item.unitSellingPrice}
                        onChange={(e) =>
                          updateItem(i, "unitSellingPrice", +e.target.value)
                        }
                      />
                    </td>
                    <td
                      style={{
                        border: `1px solid ${theme.palette.divider}`,
                        padding: 8,
                      }}
                    >
                      <TextField
                        type="number"
                        size="small"
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(i, "quantity", +e.target.value)
                        }
                      />
                    </td>
                    <td
                      style={{
                        border: `1px solid ${theme.palette.divider}`,
                        padding: 8,
                      }}
                    >
                      <TextField
                        type="number"
                        size="small"
                        value={item.discountRate}
                        onChange={(e) =>
                          updateItem(i, "discountRate", +e.target.value)
                        }
                      />
                    </td>
                    <td
                      style={{
                        border: `1px solid ${theme.palette.divider}`,
                        padding: 8,
                      }}
                    >
                      <TextField
                        type="number"
                        size="small"
                        value={item.taxRate}
                        onChange={(e) =>
                          updateItem(i, "taxRate", +e.target.value)
                        }
                      />
                    </td>
                    <td
                      style={{
                        border: `1px solid ${theme.palette.divider}`,
                        padding: 8,
                        textAlign: "right",
                        fontWeight: 600,
                      }}
                    >
                      {calculateLineTotal(
                        item,
                        form.priceIncludesTax
                      ).toFixed(2)}
                    </td>
                    <td
                      style={{
                        border: `1px solid ${theme.palette.divider}`,
                        padding: 8,
                      }}
                    >
                      <IconButton
                        color="error"
                        size="small"
                        onClick={() => removeItem(i)}
                        disabled={items.length === 1}
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Box>
          <Box mt={2}>
            <Button startIcon={<Add />} variant="contained" onClick={addItem}>
              Add Line
            </Button>
          </Box>
        </Section>

        {/* ================= REMARKS & QUOTE TOTALS ================= */}
        <Grid container spacing={4}>
          <Grid item xs={12} md={8} width="68.2%">
            <Section title="Remarks" sx={{ mb: 0, height: "100%" }}>
              <TextField
                multiline
                rows={4}
                fullWidth
                placeholder="Add any additional remarks or notes here..."
                value={form.remarks}
                onChange={(e) => setForm({ ...form, remarks: e.target.value })}
                variant="outlined"
              />
            </Section>
          </Grid>
          <Grid item xs={12} md={4} width="30%">
            <Section title="Quote Totals" sx={{ mb: 0, height: "100%" }}>
              <Stack spacing={1}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography fontWeight={600}>Subtotal</Typography>
                  <Typography>{subtotal.toFixed(2)}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography fontWeight={600}>Tax</Typography>
                  <Typography>{taxAmount.toFixed(2)}</Typography>
                </Stack>
                <Divider sx={{ my: 1 }} />
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="h6" fontWeight={800}>
                    Total
                  </Typography>
                  <Typography variant="h6" fontWeight={800}>
                    {total.toFixed(2)}
                  </Typography>
                </Stack>
              </Stack>
            </Section>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
}

export default SalesQuotationFormPage;