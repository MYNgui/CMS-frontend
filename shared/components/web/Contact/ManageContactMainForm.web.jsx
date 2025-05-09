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
    Icon,
    MenuItem,
    Grid,
    InputLabel,
    InputAdornment,
} from '@mui/material';
import {
    Add,
    Search,
    RestartAlt,
} from '@mui/icons-material';
import Pagination from '@mui/material/Pagination';
import { Edit, Delete } from '@mui/icons-material';
import axios from 'axios';
import { CSVLink } from 'react-csv';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
//import '../../App.css';
import LoadingSpinner from '../Common/LoadingSpinner.web'; // Import LoadingSpinner
import CustomDialog from '../Common/NotificationDialog.web';
import ManageContactSubForm from './ManageContactSubForm.web';
import "../../../css/web/Tabs.web.styles.css";
import { Formik, Form, Field } from 'formik';

function ManageContactMainForm({ sidebarIsCollapsed }) {
    //#region Local Variables
    const [contacts, setContacts] = useState([]);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [currentContact, setCurrentContact] = useState(null);
    const [searchQuery, setSearchQuery] = useState({
        legalName: '',
        status: 'ALL',
    });
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    const [isLoading, setIsLoading] = useState(false); // State to track loading
    const dialogRef = useRef();

    //Search criteria fields
    const searchFields = { 
        legalName: '', 
        status: 'ALL', 
    };
    const [activeTab, setActiveTab] = useState("ALL");

    const tabs = [
        { id: "ALL", title: "All" },
        { id: "SUP", title: "Suppliers" },
        { id: "CUS", title: "Customers" },
    ];


    //#endregion
  
    //#region Functions

    const handleClickSearch = () => {
        alert(`Field 1: ${searchFields.legalName}, Field 2: ${searchFields.status}`);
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
        fetchContacts('ALL');
    }, []);

    const handleFormOpen = (contact = null) => {
        setCurrentContact(contact);
        setIsFormOpen(true);
    };

    const handleFormClose = (event, reason) => {
        // Prevent dialog from closing on backdrop click or Escape key press
        if (reason === "backdropClick" || reason === "escapeKeyDown") {
        return;
        }

        setCurrentContact(null);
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
                deleteContact(data);
            },
            buttonClassName: 'dialog-confirm'
            }
        ]
        );
        //}
    };

    const handleTabChange = async (id) => {
        setActiveTab(id);
        fetchContacts(id);
    }

    const handlePageChange = (event, page) => {
        setCurrentPage(page);
    };

    const filteredList = contacts.filter((contact) =>
        // product.productCode.toLowerCase().includes(searchQuery.toLowerCase()) || 
        // product.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        contact.legalName.toLowerCase().includes(searchQuery.legalName)
    );

    // Pagination logic
    const paginatedList = filteredList.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    // Export to Excel
    const exportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(contacts); // Convert JSON to worksheet
        const workbook = XLSX.utils.book_new(); // Create a new workbook
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Contacts'); // Append worksheet to workbook
        XLSX.writeFile(workbook, 'Contacts.xlsx'); // Write the workbook to file
    };

    // Export to PDF
    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.text('Contact Report', 20, 20);
    
        // Add table to PDF
        doc.autoTable({
        head: [tableColumn],
        body: tableRows,
        startY: 30,
        });
    
        doc.save('Contact.pdf');
    };

    // Define table columns
    const tableColumn = ['Legal Name', 'Contact Type', 'Reg/ID No.', 'SST Reg No.'];

    // Map data to table rows
    const tableRows = contacts.map((contact) => [
        contact.contactCode,
        contact.contactType,
        contact.legalName,
        contact.displayName,
        contact.registrationType,
        contact.registrationNo,
        contact.oldRegistrationNo,
        contact.tinCode,
        contact.SSTRegistrationNo,
        contact.address1,
        contact.address2,
        contact.address3,
        contact.city,
        contact.state,
        contact.country,
        contact.poscode,
        contact.contactPersons
    ]);

    const API_URL = `http://${import.meta.env.VITE_CMS_BACKEND_URL}:5000/crud`;

    // Axios instance for API requests
    const api = axios.create({
        baseURL: API_URL,
    });

    // Contact API calls
    const fetchContacts = async (type) => {
        try {
            showLoadingSpinner();
            if(type === 'ALL') {
                const response = await api.get('/contacts/getAllContacts');
                console.log(response);
                setContacts(response.data);
            }
            else {
                const response = await api.get(`/contacts/getContactsByType/${type}`);
                setContacts(response.data);
            }
            
            hideLoadingSpinner();
            } catch (error) {
            console.error('Error fetching contact:', error);
            hideLoadingSpinner();
            }
    };

    const deleteContact = async (data) => {
        try {
            await api.delete(`/contacts/deleteContact/${data.contactCode}`);
            showDialog('Contact deleted successfully', 
            [
                {
                buttonText: 'OK',
                onClick: () => {
                    fetchContacts('ALL');
                },
                buttonClassName: 'dialog-confirm'
                }
            ]
            );
        } catch (error) {
            console.error('Error deleting contact:', error);
            alert('Failed to delete contact. Please try again.');
        }
    };
    //#endregion

    return (
        <Container maxWidth={false}>
        {/* Loading Spinner Component */}
        <LoadingSpinner loading={isLoading} sidebarIsCollapsed={sidebarIsCollapsed} />

        {/* Custom Dialog */}
        <CustomDialog ref={dialogRef} />

        <Typography variant="h3" gutterBottom>
            Contacts
        </Typography>

        {/* <div style={{ display: "flex" }}>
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
        /> */}

        <ManageContactSubForm
            open={isFormOpen}
            onClose={handleFormClose}
            onSuccess={
                (action) => {
                    let displayMessage = '';
                    if(action === 'C') {
                        displayMessage = 'Contact created successfully!';
                    }
                    else if(action === 'U') {
                        displayMessage = 'Contact updated successfully!';
                    }
                    
                    showDialog(displayMessage, 
                    [
                        {
                            buttonText: 'OK',
                            onClick: () => 
                                {
                                    fetchContacts('ALL');
                                    setActiveTab('ALL');
                                },
                            buttonClassName: 'dialog-confirm'
                        },
                    ]
                    );
                    
                }
            }
            contact={currentContact}
        />

            <div style={{ marginBottom: '50px' }}>
                <Formik
                    initialValues={searchFields}
                    // validationSchema={productValidationSchema}
                    onSubmit={handleClickSearch}
                >
                    {({ setFieldValue, errors, touched, handleChange, handleBlur }) => (
                        <Form>
                            <div id="row1">
                                {/* Using Grid for the form fields */}
                                <Grid container spacing={3}>
                                    {/* First field: Legal Name */}
                                    <Grid item xs sm={6}>
                                        <InputLabel shrink={false} htmlFor="legalName" style={{fontWeight:"bold"}}>Legal Name *</InputLabel>
                                        <Field
                                            as={TextField}
                                            variant="outlined"
                                            margin="normal"
                                            id="legalName"
                                            name="legalName"
                                            type="text"
                                            //placeholder="Enter Legal Name"
                                            onChange={(event) => {
                                                handleChange(event);
                                                searchFields.legalName = event.target.value;
                                            }}
                                            onBlur={(event) => {
                                                handleBlur(event);
                                                searchFields.legalName = event.target.value;
                                            }}
                                            error={touched.legalName && Boolean(errors.legalName)}
                                            helperText={touched.legalName && errors.legalName}
                                            style={{width: "15vw"}}
                                        />
                                    </Grid>

                                    {/* Second field: Display Name */}
                                    <Grid item xs sm={6}>
                                        <InputLabel shrink={false} htmlFor="status" style={{fontWeight:"bold"}}>Status *</InputLabel>
                                        <Field
                                            as={TextField}
                                            variant="outlined"
                                            margin="normal"
                                            id="status"
                                            name="status"
                                            type="text"
                                            select
                                            //placeholder="testing 222"
                                            onChange={(event) => {
                                                handleChange(event);
                                                searchFields.status = event.target.value;
                                            }}
                                            onBlur={(event) => {
                                                handleBlur(event);
                                                searchFields.status = event.target.value;
                                            }}
                                            error={touched.status && Boolean(errors.status)}
                                            helperText={touched.status && errors.status}
                                            style={{width: "15vw"}}>
                                                <MenuItem value="ALL">All</MenuItem>
                                                <MenuItem value="ACTIVE">Active</MenuItem>
                                                <MenuItem value="INACTIVE">Inactive</MenuItem>
                                        </Field>   
                                    </Grid>
                                    
                                    <Grid item xs sm={6}>
                                        <InputLabel shrink={false} htmlFor="" style={{fontWeight:"bold", visibility: 'hidden' }}>Search</InputLabel>
                                        <Button
                                            variant="contained"
                                            color="primary"
                                            onClick={() => {
                                                //alert(searchFields.legalName + searchFields.status);
                                                setSearchQuery({
                                                    legalName: searchFields.legalName,
                                                    status: searchFields.status
                                                });
                                            }}
                                            style={{ marginTop: '25px' }}
                                        >
                                            <Search />
                                        </Button>
                                    </Grid>

                                    <Grid item xs sm={6}>
                                    <InputLabel shrink={false} htmlFor="" style={{fontWeight:"bold", visibility: 'hidden' }}>Reset</InputLabel>
                                        <Button
                                            variant="outlined"
                                            color="primary"
                                            onClick={() => {
                                                setSearchQuery({
                                                    legalName: '',
                                                    status: 'ALL',
                                                });
                                                searchFields.legalName = '';
                                                searchFields.status = 'ALL';
                                                setFieldValue('legalName', '');
                                                setFieldValue('status', 'ALL');
                                            }}
                                            style={{ marginTop: '25px' }}
                                        >
                                            <RestartAlt />
                                        </Button>
                                    </Grid>
                                </Grid>
                            </div>
                        </Form>
                    )}
                </Formik>
            </div>

            <div style={{ display: "flex" }}>
                <Button
                    variant="contained"
                    color="primary"
                    onClick={() => handleFormOpen()}
                    style={{ marginBottom: '20px' }}
                >
                    <Add /> New
                </Button>
            </div>

            <div className="tabs-container">
                <div className="tabs-header">
                    {tabs.map((tab, index) => (
                    <div
                        id={tab.id}
                        key={tab.id}
                        className={`tab ${activeTab === tab.id ? 'active' : ''}`}
                        onClick={() => handleTabChange(tab.id)}
                    >
                        {tab.title}
                    </div>
                    ))}
                </div>
                <div className="tab-content">
                    <TableContainer>
                        <Table>
                        <TableHead>
                            <TableRow>
                            <TableCell>Legal Name</TableCell>
                            <TableCell>Contact Type</TableCell>
                            <TableCell>Reg/ID No.</TableCell>
                            <TableCell>SST Reg No.</TableCell>
                            <TableCell></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {paginatedList.map((contact) => (
                            <TableRow key={contact.id}>
                                <TableCell>{contact.legalName}</TableCell>
                                <TableCell>{contact.contactType}</TableCell>
                                <TableCell>{contact.registrationNo}</TableCell>
                                <TableCell>{contact.SSTRegistrationNo}</TableCell>
                                <TableCell>
                                <IconButton
                                    color="primary"
                                    onClick={() => handleFormOpen(contact)}
                                >
                                    <Edit />
                                </IconButton>
                                <IconButton
                                    color="secondary"
                                    onClick={() => handleDelete(contact)}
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
                </div>
            </div>
        </Container>
    );
}

export default ManageContactMainForm;
