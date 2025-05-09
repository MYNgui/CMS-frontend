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
import Pagination from '@mui/material/Pagination';
import { Edit, Delete } from '@mui/icons-material';
import axios from 'axios';
import { CSVLink } from 'react-csv';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import LoadingSpinner from '../Common/LoadingSpinner.web'; // Import LoadingSpinner
import CustomDialog from '../Common/NotificationDialog.web';
import ManageProductSubForm from './ManageProductSubForm.web';
import UploadPreviewImage from '../Common/UploadPreviewImage.web';

function ManageProductMainForm({ sidebarIsCollapsed }) {
    //#region Local Variables
    const [products, setProducts] = useState([]);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [currentProduct, setCurrentProduct] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    const [isLoading, setIsLoading] = useState(false); // State to track loading
    const dialogRef = useRef();
    //#endregion
  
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
        fetchProducts();
    }, []);

    const handleFormOpen = (product = null) => {
        setCurrentProduct(product);
        setIsFormOpen(true);
    };

    const handleFormClose = (event, reason) => {
        // Prevent dialog from closing on backdrop click or Escape key press
        if (reason === "backdropClick" || reason === "escapeKeyDown") {
        return;
        }

        setCurrentProduct(null);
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
                deleteProduct(data);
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

    const filteredList = products.filter((product) =>
        product.productCode.toLowerCase().includes(searchQuery.toLowerCase()) || 
        product.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.brand.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Pagination logic
    const paginatedList = filteredList.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    // Export to Excel
    const exportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(products); // Convert JSON to worksheet
        const workbook = XLSX.utils.book_new(); // Create a new workbook
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Products'); // Append worksheet to workbook
        XLSX.writeFile(workbook, 'Products.xlsx'); // Write the workbook to file
    };

    // Export to PDF
    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.text('Product Report', 20, 20);
    
        // Add table to PDF
        doc.autoTable({
        head: [tableColumn],
        body: tableRows,
        startY: 30,
        });
    
        doc.save('Product.pdf');
    };

    // Define table columns
    const tableColumn = ['Product Code', 'Product Name', 'Description', 'Category', 'Brand', 'Supplier', 'Cost Price (RM)', 'Selling Price (RM)', 'Minimum Stock', 'Status'];

    // Map data to table rows
    const tableRows = products.map((product) => [
        product.productCode,
        product.productName,
        product.description,
        product.categoryCode,
        product.supplierId,
        product.costPrice,
        product.sellingPrice,
        product.minimumStock,
        product.unit,
        product.status,
        product.brand,
        product.sku,
        product.productImage,
    ]);

    const API_URL = `http://${import.meta.env.VITE_CMS_BACKEND_URL}:5000/crud`;

    // Axios instance for API requests
    const api = axios.create({
        baseURL: API_URL,
    });

    // Product API calls
    const fetchProducts = async () => {
        try {
            showLoadingSpinner();
            const response = await api.get('/products/getAllProducts');
            setProducts(response.data);
            hideLoadingSpinner();
            } catch (error) {
            console.error('Error fetching product:', error);
            hideLoadingSpinner();
            }
    };

    const deleteProduct = async (data) => {
        try {
            await api.delete(`/products/deleteProductById/${data.productCode}`);
            showDialog('Product deleted successfully', 
            [
                {
                buttonText: 'OK',
                onClick: () => {
                    fetchProducts();
                },
                buttonClassName: 'dialog-confirm'
                }
            ]
            );
        } catch (error) {
            console.error('Error deleting product:', error);
            alert('Failed to delete product. Please try again.');
        }
    };

    return (
        <Container maxWidth={false}>
        {/* Loading Spinner Component */}
        <LoadingSpinner loading={isLoading} sidebarIsCollapsed={sidebarIsCollapsed} />

        {/* Custom Dialog */}
        <CustomDialog ref={dialogRef} />

        <Typography variant="h3" gutterBottom>
            Product
        </Typography>

        <div style={{ display: "flex" }}>
            <Button
                variant="contained"
                color="primary"
                onClick={() => handleFormOpen()}
                style={{ marginBottom: '20px' }}
            >
                Create New Product
            </Button>
            
            <Button
                variant="outlined"
                color="primary"
                style={{ marginLeft: "auto", marginRight: '10px' }}
            >
                <CSVLink
                data={products}
                filename="Products.csv"
                style={{ textDecoration: 'none', color: 'inherit' }}
                >
                Export CSV
                </CSVLink>
            </Button>

            <Button
                variant="outlined"
                color="secondary"
                onClick={exportToExcel}
            >
                Export Excel
            </Button>

            <Button
                variant="outlined"
                color="success"
                onClick={exportToPDF}
                style={{ marginLeft: '10px' }}
            >
                Export PDF
            </Button>
        </div>

        <TextField
            fullWidth
            margin="normal"
            placeholder="Search by Product Code, Product Name or Brand"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
        />

        <ManageProductSubForm
            open={isFormOpen}
            onClose={handleFormClose}
            onSuccess={
                (action) => {
                    let displayMessage = '';
                    if(action === 'C') {
                        displayMessage = 'Product created successfully!';
                    }
                    else if(action === 'U') {
                        displayMessage = 'Product updated successfully!';
                    }
                    
                    showDialog(displayMessage, 
                    [
                        {
                            buttonText: 'OK',
                            onClick: () => 
                                {
                                    fetchProducts();
                                },
                            buttonClassName: 'dialog-confirm'
                        },
                    ]
                    );
                    
                }
            }
            product={currentProduct}
        />

        <TableContainer>
            <Table>
            <TableHead>
                <TableRow>
                <TableCell></TableCell>
                <TableCell>Product Code</TableCell>
                <TableCell>Product Name</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Brand</TableCell>
                <TableCell>Supplier</TableCell>
                <TableCell>Cost Price (RM)</TableCell>
                <TableCell>Selling Price (RM)</TableCell>
                <TableCell>Min. Stock</TableCell>
                <TableCell>Status</TableCell>
                <TableCell></TableCell>
                </TableRow>
            </TableHead>
            <TableBody>
                {paginatedList.map((product) => (
                <TableRow key={product.id}>
                    <TableCell>
                        <UploadPreviewImage
                            frameWidth="100px"
                            frameHeight="100px"
                            recordId={'preview-' + product.id}
                            viewMode
                            imagePath={product.productImage}
                        />
                    </TableCell>
                    <TableCell>{product.productCode}</TableCell>
                    <TableCell>{product.productName}</TableCell>
                    <TableCell>{product.description}</TableCell>
                    <TableCell>{product.category}</TableCell>
                    <TableCell>{product.brand}</TableCell>
                    <TableCell>
                        {product.supplierCode}
                    </TableCell>
                    <TableCell>{product.costPrice}</TableCell>
                    <TableCell>{product.sellingPrice}</TableCell>
                    <TableCell>{product.minimumStock}</TableCell>
                    <TableCell>{product.status}</TableCell>

                    <TableCell>
                    <IconButton
                        color="primary"
                        onClick={() => handleFormOpen(product)}
                    >
                        <Edit />
                    </IconButton>
                    <IconButton
                        color="secondary"
                        onClick={() => handleDelete(product)}
                    >
                        <Delete />
                    </IconButton>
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
    );
}

export default ManageProductMainForm;
