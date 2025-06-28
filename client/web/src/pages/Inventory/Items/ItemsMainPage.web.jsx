import React, { useEffect, useState } from 'react';
import {
  DataGrid,
  GridToolbar,
} from '@mui/x-data-grid';
import {
  Box,
  Button,
  Typography,
  CircularProgress,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import axios from 'axios';
import UploadPreviewImage from '../../Common/UploadPreviewImage.web';

function ItemsMainPage({ goTo }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchItems = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_CMS_BACKEND_URL}/api/items/getAllItems`);
      setItems(response.data);
    } catch (error) {
      console.error('Failed to fetch items', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleRowClick = (params, event) => {
    const isImage = event.target.closest('.ignore-row-click');
    const isCheckbox = event.target.closest('input[type="checkbox"]');
  
    if (isImage || isCheckbox) return;
  
    // Call your navigation or handler
    goTo('detail', params.row);
  };

  const columns = [
    {
      field: 'itemName',
      headerName: 'Name',
      flex: 1,
      renderCell: (params) => (
        <Box display="flex" alignItems="center" gap={1}>
          <div className="ignore-row-click">
            <UploadPreviewImage
              frameWidth="50px"
              frameHeight="50px"
              recordId={'preview-' + params.row.id}
              viewMode
              imagePath={params.row.itemImage}
            />
          </div>
          <Typography
            variant="body2"
            sx={{ color: '#1976d2', cursor: 'pointer' }}
          >
            {params.value}
          </Typography>
        </Box>
      ),
    },
    { field: 'sku', headerName: 'SKU', width: 150 },
    { field: 'description', headerName: 'Description', flex: 1.5 },
    {
      field: 'sellingPrice',
      headerName: 'Selling Price',
      width: 130,
      type: 'number',
      align: 'left',
      headerAlign: 'left',
    },
  ];

  return (
    <Box p={2}>
      <Box display="flex" justifyContent="space-between" mb={2}>
        <Typography variant="h6" fontWeight="bold">All Items</Typography>
        <Button 
          variant="contained" 
          startIcon={<AddIcon />}
          onClick={() => goTo('form', null, 'main')}
        >
          New
        </Button>
      </Box>

      {loading ? (
        <CircularProgress />
      ) : (
        <DataGrid
          rows={items}
          columns={columns}
          getRowId={(row) => row.id}
          autoHeight
          checkboxSelection
          pageSize={25}
          rowsPerPageOptions={[25, 50, 100]}
          components={{ Toolbar: GridToolbar }}
          onRowClick={handleRowClick}
          sx={{
            '& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within': {
              outline: 'none',
            },
            '& .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within': {
              outline: 'none',
            },
          }}
        />
      )}
    </Box>
  );
}

export default ItemsMainPage;
