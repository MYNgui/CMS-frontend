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
  MenuItem,
  InputLabel,
  FormControl,
  Select,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import axios from 'axios';
import AvatarUploadPreview from '../../Common/AvatarUploadPreview.web';
import StatusChip from '../../Common/StatusChip.web';

function UsersMainPage({ goTo }) {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleLoading, setRoleLoading] = useState(true);
  const [statusLoading, setStatusLoading] = useState(true);
  const [roles, setRoles] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [filters, setFilters] = useState({
    name: '',
    email: '',
    roleCode: '',
    status: '',
  });

  useEffect(() => {
    fetchUsers();
    fetchRoles();
    fetchStatuses();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_CMS_BACKEND_URL}/api/users/getAllUsers`);
      setUsers(response.data);
      setFilteredUsers(response.data);
    } catch (error) {
      console.error('Failed to fetch users', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_CMS_BACKEND_URL}/api/users/getAllRoles`);
      setRoles(response.data);
    } catch (error) {
      console.error('Failed to fetch roles', error);
    } finally {
      setRoleLoading(false);
    }
  };

  const fetchStatuses = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_CMS_BACKEND_URL}/api/status/user`);
      setStatuses(response.data);
    } catch (error) {
      console.error('Failed to fetch statuses', error);
    } finally {
      setStatusLoading(false);
    }
  };

  const handleSearch = () => {
    const { name, email, roleCode, status } = filters;
    const filtered = users.filter((user) => {
      const nameMatch = user.name?.toLowerCase().includes(name.toLowerCase());
      const emailMatch = user.email?.toLowerCase().includes(email.toLowerCase());
      const roleMatch = roleCode ? user.roleCode === roleCode : true;
      const statusMatch = status ? user.status === status : true;
      return nameMatch && emailMatch && roleMatch && statusMatch;
    });
    setFilteredUsers(filtered);
  };

  const handleClear = () => {
    const cleared = { name: '', email: '', roleCode: '', status: '' };
    setFilters(cleared);
    setFilteredUsers(users);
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

  const allLoading = loading || roleLoading || statusLoading;

  const columns = [
    {
      field: 'username',
      headerName: 'Username',
      flex: 2,
      renderCell: (params) => (
        <Box
          display="flex"
          alignItems="center"
          gap={1}
          height="100%"
        >
          <Box className="ignore-row-click" display="flex" alignItems="center" justifyContent="center">
            <AvatarUploadPreview
              frameSize={50}
              iconSize={50}
              recordId={'avatar-' + params.row.id}
              viewMode
              imagePath={params.row.profilePicture}
            />
          </Box>
          <Typography
            variant="body2"
            color="primary"
            sx={{ cursor: 'pointer' }}
            onClick={(e) => {
              e.stopPropagation();
              goTo('detail', params.row);
            }}
          >
            {params.value}
          </Typography>
        </Box>
      )      
    },
    { field: 'name', headerName: 'Name', flex: 2},
    { field: 'email', headerName: 'Email', flex: 1.2 },
    {
      field: 'roleCode',
      headerName: 'Role',
      flex: 1,
      renderCell: (params) => {
        const role = roles.find((r) => r.roleCode === params.value);
        return role ? role.roleName : '-';
      },
    },
    { field: 'companyCode', headerName: 'Company', flex: 1.2 },
    {
      field: 'status',
      headerName: 'Status',
      width: 180,
      renderCell: (params) => {
        const matchedStatus = statuses.find((s) => s.statusCode === params.value);
        return matchedStatus ? (
          <StatusChip status={matchedStatus} />
        ) : (
          <Typography variant="body2" color="text.secondary">-</Typography>
        );
      },
    },
  ];

  return (
    <Box p={2}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" mb={2}>
        <Typography variant="h6" fontWeight="bold">All Users</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => goTo('form', null, 'main')}
        >
          New
        </Button>
      </Box>

      {/* Filters */}
      <Stack direction="row" spacing={2} alignItems="center" mb={2} flexWrap="wrap">
        <TextField
          label="Name"
          name="name"
          size="small"
          value={filters.name}
          onChange={handleInputChange}
        />
        <TextField
          label="Email"
          name="email"
          size="small"
          value={filters.email}
          onChange={handleInputChange}
        />
        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel shrink>Role</InputLabel>
          <Select
            name="roleCode"
            value={filters.roleCode}
            label="Role"
            onChange={handleInputChange}
            displayEmpty
            renderValue={(selected) => {
              if (!selected) return 'All';
              const match = roles.find((r) => r.roleCode === selected);
              return match ? match.roleName : selected;
            }}
          >
            <MenuItem value="">All</MenuItem>
            {roles.map((role) => (
              <MenuItem key={role.roleCode} value={role.roleCode}>
                {role.roleName}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel shrink>Status</InputLabel>
          <Select
            name="status"
            value={filters.status}
            label="Status"
            onChange={handleInputChange}
            displayEmpty
            renderValue={(selected) => {
              if (!selected) return 'All';
              const match = statuses.find((s) => s.statusCode === selected);
              return match ? match.statusLabel : selected;
            }}
          >
            <MenuItem value="">All</MenuItem>
            {statuses.map((status) => (
              <MenuItem key={status.statusCode} value={status.statusCode}>
                {status.statusLabel}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Button variant="outlined" startIcon={<SearchIcon />} onClick={handleSearch}>Search</Button>
        <Button variant="text" startIcon={<ClearIcon />} onClick={handleClear}>Clear</Button>
      </Stack>

      {/* Table */}
      {allLoading ? (
        <CircularProgress />
      ) : (
        <DataGrid
          rows={filteredUsers}
          columns={columns}
          getRowId={(row) => row.id}
          autoHeight
          checkboxSelection
          pageSize={25}
          rowsPerPageOptions={[25, 50, 100]}
          onRowClick={handleRowClick}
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
          Tip: Click a user name to view or edit details.
        </Typography>
      </Box>
    </Box>
  );
}

export default UsersMainPage;
