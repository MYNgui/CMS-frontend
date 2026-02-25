import React, { useMemo, useState } from 'react';
import { DataGrid } from '@mui/x-data-grid';
import {
  Box,
  Typography,
  Button,
  Stack,
  Chip,
  TextField,
  MenuItem,
  Select,
  IconButton,
  LinearProgress,
  Paper,
  Collapse,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { rfqList } from './rfqMockData';

/* ===============================
   Helpers
================================ */

const RFQ_FLOW = [
  'DRAFT',
  'SENT',
  'PARTIALLY_QUOTED',
  'FULLY_QUOTED',
  'CLOSED',
];

const getFlowProgress = (status) =>
  ((RFQ_FLOW.indexOf(status) + 1) / RFQ_FLOW.length) * 100;

const supplierStatusColor = (status) => {
  switch (status) {
    case 'QUOTED':
      return 'info';
    case 'ACCEPTED':
      return 'success';
    case 'REJECTED':
      return 'error';
    case 'NO_RESPONSE':
      return 'warning';
    default:
      return 'default';
  }
};

/* ===============================
   Expanded Content
================================ */

function ExpandedContent({ row, expanded }) {
  return (
    <Collapse in={expanded} timeout={250} unmountOnExit>
      <Box
        mt={1.5}
        ml={2}
        pl={2}
        borderLeft="3px solid"
        borderColor="divider"
      >
        {row.items.map((item) => (
          <Box key={item.rfqDetailCode} mb={2}>
            <Typography fontWeight={600} fontSize={14}>
              {item.itemCode}
              <Typography
                component="span"
                color="text.secondary"
                ml={1}
              >
                • Qty {item.requestedQty}
              </Typography>
            </Typography>

            <Stack direction="row" spacing={1} mt={1} flexWrap="wrap">
              {item.suppliers.map((sup) => (
                <Chip
                  key={sup.contactCode}
                  size="small"
                  variant="outlined"
                  label={`${sup.contactCode} — ${sup.status}`}
                  color={supplierStatusColor(sup.status)}
                />
              ))}
            </Stack>
          </Box>
        ))}
      </Box>
    </Collapse>
  );
}

/* ===============================
   Main Page
================================ */

function RFQMainPage({ goTo }) {
  const [rows] = useState(rfqList);
  const [expandedId, setExpandedId] = useState(null);
  const [search, setSearch] = useState('');
  const [filterBy, setFilterBy] = useState('ALL');

  /* -----------------------------
     Filtering
  ------------------------------ */
  const filteredRows = useMemo(() => {
    if (!search) return rows;

    const keyword = search.toLowerCase();

    return rows.filter((rfq) => {
      if (filterBy === 'ITEM') {
        return rfq.items.some((i) =>
          i.itemCode.toLowerCase().includes(keyword)
        );
      }

      if (filterBy === 'SUPPLIER') {
        return rfq.items.some((i) =>
          i.suppliers.some((s) =>
            s.contactCode.toLowerCase().includes(keyword)
          )
        );
      }

      return (
        rfq.rfqCode.toLowerCase().includes(keyword) ||
        rfq.requestBy.toLowerCase().includes(keyword)
      );
    });
  }, [rows, search, filterBy]);

  /* -----------------------------
     Columns
  ------------------------------ */
  const columns = [
    {
      field: 'expand',
      headerName: '',
      width: 48,
      sortable: false,
      renderCell: (params) => (
        <IconButton
          size="small"
          onClick={(e) => {
            e.stopPropagation();
            setExpandedId(
              expandedId === params.row.id ? null : params.row.id
            );
          }}
        >
          {expandedId === params.row.id ? (
            <KeyboardArrowUpIcon fontSize="small" />
          ) : (
            <KeyboardArrowDownIcon fontSize="small" />
          )}
        </IconButton>
      ),
    },
    { field: 'rfqCode', headerName: 'RFQ Code', width: 150 },
    { field: 'requestDate', headerName: 'Request Date', width: 140 },
    { field: 'requestBy', headerName: 'Requested By', width: 160 },
    {
      field: 'status',
      headerName: 'Progress',
      width: 220,
      renderCell: (params) => (
        <Box width="100%">
          <LinearProgress
            variant="determinate"
            value={getFlowProgress(params.value)}
            sx={{ height: 6, borderRadius: 1, mb: 0.5 }}
          />
          <Typography variant="caption" color="text.secondary">
            {params.value}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'remarks',
      headerName: 'Remarks',
      flex: 1,
      renderCell: (params) => (
        <>
          <Typography variant="body2">
            {params.value || '-'}
          </Typography>

          <ExpandedContent
            row={params.row}
            expanded={expandedId === params.row.id}
          />
        </>
      ),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 140,
      sortable: false,
      align: 'center',
      renderCell: (params) => (
        <Button
          variant="contained"
          size="small"
          onClick={() => goTo('detail', params.row)}
        >
          Details
        </Button>
      ),
    },
  ];

  /* -----------------------------
     Render
  ------------------------------ */
  return (
    <Box p={2}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" mb={2}>
        <Typography variant="h6" fontWeight={600}>
          Request For Quotation
        </Typography>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => goTo('form', null, 'main')}
        >
          New RFQ
        </Button>
      </Box>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Stack direction="row" spacing={2}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search RFQ, Item, Supplier"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <Select
            size="small"
            value={filterBy}
            onChange={(e) => setFilterBy(e.target.value)}
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="ALL">All</MenuItem>
            <MenuItem value="ITEM">By Item</MenuItem>
            <MenuItem value="SUPPLIER">By Supplier</MenuItem>
          </Select>
        </Stack>
      </Paper>

      {/* Grid */}
      <DataGrid
        rows={filteredRows}
        columns={columns}
        autoHeight
        getRowHeight={() => 'auto'}
        disableRowSelectionOnClick
        pageSizeOptions={[10, 25, 50]}
        initialState={{
          pagination: {
            paginationModel: { pageSize: 25, page: 0 },
          },
        }}
        sx={{
          border: '1px solid #e0e0e0',
          borderRadius: 1,

          '& .MuiDataGrid-cell:focus': { outline: 'none' },
          '& .MuiDataGrid-cell:focus-within': { outline: 'none' },
          '& .MuiDataGrid-columnHeader:focus': { outline: 'none' },
          '& .MuiDataGrid-columnHeader:focus-within': {
            outline: 'none',
          },

          '& .MuiDataGrid-row:hover': {
            backgroundColor: 'rgba(0,0,0,0.04)',
          },
        }}
      />
    </Box>
  );
}

export default RFQMainPage;
