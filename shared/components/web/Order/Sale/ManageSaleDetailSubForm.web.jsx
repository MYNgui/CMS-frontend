import React, { useEffect, useState, useRef } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, MenuItem, Select, Box, Stack, Typography, Paper } from '@mui/material';
import {
  Add,
  RestartAlt
} from '@mui/icons-material';
import { Formik, Form, Field, FieldArray } from 'formik';
import { 
  DataGrid,
} from '@mui/x-data-grid';
import * as yup from 'yup';
import axios from 'axios';

//FOR Right-To-Left Field purpose
import { createTheme, ThemeProvider } from '@mui/material/styles';
import rtlPlugin from 'stylis-plugin-rtl';
import { prefixer } from 'stylis';
import { CacheProvider } from '@emotion/react';
import createCache from '@emotion/cache';
import CustomDialog from '../../Common/NotificationDialog.web';
import PreviewSupplier from '../../Common/PreviewSupplier.web';


// Validation schema
const saleSubDetailValidationSchema = yup.object({
  contactCode: yup.string().required('Customer is required'),
  orderSubDetail: yup.array()
    .of(
      yup.object().shape({
        productCode: yup.string().required('Item is required'),
        quantity: yup.number()
          .required('Quantity is required')
          .min(1, 'Quantity must be at least 1'),
        price: yup.number()
          .required('Price is required')
          .min(0, 'Price cannot be negative'),
        discount: yup.number()
          .min(0, 'Discount must be at least 0%')
          .max(100, 'Discount must be at most 100%')
          .typeError('Discount must be a number'),
      })
    ).min(1, 'At least one item is required'),
});

