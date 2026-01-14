import React, { useRef, useState, useEffect } from 'react';
import {
  Box, Typography, TextField,
  Button, Divider, IconButton, InputAdornment
} from '@mui/material';
import { Close } from '@mui/icons-material';
import { Formik, Form, Field } from 'formik';
import * as yup from 'yup';
import axios from 'axios';
import UploadPreviewImage from '../../Common/UploadPreviewImage.web';

/* =========================
   Validation Helpers
========================= */
const numberField = (label, min = 0) =>
  yup
    .number()
    .transform((value, originalValue) =>
      originalValue === '' || originalValue === null ? null : value
    )
    .typeError(`${label} must be a number`)
    .required(`${label} is required`)
    .min(min, `${label} must be ${min} or more`);

const optionalNumberField = (label, min = 0, max) => {
  let schema = yup
    .number()
    .transform((value, originalValue) =>
      originalValue === '' || originalValue === null ? null : value
    )
    .nullable()
    .typeError(`${label} must be a number`)
    .min(min, `${label} must be ${min} or more`);

  if (max !== undefined) {
    schema = schema.max(max, `${label} must be ${max} or less`);
  }

  return schema;
};

/* =========================
   Validation Schema
========================= */
const itemValidationSchema = yup.object({
  itemName: yup
    .string()
    .trim()
    .required('Item Name is required')
    .max(255, 'Item Name is too long'),

  sku: yup
    .string()
    .trim()
    .required('SKU is required')
    .max(100, 'SKU is too long'),

  unit: yup
    .string()
    .trim()
    .required('Unit is required')
    .max(50, 'Unit is too long'),

  categoryCode: yup
    .string()
    .trim()
    .nullable()
    .max(50, 'Category Code is too long'),

  brand: yup
    .string()
    .trim()
    .nullable()
    .max(255, 'Brand is too long'),

  sellingPrice: numberField('Selling Price', 0),

  costPrice: numberField('Cost Price', 0),

  taxRate: optionalNumberField('Tax Rate', 0, 100),

  openingStock: numberField('Opening Stock', 0),

  minimumStock: numberField('Min. Stock', 0),

  reorderLevel: numberField('Reorder Level', 0),

  description: yup
    .string()
    .trim()
    .nullable()
    .max(500, 'Description is too long'),

  itemImage: yup.mixed().nullable(),
});

