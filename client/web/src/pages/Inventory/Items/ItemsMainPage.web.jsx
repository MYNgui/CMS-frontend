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
  TextField,
  Stack,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import axios from 'axios';
import UploadPreviewImage from '../../Common/UploadPreviewImage.web';

function ItemsMainPage({ goTo }) {
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    itemName: '',
    sku: '',
    description: '',
  });

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_CMS_BACKEND_URL}/api/items/getAllItems`);
      setItems(response.data);
      setFilteredItems(response.data);
    } catch (error) {
      console.error('Failed to fetch items', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    const { itemName, sku, description } = filters;
    const filtered = items.filter((item) => {
      const nameMatch = item.itemName?.toLowerCase().includes(itemName.toLowerCase());
      const skuMatch = item.sku?.toLowerCase().includes(sku.toLowerCase());
      const descMatch = item.description?.toLowerCase().includes(description.toLowerCase());
      return nameMatch && skuMatch && descMatch;
    });
    setFilteredItems(filtered);
  };

  const handleClear = () => {
    const cleared = { itemName: '', sku: '', description: '' };
    setFilters(cleared);
    setFilteredItems(items);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleRowClick = (params, event) => {
    const isImage = event.target.closest('.ignore-row-click');
    const isCheckbox = event.target.closest('input[type="checkbox"]');
    if (isImage || isCheckbox) return;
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
            color="primary"
            sx={{ cursor: 'pointer', }}
            onClick={(e) => {
              e.stopPropagation();
              goTo('detail', params.row);
            }}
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
      {/* Header */}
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

      {/* Filter Inputs */}
      <Stack direction="row" spacing={2} alignItems="center" mb={2} flexWrap="wrap">
        <TextField
          variant="outlined"
          size="small"
          label="Item Name"
          name="itemName"
          value={filters.itemName}
          onChange={handleInputChange}
        />
        <TextField
          variant="outlined"
          size="small"
          label="SKU"
          name="sku"
          value={filters.sku}
          onChange={handleInputChange}
        />
        <TextField
          variant="outlined"
          size="small"
          label="Description"
          name="description"
          value={filters.description}
          onChange={handleInputChange}
          sx={{ minWidth: 200 }}
        />
        <Button variant="outlined" startIcon={<SearchIcon />} onClick={handleSearch}>
          Search
        </Button>
        <Button variant="text" startIcon={<ClearIcon />} onClick={handleClear}>
          Clear
        </Button>
      </Stack>

      {/* Data Table */}
      {loading ? (
        <CircularProgress />
      ) : (
        <DataGrid
          rows={filteredItems}
          columns={columns}
          getRowId={(row) => row.id}
          autoHeight
          checkboxSelection
          pageSize={25}
          rowsPerPageOptions={[25, 50, 100]}
          components={{ Toolbar: GridToolbar }}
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

      <Box mt={2} px={1}>
        <Typography variant="body2" color="text.secondary" fontStyle="italic">
          Tip: Click an item name to view its details.
        </Typography>
      </Box>

    </Box>
  );
}

export default ItemsMainPage;
