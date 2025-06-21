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
} from '@mui/material';
import {
    Add
} from '@mui/icons-material';
import Pagination from '@mui/material/Pagination';
import axios from 'axios';
import { CSVLink } from 'react-csv';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import LoadingSpinner from '../Common/LoadingSpinner.web'; // Import LoadingSpinner
import CustomDialog from '../Common/NotificationDialog.web';
import '../../css/SlidePages.web.styles.css';
//import BulkPurchaseOrdersPage from './BulkPurchaseOrdersPage.web';
import PurchaseOrdersDetailSubForm from './PurchaseOrdersDetailSubForm.web';

function PurchaseOrdersMainPage() {
    //#region Local Variables
    const [mainPageClass, setMainPageClass] = useState('');
    const [bulkPageClass, setBulkPageClass] = useState('');
    const [showBulkPage, setShowBulkPage] = useState(false);


    const [orders, setOrders] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    const [isLoading, setIsLoading] = useState(false); // State to track loading
    const [isFormOpen, setIsFormOpen] = useState(false);
    const dialogRef = useRef();

    const initialValue = {
        orderCode: '',
        orderType: 'PUR',
        orderBy: '',
        orderDate: '',
        status: '',
        orderDetail: [],
    };
    //#endregion
  
    const handleSlideToBulkPage = () => {
        // Animate main form out and detail form in
        setMainPageClass('slide-out-left');
        setBulkPageClass('slide-in-left');
        setShowBulkPage(true);
    };

    const handleBackToMainPage = () => {
        // Animate detail form out and main form in
        setMainPageClass('slide-in-right');
        setBulkPageClass('slide-out-right');
        // Delay hiding detail page until animation completes
        setTimeout(() => {
            setShowBulkPage(false);
        }, 400); // Match animation duration
    };


    const handleFormOpen = () => {
        setIsFormOpen(true);
    };

    const handleFormClose = (event, reason) => {
        // Prevent dialog from closing on backdrop click or Escape key press
        if (reason === "backdropClick" || reason === "escapeKeyDown") {
        return;
        }

        setIsFormOpen(false);
    };

    const showDialog = (message, options) => {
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

        dialogRef.current.open(message, buttonOptions);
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
        fetchOrders();
    }, []);

    const handlePageChange = (event, page) => {
        setCurrentPage(page);
    };

    const filteredList = orders.filter((order) =>
        order.orderCode.toLowerCase().includes(searchQuery.toLowerCase()) || 
        order.orderBy.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Pagination logic
    const paginatedList = filteredList.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const API_URL = `${import.meta.env.VITE_CMS_BACKEND_URL}/crud`;

    // Axios instance for API requests
    const api = axios.create({
        baseURL: API_URL,
    });

    // Product API calls
    const fetchOrders = async () => {
        try {
            showLoadingSpinner();
            const response = await api.get(`/orders/getAllOrders/PUR`);

            // Add orderDetail variable
            let orderList = response.data;
            orderList.forEach(o => {
                o.orderDetail = [];
            });

            setOrders(orderList);
            hideLoadingSpinner();
        } catch (error) {
            console.error('Error fetching purchase order:', error);
            hideLoadingSpinner();
        }
    };

    return (
        <div className="container-wrapper">
            <PurchaseOrdersDetailSubForm
                open={isFormOpen}
                onClose={handleFormClose}
                onSuccess={
                    async (result, action) => {
                        if(action === 'C') {
                            //const response = await api.post(`/orders/createPurchaseOrder`, result);

                                showDialog("Purchase Order created successfully!", 
                                [
                                    {
                                        buttonText: 'OK',
                                        onClick: () => 
                                            {
                                                fetchOrders();
                                            },
                                            buttonClassName: 'dialog-confirm'
                                    },
                                ]
                                );
                    
                        }
                        else if(action === 'U') {
                            
                        }

                        setIsPreviewOpen(false);
                    }
                }
                //orderDetail={selectedOrderDetail}
                //selectedSupplier={values.orderBy}
                //viewMode={order && order.orderCode !== "" ? true : false}
            />


            {/* Main Page */}
            <div className={`page ${mainPageClass}`}>
                <Container maxWidth={false}>
                    {/* Loading Spinner Component */}
                    <LoadingSpinner loading={isLoading} />

                    {/* Custom Dialog */}
                    <CustomDialog ref={dialogRef} />

                    <Typography variant="h3" gutterBottom>
                        Purchase Order
                    </Typography>

                    <div style={{ display: "flex" }}>
                        <Button
                            variant="contained"
                            color="primary"
                            startIcon={<Add />}
                            onClick={() => handleFormOpen()}
                            style={{ marginBottom: '20px' }}
                        >
                            New Purchase Order
                        </Button>

                        {/* <Button
                            variant="contained"
                            color="primary"
                            startIcon={<Add />}
                            onClick={() => handleSlideToBulkPage()}
                            style={{ marginLeft: '20px', marginBottom: '20px' }}
                        >
                            Bulk New Purchase Order
                        </Button> */}
                    </div>

                    <TextField
                        fullWidth
                        margin="normal"
                        placeholder="Search by Purchase Order Code or Order By"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />

                    <TableContainer>
                        <Table>
                        <TableHead>
                            <TableRow>
                            <TableCell>#</TableCell>
                            <TableCell>Purchase Order Code</TableCell>
                            <TableCell>Order Date</TableCell>
                            <TableCell>Order Status</TableCell>
                            <TableCell>Order By</TableCell>
                            <TableCell></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {paginatedList.map((order, idx) => (
                            <TableRow key={order.id}>
                                <TableCell>{(idx + 1)}</TableCell>
                                <TableCell>{order.orderCode}</TableCell>
                                <TableCell>{new Date(order.orderDate).toISOString().slice(0, 10)}</TableCell>
                                <TableCell>{order.status}</TableCell>
                                <TableCell>{order.orderBy}</TableCell>
                    
                                <TableCell>
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        onClick={() => onViewDetail(order)}
                                        style={{ marginBottom: '20px' }}
                                    >
                                        View Detail
                                    </Button>
                                </TableCell>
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
                </Container>
            </div>

            {/* Detail Page */}
            {/* {showBulkPage && (
                <div className={`page ${bulkPageClass}`}>
                    <BulkPurchaseOrdersPage
                        
                        onBack={handleBackToMainPage}
                    />
                </div>
            )} */}
        </div>
    );
}

export default PurchaseOrdersMainPage;
