import React, { useEffect, useState, useRef } from 'react';
import {
  Box, Typography, IconButton, TextField,
  Button, InputAdornment, FormControlLabel, Checkbox,
  Paper, Stack
} from '@mui/material';
import { Close, Add } from '@mui/icons-material';
import { Formik, Form, Field, FieldArray } from 'formik';
import { DataGrid } from '@mui/x-data-grid';
import * as yup from 'yup';
import axios from 'axios';
import PreviewSupplier from '../Common/PreviewSupplier.web';
import { Autocomplete } from '@mui/material';
import UploadPreviewImage from '../Common/UploadPreviewImage.web';

/* =========================
   Validation Helpers
========================= */
const numberField = (label, min = 0, max) => {
  let schema = yup
    .number()
    .transform((value, originalValue) =>
      originalValue === '' || originalValue === null ? null : value
    )
    .typeError(`${label} must be a number`)
    .required(`${label} is required`)
    .min(min, `${label} must be at least ${min}`);

  if (max !== undefined) {
    schema = schema.max(max, `${label} must be at most ${max}`);
  }

  return schema;
};

/* =========================
   Validation Schema
========================= */
const purchaseDetailValidationSchema = yup.object({
  contactCode: yup
    .string()
    .trim()
    .required('Supplier Name is required'),

  orderDate: yup
    .date()
    .typeError('Invalid date')
    .required('Date is required'),

  deliveryDate: yup
    .date()
    .nullable()
    .typeError('Invalid delivery date')
    .min(
      yup.ref('orderDate'),
      'Delivery date cannot be earlier than order date'
    ),

  shippingTerms: yup
    .string()
    .trim()
    .nullable()
    .max(255, 'Shipping terms too long'),

  paymentTerms: yup
    .string()
    .trim()
    .nullable()
    .max(255, 'Payment terms too long'),

  remarks: yup
    .string()
    .trim()
    .nullable()
    .max(1000, 'Remarks too long'),

  isOTSChecked: yup.boolean(),

  totalDiscountPercentage: yup
    .number()
    .transform((value, originalValue) =>
      originalValue === '' || originalValue === null ? null : value
    )
    .nullable()
    .when('isOTSChecked', {
      is: true,
      then: schema =>
        schema
          .required('Discount is required')
          .min(0, 'Must be at least 0')
          .max(100, 'Must be at most 100'),
      otherwise: schema => schema.nullable(),
    }),

  orderDetails: yup
    .array()
    .of(
      yup.object().shape({
        itemCode: yup
          .string()
          .trim()
          .required('Item is required'),

        quantity: yup
          .number()
          .transform((v, o) => (o === '' || o === null ? null : v))
          .typeError('Quantity must be a number')
          .integer('Quantity must be an integer')
          .required('Quantity is required')
          .min(1, 'Quantity must be at least 1'),

        unitPrice: yup
          .number()
          .transform((v, o) => (o === '' || o === null ? null : v))
          .typeError('Unit Price must be a number')
          .required('Unit Price is required')
          .min(0, 'Unit Price cannot be negative'),

        discount: yup
          .number()
          .transform((v, o) => (o === '' || o === null ? 0 : v))
          .typeError('Discount must be a number')
          .min(0, 'Discount cannot be negative')
          .max(100, 'Discount cannot exceed 100'),
      })
    )
    .min(1, 'At least one item is required'),
});

