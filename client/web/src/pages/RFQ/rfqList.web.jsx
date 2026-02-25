import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Typography,
  Chip
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { useNavigate } from "react-router-dom";
import AddIcon from "@mui/icons-material/Add";
//import { getRFQs } from "../../services/rfqService";

export default function RFQList() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    // setLoading(true);
    // const res = await getRFQs();
    // setRows(res.data || []);
    // setLoading(false);
  };

  const columns = [
    { field: "rfqCode", headerName: "RFQ Code", flex: 1 },
    { field: "requestDate", headerName: "Request Date", flex: 1 },
    { field: "requestBy", headerName: "Requested By", flex: 1 },
    {
      field: "status",
      headerName: "Status",
      flex: 1,
      renderCell: (params) => (
        <Chip
          label={params.value}
          color={
            params.value === "DRAFT"
              ? "default"
              : params.value === "SENT"
              ? "primary"
              : "success"
          }
          size="small"
        />
      )
    },
    {
      field: "action",
      headerName: "Action",
      flex: 1,
      renderCell: (params) => (
        <Button
          size="small"
          onClick={() =>
            navigate(`/rfq/${params.row.rfqCode}/view`)
          }
        >
          View
        </Button>
      )
    }
  ];

  return (
    <Box>
      <Box
        display="flex"
        justifyContent="space-between"
        mb={2}
      >
        <Typography variant="h6">RFQ</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate("/rfq/new")}
        >
          New RFQ
        </Button>
      </Box>

      <DataGrid
        autoHeight
        rows={rows}
        columns={columns}
        loading={loading}
        getRowId={(row) => row.rfqCode}
        pageSize={10}
      />
    </Box>
  );
}