function ManageSaleDetailSubForm({ open, onClose, onSuccess, orderDetail, selectedSupplier, viewMode }) {

    //FOR Right-To-Left Field purpose
    const theme = createTheme({
      direction: 'rtl',
    });
    
    const cacheRtl = createCache({
      key: 'muirtl',
      stylisPlugins: [prefixer, rtlPlugin],
    });

    const [orderSubDetail, setOrderSubDetail] = useState(null);

    const initialValues = orderDetail ||
    {
        orderDetailCode:'',
        contactCode: '',
        orderSubDetail: [],
        subTotal: 0.00,
        totalDiscountPrice: 0.00,
        totalNetPrice: 0.00,
        netPayment: 0.00,
        changeAmt: 0.00,
        dueAmt: 0.00,
        status: '',
    };

    const initialSubDetailValues = {
        productCode: '',
        productName: '',
        remainingStockQty: 0,
        quantity: 0,
        price: 0.00,
        discount: 0,
        totalPrice: 0,
    };

    const dialogSize = {
      height: "100vh", // Almost full height
      width: "95vw",  // Almost full width
      margin: 0, // No extra margin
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

    const dialogRef = useRef();

    const showDialog = (message, options, type) => {
      let buttonOptions = [];
      options.forEach(option => {
      buttonOptions.push(
          {
              text: option.buttonText,
              onClick: option.onClick,
              className: option.buttonClassName,
          }
      );
      });

      dialogRef.current.open(message, buttonOptions, type);
    };

    const [customerList, setCustomerList] = useState([]);
    const [supplierList, setSupplierList] = useState([]);
    const [selectedODSupplier, setSelectedODSupplier] = useState(null);
    const [productList, setProductList] = useState([]);

    const API_URL = `http://${import.meta.env.VITE_CMS_BACKEND_URL}:5000/crud`;

    // Axios instance for API requests
    const api = axios.create({
        baseURL: API_URL,
    });

    useEffect(() => {
      if(orderDetail && orderDetail.contactCode!== '') {
        // Set Company Name (order by) details IF read
        let selectedSUPCode = selectedSupplier;
        let selectedSupplierData = supplierList.find(s => s.supplierCode === selectedSUPCode) || '';
        setSelectedODSupplier(selectedSupplierData); 
        console.log(selectedODSupplier);
      }
    }, [orderDetail]);

    useEffect(() => {
      console.log(selectedSupplier);
      fetchSupplierList(selectedSupplier);
      // Set Company Name (order by) details IF read
      let selectedSUPCode = selectedSupplier;
      let selectedSupplierData = supplierList.find(s => s.supplierCode === selectedSUPCode) || '';
      setSelectedODSupplier(selectedSupplierData); 
    }, [selectedSupplier]);

    useEffect(() => {
      fetchCustomerList();
      fetchProductList(selectedSupplier);
    }, [open]);

    const fetchCustomerList = async () => {
        try 
      {
        const response = await api.get(`/contacts/getContactsByType/CUS`);
        console.log(response.data);
        
        let customersData = response.data;
        let resultList = [];

        customersData.forEach(customerData => {
          let customerObj = {
            customerCode: customerData.contactCode,
            customerName: customerData.displayName,
            customerAddress1: customerData.address1,
            customerAddress2: customerData.address2,
            customerAddress3: customerData.address3,
          };
          resultList.push(customerObj);
        });

        setCustomerList(resultList);
      } catch (error) {
        console.error('Error fetching customer contact:', error);
      }
    };

    const fetchSupplierList = async (selectedSupplier) => {
      try 
      {
        const response = await api.get(`/contacts/getContactsByType/SUP`);
        console.log(response.data);
        
        let suppliersData = response.data;
        let resultList = [];

        suppliersData.forEach(supplierData => {
          let supplierObj = {
            supplierCode: supplierData.contactCode,
            supplierName: supplierData.displayName,
            supplierAddress1: supplierData.address1,
            supplierAddress2: supplierData.address2,
            supplierAddress3: supplierData.address3,
          };
          resultList.push(supplierObj);
        });

        setSupplierList(resultList);
      } catch (error) {
        console.error('Error fetching supplier contact:', error);
      }
    };

    const fetchProductList = async (supplierCode) => {
      try 
      {
        const response = await api.get(`/products/getProductsBySupplier/${supplierCode}`);
        console.log(response.data);

        setProductList(response.data); 
      } catch (error) {
        console.error('Error fetching product items:', error);
      }
    };

    const handleSubmit = async (values, { resetForm }) => {
      try {
        let action = '';
        if(orderDetail) {
          action = 'U';
        }
        else {
          action = 'C';
        }

        console.log(values);
        resetForm();
        onSuccess(values, action);
        onClose();
      } catch (error) {
        console.error('Error saving sale details:', error);
        alert('Failed to save the sale details. Please try again.');
      }
    };

    const handlePriceChange = (event, setFieldValue) => {
      const { name, value } = event.target;

      // Allow only numbers and up to 2 decimal places
      if (value === "" || !isNaN(value)) {
        setFieldValue(name, value);
      }
    };

    const handlePriceBlur = (event, setFieldValue) => {
      const { name, value } = event.target;

      // Round the value to 2 decimal places on blur
      if (value !== "" && !isNaN(value)) {
        setFieldValue(name, parseFloat(value).toFixed(2));
      }
      else {
        setFieldValue(name, "0.00");
      }
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="false" PaperProps={{ style: dialogSize }}>
        <DialogTitle>{viewMode ?  "View Sale" : (orderSubDetail ? 'Edit Sale' : 'New Sale')}</DialogTitle>
        <DialogContent>

        {/* Custom Dialog */}
        <CustomDialog ref={dialogRef} />

        <Formik
            initialValues={initialValues}
            validationSchema={saleSubDetailValidationSchema}
            onSubmit={handleSubmit}
          >
            {({ values, setFieldValue, errors, touched, handleChange, handleBlur }) => {

              const resetOrderSubDetail = (action, event) => {
                let dialogMsg = 'Are you sure you want to reset?\nAll Sale Items will be reset ALSO.';

                if((action === 'reset')) {
                  showDialog(dialogMsg, 
                    [
                      {
                        buttonText: 'Cancel',
                        onClick: () => {},
                        buttonClassName: 'dialog-cancel'
                      },
                      {
                        buttonText: 'OK',
                        onClick: async () => {
                            setFieldValue('orderSubDetail', []);
                            setFieldValue('netPayment', 0.00);

                            setFieldValue('contactCode', '');
                        },
                        buttonClassName: 'dialog-confirm'
                      }
                    ],
                      "warning"
                  );
                }
              };

              return (
              <Form>
                {/* Check validation errors */}
                {/* {console.log(errors, touched)}   */}
                <div
                  id='subformTable'
                >

                  <div
                    id='row1'
                    style={{
                      marginTop: '50px',
                    }}
                  >
                    <div style={{display: "inline-block", float: "left"}}>
                        <Field
                            as={TextField}
                            name="contactCode"
                            label="Customer"
                            disabled={viewMode}
                            select
                            SelectProps={{
                                MenuProps: {
                                PaperProps: {
                                    style: {
                                    maxHeight: 200, // Set dropdown max height (adjust as needed)
                                    overflowY: "auto",
                                    },
                                },
                                },
                            }}
                            error={touched.contactCode && Boolean(errors.contactCode)}
                            helperText={touched.contactCode && errors.contactCode}
                            style={{ float: "left", width: "15vw" }}
                            slotProps={{
                                inputLabel: {
                                shrink: true,
                            },
                            }}
                        >
                            {
                                customerList.map((item, idx) => (
                                    <MenuItem value={item.customerCode} key={idx}>{item.customerName}</MenuItem>
                                ))
                            }

                            {/* <MenuItem value='test' key='1'>test</MenuItem> */}
                        </Field>

                        <Button
                            variant="outlined"
                            color="primary"
                            disabled={viewMode}
                            onClick={() => {
                                resetOrderSubDetail('reset');
                            }}
                            style={{ marginLeft: '20px', marginTop: "10px" }}
                        >
                            <RestartAlt />
                        </Button>
                    </div>
                    

                    <div style={{display: "inline-block", float: "right"}}>
                        <Field
                            as={TextField}
                            name="orderBy"
                            label="Company Name (Supplier)"
                            value={selectedSupplier}
                            disabled="true"
                            select
                            SelectProps={{
                                MenuProps: {
                                PaperProps: {
                                    style: {
                                    maxHeight: 200, // Set dropdown max height (adjust as needed)
                                    overflowY: "auto",
                                    },
                                },
                                },
                            }}
                            error={touched.orderBy && Boolean(errors.orderBy)}
                            helperText={touched.orderBy && errors.orderBy}
                            style={{ width: "15vw" }}
                            slotProps={{
                                inputLabel: {
                                shrink: true,
                            },
                            }}
                        >
                            {
                                supplierList.map((item, idx) => (
                                    <MenuItem value={item.supplierCode} key={idx}>{item.supplierName}</MenuItem>
                                ))
                            }

                            {/* <MenuItem value='test' key='1'>test</MenuItem> */}
                        </Field>

                        <div style={{display: "inline-block", marginLeft: "20px", marginTop: "10px"}}>
                            <PreviewSupplier supplier={selectedODSupplier} />
                        </div>
                    </div>
                    
                    
                  </div>
                  
                  <div
                    id='row2'
                    style={{display: "inline-block", width: "100%"}}
                  >
                    {/* 'Available Stock Products' table here */}
                    <FieldArray name="orderSubDetail">
                      {({ push, remove, form }) => {
                        //const { values } = form;

                        const calculateTotal = (quantity, price, discount) => {
                          const totalPrice = parseFloat(quantity || 0) * parseFloat(price || 0);
                          const discountPrice = parseFloat(discount/100 || 0) * parseFloat(totalPrice);
                          const totalPriceAfterDiscount = totalPrice - discountPrice;

                          return totalPriceAfterDiscount.toFixed(2);
                        };

                        return (
                          <>
                            <Button
                              onClick={() => push(initialSubDetailValues)}
                              variant="contained"
                              disabled={viewMode ? true : false}
                              startIcon={<Add />}
                              sx={{ mt: 2, mb: 2 }}
                            >
                              New Item
                            </Button>

                            <div style={{ height: 300, width: '100%' }}>
                              <DataGrid
                                rows={(values.orderSubDetail || []).map((item, index) => ({
                                  id: index,
                                  ...item,
                                  totalPrice: calculateTotal(item.quantity, item.price, item.discount),
                                }))}
                                  columns={[
                                    {
                                      field: 'rowNumber',
                                      headerName: '#',
                                      width: 60,
                                      sortable: false,
                                      filterable: false,
                                      disableColumnMenu: true,
                                      renderCell: (params) => {
                                        return params.api.getRowIndexRelativeToVisibleRows(params.row.id) + 1;
                                      },
                                    },
                                    {
                                      field: 'productCode',
                                      headerName: 'Item Name',
                                      width: 350,
                                      editable: true,
                                      cellClassName: (params) => {
                                        const isEmpty = !params.value || params.value === '';
                                        return isEmpty ? 'required-cell' : '';
                                      },
                                      valueFormatter: (params) => {
                                        const product = productList.find(item => item.productCode === params);
                                        return product ? product.productName : params;
                                      },
                                      renderEditCell: (params) => {
                                        const { id, field, value, api } = params;

                                        const handleSelectChange = (event) => {
                                          const newValue = event.target.value;
                                          api.setEditCellValue({ id, field, value: newValue }, event);
                                        };

                                        return (
                                          <TextField
                                            select
                                            value={value || ''}
                                            onChange={handleSelectChange}
                                            fullWidth
                                            variant="standard"
                                            SelectProps={{
                                              MenuProps: {
                                                PaperProps: {
                                                  style: {
                                                    maxHeight: 200,
                                                    overflowY: "auto",
                                                  },
                                                },
                                              },
                                              disableUnderline: true, // remove underline
                                            }}
                                            InputProps={{
                                              disableUnderline: true, // remove underline border
                                              sx: {
                                                height: '100%',
                                                border: 'none',
                                                '& fieldset': { border: 'none' }, // removes box border
                                              }
                                            }}
                                          >
                                            {
                                              productList.map((item, idx) => (
                                                <MenuItem value={item.productCode} key={idx}>{item.productName}</MenuItem>
                                              ))
                                            }
                                          </TextField>
                                        );
                                      }
                                    },
                                    {
                                      field: 'productName',
                                      headerName: '',
                                      width: 0,
                                      editable: false,
                                    },
                                    {
                                      field: 'remainingStockQty',
                                      headerName: 'Remaining Qty',
                                      width: 150,
                                      editable: false,
                                      type: 'number',
                                    },
                                    {
                                      field: 'quantity',
                                      headerName: 'Qty',
                                      width: 150,
                                      editable: true,
                                      type: 'number',
                                      cellClassName: (params) => {
                                        const isEmpty = !params.value || params.value === 0;
                                        const isInvalid = params.value < 0;
                                        return isEmpty ? 'required-cell' : isInvalid ? 'invalid-cell' : '';
                                      },
                                    },
                                    {
                                      field: 'price',
                                      headerName: 'Price (RM)',
                                      width: 250,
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
                                      editable: true,
                                      type: 'number',
                                      cellClassName: (params) => {
                                        const isEmpty = params.value === null;
                                        const isInvalid = params.value < 0 || params.value > 100;
                                        return isEmpty ? 'required-cell' : isInvalid ? 'invalid-cell' : '';
                                      },
                                    },
                                    {
                                      field: 'totalPrice',
                                      headerName: 'Total Price (RM)',
                                      width: 250,
                                      editable: false,
                                      type: 'number',
                                    },
                                    {
                                      field: 'actions',
                                      headerName: 'Actions',
                                      width: 100,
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
                                    productName: false,
                                    actions: viewMode ? false : true,
                                  }}
                                  processRowUpdate={(newRow, oldRow) => {
                                    const updatedItems = [...values.orderSubDetail];
                                    
                                    let productName = newRow.productCode !== '' ? 
                                                        productList.find(product => product.productCode === newRow.productCode).productName
                                                        :
                                                        '';

                                    updatedItems[newRow.id] = {
                                      ...newRow,
                                      productName: productName,
                                      remainingStockQty: parseInt(Number(newRow.remainingStockQty)),
                                      quantity: parseInt(Number(newRow.quantity)),
                                      price: Number(newRow.price).toFixed(2),
                                      totalPrice: calculateTotal(newRow.quantity, newRow.price, newRow.discount),
                                    };

                                    setFieldValue('orderSubDetail', updatedItems, true);
                                    return newRow;
                                  }}
                                  onProcessRowUpdateError={(error) => {
                                    console.error('Row update error:', error);
                                    // Optional: Show a toast/snackbar here
                                  }}
                                  pagination={false} // disables pagination logic
                                  pageSize={values.orderSubDetail ? values.orderSubDetail.length : 0}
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
                                      const grandTotal = values.orderSubDetail.reduce((sum, item) =>
                                        sum + parseFloat(item.quantity || 0) * parseFloat(item.price || 0) * (1 - parseFloat(item.discount || 0) / 100), 0);
                                    
                                      // Update other fields also
                                      values.totalNetPrice = grandTotal.toFixed(2);

                                      const totalDiscountPrice = values.orderSubDetail.reduce((sum, item) =>
                                        sum + parseFloat(item.quantity || 0) * parseFloat(item.price || 0) * (parseFloat(item.discount/100 || 0))
                                      , 0);

                                      values.totalDiscountPrice = totalDiscountPrice.toFixed(2);


                                      const subTotal = values.orderSubDetail.reduce((sum, item) =>
                                        sum + parseFloat(item.quantity || 0) * parseFloat(item.price || 0)
                                      , 0);

                                      values.subTotal = subTotal.toFixed(2);

                                      const dueAmt = values.totalNetPrice - values.netPayment >= 0 ? values.totalNetPrice - values.netPayment : 0;
                                      values.dueAmt = dueAmt.toFixed(2);

                                      const changeAmt = values.totalNetPrice - values.netPayment < 0 ? values.netPayment - values.totalNetPrice : 0;
                                      values.changeAmt = changeAmt.toFixed(2);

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
                                          Total Items: {values.orderSubDetail.length} | Grand Total: RM {grandTotal.toFixed(2)}
                                        </div>
                                      );
                                    }
                                  }}
                              />
                            </div>
                          </>
                        );
                      }}
                    </FieldArray>

                    {/* Error message for empty Item and invalid input of item details */}
                    {typeof errors.orderSubDetail === 'string' && (
                      <div style={{ color: 'red', marginTop: 8 }}>
                        {errors.orderSubDetail}
                      </div>
                    )}

                    {Array.isArray(errors.orderSubDetail) &&
                      errors.orderSubDetail.map((rowError, index) => (
                        rowError && (
                          <div key={index} style={{ color: 'red' }}>
                            Row {index + 1}:
                            {Object.entries(rowError).map(([key, val]) => (
                              <div key={key}>- {val}</div>
                            ))}
                          </div>
                        )
                    ))}

                  </div>

                  <Stack direction="row" spacing={4} alignItems="flex-start">
                    {!viewMode && (
                      <div
                        id='colorLegend'
                      >
                      <Paper
                        elevation={2}
                        sx={{
                          p: 2,
                          mt: 2,
                          maxWidth: 500,
                          borderRadius: 2,
                          backgroundColor: '#fafafa',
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
                                  width: 30,
                                  height: 30,
                                  backgroundColor: item.color,
                                  border: item.border,
                                  borderRadius: 1,
                                }}
                              />
                              <Typography variant="body2">{item.label}</Typography>
                            </Stack>
                          ))}
                        </Stack>
                      </Paper>
                      </div>
                    )}
                    

                    <Stack direction="column" spacing={1} sx={{ flex: 1 }}>
                      <div
                        id='row3'
                        dir='rtl'
                      >
                        <CacheProvider value={cacheRtl}>
                          <ThemeProvider theme={theme}>
                              <Field
                                dir="rtl"
                                style={{
                                  marginTop: '20px',
                                  marginLeft: '20px',
                                  width: '20%',
                                  alignContent: 'right',
                                }}
                                as={TextField}
                                margin="normal"
                                name="totalNetPrice"
                                type="number"
                                label="Total Net Payment (RM)"
                                disabled={true}
                                onChange={(event) => {
                                  handleChange(event);
                                  handlePriceChange(event, setFieldValue);
                                }}
                                onBlur={(event) => {
                                  handleBlur(event);
                                  handlePriceBlur(event, setFieldValue);
                                }}
                                error={touched.totalNetPrice && Boolean(errors.totalNetPrice)}
                                helperText={touched.totalNetPrice && errors.totalNetPrice}
                              />
                          </ThemeProvider>
                        </CacheProvider>

                        <div style={{ display: 'inline-block', marginTop: '30px' }}>=</div>

                        <Field
                          style={{
                            marginTop: '20px',
                            marginLeft: '20px',
                            marginRight: '20px',
                            width: '20%',
                            alignContent: 'right',
                          }}
                          as={TextField}
                          margin="normal"
                          name="totalDiscountPrice"
                          type="number"
                          label="Total Discount Price (RM)"
                          disabled={true}
                          onChange={(event) => {
                            handleChange(event);
                            handlePriceChange(event, setFieldValue);
                          }}
                          onBlur={(event) => {
                            handleBlur(event);
                            handlePriceBlur(event, setFieldValue);
                          }}
                          error={touched.totalDiscount && Boolean(errors.totalDiscount)}
                          helperText={touched.totalDiscount && errors.totalDiscount}
                        />
                          
                        <div style={{ display: 'inline-block', marginTop: '30px' }}>–</div>

                        <Field
                          style={{
                            marginTop: '20px',
                            marginRight: '20px',
                            width: '20%',
                            alignContent: 'right',
                          }}
                          as={TextField}
                          margin="normal"
                          name="subTotal"
                          type="text"
                          label="Sub Total (RM)"
                          disabled={true}
                          onChange={(event) => {
                            handleChange(event);
                            handlePriceChange(event, setFieldValue);
                          }}
                          onBlur={(event) => {
                            handleBlur(event);
                            handlePriceBlur(event, setFieldValue);
                          }}
                          error={touched.totalNetPrice && Boolean(errors.totalNetPrice)}
                          helperText={touched.totalNetPrice && errors.totalNetPrice}
                        />
                      </div>
                      <div
                        id='row4'
                        dir='rtl'
                      >
                        <CacheProvider value={cacheRtl}>
                          <ThemeProvider theme={theme}>
                              <Field
                                style={{
                                  marginTop: '20px',
                                  width: '20%',
                                  alignContent: 'right',
                                }}
                                as={TextField}
                                margin="normal"
                                name="netPayment"
                                type="number"
                                disabled={viewMode}
                                label="Net Payment"
                                onChange={(event) => {
                                  handleChange(event);
                                  handlePriceChange(event, setFieldValue);
                                }}
                                onBlur={(event) => {
                                  handleBlur(event);
                                  handlePriceBlur(event, setFieldValue);
                                }}
                                error={touched.netPayment && Boolean(errors.netPayment)}
                                helperText={touched.netPayment && errors.netPayment}
                              />
                          </ThemeProvider>
                        </CacheProvider>
                      </div>

                      <div
                        id='row5'
                        dir='rtl'
                      >
                        <CacheProvider value={cacheRtl}>
                          <ThemeProvider theme={theme}>
                              <Field
                                style={{
                                  marginTop: '20px',
                                  width: '20%',
                                  alignContent: 'right',
                                }}
                                as={TextField}
                                margin="normal"
                                name="changeAmt"
                                type="number"
                                label="Change"
                                disabled={true}
                                onChange={(event) => {
                                  handleChange(event);
                                  handlePriceChange(event, setFieldValue);
                                }}
                                onBlur={(event) => {
                                  handleBlur(event);
                                  handlePriceBlur(event, setFieldValue);
                                }}
                                error={touched.changeAmt && Boolean(errors.changeAmt)}
                                helperText={touched.changeAmt && errors.changeAmt}
                              />
                          </ThemeProvider>
                        </CacheProvider>
                      </div>

                      <div
                        id='row6'
                        dir='rtl'
                      >
                        <CacheProvider value={cacheRtl}>
                          <ThemeProvider theme={theme}>
                              <Field
                                style={{
                                  marginTop: '20px',
                                  width: '20%',
                                  alignContent: 'right',
                                }}
                                as={TextField}
                                margin="normal"
                                name="dueAmt"
                                type="number"
                                label="Due"
                                disabled={true}
                                onChange={(event) => {
                                  handleChange(event);
                                  handlePriceChange(event, setFieldValue);
                                }}
                                onBlur={(event) => {
                                  handleBlur(event);
                                  handlePriceBlur(event, setFieldValue);
                                }}
                                error={touched.dueAmt && Boolean(errors.dueAmt)}
                                helperText={touched.dueAmt && errors.dueAmt}
                              />
                          </ThemeProvider>
                        </CacheProvider>
                      </div>
                    </Stack>
                  </Stack>
                </div>

                <div>
                  <DialogActions>
                    <Button onClick={() => {
                        onClose();
                    }} color="secondary">
                      Cancel
                    </Button>
                    {!viewMode && (
                      <Button type="submit" color="primary">
                      Save
                      </Button>
                    )}
                  </DialogActions>
                </div>
            </Form>
            ); }}
          </Formik>
        </DialogContent>
      </Dialog>
    );
  }


export default ManageSaleDetailSubForm;