function PurchaseOrdersFormPage({ order, previousPage, onSuccess, onClose }) {
  const scrollRef = useRef();
  const [showTopShadow, setShowTopShadow] = useState(false);
  const [showBottomShadow, setShowBottomShadow] = useState(false);
  const [supplierList, setSupplierList] = useState([]);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [itemList, setItemList] = useState([]);

  const initialValues = order || {
    orderCode: '',
    orderType: 'PUR',
    contactCode: '',
    orderDetails: [],
    orderDate: new Date().toLocaleDateString('en-CA'),
    deliveryDate: null,
    paymentTerms: '',
    shippingTerms: '',
    status: '',
    subTotal: 0.0,
    isOTSChecked: false,
    totalDiscountPercentage: '',
    totalDiscountPrice: 0.0,
    totalAmount: 0.0,
    remarks: '',
  };

  const initialDetailValues = {
    itemImage: null,
    itemCode: '',
    itemName: '',
    remainingStockQty: 0,
    quantity: 0,
    unitPrice: 0.0,
    discount: 0,
    total: 0,
  };

  const legendItems = [
    {
      color: '#ffeaea',
      border: '1px solid #ff0000',
      label: 'Required Field (Empty)',
    },
    {
      color: '#fff3cd',
      border: '1px solid #ffc107',
      label: 'Invalid Value (Out of Range)',
    },
    {
      color: '#e0f7fa',
      border: '1px solid #00acc1',
      label: 'Informational Highlight',
    },
  ];

  const API_URL = `${import.meta.env.VITE_CMS_BACKEND_URL}/crud`;
  const api = axios.create({ baseURL: API_URL });

  useEffect(() => {
    fetchSupplierList();
    fetchItemList();
  }, []);

   useEffect(() => {
    if(order && order.supplierContactDetails) {
      let selSupplier = order.supplierContactDetails;
      setSelectedSupplier({
        supplierCode: selSupplier.contactCode,
        supplierName: selSupplier.displayName,
        supplierAddress1: selSupplier.address1,
        supplierAddress2: selSupplier.address2,
        supplierAddress3: selSupplier.address3,
      });
    }
  }, [order]);

  const fetchSupplierList = async () => {
    const res = await api.get(`/contacts/getContactsByType/SUP`);
    setSupplierList(
      res.data.map(s => ({
        supplierCode: s.contactCode,
        supplierName: s.displayName,
        supplierAddress1: s.address1,
        supplierAddress2: s.address2,
        supplierAddress3: s.address3,
      }))
    );
  };

  const fetchItemList = async () => {
    const res = await axios.get(
      `${import.meta.env.VITE_CMS_BACKEND_URL}/api/items/getAllItems`
    );
    setItemList(res.data);
  };

  const handleSubmit = async (values, { resetForm }) => {
    try {
      values.orderDetails.forEach(od => {
        od.isItemExists = itemList.some(item => item.itemCode === od.itemCode);
      });

      let res;
      let action;

      if (order) {
        action = 'U';
        res = await axios.put(
          `${import.meta.env.VITE_CMS_BACKEND_URL}/api/purchases/${order.orderCode}/update`,
          values
        );
      } else {
        action = 'C';
        res = await axios.post(
          `${import.meta.env.VITE_CMS_BACKEND_URL}/api/purchases/create`,
          values
        );
      }

      resetForm();
      onSuccess(action, res.data);
    } catch (err) {
      console.error('Error saving order:', err);
      alert('Failed to save order.');
    }
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={purchaseDetailValidationSchema}
      onSubmit={handleSubmit}
      validateOnBlur
      validateOnChange
    >
      {({ values, setFieldValue, setFieldError, setTouched, touched, errors }) => (
        <Form style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <Box
            sx={{
              position: 'fixed',
              top: 150, // adjust depending on your header
              right: 50, // adjust depending on padding/margin
              zIndex: 1200,
              boxShadow: 3,
              borderRadius: 2,
              backgroundColor: '#fafafa',
            }}
          >
            <Paper
              elevation={0}
              sx={{
                p: 2,
                maxWidth: 260,
              }}
            >
              <Typography variant="h6" gutterBottom>
                Color Legend
              </Typography>
              <Stack spacing={1}>
                {legendItems.map((item, index) => (
                  <Stack key={index} direction="row" alignItems="center" spacing={2}>
                    <Box
                      sx={{
                        width: 20,
                        height: 20,
                        backgroundColor: item.color,
                        border: item.border,
                        borderRadius: 1,
                        flexShrink: 0,
                      }}
                    />
                    <Typography variant="body2">{item.label}</Typography>
                  </Stack>
                ))}
              </Stack>
            </Paper>
          </Box>

          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            p={2}
            pl={4}
            sx={{
              position: 'sticky',
              top: 0,
              backgroundColor: 'background.paper',
              borderBottom: '1px solid #ccc',
              boxShadow: showTopShadow ? '0 4px 6px -4px rgba(0,0,0,0.2)' : 'none',
            }}
          >
            <Typography variant="h5" fontWeight="bold">
              {order ? 'Edit Purchase Order' : 'New Purchase Order'}
            </Typography>
            <IconButton onClick={() => onClose(previousPage, order)} size="small">
              <Close />
            </IconButton>
          </Box>

          <Box ref={scrollRef} flex="1" overflow="auto" p={2} pl={4} display="flex" flexDirection="column" gap={3}>
            {/* Supplier Name */}
            <Box display="flex" alignItems="center" gap={2}>
              <Box width="200px">
                <Typography
                  variant="body2"
                  color={touched.contactCode && errors.contactCode ? 'error' : 'textSecondary'}
                >
                  Supplier Name<span style={{ color: 'red' }}>*</span>
                </Typography>
              </Box>

              <Autocomplete
                options={supplierList}
                getOptionLabel={(option) => option.supplierName || ''}
                value={supplierList.find((s) => s.supplierCode === values.contactCode) || null}
                onChange={(event, newValue) => {
                  if (newValue) {
                    setFieldValue('contactCode', newValue.supplierCode);
                    setSelectedSupplier(newValue);
                    fetchItemList();
                  }
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    variant="outlined"
                    size="small"
                    error={touched.contactCode && Boolean(errors.contactCode)}
                    helperText={touched.contactCode && errors.contactCode}
                    style={{ width: '15vw' }}
                  />
                )}
                style={{ width: '15vw' }}
              />

              <div style={{ marginLeft: '20px' }}>
                <PreviewSupplier supplier={selectedSupplier} /> 
              </div>
            </Box>

            {/* Order Date */}
            <Box display="flex" alignItems="center" gap={2}>
              <Box width="200px">
                <Typography
                  variant="body2"
                  color={touched.orderDate && errors.orderDate ? 'error' : 'textSecondary'}
                >
                  Date<span style={{ color: 'red' }}>*</span>
                </Typography>
              </Box>

              <Field
                name="orderDate"
                as={TextField}
                type="date"
                variant="outlined"
                size="small"
                error={touched.orderDate && !!errors.orderDate}
                helperText={touched.orderDate && errors.orderDate}
                style={{ width: '15vw' }}
              />
            </Box>

            <Box display="flex" flexDirection="row" gap={5}>
              {/* Delivery Date */}
              <Box display="flex" alignItems="center" gap={2}>
                <Box width="200px">
                  <Typography
                    variant="body2"
                    color="textSecondary"
                  >
                    Expected Delivery Date
                  </Typography>
                </Box>

                <Field
                  name="deliveryDate"
                  as={TextField}
                  type="date"
                  variant="outlined"
                  size="small"
                  error={touched.deliveryDate && !!errors.deliveryDate}
                  helperText={touched.deliveryDate && errors.deliveryDate}
                  style={{ width: '15vw' }}
                  inputProps={{
                    min: new Date().toLocaleDateString('en-CA'), //Today's date 
                  }}
                />
              </Box>

              {/* Shipping Terms */}
              <Box display="flex" alignItems="center" gap={2}>
                <Box width="200px">
                  <Typography
                    variant="body2"
                    color="textSecondary"
                  >
                    Shipping Terms
                  </Typography>
                </Box>

                <Field
                  name="shippingTerms"
                  as={TextField}
                  variant="outlined"
                  size="small"
                  error={touched.shippingTerms && !!errors.shippingTerms}
                  helperText={touched.shippingTerms && errors.shippingTerms}
                  style={{ width: '15vw' }}
                />
              </Box>
            </Box>

            {/* Payment Terms */}
            <Box display="flex" alignItems="center" gap={2}>
              <Box width="200px">
                <Typography
                  variant="body2"
                  color="textSecondary"
                >
                  Payment Terms
                </Typography>
              </Box>

              <Field
                name="paymentTerms"
                as={TextField}
                variant="outlined"
                size="small"
                error={touched.paymentTerms && !!errors.paymentTerms}
                helperText={touched.paymentTerms && errors.paymentTerms}
                style={{ width: '15vw' }}
              />
            </Box>

            <Box display="flex" gap={2}>
              {/* 'Available Stock Items' table here */}
              <FieldArray name="orderDetails">
                {({ push, remove, form }) => {
                  //const { values } = form;

                  const calculateTotal = (quantity, price, discount) => {
                    const totalPrice = parseFloat(quantity || 0) * parseFloat(price || 0);
                    const discountPrice = parseFloat(discount/100 || 0) * parseFloat(totalPrice);
                    const totalPriceAfterDiscount = totalPrice - discountPrice;

                    return totalPriceAfterDiscount.toFixed(2);
                  };

                  return (
                    <Box display="flex" flexDirection="column" gap={2}>
                      <Box display="flex" flexDirection="row" justifyContent="space-between" gap={2}>
                        <Box width={150}>
                          <Button
                            onClick={() => push(initialDetailValues)}
                            variant="contained"
                            startIcon={<Add />}
                            sx={{ mt: 2, mb: 2 }}
                          >
                            New Item
                          </Button>
                        </Box>

                        <Box display="flex" flexDirection="row" alignItems="center">
                          <Field name="totalDiscountPercentage">
                            {({ field, meta }) => (
                              <TextField
                                {...field}
                                type="number"
                                variant="outlined"
                                size="small"
                                disabled={values.isOTSChecked ? false : true}
                                onChange={(e) => {
                                  const newValue = e.target.value;
                                  setFieldValue('totalDiscountPercentage', newValue);

                                  if(values.isOTSChecked) {
                                    values.orderDetails.forEach((od, idx) => {
                                      setFieldValue('orderDetails[' + idx + '].discount', newValue);
                                      setFieldValue('orderDetails[' + idx + '].total', 
                                                     calculateTotal(values.orderDetails[idx].quantity, values.orderDetails[idx].unitPrice, newValue));
                                    });
                                  }

                                }}
                                error={meta.touched && Boolean(meta.error)}
                                helperText={meta.touched && meta.error}
                                InputProps={{
                                  endAdornment: (
                                    <InputAdornment
                                      position="end"
                                      disablePointerEvents
                                    >
                                      <div
                                        style={{
                                          backgroundColor: '#f0f0f0',
                                          padding: '6px 10px',
                                          borderLeft: '1px solid #ccc',
                                          borderTopRightRadius: 4,
                                          borderBottomRightRadius: 4,
                                          fontSize: '0.875rem',
                                        }}
                                      >
                                        %
                                      </div>
                                    </InputAdornment>
                                  ),
                                  sx: {
                                    paddingRight: 0, // Removes internal padding from the input container
                                  },
                                }}
                                inputProps={{
                                  style: {
                                    paddingRight: 0, // Removes input's internal right padding
                                  },
                                }}
                                style={{
                                  width: '10vw',
                                }}
                              />
                            )}
                          </Field>

                          <Field name="isOTSChecked">
                            {({ field }) => (
                              <FormControlLabel
                                control={
                                  <Checkbox
                                    {...field}
                                    checked={field.value}
                                    onChange={(e) => {
                                      const isChecked = e.target.checked;
                                      setFieldValue('isOTSChecked', isChecked);
                                      setFieldValue('totalDiscountPercentage', isChecked ? 0 : '');

                                      if(isChecked) {
                                        setFieldValue('totalDiscountPercentage',  0);
                                        values.orderDetails.forEach((od, idx) => {
                                          setFieldValue('orderDetails[' + idx + '].discount', 0);
                                          setFieldValue('orderDetails[' + idx + '].total', 
                                                         calculateTotal(values.orderDetails[idx].quantity, values.orderDetails[idx].unitPrice, 0));
                                        });
                                      }
                                      else {
                                        setFieldValue('totalDiscountPercentage',  '');
                                        setFieldError('totalDiscountPercentage', undefined);
                                        setTouched({ totalDiscountPercentage: false }, false);
                                      }
                                    }}
                                  />
                                }
                                label="One-time Set Discount"
                                sx={{
                                  marginLeft: '10px',
                                }}
                              />
                            )}
                          </Field>
                        </Box>
                      </Box>

                      <Box height={300} width="100%">
                        <DataGrid
                          localeText={{ noRowsLabel: 'No record found.' }}
                          rows={(values.orderDetails || []).map((item, index) => ({
                            id: index,
                            ...item,
                            total: calculateTotal(item.quantity, item.unitPrice, item.discount),
                          }))}
                            columns={[
                              {
                                field: 'itemImage',
                                headerName: '',
                                width: 0,
                                sortable: false,
                                filterable: false,
                                hideable: false,
                                disableColumnMenu: true,
                                editable: false,
                              },
                              {
                                field: 'displayImage',
                                headerName: '',
                                width: 110,
                                sortable: false,
                                filterable: false,
                                disableColumnMenu: true,
                                renderCell: (params) => (
                                  <Box display="flex" justifyContent="center">
                                    <UploadPreviewImage
                                      key={`${params.row.id}-${params.row.itemImage || 'no-image'}`}
                                      frameWidth="50px"
                                      frameHeight="50px"
                                      recordId={`preview-${params.row.id}`}
                                      viewMode
                                      imagePath={params.row.itemImage}
                                    />
                                  </Box>
                                )
                              },
                              {
                                field: 'itemCode',
                                headerName: 'Item Name',
                                width: 350,
                                sortable: false,
                                filterable: false,
                                hideable: false,
                                disableColumnMenu: true,
                                editable: true,
                                cellClassName: (params) => {
                                  const isEmpty = params.value === '';
                                  return isEmpty ? 'required-cell' : '';
                                },
                                valueFormatter: (params) => {
                                  const item = itemList.find(item => item.itemCode === params);
                                  return item ? item.itemName : params;
                                },
                                renderEditCell: (params) => {
                                  const { id, field, value, api } = params;
                              
                                  const handleChange = (event, newValue) => {
                                    if(newValue) {
                                      const foundItem = itemList.find(item =>
                                        item.itemName.toLowerCase() === newValue.itemName.toLowerCase()
                                      );
                                      if (foundItem) {
                                        api.setEditCellValue({ id, field, value: foundItem.itemCode });
                                        api.setEditCellValue({ id, field: 'itemName', value: foundItem.itemName });
                                        api.setEditCellValue({ id, field: 'itemImage', value: foundItem.itemImage });
                                      }
                                    }
                                    
                                  };
                              
                                  const handleInputChange = (event, newInputValue) => {
                                    const foundItem = itemList.find(item =>
                                      item.itemName.toLowerCase() === newInputValue.toLowerCase()
                                    );

                                    if(foundItem) {
                                      api.setEditCellValue({ id, field, value: foundItem.itemCode });
                                      api.setEditCellValue({ id, field: 'itemName', value: foundItem.itemName });
                                      api.setEditCellValue({ id, field: 'itemImage', value: foundItem.itemImage });
                                    }
                                    else {
                                      api.setEditCellValue({ id, field, value: newInputValue });
                                      api.setEditCellValue({ id, field: 'itemName', value: newInputValue });
                                      api.setEditCellValue({ id, field: 'itemImage', value: null });
                                    }
                                  };
                              
                                  const selectedItem =
                                    itemList.find(item => item.itemCode === value) ||
                                    (value === 'TEMP'
                                      ? { itemCode: 'TEMP', itemName: params.row.itemName }
                                      : typeof value === 'string'
                                      ? { itemCode: value, itemName: value }
                                      : null);
                              
                                  return (
                                    <Autocomplete
                                      freeSolo
                                      fullWidth
                                      options={itemList}
                                      getOptionLabel={(option) =>
                                        typeof option === 'string' ? option : option.itemName
                                      }
                                      filterOptions={(options, params) =>
                                        options.filter(option =>
                                          option.itemName.toLowerCase().includes(params.inputValue.toLowerCase())
                                        )
                                      }
                                      renderOption={(props, option) => (
                                        <li {...props} key={option.itemCode}>
                                          <Box display="flex" flexDirection="column">
                                              <Typography variant="body1" fontWeight="bold">
                                                {option.itemName}
                                              </Typography>
                                              <Typography variant="body2" color="textSecondary">
                                                SKU: {option.sku}
                                              </Typography>
                                            </Box>
                                        </li>
                                      )}
                                      value={selectedItem}
                                      onChange={handleChange}
                                      onInputChange={handleInputChange}
                                      renderInput={(params) => (
                                        <TextField
                                          {...params}
                                          autoFocus
                                          variant="standard"
                                          fullWidth
                                          InputProps={{
                                            ...params.InputProps,
                                            disableUnderline: true,
                                            sx: {
                                              height: '100%',
                                              '& fieldset': { border: 'none' },
                                            },
                                          }}
                                        />
                                      )}
                                      sx={{ width: '100%' }}
                                    />
                                  );
                                },
                              },
                              {
                                field: 'itemName',
                                headerName: '',
                                width: 0,
                                sortable: false,
                                filterable: false,
                                hideable: false,
                                disableColumnMenu: true,
                                editable: false,
                              },
                              {
                                field: 'description',
                                headerName: '',
                                width: 0,
                                sortable: false,
                                filterable: false,
                                hideable: false,
                                disableColumnMenu: true,
                                editable: false,
                              },
                              {
                                field: 'remainingStockQty',
                                headerName: 'Remaining Qty',
                                width: 150,
                                sortable: false,
                                filterable: false,
                                hideable: false,
                                disableColumnMenu: true,
                                editable: false,
                                type: 'number',
                              },
                              {
                                field: 'quantity',
                                headerName: 'Qty',
                                width: 150,
                                sortable: false,
                                filterable: false,
                                hideable: false,
                                disableColumnMenu: true,
                                editable: true,
                                type: 'number',
                                cellClassName: (params) => {
                                  const isEmpty = !params.value || params.value === 0;
                                  const isInvalid = params.value < 0;
                                  return isEmpty ? 'required-cell' : isInvalid ? 'invalid-cell' : '';
                                },
                              },
                              {
                                field: 'unitPrice',
                                headerName: 'Unit Price (RM)',
                                width: 250,
                                sortable: false,
                                filterable: false,
                                hideable: false,
                                disableColumnMenu: true,
                                editable: true,
                                type: 'number',
                                cellClassName: (params) => {
                                  const isEmpty = params.value === null;
                                  const isInvalid = params.value < 0.00;
                                  return isEmpty ? 'required-cell' : isInvalid ? 'invalid-cell' : '';
                                },
                              },
                              {
                                field: 'discount',
                                headerName: 'Discount (%)',
                                width: 150,
                                sortable: false,
                                filterable: false,
                                hideable: false,
                                disableColumnMenu: true,
                                editable: values.isOTSChecked ? false : true,
                                type: 'number',
                                cellClassName: (params) => {
                                  const isEmpty = params.value === null;
                                  const isInvalid = params.value < 0 || params.value > 100;
                                  return isEmpty ? 'required-cell' : isInvalid ? 'invalid-cell' : '';
                                },
                              },
                              {
                                field: 'total',
                                headerName: 'Total (RM)',
                                width: 250,
                                sortable: false,
                                filterable: false,
                                hideable: false,
                                disableColumnMenu: true,
                                editable: false,
                                type: 'number',
                              },
                              {
                                field: 'actions',
                                headerName: 'Actions',
                                width: 100,
                                sortable: false,
                                filterable: false,
                                hideable: false,
                                disableColumnMenu: true,
                                renderCell: (params) => (
                                  <Button
                                    variant="outlined"
                                    color="error"
                                    size="small"
                                    onClick={() => remove(params.id)}
                                  >
                                    Delete
                                  </Button>
                                ),
                              }
                            ]}
                            columnVisibilityModel={{
                              remainingStockQty : false,
                              itemImage: false,
                              itemName: false,
                              description: false,
                              actions: true,
                            }}
                            processRowUpdate={(newRow, oldRow) => {
                              const updatedItems = [...values.orderDetails];
                              
                              let itemName = newRow.itemCode !== '' &&  itemList.find(item => item.itemCode === newRow.itemCode) !== undefined? 
                                  itemList.find(item => item.itemCode === newRow.itemCode).itemName
                                  :
                                  newRow.itemCode;

                              let itemDescription = newRow.itemCode !== '' &&  itemList.find(item => item.itemCode === newRow.itemCode) !== undefined? 
                              itemList.find(item => item.itemCode === newRow.itemCode).description
                              :
                              '';

                              updatedItems[newRow.id] = {
                                ...newRow,
                                itemImage: itemList.find(item => item.itemCode === newRow.itemCode) !== undefined?
                                  itemList.find(item => item.itemCode === newRow.itemCode).itemImage
                                  :
                                  null,
                                itemName: itemName,
                                description: itemDescription,
                                remainingStockQty: parseInt(Number(newRow.remainingStockQty)),
                                quantity: parseInt(Number(newRow.quantity)),
                                unitPrice: Number(newRow.unitPrice).toFixed(2),
                                total: calculateTotal(newRow.quantity, newRow.unitPrice, newRow.discount),
                              };

                              setFieldValue('orderDetails', updatedItems, true);
                              return newRow;
                            }}
                            onProcessRowUpdateError={(error) => {
                              console.error('Row update error:', error);
                              // Optional: Show a toast/snackbar here
                            }}
                            pagination={false} // disables pagination logic
                            pageSize={values.orderDetails ? values.orderDetails.length : 0}
                            hideFooterPagination={true} // hide the pagination UI
                            hideFooterSelectedRowCount={true} // optional: hide row selection count
                            sx={{
                              height: 300,
                              width: '100%',
                              '& .MuiDataGrid-cell--editing': {
                                backgroundColor: 'white',
                                border: '1px solid #ccc',
                              },
                              '& .MuiDataGrid-cell': {
                                border: '1px solid #e0e0e0',
                              },
                              '& .MuiDataGrid-row': {
                                borderBottom: '1px solid #e0e0e0',
                              },
                              '& .MuiDataGrid-columnHeaders': {
                                backgroundColor: '#f5f5f5',
                                fontWeight: 'bold',
                              },
                              '& .MuiDataGrid-columnHeaderTitle': {
                                fontWeight: 'bold',
                              },
                              '& .MuiDataGrid-columnSeparator': {
                                display: 'none',
                              },
                              '& .required-cell': {
                                backgroundColor: '#ffeaea',
                                borderColor: '#ff0000',
                              },
                              '& .invalid-cell': {
                                backgroundColor: '#fff3cd',
                                borderColor: '#ffc107',
                              },
                            }}
                            slots={{
                              footer: () => {
                                const grandTotal = values.orderDetails.reduce((sum, item) =>
                                  sum + parseFloat(item.quantity || 0) * parseFloat(item.unitPrice || 0) * (1 - parseFloat(item.discount || 0) / 100), 0);
                              
                                // Update other fields also
                                values.totalAmount = grandTotal.toFixed(2);

                                const totalDiscountPrice = values.orderDetails.reduce((sum, item) =>
                                  sum + parseFloat(item.quantity || 0) * parseFloat(item.unitPrice || 0) * (parseFloat(item.discount/100 || 0))
                                , 0);

                                values.totalDiscountPrice = totalDiscountPrice.toFixed(2);


                                const subTotal = values.orderDetails.reduce((sum, item) =>
                                  sum + parseFloat(item.quantity || 0) * parseFloat(item.unitPrice || 0)
                                , 0);

                                values.subTotal = subTotal.toFixed(2);

                                return (
                                  <div style={{
                                    height: '50px',
                                    alignContent: 'center',
                                    padding: '8px 16px',
                                    width: '100%',
                                    textAlign: 'right',
                                    fontWeight: 'bold',
                                    borderTop: '1px solid #ccc',
                                    backgroundColor: '#f9f9f9'
                                  }}>
                                    Total Items: {values.orderDetails.length} | Grand Total: RM {grandTotal.toFixed(2)}
                                  </div>
                                );
                              }
                            }}
                        />
                      </Box>
                    </Box>
                  );
                }}
              </FieldArray>
            </Box>

            {/* Error message for empty Item and invalid input of item details */}
            {typeof errors.orderDetails === 'string' && (
              <div style={{ color: 'red', marginTop: 8 }}>
                {errors.orderDetails}
              </div>
            )}

            {Array.isArray(errors.orderDetails) &&
              errors.orderDetails.map((rowError, index) => (
                rowError && (
                  <div key={index} style={{ color: 'red' }}>
                    Row {index + 1}:
                    {Object.entries(rowError).map(([key, val]) => (
                      <div key={key}>- {val}</div>
                    ))}
                  </div>
                )
            ))}

            <Box display="flex" flexDirection="row" gap={5}>
              {/* Remarks */}
              <Box display="flex" alignItems="top" gap={2}>
                <Box width="200px">
                  <Typography
                    variant="body2"
                    color="textSecondary"
                  >
                    Remarks
                  </Typography>
                </Box>

                <Field
                  name="remarks"
                  as={TextField}
                  multiline
                  rows={5}
                  variant="outlined"
                  size="small"
                  error={touched.remarks && !!errors.remarks}
                  helperText={touched.remarks && errors.remarks}
                  style={{ width: '25vw' }}
                />
              </Box>

              {/* Transaction Details */}
              <Box display="flex" alignItems="center" gap={2} bgcolor="#f9f9fb" borderRadius={2} height="200px" width="100%" maxWidth="730px">
                <Box display="flex" flexDirection="column" p={3} justifyContent="space-between" height="100%" width="100%">
                  <Box display="flex" flexDirection="row" justifyContent="space-between" gap={2}>
                    <Typography>Sub Total</Typography>
                    <Typography>{values.subTotal}</Typography>
                  </Box>
                  <Box display="flex" flexDirection="row" justifyContent="space-between" gap={2}>
                    <Box display="flex" alignItems="center">
                      <Typography>Discount</Typography>
                    </Box>
                    
                    <Box display="flex" alignItems="center">
                      <Typography>{values.totalDiscountPrice}</Typography>
                    </Box>
                    
                  </Box>
                  <Box display="flex" flexDirection="row" justifyContent="space-between" gap={2}>
                    <Typography fontWeight="bold" fontSize="1.2em">Total</Typography>
                    <Typography fontWeight="bold" fontSize="1.2em">{values.totalAmount}</Typography>
                  </Box>
                </Box>
              </Box>
            </Box>
          </Box>

          <Box
            sx={{
              zIndex: 2,
              position: 'sticky',
              bottom: 0,
              bgcolor: 'background.paper',
              py: 2,
              borderTop: '1px solid #ccc',
              px: 2,
              display: 'flex',
              justifyContent: 'flex-start',
              boxShadow: showBottomShadow ? '0 -4px 6px -4px rgba(0,0,0,0.2)' : 'none',
            }}
          >

            <Field type="hidden" name="action" />
            <Button 
              type="submit" 
              variant="contained" 
              sx={{ mr: 2 }}
              onClick={() => setFieldValue('status', 'DRAFT')}
            >
              Save As Draft
            </Button>
            <Button 
              type="submit" 
              variant="contained" 
              sx={{ mr: 2 }}
              onClick={() => setFieldValue('status', 'PENDING_QUOTATION')}
            >
              Send For Quotation
            </Button>
            <Button variant="outlined" onClick={() => onClose(previousPage, order)}>
              Cancel
            </Button>
          </Box>
        </Form>
      )}
    </Formik>
  );
}

export default PurchaseOrdersFormPage;