function ItemsFormPage({ item, onSuccess, onClose, previousPage }) {
  const initialValues = item || {
    itemCode: '',
    itemName: '',
    description: '',
    categoryCode: '',
    costPrice: '',
    sellingPrice: '',
    taxRate: '',
    unit: '',
    status: 'active',
    brand: '',
    sku: '',
    itemImage: null,
    openingStock: 0,
    minimumStock: 0,
    reorderLevel: 0,
  };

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

  const handleSubmit = async (values, { resetForm }) => {
    try {
      let imagePath = null;

      if (values.itemImage !== null) {
        imagePath = await uploadFileInChunks(values.itemImage);
      }

      if (imagePath !== null) {
        values.itemImage = imagePath;
      }

      let res;
      let action = '';

      if (item) {
        // Edit existing item
        res = await axios.put(
          `${import.meta.env.VITE_CMS_BACKEND_URL}/api/items/updateItem/${item.itemCode}`,
          values
        );
        action = 'U';
      } else {
        // Create new item
        res = await axios.post(
          `${import.meta.env.VITE_CMS_BACKEND_URL}/api/items/createitem`,
          values
        );
        action = 'C';
        values.itemCode = res.data.itemCode;
      }

      resetForm();
      onSuccess(action, values);
    } catch (error) {
      console.error('Error saving item:', error);
      alert('Failed to save the item. Please try again.');
    }
  };

  const uploadFileInChunks = async (file, chunkSize = 1024 * 1024) => {
    let res = null;
    const totalChunks = Math.ceil(file.size / chunkSize);
    const uploadId = Date.now(); // Unique ID for this upload

    for (let i = 0; i < totalChunks; i++) {
      const start = i * chunkSize;
      const end = Math.min(start + chunkSize, file.size);
      const chunk = file.slice(start, end);

      const formData = new FormData();
      formData.append('chunk', chunk);
      formData.append('uploadId', uploadId);
      formData.append('chunkIndex', i);
      formData.append('totalChunks', totalChunks);
      formData.append('directory', 'items');

      const response = await fetch(
        `${import.meta.env.VITE_CMS_BACKEND_URL}/comm/images/uploadImage`,
        { method: 'POST', body: formData }
      );

      const resultData = await response.json();
      if (resultData.filePath) {
        res = resultData.filePath;
      }
    }

    return res;
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={itemValidationSchema}
      onSubmit={handleSubmit}
      validateOnBlur
      validateOnChange
    >
      {({ values, errors, touched }) => (
        <Form style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          {/* Header */}
          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            p={2}
            pl={4}
            sx={{
              zIndex: 2,
              position: 'sticky',
              top: 0,
              backgroundColor: 'background.paper',
              borderBottom: '1px solid #ccc',
              boxShadow: showTopShadow ? '0 4px 6px -4px rgba(0,0,0,0.2)' : 'none',
              transition: 'box-shadow 0.3s',
            }}
          >
            <Typography variant="h5" fontWeight="bold">
              {item ? 'Edit Item' : 'New Item'}
            </Typography>
            <IconButton onClick={() => onClose(previousPage, item)} size="small">
              <Close />
            </IconButton>
          </Box>

          {/* Scrollable Content */}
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
            <Box display="flex" flexDirection="row" gap={2} width="100%">
              <Box display="flex" flexDirection="column" gap={2} width="40%">
                {/* Item Name */}
                <Box display="flex" alignItems="center" gap={2}>
                  <Box width="100px">
                    <Typography
                      variant="body2"
                      color={touched.itemName && errors.itemName ? 'error' : 'textSecondary'}
                    >
                      Name<span style={{ color: 'red' }}>*</span>
                    </Typography>
                  </Box>
                  <Field
                    name="itemName"
                    as={TextField}
                    variant="outlined"
                    size="small"
                    error={touched.itemName && !!errors.itemName}
                    helperText={touched.itemName && errors.itemName}
                    style={{ width: '80%' }}
                  />
                </Box>

                {/* Description */}
                <Box display="flex" alignItems="center" gap={2}>
                  <Box width="100px">
                    <Typography variant="body2" color="textSecondary">Description</Typography>
                  </Box>
                  <Field
                    name="description"
                    as={TextField}
                    variant="outlined"
                    size="small"
                    multiline
                    rows={3}
                    style={{ width: '80%' }}
                  />
                </Box>

                {/* Category */}
                <Box display="flex" alignItems="center" gap={2}>
                  <Box width="100px">
                    <Typography variant="body2" color="textSecondary">Category</Typography>
                  </Box>
                  <Field
                    name="categoryCode"
                    as={TextField}
                    variant="outlined"
                    size="small"
                    style={{ width: '80%' }}
                  />
                </Box>

                {/* Unit */}
                <Box display="flex" alignItems="center" gap={2}>
                  <Box width="100px">
                    <Typography 
                      variant="body2"
                      color={touched.unit && errors.unit ? 'error' : 'textSecondary'}
                    >
                      Unit<span style={{ color: 'red' }}>*</span>
                    </Typography>
                  </Box>
                  <Field
                    name="unit"
                    as={TextField}
                    variant="outlined"
                    size="small"
                    error={touched.unit && !!errors.unit}
                    helperText={touched.unit && errors.unit}
                    style={{ width: '80%' }}
                  />
                </Box>
              </Box>

              {/* Image Upload */}
              <Box display="flex" flexDirection="column" gap={2}>
                <UploadPreviewImage
                  frameWidth={250}
                  frameHeight={250}
                  recordId={item ? item.id : ''}
                  imagePath={item ? item.itemImage : null}
                  onImgUpload={(imgData) => {
                    //const imagePath = `/uploads/${imgData.name}`;
                    values.itemImage = imgData;
                    //console.log(values);
                  }}
                />

                <Field
                    name="itemImage"
                    as={TextField}
                    variant="outlined"
                    size="small"
                    error={touched.itemImage && !!errors.itemImage}
                    helperText={touched.itemImage && errors.itemImage}
                    style={{ display: 'none' }}
                  />
              </Box>
            </Box>

            <Box display="flex" flexDirection="row" gap={2} width="100%">
              <Box display="flex" flexDirection="column" gap={2} width="40%">
                {/* SKU */}
                <Box display="flex" alignItems="center" gap={2}>
                  <Box width="100px">
                    <Typography 
                      variant="body2"
                      color={touched.sku && errors.sku ? 'error' : 'textSecondary'}
                    >
                      SKU<span style={{ color: 'red' }}>*</span>
                    </Typography>
                  </Box>
                  <Field
                    name="sku"
                    as={TextField}
                    variant="outlined"
                    size="small"
                    error={touched.sku && !!errors.sku}
                    helperText={touched.sku && errors.sku}
                    style={{ width: '80%' }}
                  />
                </Box>

                {/* Brand */}
                <Box display="flex" alignItems="center" gap={2}>
                  <Box width="100px">
                    <Typography 
                      variant="body2"
                      color={touched.brand && errors.brand ? 'error' : 'textSecondary'}
                    >
                      Brand
                    </Typography>
                  </Box>
                  <Field
                    name="brand"
                    as={TextField}
                    variant="outlined"
                    size="small"
                    error={touched.brand && !!errors.brand}
                    helperText={touched.brand && errors.brand}
                    style={{ width: '80%' }}
                  />
                </Box>
              </Box>

              <Box display="flex" flexDirection="column" gap={2} width="40%">
                {/* Tax Rate */}
                <Box display="flex" alignItems="center" gap={2}>
                  <Box width="100px">
                    <Typography 
                      variant="body2"
                      color={touched.taxRate && errors.taxRate ? 'error' : 'textSecondary'}
                    >
                      Tax Rate
                    </Typography>
                  </Box>
                  <Field
                    name="taxRate"
                    as={TextField}
                    type="number"
                    variant="outlined"
                    size="small"
                    error={touched.taxRate && !!errors.taxRate}
                    helperText={touched.taxRate && errors.taxRate}
                    style={{ width: '80%' }}
                  />
                </Box>
              </Box>
            </Box>

            <Divider />

            {/* Purchase & Sales Information */}
            <Box display="flex" flexDirection="row" gap={2} width="100%">
              <Box display="flex" flexDirection="column" gap={2} width="40%">
                {/* Sales Information */}
                <Box display="flex" alignItems="center" gap={2}>
                  <Box width="300px">
                    <Typography 
                      variant="h6"
                      color='textPrimary'
                    >
                      Sales Information
                    </Typography>
                  </Box>
                </Box>
                
                {/* Selling Price */}
                <Box display="flex" alignItems="center" gap={2}>
                  <Box width="100px">
                    <Typography 
                      variant="body2"
                      color={touched.sellingPrice && errors.sellingPrice ? 'error' : 'textSecondary'}
                    >
                      Selling Price<span style={{ color: 'red' }}>*</span>
                    </Typography>
                  </Box>

                  <Field name="sellingPrice">
                    {({ field, meta }) => (
                      <TextField
                        {...field}
                        type="number"
                        variant="outlined"
                        size="small"
                        error={meta.touched && Boolean(meta.error)}
                        helperText={meta.touched && meta.error}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment
                              position="start"
                              sx={{
                                marginLeft: 0,
                                '.MuiInputAdornment-root': {
                                  marginLeft: 0,
                                },
                              }}
                              disablePointerEvents
                            >
                              <div
                                style={{
                                  backgroundColor: '#f0f0f0',
                                  padding: '6px 10px',
                                  borderRight: '1px solid #ccc',
                                  borderTopLeftRadius: 4,
                                  borderBottomLeftRadius: 4,
                                  fontSize: '0.875rem',
                                }}
                              >
                                MYR
                              </div>
                            </InputAdornment>
                          ),
                          sx: {
                            paddingLeft: 0, // Removes internal padding from the input container
                          },
                        }}
                        inputProps={{
                          style: {
                            paddingLeft: 0, // Removes input's internal left padding
                          },
                        }}
                        style={{
                          width: '80%',
                        }}
                      />
                    )}
                  </Field>


                </Box>
              </Box>

              <Box display="flex" flexDirection="column" gap={2} width="40%">
                {/* Purchase Information */}
                <Box display="flex" alignItems="center" gap={2}>
                  <Box width="300px">
                    <Typography 
                      variant="h6"
                      color='textPrimary'
                    >
                      Purchase Information
                    </Typography>
                  </Box>
                </Box>

                {/* Tax Rate */}
                <Box display="flex" alignItems="center" gap={2}>
                  <Box width="100px">
                    <Typography 
                      variant="body2"
                      color={touched.costPrice && errors.costPrice ? 'error' : 'textSecondary'}
                    >
                      Cost Price<span style={{ color: 'red' }}>*</span>
                    </Typography>
                  </Box>
                  
                  <Field name="costPrice">
                    {({ field, meta }) => (
                      <TextField
                        {...field}
                        type="number"
                        variant="outlined"
                        size="small"
                        error={meta.touched && Boolean(meta.error)}
                        helperText={meta.touched && meta.error}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment
                              position="start"
                              sx={{
                                marginLeft: 0,
                                '.MuiInputAdornment-root': {
                                  marginLeft: 0,
                                },
                              }}
                              disablePointerEvents
                            >
                              <div
                                style={{
                                  backgroundColor: '#f0f0f0',
                                  padding: '6px 10px',
                                  borderRight: '1px solid #ccc',
                                  borderTopLeftRadius: 4,
                                  borderBottomLeftRadius: 4,
                                  fontSize: '0.875rem',
                                }}
                              >
                                MYR
                              </div>
                            </InputAdornment>
                          ),
                          sx: {
                            paddingLeft: 0, // Removes internal padding from the input container
                          },
                        }}
                        inputProps={{
                          style: {
                            paddingLeft: 0, // Removes input's internal left padding
                          },
                        }}
                        style={{
                          width: '80%',
                        }}
                      />
                    )}
                  </Field>
                </Box>
              </Box>
            </Box>
            
            <Divider />

            {/* Inventory Information */}
            <Box display="flex" flexDirection="column" gap={2} width="100%">
              <Typography 
                variant="h6"
                color='textPrimary'
              >
                Inventory Information
              </Typography>

              <Box display="flex" flexDirection="row" gap={2} width="100%">
                <Box display="flex" flexDirection="column" gap={2} width="40%">
                    {/* Opening Stock */}
                    <Box display="flex" alignItems="center" gap={2}>
                      <Box width="100px">
                        <Typography 
                          variant="body2"
                          color={touched.openingStock && errors.openingStock ? 'error' : 'textSecondary'}
                        >
                          Opening Stock<span style={{ color: 'red' }}>*</span>
                        </Typography>
                      </Box>
                      <Field
                        name="openingStock"
                        as={TextField}
                        type="number"
                        variant="outlined"
                        size="small"
                        error={touched.openingStock && !!errors.openingStock}
                        helperText={touched.openingStock && errors.openingStock}
                        style={{ width: '80%' }}
                      />
                    </Box>

                    {/* Reorder Level */}
                    <Box display="flex" alignItems="center" gap={2}>
                      <Box width="100px">
                        <Typography 
                          variant="body2"
                          color={touched.reorderLevel && errors.reorderLevel ? 'error' : 'textSecondary'}
                        >
                          Reorder Level<span style={{ color: 'red' }}>*</span>
                        </Typography>
                      </Box>
                      <Field
                        name="reorderLevel"
                        as={TextField}
                        type="number"
                        variant="outlined"
                        size="small"
                        error={touched.reorderLevel && !!errors.reorderLevel}
                        helperText={touched.reorderLevel && errors.reorderLevel}
                        style={{ width: '80%' }}
                      />
                    </Box>
                </Box>

                <Box display="flex" flexDirection="column" gap={2} width="40%">
                  {/* Min. Stock (Reorder point) */}
                  <Box display="flex" alignItems="center" gap={2}>
                    <Box width="100px">
                      <Typography 
                        variant="body2"
                        color={touched.minimumStock && errors.minimumStock ? 'error' : 'textSecondary'}
                      >
                        Min. Stock<span style={{ color: 'red' }}>*</span>
                      </Typography>
                    </Box>
                    <Field
                      name="minimumStock"
                      as={TextField}
                      type="number"
                      variant="outlined"
                      size="small"
                      error={touched.minimumStock && !!errors.minimumStock}
                      helperText={touched.minimumStock && errors.minimumStock}
                      style={{ width: '80%' }}
                    />
                  </Box>
                </Box>
              </Box>
            </Box>

          </Box>

          {/* Footer */}
          <Box
            sx={{
              zIndex: 2,
              position: 'sticky',
              bottom: 0,
              bgcolor: 'background.paper',
              py: 2,
              borderTop: '1px solid #ccc',
              px: 2,
              display: 'flex',
              justifyContent: 'flex-start',
              boxShadow: showBottomShadow ? '0 -4px 6px -4px rgba(0,0,0,0.2)' : 'none',
              transition: 'box-shadow 0.3s',
            }}
          >
            <Button type="submit" variant="contained" sx={{ mr: 2 }}>
              Save
            </Button>
            <Button variant="outlined" onClick={() => onClose(previousPage, item)}>
              Cancel
            </Button>
          </Box>
        </Form>
      )}
    </Formik>
  );
}

export default ItemsFormPage;
