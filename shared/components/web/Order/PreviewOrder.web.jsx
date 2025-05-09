import React, { useMemo, useState, useEffect } from "react";
import axios from 'axios';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Button,
  Box,
  TableContainer,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
} from "@mui/material";
import {
  useReactTable,
  getCoreRowModel,
  getExpandedRowModel,
  flexRender,
} from "@tanstack/react-table";
import { Formik, Form } from "formik";

const PreviewOrder = ({ order, isPreviewOpen, onSuccess, onClose }) => {
  const initialValues = {
    orderCode: "",
    orderType: order.orderType || "",
    orderBy: order.orderBy || "",
    orderDate: order.orderDate || "",
    status: order.status || "",
    orderDetail: order.orderDetail || [],
  };

  const handleSubmit = async () => {
    try {
      console.log(order);
      onSuccess(order);
    } catch (error) {
      console.error('Error submit purchase order:', error);
      alert('Failed to submit the purchase order. Please try again.');
    }
  };


  const columns = useMemo(() => [
    {
      id: "expander",
      header: "",
      size: 30,
      cell: ({ row }) =>
        row.getCanExpand() ? (
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            height="100%"
          >
            <Button
              onClick={row.getToggleExpandedHandler()}
              size="small"
              sx={{ minWidth: 0, width: 28, height: 28, p: 0 }}
            >
              {row.getIsExpanded() ? "▼" : "▶"}
            </Button>
          </Box>
        ) : null,

    },
    { accessorKey: "contactCode", header: "Customer" },
    { accessorKey: "status", header: order.orderType === 'PUR' ? "Purchase Status" : "Sale Status" },
    { accessorKey: "totalNetPrice", header: "Grand Total (RM)" },
  ], []);

  const table = useReactTable({
    data: initialValues.orderDetail,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    getRowCanExpand: () => true,
  });

  const renderSubDetail = (subDetails) => (
    <>
      <Table size="medium" sx={{ mt: 1 }}>
        <TableHead>
          <TableRow>
            <TableCell sx={{ fontWeight: 'bold', textAlign: 'left' }}>Item Name</TableCell>
            <TableCell sx={{ fontWeight: 'bold', textAlign: 'right' }}>Remaining Stock</TableCell>
            <TableCell sx={{ fontWeight: 'bold', textAlign: 'right' }}>Quantity</TableCell>
            <TableCell sx={{ fontWeight: 'bold', textAlign: 'right' }}>Price</TableCell>
            <TableCell sx={{ fontWeight: 'bold', textAlign: 'right' }}>Discount (%)</TableCell>
            <TableCell sx={{ fontWeight: 'bold', textAlign: 'right' }}>Total Price</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {subDetails.map((sub, idx) => (
            <TableRow key={idx}>
              <TableCell sx={{ textAlign: 'left' }}>{productList.find(p => p.productCode === sub.productCode)?.productName}</TableCell>
              <TableCell sx={{ textAlign: 'right' }}>{sub.remainingStockQty}</TableCell>
              <TableCell sx={{ textAlign: 'right' }}>{sub.quantity}</TableCell>
              <TableCell sx={{ textAlign: 'right' }}>{sub.price}</TableCell>
              <TableCell sx={{ textAlign: 'right' }}>{sub.discount}</TableCell>
              <TableCell sx={{ textAlign: 'right' }}>{sub.totalPrice}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>


      
    </>
  );

  const renderSummaryDetail = (summaryDetails) => (
    <>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          mt: 2,
          px: 2,
        }}
      >
        {/* Total Items - stick to left */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            minWidth: 160,
          }}
        >
          <Box sx={{ fontWeight: "bold" }}>Total Items: {summaryDetails.orderSubDetail.length}</Box>
        </Box>

        {/* Summary on the right */}
        <Box
          sx={{
            display: "flex",
            gap: 4,
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              minWidth: 160,
            }}
          >
            <Box sx={{ fontWeight: "bold" }}>Sub Total (RM)</Box>
            <Box>{summaryDetails.subTotal}</Box>
          </Box>

          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              minWidth: 160,
            }}
          >
            <Box sx={{ fontWeight: "bold" }}>Total Discount Price (RM)</Box>
            <Box>{summaryDetails.totalDiscountPrice}</Box>
          </Box>

          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              minWidth: 160,
            }}
          >
            <Box sx={{ fontWeight: "bold" }}>Total Net Payment (RM)</Box>
            <Box>{summaryDetails.totalNetPrice}</Box>
          </Box>
        </Box>
      </Box>


      <Box sx={{ 
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end", // right-align label and value
       }}>
        <Box sx={{ mt: 2, px: 2, display: "flex", gap: 4 }}>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end", // right-align label and value
              minWidth: 160,
            }}
          >
            <Box sx={{ fontWeight: "bold" }}>Net Payment</Box>
            <Box>{summaryDetails.netPayment}</Box>
          </Box>
        </Box>

        <Box sx={{ mt: 2, px: 2, display: "flex", gap: 4 }}>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end", // right-align label and value
              minWidth: 160,
            }}
          >
            <Box sx={{ fontWeight: "bold" }}>Change</Box>
            <Box>{summaryDetails.changeAmt}</Box>
          </Box>
        </Box>

        <Box sx={{ mt: 2, px: 2, display: "flex", gap: 4 }}>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end", // right-align label and value
              minWidth: 160,
            }}
          >
            <Box sx={{ fontWeight: "bold" }}>Due</Box>
            <Box>{summaryDetails.dueAmt}</Box>
          </Box>
        </Box>
      </Box>
    </>
  );

  const [productList, setProductList] = useState([]);

  const API_URL = `http://${import.meta.env.VITE_CMS_BACKEND_URL}:5000/crud`;

  // Axios instance for API requests
  const api = axios.create({
    baseURL: API_URL,
  });


  const fetchAllProducts = async () => {
    try 
    {
      const response = await api.get(`/products/getAllProducts`);
      console.log(response.data);

      setProductList(response.data); 
    } catch (error) {
      console.error('Error fetching product items:', error);
    }
  };
  
  useEffect(() => {
    fetchAllProducts();
  }, []);

  return (
    <Dialog
      open={isPreviewOpen}
      onClose={onClose}
      fullScreen
      PaperProps={{ sx: { m: 2, borderRadius: 3, position: "relative" } }}
    >
      <DialogTitle>
        {order.orderType === "PUR" ? "Purchase Order Preview" : "Sale Order Preview"}
      </DialogTitle>

      <Formik initialValues={initialValues} onSubmit={handleSubmit}>
        {() => (
          <Form>
            <DialogContent sx={{ pb: 10, overflow: "auto" }}>
              <TableContainer component={Paper} sx={{ maxHeight: "80vh", border: "1px solid #ccc" }}>
                <Table stickyHeader>
                  <TableHead>
                    {table.getHeaderGroups().map((headerGroup) => (
                      <TableRow key={headerGroup.id}>
                        {headerGroup.headers.map((header) => (
                          <TableCell
                            key={header.id}
                            sx={{
                              border: "1px solid #ddd",
                              fontWeight: "bold",
                              backgroundColor: "#f5f5f5",
                              fontSize: "1rem", // here
                            }}
                          >
                            {flexRender(header.column.columnDef.header, header.getContext())}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableHead>
                  <TableBody>
                    {table.getRowModel().rows.map((row) => (
                      <React.Fragment key={row.id}>
                        <TableRow>
                          {row.getVisibleCells().map((cell) => (
                            <TableCell key={cell.id} sx={{ border: "1px solid #eee", fontSize: "1rem", }}>
                              {flexRender(cell.column.columnDef.cell, cell.getContext())}
                            </TableCell>
                          ))}
                        </TableRow>
                        {row.getIsExpanded() && (
                          <TableRow>
                            <TableCell colSpan={columns.length} sx={{ border: "1px solid #eee", fontSize: "1rem", }}>
                              {renderSubDetail(row.original.orderSubDetail)}
                              {renderSummaryDetail(row.original)}
                            </TableCell>
                          </TableRow>
                        )}
                      </React.Fragment>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </DialogContent>

            {/* Sticky Footer Buttons */}
            <Box
              sx={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "flex-end",
                gap: 1,
                p: 2,
                bgcolor: "background.paper",
                borderTop: "1px solid #ccc",
              }}
            >
              <Button onClick={onClose} color="secondary" variant="outlined">
                Cancel
              </Button>
              <Button type="submit" color="primary" variant="contained">
                Confirm
              </Button>
            </Box>
          </Form>
        )}
      </Formik>
    </Dialog>
  );
};

export default PreviewOrder;
