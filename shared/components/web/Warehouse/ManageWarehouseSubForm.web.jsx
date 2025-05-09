import React, { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField } from '@mui/material';
import { Formik, Form, Field } from 'formik';
import * as yup from 'yup';
import axios from 'axios';
import CustomMap from '../Common/Map.web';

// Validation schema
const createWarehouseValidationSchema = yup.object({
  warehouseCode: yup.string().required('Warehouse Code is required'),
  warehouseName: yup.string().required('Warehouse Name is required'),
  //category: yup.string().required('Category is required'),
  latitude: yup.string().required('Latitude is required. Please select a place in the map'),
  longitude: yup.string().required('Longitude is required. Please select a place in the map')
});

function ManageWarehouseSubForm({ open, onClose, onSuccess, warehouse }) {
    const [subFormData, setSubFormData] = useState({
      warehouseCode: '',
      warehouseName: '',
      latitude: '',
      longitude: ''
    });
    const [selectedLocation, setSelectedLocation] = useState([]);
    const defaultLocation = [2.2871, 111.8301]; //Default to Sibu

    const initialValues = warehouse ||
    {
      warehouseCode: '',
      warehouseName: '',
      latitude: '',
      longitude: ''
    };

    const dialogSize = {
      height: "100vh", // Almost full height
      width: "100vw",  // Almost full width
      margin: 0, // No extra margin
    };

    useEffect(() => {
        if(warehouse) {
            setSelectedLocation([warehouse.latitude, warehouse.longitude]);
        }
    }, [warehouse]);

    const handleSubmit = async (values, { resetForm }) => {
      try {
        console.log(values);
        let action = '';
        if (warehouse) {
          // Edit existing inventory
          await axios.put(`http://${import.meta.env.VITE_CMS_BACKEND_URL}:5000/crud/warehouses/updateWarehouse/${warehouse.warehouseCode}`, values);
          action = 'U';
        } else {
          // Create new inventory
          await axios.post(`http://${import.meta.env.VITE_CMS_BACKEND_URL}:5000/crud/warehouses/createWarehouse`, values);
          action = 'C';
        }

        setSelectedLocation([]);

        resetForm();
        onSuccess(action);
        onClose();
      } catch (error) {
        console.error('Error saving Warehouse:', error);
        alert('Failed to save the Warehouse. Please try again.');
      }
    };

    

    const updateSubFormData = (event, fieldName) => {
        const { value } = event.target;
        subFormData[fieldName] = value;
        setSubFormData(subFormData);
    };

    const focusSelectedLocation = () => {
        let locationLat = subFormData.latitude;
        let locationLng = subFormData.longitude;

        if(locationLat !== '' && locationLng !== '') {
            setSelectedLocation([locationLat, locationLng]);
        }
    };

    return (
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="lg" PaperProps={{ style: dialogSize }}>
        <DialogTitle>{warehouse ? 'Edit Warehouse' : 'Create New Warehouse'}</DialogTitle>
        <DialogContent>
          <Formik
            initialValues={initialValues}
            validationSchema={createWarehouseValidationSchema}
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
                    <CustomMap
                        mapSize={{
                            height: '400px',
                            width:'100%'
                        }}
                        defaultLocation={defaultLocation}
                        selectedLocation={selectedLocation}
                        onLocationSelected={(locationLatLng) => {
                            const { lat, lng } = locationLatLng;
                            setFieldValue("latitude", lat);
                            subFormData["latitude"] = lat;
                            setFieldValue("longitude", lng);
                            subFormData["longitude"] = lat;
                        }}
                    />
                  </div>

                  <div
                    id='row2'
                  >
                    <Field
                      style={{
                        margin: '20px',
                        width: '46%'
                      }}
                      as={TextField}
                      margin="normal"
                      name="warehouseCode"
                      type="text"
                      label="Warehouse Code"
                      disabled={warehouse ? true : false}
                      onChange={(event) => {
                        handleChange(event);
                        updateSubFormData(event, "warehouseCode");
                      }}
                      onBlur={(event) => {
                        handleBlur(event);
                        updateSubFormData(event, "warehouseCode");
                      }}
                      error={touched.warehouseCode && Boolean(errors.warehouseCode)}
                      helperText={touched.warehouseCode && errors.warehouseCode}
                    />

                    <Field
                      style={{
                        margin: '20px',
                        width: '46%'
                      }}
                      as={TextField}
                      margin="normal"
                      name="warehouseName"
                      type="text"
                      label="Warehouse Name"
                      onChange={(event) => {
                        handleChange(event);
                        updateSubFormData(event, "warehouseName");
                      }}
                      onBlur={(event) => {
                        handleBlur(event);
                        updateSubFormData(event, "warehouseName");
                      }}
                      error={touched.warehouseName && Boolean(errors.warehouseName)}
                      helperText={touched.warehouseName && errors.warehouseName}
                    />
                  </div>

                  <div
                    id='row3'
                  >
                    <Field
                      style={{
                        margin: '20px',
                        width: '46%'
                      }}
                      disabled={true}
                      as={TextField}
                      margin="normal"
                      name="latitude"
                      type="number"
                      label="Latitude"
                      onChange={(event) => {
                        handleChange(event);
                        updateSubFormData(event, "latitude");
                        focusSelectedLocation();
                      }}
                      onBlur={(event) => {
                        handleBlur(event);
                        updateSubFormData(event, "latitude");
                        focusSelectedLocation();
                      }}
                      error={touched.latitude && Boolean(errors.latitude)}
                      helperText={touched.latitude && errors.latitude}
                    />

                    <Field
                      style={{
                        margin: '20px',
                        width: '46%'
                      }}
                      disabled={true}
                      as={TextField}
                      margin="normal"
                      name="longitude"
                      type="number"
                      label="Longitude"
                      onChange={(event) => {
                        handleChange(event);
                        updateSubFormData(event, "longitude");
                        focusSelectedLocation();
                      }}
                      onBlur={(event) => {
                        handleBlur(event);
                        updateSubFormData(event, "longitude");
                        focusSelectedLocation();
                      }}
                      error={touched.longitude && Boolean(errors.longitude)}
                      helperText={touched.longitude && errors.longitude}
                    />
                  </div>
                </div>

                <div>
                  <DialogActions>
                    <Button onClick={() => {
                        setSelectedLocation([]);
                        onClose();
                    }} color="secondary">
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


export default ManageWarehouseSubForm;
