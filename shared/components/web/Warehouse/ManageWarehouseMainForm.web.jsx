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
import CustomMap from '../Common/Map.web';
import ManageWarehouseSubForm from './ManageWarehouseSubForm.web';
import '../../../css/web/Common/LocationTable.web.styles.css';


function ManageWarehouseMainForm({ sidebarIsCollapsed }) {
  const [warehouses, setWarehouses] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [currentWarehouse, setCurrentWarehouse] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5; // Number of invoices per page
  const [isLoading, setIsLoading] = useState(false); // State to track loading
  const dialogRef = useRef();
  const defaultLocation = [2.2871, 111.8301]; //Default to Sibu
  const [selectedLocation, setSelectedLocation] = useState([]);
  const [highlightedRow, setHighlightedRow] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);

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
    fetchWarehouses();
  }, []);

  const handleFormOpen = (warehouse = null) => {
    setCurrentWarehouse(warehouse);
    setIsFormOpen(true);
  };

  const handleFormClose = (event, reason) => {
    // Prevent dialog from closing on backdrop click or Escape key press
    if (reason === "backdropClick" || reason === "escapeKeyDown") {
      return;
    }

    setCurrentWarehouse(null);
    setIsFormOpen(false);
  };

  const handleMarkerClick = (id) => {
    setHighlightedRow(id);
    setSelectedRow(id);
  };

  const handleRowClick = (data) => {
    setSelectedLocation([data.latitude, data.longitude]);
    setSelectedRow(data.id);
  };

  const handleRowHover = (data) => {
    if(selectedRow !== data.id) {
      setHighlightedRow(data.id); // Highlight the row on hover
    }
  };

  const handleRowLeave = (data) => {
    setHighlightedRow(null); // Remove row highlight on leave (when not selected)
  };

  const handleDelete = async (data) => {
    //if (window.confirm('Are you sure you want to delete this invoice?')) {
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
            deleteWarehouse(data);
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

  const filteredList = warehouses.filter((warehouse) =>
    warehouse.warehouseName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Pagination logic
  const paginatedList = filteredList.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Export to Excel
  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(warehouses); // Convert JSON to worksheet
    const workbook = XLSX.utils.book_new(); // Create a new workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Warehouses'); // Append worksheet to workbook
    XLSX.writeFile(workbook, 'Warehouses.xlsx'); // Write the workbook to file
  };

  // Export to PDF
  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text('Warehouse Report', 20, 20);
  
    // Add table to PDF
    doc.autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 30,
    });
  
    doc.save('Warehouse.pdf');
  };

  // Define table columns
  const tableColumn = ['Warehouse Name', 'Latitude', 'Longitude'];

  // Map data to table rows
  const tableRows = warehouses.map((warehouse) => [
    warehouse.warehouseCode,
    warehouse.warehouseName,
    warehouse.latitude,
    warehouse.longitude
  ]);

  const API_URL = `http://${import.meta.env.VITE_CMS_BACKEND_URL}:5000/crud`;

  // Axios instance for API requests
  const api = axios.create({
    baseURL: API_URL,
  });

  // Warehouse API calls
  const fetchWarehouses = async () => {
      try {
          showLoadingSpinner();
          const response = await api.get('/warehouses/getWarehouses');
          setWarehouses(response.data);
          hideLoadingSpinner();
        } catch (error) {
          console.error('Error fetching warehouse:', error);
          hideLoadingSpinner();
        }
  };

  const deleteWarehouse = async (data) => {
    try {
        await api.delete(`/warehouses/deleteWarehouse/${data.warehouseCode}`);
        showDialog('Warehouse deleted successfully', 
          [
            {
              buttonText: 'OK',
              onClick: () => {
                fetchWarehouses();
              },
              buttonClassName: 'dialog-confirm'
            }
          ]
        );
      } catch (error) {
        console.error('Error deleting warehouse:', error);
        alert('Failed to delete warehouse. Please try again.');
      }
  };

  return (
    <Container maxWidth={false}>
      {/* Loading Spinner Component */}
      <LoadingSpinner loading={isLoading} sidebarIsCollapsed={sidebarIsCollapsed} />

      {/* Custom Dialog */}
      <CustomDialog ref={dialogRef} />

      <Typography variant="h3" gutterBottom>
        Warehouse
      </Typography>

      <CustomMap
        viewMode
        mapSize={{
          height: '400px',
          width:'100%'
        }}
        defaultLocation={defaultLocation}
        locationData={warehouses}
        onMarkerSelected={(loc) => {
          console.log(loc);
          setSelectedLocation([loc.latitude, loc.longitude]);
          handleMarkerClick(loc.id);
        }}
        selectedLocation={selectedLocation}
      />

      <div style={{ display: "flex" }}>
          <Button
            variant="contained"
            color="primary"
            onClick={() => handleFormOpen()}
            style={{ marginBottom: '20px' }}
          >
            Create New Warehouse
          </Button>
          
          {/* <Button
            variant="outlined"
            color="primary"
            style={{ marginLeft: "auto", marginRight: '10px' }}
          >
            <CSVLink
              data={warehouses}
              filename="Warehouses.csv"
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
          </Button> */}
      </div>

      <TextField
        fullWidth
        margin="normal"
        placeholder="Search by Warehouse Name"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />

      <ManageWarehouseSubForm
        open={isFormOpen}
        onClose={handleFormClose}
        onSuccess={
          (action) => {
            let displayMessage = '';
            if(action === 'C') {
              displayMessage = 'Warehouse created successfully!';
            }
            else if(action === 'U') {
              displayMessage = 'Warehouse updated successfully!';
            }
            
            showDialog(displayMessage, 
              [
                {
                  buttonText: 'OK',
                  onClick: () => 
                    {
                      fetchWarehouses();
                    },
                  buttonClassName: 'dialog-confirm'
                },
              ]
            );
            
            let origDefaultLocation = defaultLocation;
            origDefaultLocation.push(13);
            setSelectedLocation(origDefaultLocation);
            
          }
        }
        warehouse={currentWarehouse}
      />

      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Warehouse Code</TableCell>
              <TableCell>Warehouse Name</TableCell>
              <TableCell>Latitude</TableCell>
              <TableCell>Longitude</TableCell>
              <TableCell></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedList.map((warehouse) => (
              <TableRow 
                key={warehouse.id}
                className={`table-row ${highlightedRow === warehouse.id ? "highlight" : ""} ${selectedRow === warehouse.id ? "selected" : ""}`}
                onMouseEnter={() => handleRowHover(warehouse)} // Highlight row and grow marker on hover
                onMouseLeave={() => handleRowLeave(warehouse)} // Reset row and marker on leave
                onClick={() => handleRowClick(warehouse)}
              >
                <TableCell>{warehouse.warehouseCode}</TableCell>
                <TableCell>{warehouse.warehouseName}</TableCell>
                <TableCell>{warehouse.latitude}</TableCell>
                <TableCell>{warehouse.longitude}</TableCell>

                <TableCell>
                  <IconButton
                    color="primary"
                    onClick={() => handleFormOpen(warehouse)}
                  >
                    <Edit />
                  </IconButton>
                  <IconButton
                    color="secondary"
                    onClick={() => handleDelete(warehouse)}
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

export default ManageWarehouseMainForm;
