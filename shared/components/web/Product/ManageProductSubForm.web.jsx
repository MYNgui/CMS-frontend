import React, { useEffect, useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, MenuItem } from '@mui/material';
import { Formik, Form, Field } from 'formik';
import * as yup from 'yup';
import axios from 'axios';
import UploadPreviewImage from '../Common/UploadPreviewImage.web';
import QRBarcodeScanner from "../Common/QRBarcodeScanner.web";
import PreviewSupplier from '../Common/PreviewSupplier.web';

// Validation schema
const productValidationSchema = yup.object({
    productCode: yup.string().required('Product Code is required'),
    productName: yup.string().required('Product Name is required'),
    costPrice: yup.number().required('Cost Price (RM) is required').min(0, 'Amount must be positive'),
    sellingPrice: yup.number().required('Selling Price (RM) is required').min(0, 'Amount must be positive'),
    minimumStock: yup.number().required('Minimum Stock is required').min(0, 'Amount must be positive'),
    sku: yup.string().required('SKU is required'),
});

function ManageProductSubForm({ open, onClose, onSuccess, product }) {
    const [suppliers, setSuppliers] = useState([]);
    const [selectedSupplier, setSelectedSupplier] = useState(null);

    const initialValues = product ||
    {
        productCode: '',
        productName: '',
        description: '',
        categoryCode: '',
        supplierCode: '',
        costPrice: '0.00',
        sellingPrice: '0.00',
        minimumStock: 0,
        unit: '',
        status: '',
        brand: '',
        sku: '',
        productImage: '',
    };

    const dialogSize = {
      height: "100vh", // Almost full height
      width: "100vw",  // Almost full width
      margin: 0, // No extra margin
    };

    const API_URL = `http://${import.meta.env.VITE_CMS_BACKEND_URL}:5000/crud`;

    // Axios instance for API requests
    const api = axios.create({
        baseURL: API_URL,
    });

    useEffect(() => {
      fetchSuppliers();
      console.log(product);
      if(product) {
        suppliers.forEach(supplier => {
          if(supplier.supplierCode === product.supplierCode) {
            setSelectedSupplier(supplier);
          }
        });
      }
      else {
        setSelectedSupplier(null);
      }
    }, [product]);

    const fetchSuppliers = async () => {
      try {
        const response = await api.get(`/contacts/getContactsByType/SUP`);
        if(response.data.length > 0) {
          let suppliersData = response.data;
          let suppliersList = [];

          suppliersData.forEach(supplierData => {
            let supplierObj = {
              supplierCode: supplierData.contactCode,
              supplierName: supplierData.displayName,
              supplierAddress1: supplierData.address1,
              supplierAddress2: supplierData.address2,
              supplierAddress3: supplierData.address3,
            };
            suppliersList.push(supplierObj);
          });
          setSuppliers(suppliersList);
          console.log(suppliersList)
        }
      } catch (error) {
        console.error('Error fetching Suppliers:', error);
      }
    };

    const handleSubmit = async (values, { resetForm }) => {
      try {
        let imagePath = null;

        if(values.productImage !== '') {
          imagePath = await uploadFileInChunks(values.productImage);
          console.log(imagePath);
        }

        if(imagePath !== null) {
          values.productImage = imagePath;
        }

        let action = '';
        if (product) {
          // Edit existing product
          await axios.put(`http://${import.meta.env.VITE_CMS_BACKEND_URL}:5000/crud/products/updateProductById/${product.productCode}`, values);
          action = 'U';
        } else {
          // Create new product
          await axios.post(`http://${import.meta.env.VITE_CMS_BACKEND_URL}:5000/crud/products/createProduct`, values);
          action = 'C';
        }
        resetForm();
        onSuccess(action);
        onClose();
        setSelectedSupplier(null);
      } catch (error) {
        console.error('Error saving product:', error);
        alert('Failed to save the product. Please try again.');
      }
    };

    const handlePriceChange = (event, setFieldValue) => {
      const { name, value } = event.target;

      // Allow only numbers and up to 2 decimal places
      if (value === "" || !isNaN(value)) {
        setFieldValue(name, value);
      }
    };

    const handlePriceBlur = (event, setFieldValue) => {
      const { name, value } = event.target;

      // Round the value to 2 decimal places on blur
      if (value !== "" && !isNaN(value)) {
        setFieldValue(name, parseFloat(value).toFixed(2));
      }
      else {
        setFieldValue(name, "0.00");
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
        formData.append("chunk", chunk);
        formData.append("uploadId", uploadId);
        formData.append("chunkIndex", i);
        formData.append("totalChunks", totalChunks);
        //Custom define value
        formData.append("directory", "product")
    
        let response = await fetch(`http://${import.meta.env.VITE_CMS_BACKEND_URL}:5000/comm/images/uploadImage`, {
          method: "POST",
          body: formData,
        });

        console.log(response);

        const resultData = await response.json();
        if (resultData.fileName) {
          console.log("Uploaded File Name:", resultData.fileName);
          console.log("Uploaded File Path:", resultData.filePath); // Use this to display or access the file
          console.log("Uploaded File URL:", resultData.fileURL);

          res = resultData.filePath;
        }
      }

      console.log("File uploaded in chunks successfully.");

      return res;
    };

    return (
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="lg" PaperProps={{ style: dialogSize }}>
        <DialogTitle>{product ? 'Edit Product' : 'Create New Product'}</DialogTitle>
        <DialogContent>
          <Formik
            initialValues={initialValues}
            validationSchema={productValidationSchema}
            onSubmit={handleSubmit}
          >
            {({ setFieldValue, errors, touched, handleChange, handleBlur }) => (
              <Form>
                {/* Check validation errors */}
                {/* {console.log(errors, touched)}   */}
                <div
                  id='subformTable'
                  style={{
                    height: '78vh'
                  }}
                >
                  <div
                    id='row1'
                  >
                    <Field
                      style={{
                        margin: '20px'
                      }}
                      as={TextField}
                      margin="normal"
                      name="productCode"
                      type="text"
                      label="Product Code"
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.productCode && Boolean(errors.productCode)}
                      helperText={touched.productCode && errors.productCode}
                    />

                    <Field
                      style={{
                        margin: '20px'
                      }}
                      as={TextField}
                      margin="normal"
                      name="productName"
                      type="text"
                      label="Product Name"
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.productName && Boolean(errors.productName)}
                      helperText={touched.productName && errors.productName}
                    />

                    <Field
                      style={{
                        margin: '20px',
                        display: 'none',
                      }}
                      as={TextField}
                      margin="normal"
                      name="productImage"
                      type="text"
                      label="Product Image"
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.productImage && Boolean(errors.productImage)}
                      helperText={touched.productImage && errors.productImage}
                    />
                    <div style={{
                      display: 'inline-block',
                      position: 'absolute',
                      marginLeft: '80px',
                    }}>
                      <UploadPreviewImage
                        frameWidth="500px"
                        frameHeight="500px"
                        recordId={product ? product.id : ''}
                        onImgUpload={
                          (imgData) => {
                            setFieldValue('productImage', imgData);
                          }
                        }
                        imagePath={product ? product.productImage : null}
                      />
                    </div>
                  </div>

                  <div>
                    <Field
                        style={{
                            margin: '20px',
                            width: '488px',
                        }}
                        as={TextField}
                        margin="normal"
                        name="description"
                        type="text"
                        label="Description"
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={touched.description && Boolean(errors.description)}
                        helperText={touched.description && errors.description}
                    />
                  </div>

                  <div
                    id='row2'
                  >
                    <Field
                      style={{
                        margin: '20px'
                      }}
                      as={TextField}
                      margin="normal"
                      name="brand"
                      type="text"
                      label="Brand"
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.brand && Boolean(errors.brand)}
                      helperText={touched.brand && errors.brand}
                    />

                    <Field
                      style={{
                        margin: '20px'
                      }}
                      as={TextField}
                      margin="normal"
                      name="sku"
                      type="text"
                      label="SKU"
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.sku && Boolean(errors.sku)}
                      helperText={touched.sku && errors.sku}
                    />
                  </div>

                  <div
                    id='row3'
                  >
                    <Field
                      style={{
                        margin: '20px'
                      }}
                      as={TextField}
                      margin="normal"
                      name="costPrice"
                      type="number"
                      label="Cost Price (RM)"
                      onChange={(event) => {
                        handleChange(event);
                        handlePriceChange(event, setFieldValue);
                      }}
                      onBlur={(event) => {
                        handleBlur(event)
                        handlePriceBlur(event, setFieldValue);
                      }}
                      error={touched.costPrice && Boolean(errors.costPrice)}
                      helperText={touched.costPrice && errors.costPrice}
                    />

                    <Field
                      style={{
                        margin: '20px'
                      }}
                      as={TextField}
                      margin="normal"
                      name="sellingPrice"
                      type="number"
                      label="Selling Price (RM)"
                      onChange={(event) => {
                        handleChange(event);
                        handlePriceChange(event, setFieldValue);
                      }}
                      onBlur={(event) => {
                        handleBlur(event)
                        handlePriceBlur(event, setFieldValue);
                      }}
                      error={touched.sellingPrice && Boolean(errors.sellingPrice)}
                      helperText={touched.sellingPrice && errors.sellingPrice}
                    />
                  </div>

                  <div
                    id='row4'
                  >
                    <Field
                      style={{
                        margin: '20px'
                      }}
                      as={TextField}
                      margin="normal"
                      name="minimumStock"
                      type="number"
                      label="Minimum Stock"
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.minimumStock && Boolean(errors.minimumStock)}
                      helperText={touched.minimumStock && errors.minimumStock}
                    />

                    <Field
                      style={{
                        margin: '20px'
                      }}
                      as={TextField}
                      margin="normal"
                      name="unit"
                      type="String"
                      label="Unit"
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.unit && Boolean(errors.unit)}
                      helperText={touched.unit && errors.unit}
                    />
                  </div>

                  <div
                    id='row5'
                  >
                    <Field
                      as={TextField}
                      id="supplierCode"
                      name="supplierCode"
                      select
                      SelectProps={{
                          MenuProps: {
                              PaperProps: {
                                  style: {
                                      maxHeight: 200, // Set dropdown max height (adjust as needed)
                                      overflowY: "auto",
                                  },
                              },
                          },
                      }}
                      onChange={(event) => {
                        handleChange(event);
                        suppliers.forEach(supplier => {
                          if(supplier.supplierCode === event.target.value) {
                            setSelectedSupplier(supplier);
                          }
                        });
                      }}
                      onBlur={(event) => {
                        handleBlur(event)
                        suppliers.forEach(supplier => {
                          if(supplier.supplierCode === event.target.value) {
                            setSelectedSupplier(supplier);
                          }
                        });
                      }}
                      error={touched.supplierCode && Boolean(errors.supplierCode)}
                      helperText={touched.supplierCode && errors.supplierCode}
                      style={{
                        margin: '20px',
                        width: "225px"
                      }}
                    >
                      {
                        suppliers.map((item, idx) => (
                          <MenuItem value={item.supplierCode} key={idx}>{item.supplierCode}</MenuItem>
                        ))
                      }
                    </Field>
                    <div style={{display: "inline-block", marginTop: "30px"}}>
                      <PreviewSupplier supplier={selectedSupplier} />
                    </div>
                    
                  </div>

                  <div
                    id='row6'
                  >
                    <Field
                      style={{
                        margin: '20px',
                        width: '488px',
                      }}
                      
                      as={TextField}
                      margin="normal"
                      name="barcode"
                      type="string"
                      label="Barcode"
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.barcode && Boolean(errors.barcode)}
                      helperText={touched.barcode && errors.barcode}
                    />

                    <QRBarcodeScanner
                      containerStyle={{
                        // display: 'inline-block',
                        // position: 'static',
                        marginLeft: '20px',
                      }}
                      scannerTitle="Scan Product Barcode"
                      onScan={(data) => {
                        setFieldValue('barcode', data);
                      }}
                    />
                    
                  </div>

                </div>

                <div>
                  <DialogActions>
                    <Button 
                      onClick={() => {
                        onClose();
                        setSelectedSupplier(null);
                      }} 
                      color="secondary"
                    >
                      Cancel
                    </Button>
                    <Button type="submit" color="primary">
                      Save
                    </Button>
                  </DialogActions>
                </div>
            </Form>
            )}
          </Formik>
        </DialogContent>
      </Dialog>
    );
  }


export default ManageProductSubForm;
