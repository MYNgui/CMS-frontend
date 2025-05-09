// Import required libraries
import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  IconButton,
} from "@mui/material";
import {
    AccountBox
} from "@mui/icons-material";
import { Formik, Form, Field } from 'formik';
import axios from 'axios';

const PreviewSupplier = ({ supplier }) => {
  const initialValues = supplier ||
  {
    supplierCode: '',
    supplierName: '',
    supplierAddress1: '',
    supplierAddress2: '',
    supplierAddress3: ''
  };

  const [previewOpen, setPreviewOpen] = useState(false);

  return (
    <div style={{
      display: 'inline-block',
      position: 'static'
    }}>

      <Button 
        variant="contained" 
        color="primary" 
        onClick={() => supplier === null ? () => setPreviewOpen(false) : setPreviewOpen(true)} 
        //style={{marginTop: '30px'}} 
        title="View Info."
        disabled={initialValues.supplierCode === '' ? true : false}
      >
        <AccountBox />
      </Button>

      {/* Full-Screen Preview Dialog */}
      <Dialog open={previewOpen} onClose={() => setPreviewOpen(false)}>
        <DialogTitle>Supplier Information Preview</DialogTitle>
        <DialogContent>
        <Formik
            initialValues={initialValues}
          >
            {({ errors, touched, handleChange, handleBlur }) => (
              <Form>
                {/* Check validation errors */}
                {/* {console.log(errors, touched)}   */}
                <div
                  id='subformTable'
                  style={{
                    height: '50vh',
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
                      name="supplierCode"
                      type="text"
                      label="Supplier Code"
                      disabled
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.supplierCode && Boolean(errors.supplierCode)}
                      helperText={touched.supplierCode && errors.supplierCode}
                    />

                    <Field
                      style={{
                        margin: '20px'
                      }}
                      as={TextField}
                      margin="normal"
                      name="supplierName"
                      type="text"
                      label="Supplier Name"
                      disabled
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.supplierName && Boolean(errors.supplierName)}
                      helperText={touched.supplierName && errors.supplierName}
                    />

                  </div>

                  <div
                    id='row2'
                  >
                    <Field
                      style={{
                        margin: '20px',
                        width: '93%'
                      }}
                      as={TextField}
                      margin="normal"
                      name="supplierAddress1"
                      type="text"
                      label="Address"
                      disabled
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.supplierAddress1 && Boolean(errors.supplierAddress1)}
                      helperText={touched.supplierAddress1 && errors.supplierAddress1}
                    />
                  </div>
                  <div
                    id='row3'
                  >
                    <Field
                      style={{
                        margin: '20px',
                        width: '93%'
                      }}
                      as={TextField}
                      margin="normal"
                      name="supplierAddress2"
                      type="text"
                      label=""
                      disabled
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.supplierAddress2 && Boolean(errors.supplierAddress2)}
                      helperText={touched.supplierAddress2 && errors.supplierAddress2}
                    />
                  </div>
                  <div
                    id='row2'
                  >
                    <Field
                      style={{
                        margin: '20px',
                        width: '93%'
                      }}
                      as={TextField}
                      margin="normal"
                      name="supplierAddress3"
                      type="text"
                      label=""
                      disabled
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.supplierAddress3 && Boolean(errors.supplierAddress3)}
                      helperText={touched.supplierAddress3 && errors.supplierAddress3}
                    />
                  </div>

                </div>

                <div>
                  <DialogActions>
                    <Button onClick={() => setPreviewOpen(false)} color="secondary">Close</Button>
                  </DialogActions>
                </div>
            </Form>
            )}
          </Formik>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PreviewSupplier;
