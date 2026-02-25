import React from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  IconButton,
  Divider,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Checkbox,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Autocomplete,
} from '@mui/material';
import { Close, Add, Delete } from '@mui/icons-material';
import { Formik, Form, FieldArray } from 'formik';

/* =========================
   Mock Master Data
========================= */

const itemOptions = [
  { itemCode: 'ITM-001', itemName: 'Fertilizer A' },
  { itemCode: 'ITM-002', itemName: 'Spare Part X' },
  { itemCode: 'ITM-003', itemName: 'Lubricant Oil' },
];

const supplierOptions = [
  { contactCode: 'SUP-001', name: 'ABC Supplies' },
  { contactCode: 'SUP-002', name: 'PalmTrade Sdn Bhd' },
  { contactCode: 'SUP-003', name: 'AgroTech Supplier' },
];

/* =========================
   Helpers
========================= */

const calcLine = (qty, price, taxable, taxRate = 6) => {
  const base = qty * price;
  return taxable ? base + base * (taxRate / 100) : base;
};

/* =========================
   RFQ Form Page
========================= */

function RFQFormPage({ rfq, onSuccess, onClose, previousPage }) {
  const initialValues = rfq || {
    rfqCode: '',
    requestDate: '',
    remarks: '',
    suppliers: [],
    items: [
      {
        itemCode: '',
        requestedQty: 1,
        unitPrice: 0,
        taxable: true,
        taxRate: 6,
      },
    ],
  };

  return (
    <Formik
      initialValues={initialValues}
      enableReinitialize
      onSubmit={(values) => onSuccess(rfq ? 'U' : 'C', values)}
    >
      {({ values, setFieldValue }) => {
        const subtotal = values.items.reduce(
          (sum, i) => sum + i.requestedQty * i.unitPrice,
          0
        );
        const tax = values.items.reduce(
          (sum, i) =>
            i.taxable
              ? sum + i.requestedQty * i.unitPrice * (i.taxRate / 100)
              : sum,
          0
        );

        return (
          <Form style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
            {/* ================= Header ================= */}
            <Box
              position="sticky"
              top={0}
              zIndex={3}
              bgcolor="background.paper"
              borderBottom="1px solid #ccc"
              p={2}
              display="flex"
              justifyContent="space-between"
            >
              <Typography variant="h5" fontWeight={600}>
                {rfq ? 'Edit RFQ' : 'New RFQ'}
              </Typography>
              <IconButton onClick={() => onClose(previousPage, rfq)}>
                <Close />
              </IconButton>
            </Box>

            {/* ================= Scrollable Content ================= */}
            <Box flex={1} overflow="auto" p={3}>
              {/* Header Fields */}
              <Box display="flex" gap={3} maxWidth={700} mb={3}>
                <TextField
                  label="Request Date"
                  type="date"
                  value={values.requestDate}
                  onChange={(e) =>
                    setFieldValue('requestDate', e.target.value)
                  }
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                />

                <FormControl fullWidth>
                  <InputLabel>Suppliers Invited</InputLabel>
                  <Select
                    multiple
                    value={values.suppliers}
                    label="Suppliers Invited"
                    renderValue={(selected) =>
                      selected
                        .map(
                          (c) =>
                            supplierOptions.find((s) => s.contactCode === c)?.name
                        )
                        .join(', ')
                    }
                    onChange={(e) =>
                      setFieldValue('suppliers', e.target.value)
                    }
                  >
                    {supplierOptions.map((s) => (
                      <MenuItem key={s.contactCode} value={s.contactCode}>
                        <Checkbox checked={values.suppliers.includes(s.contactCode)} />
                        {s.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>

              <Divider sx={{ mb: 2 }} />

              {/* ================= Items Table ================= */}
              <Typography fontWeight={600} mb={1}>
                Items Requested
              </Typography>

              <FieldArray name="items">
                {({ push, remove }) => (
                  <>
                    <Box
                      border="1px solid #ddd"
                      borderRadius={1}
                      height={280}
                      overflow="auto"
                    >
                      <Table size="small" stickyHeader>
                        <TableHead>
                          <TableRow>
                            <TableCell>Item</TableCell>
                            <TableCell align="right">Qty</TableCell>
                            <TableCell align="right">Unit Price</TableCell>
                            <TableCell align="center">Tax</TableCell>
                            <TableCell align="right">Amount</TableCell>
                            <TableCell />
                          </TableRow>
                        </TableHead>

                        <TableBody>
                          {values.items.map((item, idx) => {
                            const amount = calcLine(
                              item.requestedQty,
                              item.unitPrice,
                              item.taxable,
                              item.taxRate
                            );

                            return (
                              <TableRow key={idx}>
                                <TableCell width={260}>
                                  <Autocomplete
                                    options={itemOptions}
                                    getOptionLabel={(o) =>
                                      `${o.itemCode} - ${o.itemName}`
                                    }
                                    value={
                                      itemOptions.find(
                                        (i) => i.itemCode === item.itemCode
                                      ) || null
                                    }
                                    onChange={(_, v) =>
                                      setFieldValue(
                                        `items.${idx}.itemCode`,
                                        v?.itemCode || ''
                                      )
                                    }
                                    renderInput={(params) => (
                                      <TextField {...params} size="small" />
                                    )}
                                  />
                                </TableCell>

                                <TableCell align="right">
                                  <TextField
                                    size="small"
                                    type="number"
                                    value={item.requestedQty}
                                    onChange={(e) =>
                                      setFieldValue(
                                        `items.${idx}.requestedQty`,
                                        Number(e.target.value)
                                      )
                                    }
                                  />
                                </TableCell>

                                <TableCell align="right">
                                  <TextField
                                    size="small"
                                    type="number"
                                    value={item.unitPrice}
                                    onChange={(e) =>
                                      setFieldValue(
                                        `items.${idx}.unitPrice`,
                                        Number(e.target.value)
                                      )
                                    }
                                  />
                                </TableCell>

                                <TableCell align="center">
                                  <Checkbox
                                    checked={item.taxable}
                                    onChange={(e) =>
                                      setFieldValue(
                                        `items.${idx}.taxable`,
                                        e.target.checked
                                      )
                                    }
                                  />
                                </TableCell>

                                <TableCell align="right">
                                  RM {amount.toFixed(2)}
                                </TableCell>

                                <TableCell align="center">
                                  <IconButton
                                    size="small"
                                    onClick={() => remove(idx)}
                                  >
                                    <Delete fontSize="small" />
                                  </IconButton>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </Box>

                    <Button
                      startIcon={<Add />}
                      sx={{ mt: 1 }}
                      onClick={() =>
                        push({
                          itemCode: '',
                          requestedQty: 1,
                          unitPrice: 0,
                          taxable: true,
                          taxRate: 6,
                        })
                      }
                    >
                      Add Item
                    </Button>

                    {/* ================= Remarks + Totals (NORMAL FLOW) ================= */}
                    <Box display="flex" gap={4} mt={4}>
                      <TextField
                        label="Remarks"
                        multiline
                        rows={3}
                        fullWidth
                        value={values.remarks}
                        onChange={(e) =>
                          setFieldValue('remarks', e.target.value)
                        }
                      />

                      <Box width={320}>
                        <Box display="flex" justifyContent="space-between">
                          <Typography>Subtotal</Typography>
                          <Typography>RM {subtotal.toFixed(2)}</Typography>
                        </Box>
                        <Box display="flex" justifyContent="space-between">
                          <Typography>Tax</Typography>
                          <Typography>RM {tax.toFixed(2)}</Typography>
                        </Box>
                        <Divider sx={{ my: 1 }} />
                        <Box display="flex" justifyContent="space-between">
                          <Typography fontWeight={600}>Total</Typography>
                          <Typography fontWeight={600}>
                            RM {(subtotal + tax).toFixed(2)}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                  </>
                )}
              </FieldArray>
            </Box>

            {/* ================= Footer ================= */}
            <Box
              position="sticky"
              bottom={0}
              borderTop="1px solid #ccc"
              bgcolor="background.paper"
              p={2}
            >
              <Button type="submit" variant="contained" sx={{ mr: 2 }}>
                Save
              </Button>
              <Button variant="outlined" onClick={() => onClose(previousPage, rfq)}>
                Cancel
              </Button>
            </Box>
          </Form>
        );
      }}
    </Formik>
  );
}

export default RFQFormPage;
