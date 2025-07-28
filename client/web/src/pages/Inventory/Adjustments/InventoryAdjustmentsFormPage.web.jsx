import React, { useRef, useState, useEffect } from 'react';
import {
  Box,
  Typography,
  TextField,
  IconButton,
  Button,
  Divider,
  Paper,
} from '@mui/material';
import { Close, AddCircle, RemoveCircle } from '@mui/icons-material';
import { Formik, Form, Field, FieldArray, useFormikContext } from 'formik';
import { DataGrid } from '@mui/x-data-grid';
import * as yup from 'yup';
import axios from 'axios';

const adjustmentSchema = yup.object({
  adjustedAt: yup.date().required('Date is required'),
  reason: yup.string().required('Reason is required'),
  description: yup.string(),
  inventoryAdjustmentDetails: yup.array().of(
    yup.object({
      availableQuantity: yup.number().required(),
      newQuantity: yup.number().required('New Quantity is required'),
      adjustedQuantity: yup.number().required('Adjusted Quantity is required'),
    })
  ),
});

const API_URL = `${import.meta.env.VITE_CMS_BACKEND_URL}/api`;

const InventoryAdjustmentsFormPage = ({ item, adjustmentMethod = 'single', onSuccess, onClose }) => {
  const scrollRef = useRef();
  const [showTopShadow, setShowTopShadow] = useState(false);
  const [showBottomShadow, setShowBottomShadow] = useState(false);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = el;
      setShowTopShadow(scrollTop > 0);
      setShowBottomShadow(scrollTop + clientHeight < scrollHeight);
    };
    handleScroll();
    el.addEventListener('scroll', handleScroll);
    return () => el.removeEventListener('scroll', handleScroll);
  }, []);

  const initialValues = {
    adjustedAt: new Date().toLocaleDateString('en-CA'),
    reason: '',
    description: '',
    inventoryAdjustmentDetails: [
      {
        availableQuantity: item?.availableStock || 0,
        newQuantity: '',
        adjustedQuantity: '',
        unit: '',
      },
    ],
  };

  const handleSubmit = async (values, { resetForm }) => {
    try {
      const payload = adjustmentMethod === 'single' ?
      (
        values.inventoryAdjustmentDetails.map((d) => ({
          ...d,
          itemCode: item?.itemCode,
          adjustmentType: d.adjustedQuantity < 0 ? 'subtraction' : 'addition',
          unit: item?.unit,
        }))
      )
      :
      (
        values.inventoryAdjustmentDetails.map((d) => ({
          ...d,
          adjustmentType: d.adjustedQuantity < 0 ? 'subtraction' : 'addition',
        }))
      );

      const final = {
        adjustedAt: values.adjustedAt,
        reason: values.reason,
        description: values.description,
        inventoryAdjustmentDetails: payload,
      };

      //console.log('Submitting:', final);

      await axios.put(`${API_URL}/inventory/${item.itemCode}/adjustStock`, final);

      onSuccess();
      resetForm();
      onClose();
    } catch (err) {
      console.error(err);
      alert('Failed to save adjustment.');
    }
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={adjustmentSchema}
      onSubmit={handleSubmit}
    >
      {({ values, errors, touched, setFieldValue }) => (
        <Form style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            p={2}
            pl={4}
            sx={{
              position: 'sticky',
              top: 0,
              zIndex: 2,
              backgroundColor: 'background.paper',
              borderBottom: '1px solid #ccc',
              boxShadow: showTopShadow ? '0 4px 6px -4px rgba(0,0,0,0.2)' : 'none',
            }}
          >
            <Typography variant="h5" fontWeight="bold">
              {item ? `Adjustment - ${item.itemName}` : 'New Adjustment'}
            </Typography>
            <IconButton onClick={onClose}><Close /></IconButton>
          </Box>

          <Box
            ref={scrollRef}
            flex="1"
            overflow="auto"
            p={2}
            pl={4}
            display="flex"
            flexDirection="column"
            gap={3}
          >
            <FieldBlock label="Adjustment Date*" name="adjustedAt" type="date" disabled error={touched.adjustedAt && errors.adjustedAt} />
            <FieldBlock label="Reason*" name="reason" error={touched.reason && errors.reason} />
            <FieldBlock label="Description" name="description" multiline rows={3} error={touched.description && errors.description} />

            <Divider sx={{ my: 3 }} />

            <Typography variant="h5" gutterBottom>
              Adjustment Information
            </Typography>

            {adjustmentMethod === 'single' ? (
              <FieldArray name="inventoryAdjustmentDetails">
                {({ remove, push }) => {
                  const row = values.inventoryAdjustmentDetails[0] || {};
                  const getError = (field) =>
                    touched.inventoryAdjustmentDetails?.[0]?.[field] &&
                    errors.inventoryAdjustmentDetails?.[0]?.[field];
              
                  const handleChange = (fieldKey, value) => {
                    const available = parseFloat(row.availableQuantity || 0);
                    const updated = { ...row, [fieldKey]: Number(value) };
              
                    if (fieldKey === 'newQuantity') {
                      updated.adjustedQuantity = Number(value) - available;
                    }
                    if (fieldKey === 'adjustedQuantity') {
                      updated.newQuantity = available + Number(value);
                    }
              
                    const newArray = [...values.inventoryAdjustmentDetails];
                    newArray[0] = updated;
                    setFieldValue('inventoryAdjustmentDetails', newArray);
                  };
              
                  return (
                    <Box border={1} borderRadius={1} borderColor="#C0C0C0" width="90%">
                      {/* Available Quantity */}
                      <Box display="flex" borderBottom={1} borderColor="#C0C0C0">
                        <Box width="50%" p={2} borderRight={1} borderColor="#C0C0C0">
                          <Typography color="textSecondary">Available Quantity</Typography>
                        </Box>
                        <Box width="50%" p={2}>
                          <TextField
                            fullWidth
                            disabled
                            type="number"
                            size="small"
                            value={row.availableQuantity}
                            sx={{
                              backgroundColor: '#FAF8F7',
                              input: { textAlign: 'right' },
                            }}
                          />
                          {item?.unit && adjustmentMethod === 'single' && (
                            <Typography variant="caption" color="textSecondary" mt={0.5} display="block" align="right">
                              {item.unit}
                            </Typography>
                          )}
                        </Box>
                      </Box>
              
                      {/* New Quantity */}
                      <Box display="flex" borderBottom={1} borderColor="#C0C0C0">
                        <Box width="50%" p={2} borderRight={1} borderColor="#C0C0C0">
                          <Typography color={getError('newQuantity') ? 'error' : 'textSecondary'}>
                            New Quantity*
                          </Typography>
                        </Box>
                        <Box width="50%" p={2}>
                          <TextField
                            type="number"
                            fullWidth
                            size="small"
                            variant="outlined"
                            value={row.newQuantity}
                            onChange={(e) => handleChange('newQuantity', e.target.value)}
                            error={!!getError('newQuantity')}
                            helperText={getError('newQuantity')}
                            sx={{ input: { textAlign: 'right' } }}
                          />
                        </Box>
                      </Box>
              
                      {/* Adjusted Quantity */}
                      <Box display="flex" borderColor="#C0C0C0">
                        <Box width="50%" p={2} borderRight={1} borderColor="#C0C0C0">
                          <Typography color={getError('adjustedQuantity') ? 'error' : 'textSecondary'}>
                            Adjusted Quantity*
                          </Typography>
                        </Box>
                        <Box width="50%" p={2}>
                          <TextField
                            type="number"
                            fullWidth
                            size="small"
                            variant="outlined"
                            value={row.adjustedQuantity}
                            onChange={(e) => handleChange('adjustedQuantity', e.target.value)}
                            error={!!getError('adjustedQuantity')}
                            helperText={getError('adjustedQuantity')}
                            sx={{ input: { textAlign: 'right' } }}
                          />
                        </Box>
                      </Box>
                    </Box>
                  );
                }}
              </FieldArray>
            ) : (
              <FieldArray name="inventoryAdjustmentDetails">
                {({ push }) => (
                  <Box>
                    <Box mb={2}>
                      <Button
                        variant="outlined"
                        startIcon={<AddCircle />}
                        onClick={() =>
                          push({
                            availableQuantity: item?.availableStock || 0,
                            newQuantity: '',
                            adjustedQuantity: '',
                          })
                        }
                      >
                        Add Adjustment Row
                      </Button>
                    </Box>
                    <Box sx={{ height: 300, width: '100%', border: '1px solid #ccc', borderRadius: 1 }}>
                      <DataGrid
                        rows={values.inventoryAdjustmentDetails.map((row, id) => ({ id, ...row }))}
                        columns={[
                          { field: 'availableQuantity', headerName: 'Available Qty', width: 130 },
                          {
                            field: 'newQuantity',
                            headerName: 'New Qty',
                            width: 130,
                            editable: true,
                          },
                          {
                            field: 'adjustedQuantity',
                            headerName: 'Adjusted Qty',
                            width: 150,
                            editable: true,
                          },
                        ]}
                        onCellEditCommit={({ id, field, value }) => {
                          const updated = [...values.inventoryAdjustmentDetails];
                          updated[id][field] = Number(value);
                          const available = parseFloat(updated[id].availableQuantity || 0);

                          if (field === 'newQuantity') {
                            updated[id].adjustedQuantity = Number(value) - available;
                          }
                          if (field === 'adjustedQuantity') {
                            updated[id].newQuantity = available + Number(value);
                          }

                          setFieldValue('inventoryAdjustmentDetails', updated);
                        }}
                        sx={{
                          '& .MuiDataGrid-columnHeaders': {
                            backgroundColor: '#fafafa',
                            fontWeight: 'bold'
                          },
                          border: 'none',
                        }}
                      />
                    </Box>
                  </Box>
                )}
              </FieldArray>
            )}
          </Box>

          <Box
            sx={{
              position: 'sticky',
              bottom: 0,
              zIndex: 2,
              backgroundColor: 'background.paper',
              borderTop: '1px solid #ccc',
              py: 2,
              px: 2,
              display: 'flex',
              justifyContent: 'flex-start',
              boxShadow: showBottomShadow ? '0 -4px 6px -4px rgba(0,0,0,0.2)' : 'none',
            }}
          >
            <Button type="submit" variant="contained" sx={{ mr: 2 }}>
              Save
            </Button>
            <Button variant="outlined" onClick={onClose}>
              Cancel
            </Button>
          </Box>
        </Form>
      )}
    </Formik>
  );
};

const FieldBlock = ({ label, name, type = 'text', multiline = false, rows = 1, error, disabled = false }) => (
  <Box>
    <Typography variant="body2" color={error ? 'error' : 'textSecondary'}>
      {label}
    </Typography>
    <Field
      name={name}
      as={TextField}
      type={type}
      variant="outlined"
      size="small"
      multiline={multiline}
      rows={rows}
      disabled={disabled}
      error={!!error}
      helperText={error}
      sx={{ width: multiline ? '60%' : '20%' }}
    />
  </Box>
);

export default InventoryAdjustmentsFormPage;
