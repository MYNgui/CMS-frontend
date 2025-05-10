import React, { useState, useEffect, useRef } from 'react';
import {
    Container,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Button,
    IconButton,
    TextField,
    MenuItem,
} from '@mui/material';
import {
    Add,
    Publish,
    RestartAlt,
    Print,
    Visibility,
    Description,
} from '@mui/icons-material';
import Pagination from '@mui/material/Pagination';
import { Formik, Form, Field, FieldArray } from 'formik';
import * as yup from 'yup';
import axios from 'axios';
import { CSVLink } from 'react-csv';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import LoadingSpinner from '../../Common/LoadingSpinner.web'; // Import LoadingSpinner
import CustomDialog from '../../Common/NotificationDialog.web';
import PreviewSupplier from '../../Common/PreviewSupplier.web';
import PreviewOrder from '../PreviewOrder.web';
import ManageSaleDetailSubForm from './ManageSaleDetailSubForm.web';

// Receipt print Modules
import { pdf } from '@react-pdf/renderer';
import { saveAs } from 'file-saver';
import ReceiptGenerator from '../ReceiptGenerator.web';
// import("../ReceiptGenerator.web.jsx?t=" + Date.now())
//   .then(mod => console.log("Reloaded", mod));

// Validation schema
const saleOrderValidationSchema = yup.object({
    orderBy: yup.string().required('Order By is required'),
    orderDate: yup.date().required('Order Date is required'),
    orderDetail: yup.array()
    .of(
        yup.object().shape({
        contactCode: yup.string().required('Supplier is required'),
      })
    )
    .min(1, 'At least one item is required'),
});

