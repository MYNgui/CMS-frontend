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

function ManageCompanyProfileMain({onViewDetail, isRefreshList, setIsRefreshList}) {
    //#region Local Variables
    const [companies, setCompanies] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    const [isLoading, setIsLoading] = useState(false); // State to track loading
    const dialogRef = useRef();

    const initialValue = {
        legalName: '',
        displayName: '',
        registrationType: '',
        registrationNo: '',
        oldRegistrationNo: '',
        tinCode: '',
        msicCode: '', 
        ttrnCode: '',
        country: 'Malaysia',
        currency: 'MYR',
        contactNo: '',
        email: '',
    };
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
        fetchCompanies();
        setIsRefreshList(false);    
    }, [isRefreshList]);

    const handlePageChange = (event, page) => {
        setCurrentPage(page);
    };

    const filteredList = companies.filter((company) =>
        company.companyCode.toLowerCase().includes(searchQuery.toLowerCase()) || 
        company.legalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        company.displayName.toLowerCase().includes(searchQuery.toLowerCase())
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
    const fetchCompanies = async () => {
        try {
            showLoadingSpinner();
            const response = await api.get(`/companies/getAllCompanies`);

            setCompanies(response.data);
            hideLoadingSpinner();
        } catch (error) {
            console.error('Error fetching companies:', error);
            hideLoadingSpinner();
        }
    };

    return (
        <Container maxWidth={false}>
        {/* Loading Spinner Component */}
        <LoadingSpinner loading={isLoading} />

        {/* Custom Dialog */}
        <CustomDialog ref={dialogRef} />

        <Typography variant="h3" gutterBottom>
            Company
        </Typography>

        <div style={{ display: "flex" }}>
            <Button
                variant="contained"
                color="primary"
                startIcon={<Add />}
                onClick={() => onViewDetail(initialValue)}
                style={{ marginBottom: '20px' }}
            >
                New Company
            </Button>
        </div>

        <TextField
            fullWidth
            margin="normal"
            placeholder="Search by Company Code or Company Name"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
        />

        <TableContainer>
            <Table>
            <TableHead>
                <TableRow>
                <TableCell>#</TableCell>
                <TableCell>Company Code</TableCell>
                <TableCell>Legal Name</TableCell>
                <TableCell>Display Name</TableCell>
                <TableCell></TableCell>
                </TableRow>
            </TableHead>
            <TableBody>
                {paginatedList.map((company, idx) => (
                <TableRow key={company.id}>
                    <TableCell>{(idx + 1)}</TableCell>
                    <TableCell>{company.companyCode}</TableCell>
                    <TableCell>{company.legalName}</TableCell>
                    <TableCell>{company.displayName}</TableCell>
        
                    <TableCell>
                        <Button
                            variant="contained"
                            color="primary"
                            onClick={() => onViewDetail(company)}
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
    );
}

export default ManageCompanyProfileMain;
