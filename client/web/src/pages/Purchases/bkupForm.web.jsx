import React, { useEffect, useState, useRef } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, MenuItem, Select, Box, Stack, Typography, Paper, IconButton } from '@mui/material';
import {
  Add,
  RestartAlt,
  Close,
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
import CustomDialog from '../Common/NotificationDialog.web';
import PreviewSupplier from '../Common/PreviewSupplier.web';


// Validation schema
const purchaseDetailValidationSchema = yup.object({
  //orderBy: yup.string().required('Order By is required'),
  //orderDate: yup.date().required('Order Date is required'),
  //deliveryDate: yup.date().required('Delivery Date is required'),
  //paymentTerms: yup.string().required('Payment Terms is required'),
  orderDetail: yup.array()
    .of(
      yup.object().shape({
        productCode: yup.string().required('Item is required'),
        quantity: yup.number()
          .required('Quantity is required')
          .min(1, 'Quantity must be at least 1'),
        unitPrice: yup.number()
          .required('Unit Price is required')
          .min(0, 'Unit Price cannot be negative'),
        discount: yup.number()
          .min(0, 'Discount must be at least 0%')
          .max(100, 'Discount must be at most 100%')
          .typeError('Discount must be a number'),
      })
    ).min(1, 'At least one item is required'),
});

function PurchaseOrdersFormPage({ order, previousPage, onSuccess, onClose }) {

  const scrollRef = useRef();
  const [showTopShadow, setShowTopShadow] = useState(false);
  const [showBottomShadow, setShowBottomShadow] = useState(false);

    //FOR Right-To-Left Field purpose
    const theme = createTheme({
      direction: 'rtl',
    });
    
    const cacheRtl = createCache({
      key: 'muirtl',
      stylisPlugins: [prefixer, rtlPlugin],
    });

    const [orderDetail, setOrderDetail] = useState(null);

    const initialValues = order ||
    {
        orderCode:'',
        orderBy: '',
        orderDetail: [],
        orderDate: new Date(),
        deliveryDate: new Date(),
        paymentTerms: '',
        shippingTerms: '',
        status: '',
        subTotal: 0.00,
        totalDiscountPrice: 0.00,
        totalAmount: 0.00,
        remarks: '',
    };

    const initialDetailValues = {
        productCode: '',
        productName: '',
        remainingStockQty: 0,
        quantity: 0,
        unitPrice: 0.00,
        discount: 0,
        total: 0,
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

    const [supplierList, setSupplierList] = useState([]);
    const [selectedSupplier, setSelectedSupplier] = useState(null);
    const [productList, setProductList] = useState([]);

    const API_URL = `${import.meta.env.VITE_CMS_BACKEND_URL}/crud`;

    // Axios instance for API requests
    const api = axios.create({
        baseURL: API_URL,
    });

    useEffect(() => {
      if(order && order.contactCode!== '') {
        
      }
    }, [order]);

    useEffect(() => {
      //console.log(selectedSupplier);
      fetchSupplierList(selectedSupplier);
    }, [selectedSupplier]);

    useEffect(() => {
      if(order) {
        fetchProductList(order.contactCode);
      }
    }, [open]);

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = el;
      setShowTopShadow(scrollTop > 0);
      setShowBottomShadow(scrollTop + clientHeight < scrollHeight);
    };

    const fetchSupplierList = async (selectedSupplier) => {
      try 
      {
        const response = await api.get(`/contacts/getContactsByType/SUP`);
        //console.log(response.data);
          
        let updatedList = [...response.data].filter(supplier => supplier.contactCode !== selectedSupplier);

        let suppliersData = updatedList;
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
        console.error('Error fetching contact:', error);
      }
    };

    const fetchProductList = async (supplierCode) => {
      try 
      {
        const response = await api.get(`/products/getProductsBySupplier/${supplierCode}`);
        //console.log(response.data);

        setProductList(response.data); 
      } catch (error) {
        console.error('Error fetching product items:', error);
      }
    };

    const handleSubmit = async (values, { resetForm }) => {
      try {
        console.log('GG');
        let action = '';
        if(orderDetail) {
          action = 'U';
        }
        else {
          action = 'C';
        }

        //console.log(values);
        resetForm();
        onSuccess(values, action);
        onClose();
      } catch (error) {
        console.error('Error saving purchase order:', error);
        alert('Failed to save the purchase order. Please try again.');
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
        <Formik
            initialValues={initialValues}
            validationSchema={purchaseDetailValidationSchema}
            onSubmit={handleSubmit}
          >
            {({ values, setFieldValue, errors, touched, handleChange, handleBlur }) => {

              const resetOrderDetail = (action, event) => {
                let dialogMsg = (action === 'change' ? 
                                 'Warning!\nChanging [Supplier] will CLEAR ALL Purchase Items\n\nDo you still want to proceed?' : 
                                 'Are you sure you want to reset?\nAll Purchase Items will be reset ALSO.');

                if((action === 'reset') || (action === 'change' && values.contactCode !== event.target.value && values.contactCode !== '' && values.orderDetail.length > 0)) {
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
                            setFieldValue('orderDetail', []);

                            if(action === 'change') {
                              handleChange(event);
                              fetchProductList(event.target.value);

                              let selectedSUPCode = event.target.value;
                              let selectedSupplierData = supplierList.find(s => s.supplierCode === selectedSUPCode) || '';
                              setSelectedSupplier(selectedSupplierData);
                            }
                            else if(action === 'reset') {
                              setFieldValue('contactCode', '');
                              setProductList([]);

                              setSelectedSupplier(null);
                            }
                          },
                          buttonClassName: 'dialog-confirm'
                      }
                    ],
                      "warning"
                  );
                }
                else {
                  handleChange(event);
                  fetchProductList(event.target.value);

                  let selectedSUPCode = event.target.value;
                  let selectedSupplierData = supplierList.find(s => s.supplierCode === selectedSUPCode) || '';
                  //console.log(selectedSupplierData);
                  setSelectedSupplier(selectedSupplierData);
                }
                
              };

              return (
                <Form style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                {/* Check validation errors */}
                {/* {console.log(errors, touched)}   */}

                  <Box
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                    p={2}
                    pl={4}
                    sx={{
                      zIndex: 2,
                      position: 'sticky',
                      top: 0,
                      backgroundColor: 'background.paper',
                      borderBottom: '1px solid #ccc',
                      boxShadow: showTopShadow ? '0 4px 6px -4px rgba(0,0,0,0.2)' : 'none',
                      transition: 'box-shadow 0.3s',
                    }}
                  >
                    <Typography variant="h5" fontWeight="bold">
                      {order ? 'Edit Purchase Order' : 'New Purchase Order'}
                    </Typography>
                    <IconButton onClick={() => onClose(previousPage, order)} size="small">
                      <Close />
                    </IconButton>
                  </Box>


                  <Box
                    ref={scrollRef}
                    flex="1"
                    overflow="auto"
                    p={2}
                    pl={4}
                    display="flex"
                    flexDirection="column"
                    gap={3}
                  >
                    <div
                      id='subformTable'
                    >

                      <div
                        id='row1'
                      >
                        <Field
                          as={TextField}
                          name="contactCode"
                          label="Supplier"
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
                          onChange={(event) => {
                            resetOrderDetail('change', event);
                          }}
                          // onBlur={(event) => {
                          //   handleBlur(event)
                                        
                          // }}
                          error={touched.contactCode && Boolean(errors.contactCode)}
                          helperText={touched.contactCode && errors.contactCode}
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
                          <PreviewSupplier supplier={selectedSupplier} />
                        </div>
                        

                        <Button
                          variant="outlined"
                          color="primary"
                          onClick={() => {
                            resetOrderDetail('reset');
                          }}
                          style={{ marginLeft: '20px' }}
                        >
                          <RestartAlt />
                        </Button>
                        
                      </div>
                      
                      <div
                        id='row2'
                      >
                        {/* 'Available Stock Products' table here */}
                        <FieldArray name="orderDetail">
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
                                  onClick={() => push(initialDetailValues)}
                                  variant="contained"
                                  startIcon={<Add />}
                                  sx={{ mt: 2, mb: 2 }}
                                >
                                  New Item
                                </Button>

                                <div style={{ height: 300, width: '100%' }}>
                                  <DataGrid
                                    rows={(values.orderDetail || []).map((item, index) => ({
                                      id: index,
                                      ...item,
                                      total: calculateTotal(item.quantity, item.unitPrice, item.discount),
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
                                          headerName: 'Product Name',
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
                                          field: 'unitPrice',
                                          headerName: 'Unit Price (RM)',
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
                                          field: 'total',
                                          headerName: 'Total (RM)',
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
                                        actions: true,
                                      }}
                                      processRowUpdate={(newRow, oldRow) => {
                                        const updatedItems = [...values.orderDetail];
                                        
                                        let productName = newRow.productCode !== '' ? 
                                                            productList.find(product => product.productCode === newRow.productCode).productName
                                                            :
                                                            '';

                                        updatedItems[newRow.id] = {
                                          ...newRow,
                                          productName: productName,
                                          remainingStockQty: parseInt(Number(newRow.remainingStockQty)),
                                          quantity: parseInt(Number(newRow.quantity)),
                                          unitPrice: Number(newRow.unitPrice).toFixed(2),
                                          total: calculateTotal(newRow.quantity, newRow.unitPrice, newRow.discount),
                                        };

                                        setFieldValue('orderDetail', updatedItems, true);
                                        return newRow;
                                      }}
                                      onProcessRowUpdateError={(error) => {
                                        console.error('Row update error:', error);
                                        // Optional: Show a toast/snackbar here
                                      }}
                                      pagination={false} // disables pagination logic
                                      pageSize={values.orderDetail ? values.orderDetail.length : 0}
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
                                          const grandTotal = values.orderDetail.reduce((sum, item) =>
                                            sum + parseFloat(item.quantity || 0) * parseFloat(item.unitPrice || 0) * (1 - parseFloat(item.discount || 0) / 100), 0);
                                        
                                          // Update other fields also
                                          values.totalAmount = grandTotal.toFixed(2);

                                          const totalDiscountPrice = values.orderDetail.reduce((sum, item) =>
                                            sum + parseFloat(item.quantity || 0) * parseFloat(item.unitPrice || 0) * (parseFloat(item.discount/100 || 0))
                                          , 0);

                                          values.totalDiscountPrice = totalDiscountPrice.toFixed(2);


                                          const subTotal = values.orderDetail.reduce((sum, item) =>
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
                                              Total Items: {values.orderDetail.length} | Grand Total: RM {grandTotal.toFixed(2)}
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
                        {typeof errors.orderDetail === 'string' && (
                          <div style={{ color: 'red', marginTop: 8 }}>
                            {errors.orderDetail}
                          </div>
                        )}

                        {Array.isArray(errors.orderDetail) &&
                          errors.orderDetail.map((rowError, index) => (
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
                        
                        <div
                            id='row3'
                            style={{
                              width: '20%',
                            }}
                          >
                              <Field
                                style={{
                                  marginTop: '20px',
                                  width: '100%',
                                }}
                                as={TextField}
                                multiline
                                minRows={6} // or use rows={3}
                                margin="normal"
                                name="remarks"
                                type="text"
                                label="Remarks"
                                InputLabelProps={{ shrink: true }}
                                onChange={(event) => {
                                  handleChange(event);
                                }}
                                onBlur={(event) => {
                                  handleBlur(event);
                                }}
                                error={touched.remarks && Boolean(errors.remarks)}
                                helperText={touched.remarks && errors.remarks}
                              />


                          </div>

                        <Stack direction="column" spacing={1} sx={{ flex: 1 }}>
                          <div
                            id='row4'
                            dir='rtl'
                          >
                            <CacheProvider value={cacheRtl}>
                              <ThemeProvider theme={theme}>
                                  <Field
                                    dir="rtl"
                                    style={{
                                      marginTop: '20px',
                                      marginLeft: '20px',
                                      width: '30%',
                                      alignContent: 'right',
                                    }}
                                    as={TextField}
                                    margin="normal"
                                    name="totalAmount"
                                    type="number"
                                    label="Total Amount (RM)"
                                    disabled={true}
                                    onChange={(event) => {
                                      handleChange(event);
                                      handlePriceChange(event, setFieldValue);
                                    }}
                                    onBlur={(event) => {
                                      handleBlur(event);
                                      handlePriceBlur(event, setFieldValue);
                                    }}
                                    error={touched.totalAmount && Boolean(errors.totalAmount)}
                                    helperText={touched.totalAmount && errors.totalAmount}
                                  />
                              </ThemeProvider>
                            </CacheProvider>

                            <div style={{ display: 'inline-block', marginTop: '30px' }}>=</div>

                            <Field
                              style={{
                                marginTop: '20px',
                                marginLeft: '20px',
                                marginRight: '20px',
                                width: '30%',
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
                                width: '30%',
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
                              error={touched.totalAmount && Boolean(errors.totalAmount)}
                              helperText={touched.totalAmount && errors.totalAmount}
                            />
                          </div>
                        </Stack>
                      </Stack>
                    </div>
                  </Box>

                  {/* Footer */}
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
                      transition: 'box-shadow 0.3s',
                    }}
                  >
                    <Button type="submit" variant="contained" sx={{ mr: 2 }}>
                      Save
                    </Button>
                    <Button variant="outlined" onClick={() => onClose(previousPage, order)}>
                      Cancel
                    </Button>
                  </Box>
                </Form>
              ); 
            }}
          </Formik>
    );
  }


export default PurchaseOrdersFormPage;