function ManageSaleDetailMainForm({ selectedOrder, onBack }) {
    //#region Local Variables
    const [order, setOrder] = useState(
        {
            orderCode: '',
            orderType: 'SLS',
            orderBy: '',
            orderDate: '',
            status: '',
            orderDetail: [],
        }
    );
    const [selectedOrderDetail, setSelectedOrderDetail] = useState(null);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    const [isLoading, setIsLoading] = useState(false); // State to track loading
    const dialogRef = useRef();

    const initialValues = 
    {
        orderCode: selectedOrder.orderCode || '',
        orderType: selectedOrder.orderType || 'SLS',
        orderBy: selectedOrder.orderBy || '',
        orderDate: selectedOrder.orderDate || '',
        status: selectedOrder.status || '',
        orderDetail: selectedOrder.orderDetail || [],
    }

    const [customerList, setCustomerList] = useState([]);
    const [supplierList, setSupplierList] = useState([]);
    const [selectedSupplier, setSelectedSupplier] = useState(null);
    //#endregion
  
    const showDialog = (message, options, type) => {
        let buttonOptions = [];
        options.forEach(option => {
        buttonOptions.push(
            {
                text: option.buttonText,
                onClick: option.onClick,
                className: option.buttonClassName,
                keepOpen: option.keepOpen,
            }
        );
        });

        dialogRef.current.open(message, buttonOptions, type);
    };

    const showLoadingSpinner = () => {
        setIsLoading(true); // Show loading spinner
    };

    const hideLoadingSpinner = () => {
        setTimeout(() => {
        setIsLoading(false); // Hide loading spinner
        }, 1000);
    };

    useEffect(() => {
        fetchCustomerList();
        fetchSupplierList();

        if(selectedOrder && selectedOrder.orderCode !== '') {
            fetchOrderDetails();
        }

    }, [selectedOrder]);

    useEffect(() => {
        if(selectedOrder && selectedOrder.orderBy!== '') {
            // Set Order By supplier details IF read
            let selectedSUPCode = selectedOrder.orderBy;
            let selectedSupplierData = supplierList.find(s => s.supplierCode === selectedSUPCode) || '';
            setSelectedSupplier(selectedSupplierData);
        }
    }, [supplierList]);

    const handleSubmit = async (values, { resetForm }) => {
        try {
          //console.log(values);
          
          setIsPreviewOpen(true);
        } catch (error) {
          console.error('Error saving sale order:', error);
          alert('Failed to save the sale order. Please try again.');
        }
      };

    const handleFormOpen = (orderDetail = null) => {
        setSelectedOrderDetail(orderDetail);
        setIsFormOpen(true);
    };

    const handleFormClose = (event, reason) => {
        // Prevent dialog from closing on backdrop click or Escape key press
        if (reason === "backdropClick" || reason === "escapeKeyDown") {
        return;
        }

        setSelectedOrderDetail(null);
        setIsFormOpen(false);
    };

    const handleDelete = async (data) => {
        showDialog('Are you sure you want to delete?', 
        [
            {
            buttonText: 'Cancel',
            onClick: () => {},
            buttonClassName: 'dialog-cancel'
            },
            {
            buttonText: 'OK',
            onClick: async () => {
                //deleteProduct(data);
            },
            buttonClassName: 'dialog-confirm'
            }
        ]
        );
        //}
    };

    const handlePageChange = (event, page) => {
        setCurrentPage(page);
    };

    const filteredList = order.orderDetail.filter((orderDetail) =>
        orderDetail.contactCode.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Pagination logic
    const paginatedList = filteredList.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    // Define table columns
    const soDetailsTableColumn = [ 'Sale Code' ,'Customer', 'Discount (%)', 'Grand Total (RM)'];

    // Map data to table rows
    // const poTableRows = orders.map((order) => [
    //     order.orderCode,
    //     order.orderDetailCode,
    //     order.
    // ]);

    const API_URL = `${import.meta.env.VITE_CMS_BACKEND_URL}/crud`;

    // Axios instance for API requests
    const api = axios.create({
        baseURL: API_URL,
    });

    const fetchCustomerList = async () => {
        try 
      {
        const response = await api.get(`/contacts/getContactsByType/CUS`);
        //console.log(response.data);
        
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

    const fetchSupplierList = async () => {
        try 
        {
            const response = await api.get(`/contacts/getContactsByType/SUP`);
            //console.log(response.data);
            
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
            console.error('Error fetching contact:', error);
        }
    };

    // Product API calls
    const fetchOrderDetails = async () => {
        try {
            showLoadingSpinner();
            const response = await api.get(`/orders/getAllOrderDetails/${selectedOrder.orderCode}`);
            let tmpSelectedOrder = selectedOrder;
            tmpSelectedOrder.orderDetail = response.data;
            //console.log(tmpSelectedOrder);
            setOrder(tmpSelectedOrder);
            hideLoadingSpinner();
            } catch (error) {
            console.error('Error fetching sale order:', error);
            hideLoadingSpinner();
            }
    };

    if (!order) return <div>Loading...</div>;

    return (
        <Container maxWidth={false}>
            {/* Loading Spinner Component */}
            <LoadingSpinner loading={isLoading} />

            {/* Custom Dialog */}
            <CustomDialog ref={dialogRef} />

            <div style={{ display: "flex" }}>
                <Button variant="outlined" onClick={onBack}>Back</Button>
                
            </div>
            <br />
            <br />
            <Typography variant="h5" gutterBottom>
                {selectedOrder && selectedOrder.orderCode !== '' ? 'View Sale Order Details' : 'New Sale Order'}
            </Typography>
            <Formik
                initialValues={initialValues}
                enableReinitialize={true}
                validationSchema={saleOrderValidationSchema}
                onSubmit={handleSubmit}
            >
                {({ values, setFieldValue, errors, touched, handleChange, handleBlur }) => {
                    
                    const handleWarningChangingOrderBy = (event) => {
                        if(values.orderDetail.length > 0) {
                            showDialog('Warning! Changing [Order By] will CLEAR ALL Records!\n\nDo you still want to proceed?', 
                            [
                                {
                                    buttonText: 'Cancel',
                                    onClick: () => {},
                                    buttonClassName: 'dialog-cancel'
                                },
                                {
                                    buttonText: 'OK',
                                    onClick: async () => {
                                        handleChange(event);

                                        let selectedSUPCode = event.target.value;
                                        let selectedSupplierData = supplierList.find(s => s.supplierCode === selectedSUPCode) || '';
                                        setSelectedSupplier(selectedSupplierData);

                                        setFieldValue('orderDetail', []);
                                    },
                                    buttonClassName: 'dialog-confirm'
                                }
                            ],
                            "warning"
                            );
                        }
                        else {
                            handleChange(event);

                            let selectedSUPCode = event.target.value;
                            let selectedSupplierData = supplierList.find(s => s.supplierCode === selectedSUPCode) || '';
                            setSelectedSupplier(selectedSupplierData);

                        }
                    };

                    const handleResetSupplier = async () => {
                        showDialog('Are you sure you want to reset?\nAll Sale Record will be reset ALSO.', 
                        [
                            {
                            buttonText: 'Cancel',
                            onClick: () => {},
                            buttonClassName: 'dialog-cancel'
                            },
                            {
                            buttonText: 'OK',
                            onClick: async () => {
                                setFieldValue('orderBy', '');
                                setFieldValue('orderDetail', []);
                                setSelectedSupplier(null);
                            },
                            buttonClassName: 'dialog-confirm'
                            }
                        ],
                          "warning"
                        );
                        //}
                    };

                    const previewPdfInNewTab = async (order) => {
                        const blob = await pdf(<ReceiptGenerator order={order} />).toBlob();
                        //console.log(blob);
                        const blobUrl = URL.createObjectURL(blob);
                        window.open(blobUrl, '_blank', 'noopener,noreferrer'); // let user print / download
                    };

                    return (
                    <Form>

                        <PreviewOrder
                            order={values}
                            isPreviewOpen={isPreviewOpen}
                            onSuccess={async (order) => {

                                const response = await api.post(`/orders/createSaleOrder`, order);
                                
                                order = response.data;

                                //console.log(order);

                                setIsPreviewOpen(false);

                                showDialog("Sale Order created successfully!", 
                                [
                                    {
                                        buttonText: 'OK',
                                        onClick: () => 
                                            {
                                                window.location.reload();
                                            },
                                            buttonClassName: 'dialog-confirm'
                                    },
                                    {
                                        buttonText: 'Print Receipt(s)',
                                        onClick: () => 
                                            {
                                                previewPdfInNewTab(order);
                                            },
                                            buttonClassName: 'dialog-confirm',
                                            keepOpen: true,
                                    },
                                ]
                                );

                            }}
                            onClose={() => setIsPreviewOpen(false)}
                        />

                        <ManageSaleDetailSubForm
                            open={isFormOpen}
                            onClose={handleFormClose}
                            onSuccess={
                                (result, action) => {

                                    if(action === 'C') {
                                        // let newRecordId = orderDetails.length + 1;
                                        // result.orderDetailCode = newRecordId;
                                        // let updatedItems = [...orderDetails, result];
                                        
                                        // setOrderDetails(updatedItems);

                                        let newRecordId = values.orderDetail.length + 1;
                                        result.orderDetailCode = newRecordId;
                                        let updatedItems = [...values.orderDetail, result];

                                        setFieldValue("orderDetail", updatedItems);
                                
                                    }
                                    else if(action === 'U') {
                                        // let updatedItems = orderDetails.map(orderDetail => 
                                        //     orderDetail.orderDetailCode === result.orderDetailCode ? result : orderDetail
                                        // );

                                        // setOrderDetails(updatedItems);

                                        let updatedItems = values.orderDetail.map(orderDetail => 
                                            orderDetail.orderDetailCode === result.orderDetailCode ? result : orderDetail
                                        );

                                        setFieldValue("orderDetail", updatedItems);
                                    }
                                    
                                }
                            }
                            orderDetail={selectedOrderDetail}
                            selectedSupplier={values.orderBy}
                            viewMode={order && order.orderCode !== "" ? true : false}
                        />

                        <div
                            id='row1'
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between', // evenly space between fields
                                alignItems: 'center',
                                width: '100%',
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <Field
                                    as={TextField}
                                    name="orderBy"
                                    label="Order By"
                                    disabled={order.orderCode === "" ? false : true}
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
                                        handleWarningChangingOrderBy(event);
                                    }}
                                    // onBlur={(event) => {
                                    //     handleWarningChangingOrderBy(event);
                                    // }}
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
                                
                                <div style={{marginBottom: '50px'}}>
                                    <div style={{display: "inline-block", marginTop: "50px" }}>
                                        <PreviewSupplier supplier={selectedSupplier} />
                                    </div>
                                    
                                    <Button
                                        variant="outlined"
                                        color="primary"
                                        disabled={order.orderCode === "" ? false : true}
                                        onClick={() => {
                                            handleResetSupplier();
                                        }}
                                        style={{ marginLeft: '10px' }}
                                    >
                                        <RestartAlt />
                                    </Button>
                                </div>
                            </div>

                            <Field
                                style={{
                                    width: '20%',
                                }}
                                as={TextField}
                                margin="normal"
                                name="orderDate"
                                type="date"
                                value={values.orderDate ? values.orderDate.split('T')[0] : ''}
                                disabled={order.orderCode === "" ? false: true}
                                label="Order Date"
                                slotProps={{
                                    inputLabel: {
                                    shrink: true,
                                    },
                                }}
                                onChange={(event) => {
                                    handleChange(event);
                                }}
                                onBlur={(event) => {
                                    handleBlur(event);
                                }}
                                error={touched.orderDate && Boolean(errors.orderDate)}
                                helperText={touched.orderDate && errors.orderDate}
                            />
                        </div>

                        <div style={{height: '50px'}} />

                        <div style={{ display: "flex" }}>
                            {(order && order.orderCode === "") && (
                                <Button
                                variant="contained"
                                color="primary"
                                disabled={values.orderBy === '' ? true : false}
                                startIcon={<Add />}
                                onClick={() => setIsFormOpen(true)}
                                style={{ marginBottom: '20px' }}
                            >
                                New Sale
                            </Button>
                            )}

                            {(order && order.orderCode !== "") && (
                                <Button
                                    variant="contained"
                                    color="primary"
                                    disabled={values.orderBy === '' ? true : false}
                                    startIcon={<Print />}
                                    onClick={() => {previewPdfInNewTab(order)}}
                                    style={{ marginLeft: "auto", marginBottom: '20px' }}
                                >
                                Print All
                            </Button>
                            )}
                        </div>
                        
                        <FieldArray 
                            name="orderDetail"
                        >
                            {({ remove, push }) => (
                                <>
                                    <TableContainer>
                                        <Table>
                                            <TableHead>
                                                <TableRow>
                                                    <TableCell>#</TableCell>
                                                    {selectedOrder && selectedOrder.orderCode !== '' ? <TableCell>Sale Code</TableCell> : null}
                                                    <TableCell>Customer</TableCell>
                                                    <TableCell>Sale Status</TableCell>
                                                    <TableCell>Grand Total (RM)</TableCell>
                                                    <TableCell>Actions</TableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {values.orderDetail.length > 0 &&
                                                    values.orderDetail
                                                        .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                                                        .map((orderDetail, index) => (
                                                            <TableRow key={index}>
                                                                <TableCell>{index + 1}</TableCell>
                                                                {selectedOrder && selectedOrder.orderCode !== '' ? (
                                                                    <TableCell>{orderDetail.orderDetailCode}</TableCell>
                                                                ) : null}
                                                                <TableCell>
                                                                    <Field
                                                                        as={TextField}
                                                                        name={`orderDetail[${index}].contactCode`}
                                                                        variant="standard"
                                                                        fullWidth
                                                                        value={
                                                                            customerList.find(s => s.customerCode === values.orderDetail[index].contactCode && values.orderDetail[index].contactCode !== values.orderBy)?.customerName || ''
                                                                        }
                                                                        error={
                                                                            touched.orderDetail?.[index]?.contactCode &&
                                                                            Boolean(errors.orderDetail?.[index]?.contactCode)
                                                                          }
                                                                          helperText={
                                                                            touched.orderDetail?.[index]?.contactCode &&
                                                                            errors.orderDetail?.[index]?.contactCode
                                                                          }
                                                                          InputProps={{
                                                                            disableUnderline: true,
                                                                            readOnly: 'true',
                                                                            style: {
                                                                              border: 'none',
                                                                              background: 'transparent',
                                                                            },
                                                                        }}
                                                                    />
                                                                </TableCell>
                                                                <TableCell>
                                                                    <Field
                                                                        as={TextField}
                                                                        name={`orderDetail[${index}].status`}
                                                                        variant="standard"
                                                                        fullWidth
                                                                        InputProps={{
                                                                            disableUnderline: true,
                                                                            readOnly: 'true',
                                                                            style: {
                                                                              border: 'none',
                                                                              background: 'transparent',
                                                                            },
                                                                        }}
                                                                    />
                                                                </TableCell>
                                                                <TableCell>
                                                                    <Field
                                                                        as={TextField}
                                                                        name={`orderDetail[${index}].totalNetPrice`}
                                                                        type="number"
                                                                        variant="standard"
                                                                        fullWidth
                                                                        InputProps={{
                                                                            disableUnderline: true,
                                                                            readOnly: 'true',
                                                                            style: {
                                                                              border: 'none',
                                                                              background: 'transparent',
                                                                            },
                                                                        }}
                                                                    />
                                                                </TableCell>
                                                                {(order && order.orderCode === "") && (
                                                                    <TableCell>
                                                                        <Button
                                                                            variant="contained"
                                                                            color="primary"
                                                                            onClick={() => handleFormOpen(values.orderDetail[index])}
                                                                            style={{ marginBottom: '10px' }}
                                                                        >
                                                                            Edit
                                                                        </Button>
                                                                        <br />
                                                                        <Button
                                                                            variant="outlined"
                                                                            color="secondary"
                                                                            onClick={() => remove(index)}
                                                                        >
                                                                            Remove
                                                                        </Button>
                                                                    </TableCell>
                                                                )}

                                                                {(order && order.orderCode !== "") && (
                                                                    <TableCell>
                                                                        <Button
                                                                            variant="outlined"
                                                                            color="primary"
                                                                            startIcon={<Visibility />}
                                                                            onClick={() => {handleFormOpen(orderDetail)}}
                                                                            style={{ marginBottom: '10px' }}
                                                                        >
                                                                            View
                                                                        </Button>
                                                                        <br />
                                                                        <Button
                                                                            variant="contained"
                                                                            color="primary"
                                                                            startIcon={<Description />}
                                                                            onClick={() => {
                                                                                let selectedOrderDetail = { ...order };
                                                                                selectedOrderDetail.orderDetail = [order.orderDetail[index]];

                                                                                previewPdfInNewTab(selectedOrderDetail);
                                                                            }}
                                                                            style={{ marginBottom: '10px' }}
                                                                        >
                                                                            Print Receipt
                                                                        </Button>
                                                                    </TableCell>
                                                                )}
                                                                
                                                                
                                                            </TableRow>
                                                        ))}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>

                                    <Pagination
                                        count={Math.ceil(filteredList.length / itemsPerPage)}
                                        page={currentPage}
                                        onChange={handlePageChange}
                                        style={{ marginTop: '20px', display: 'flex', justifyContent: 'center' }}
                                    />
                                </>
                            )}
                        </FieldArray>

                        {/* Error message for table, if table is empty then shows error */}
                        {touched.orderDetail && typeof errors.orderDetail === 'string' && (
                            <div style={{ color: 'red', marginBottom: 8 }}>{errors.orderDetail}</div>
                        )}

                        {/* New Sale ONLY */}
                        {(order && order.orderCode === "") && (
                            <div
                            style={{
                                position: 'fixed',
                                bottom: '20px',
                                right: '20px',
                                zIndex: 999,
                            }}
                            >
                                <Button
                                    variant="contained"
                                    color="primary"
                                    endIcon={<Publish />}
                                    type="submit"
                                >
                                    Submit
                                </Button>
                            </div>
                        )}
                    </Form>
                )}}
            </Formik>

        </Container>
    );
}

export default ManageSaleDetailMainForm;
