import React, { useState, useEffect } from 'react';
import { 
    Dialog, 
    DialogTitle, 
    DialogContent, 
    DialogActions, 
    Button, 
    TextField, 
    InputLabel, 
    ToggleButton, 
    ToggleButtonGroup, 
    Grid, 
    InputAdornment ,
    MenuItem,
    Divider
} from '@mui/material';
import {
    Lock
} from '@mui/icons-material';
import { Formik, Form, Field } from 'formik';
import * as yup from 'yup';
import axios from 'axios';

// Validation schema
const contactValidationSchema = yup.object({
    
});

function ManageContactSubForm({ open, onClose, onSuccess, contact }) {
    const initialValues = contact ||
    {
        contactCode: '',
        contactType: '',
        legalName: '',
        displayName: '',
        registrationType: '',
        registrationNo: '',
        oldRegistrationNo: '',
        tinCode: '',
        SSTRegistrationNo: '',
        address1: '',
        address2: '',
        address3: '',
        city: '',
        state: '',
        country: 'Malaysia',
        poscode: '',
        contactPersons: [],
    };

    const [stateList, setStateList] = useState([]);
    const [cityList, setCityList] = useState([]);

    const dialogSize = {
      height: "100vh", // Almost full height
      width: "95vw",  // Almost full width
      margin: 0, // No extra margin
    };
    
    const API_URL = `http://${import.meta.env.VITE_CMS_BACKEND_URL}:5000/crud`;

    // Axios instance for API requests
    const api = axios.create({
        baseURL: API_URL,
    });

    useEffect(() => {
        APIGetAllStates();
        if(contact !== null) {
            APIGetAllCitiesByState(contact.state);
        }
    }, [contact]);

    const APIGetContactLatestId = async (type) => {
        try {
            let newContactCode = type;  //CUS or SUP
            const lengthOfCode = 6;    //000001, 000011 and etc
            const zeroPad = (num) => String(num).padStart(lengthOfCode, '0');

            const response = await api.get(`/contacts/getContactLatestId/${type}`);
            //console.log(response.data);
            if(response.data.length > 0) {
                let latestCount = parseInt(response.data[0].contactCode.split(type)[1]);
                newContactCode += zeroPad(latestCount + 1);
            }
            else {
                newContactCode += zeroPad(1);
            }

            return newContactCode;
        } catch (error) {
            console.error('Error fetching state:', error);
        }
    };

    const APIGetAllStates = async () => {
        try {
            const response = await api.get('/state/getAllStates');
            setStateList(response.data);
        } catch (error) {
            console.error('Error fetching state:', error);
        }
    };

    const APIGetAllCitiesByState = async (stateCode) => {
        try {
            const response = await api.get(`/city/getAllCitiesByState/${stateCode}`);
            setCityList(response.data);
        } catch (error) {
            console.error('Error fetching city:', error);
        }
    };

    const handleSubmit = async (values, { resetForm }) => {
        try {
            let action = '';

            if (contact) {
            // Edit existing contact
            await axios.put(`http://${import.meta.env.VITE_CMS_BACKEND_URL}:5000/crud/contacts/updateContact/${contact.contactCode}`, values);
            action = 'U';
            } else {
            // Create new contact
            await axios.post(`http://${import.meta.env.VITE_CMS_BACKEND_URL}:5000/crud/contacts/createContact`, values);
            action = 'C';
            }
            resetForm();
            onSuccess(action);
            onClose();
            console.log(values);
        } catch (error) {
            console.error('Error saving contact:', error);
            alert('Failed to save the contact. Please try again.');
        }

    };

    return (
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="false" PaperProps={{ style: dialogSize }}>
        <DialogTitle>{contact ? 'Edit Contact' : 'Create New Contact'}</DialogTitle>
        <DialogContent>
          <Formik
            initialValues={initialValues}
            validationSchema={contactValidationSchema}
            onSubmit={handleSubmit}
          >
            {({ values, setFieldValue, errors, touched, handleChange, handleBlur }) => (
              <Form>
              <div id="stickyPart" style={{
                position: "sticky",
                top: 0,
                background: "white",
                padding: "20px",
                //boxShadow: "0px 4px 6px rgba(0, 0, 0, 0.1)",
                zIndex: 100,
              }}>
                <div id="row0" style={{marginBottom: "15px", display:"flex", justifyContent:"center" }}>
                    {/* Using Grid for the form fields */}
                    <Grid container spacing={3}>
                        {/* <Grid item xs sm={6} style={{width: "25vw"}}></Grid> */}
                        {/* First field: Contact Code */}
                        <Grid item xs sm={6}>
                            <InputLabel shrink={false} htmlFor="contactCode" style={{fontWeight:"bold"}}>Contact Code *</InputLabel>
                            <Field
                                disabled
                                as={TextField}
                                variant="outlined"
                                margin="normal"
                                id="contactCode"
                                name="contactCode"
                                type="text"
                                onChange={handleChange}
                                onBlur={handleBlur}
                                error={touched.legalName && Boolean(errors.legalName)}
                                helperText={touched.legalName && errors.legalName}
                                style={{width: "30vw"}}
                            />
                        </Grid>
                        {/* Second field: Display Name */}
                        <Grid item xs sm={6}>
                            <InputLabel shrink={false} htmlFor="contactType" style={{fontWeight:"bold"}}>Contact Type *</InputLabel>
                            <Field
                                    as={TextField}
                                    variant="outlined"
                                    margin="normal"
                                    id="contactType"
                                    name="contactType"
                                    type="text"
                                    select
                                    //placeholder="Please Select"
                                    onChange={ async (event) => {
                                        handleChange(event);
                                        let newContactCode = await APIGetContactLatestId(event.target.value);
                                        setFieldValue("contactCode", newContactCode);
                                    }}
                                    onBlur={ async (event) => {
                                        handleBlur(event);
                                        let newContactCode = await APIGetContactLatestId(event.target.value);
                                        setFieldValue("contactCode", newContactCode);
                                    }}
                                    error={touched.contactType && Boolean(errors.contactType)}
                                    helperText={touched.contactType && errors.contactType}
                                    style={{width: "30vw"}}>
                                        <MenuItem value="CUS">Customer</MenuItem>
                                        <MenuItem value="SUP">Supplier</MenuItem>
                            </Field>
                        </Grid>
                    </Grid>
                </div>
                <Divider />
              </div>
              <div id='rowHeader1' style={{marginTop: "30px", display:"flex", justifyContent:"center"}}>
                <Grid container spacing={3}>
                    <Grid item xs sm={6} style={{width: "30vw"}}>
                        <h1 
                            className="title" 
                            style={{
                                fontSize: "30px", 
                            }}
                        >
                            Basic Information
                        </h1>
                    </Grid>
                    <Grid item xs sm={6}>
                          {/* Empty Field */}
                          <div style={{ width: "30vw" }}></div>
                    </Grid>
                </Grid>
              </div>
              <div id="row1" style={{marginTop: "30px", display:"flex", justifyContent:"center"}}>
                  {/* Using Grid for the form fields */}
                  <Grid container spacing={3}>
                      {/* First field: Legal Name */}
                      <Grid item xs sm={6}>
                          <InputLabel shrink={false} htmlFor="legalName" style={{fontWeight:"bold"}}>Legal Name *</InputLabel>
                          <Field
                              as={TextField}
                              variant="outlined"
                              margin="normal"
                              id="legalName"
                              name="legalName"
                              type="text"
                              placeholder="Enter Legal Name"
                              onChange={handleChange}
                              onBlur={handleBlur}
                              error={touched.legalName && Boolean(errors.legalName)}
                              helperText={touched.legalName && errors.legalName}
                              style={{width: "30vw"}}
                          />
                      </Grid>

                      {/* Second field: Display Name */}
                      <Grid item xs sm={6}>
                          <InputLabel shrink={false} htmlFor="displayName" style={{fontWeight:"bold"}}>Display Name *</InputLabel>
                          <Field
                              as={TextField}
                              variant="outlined"
                              margin="normal"
                              id="displayName"
                              name="displayName"
                              type="text"
                              placeholder="Enter Display Name"
                              onChange={handleChange}
                              onBlur={handleBlur}
                              error={touched.displayName && Boolean(errors.displayName)}
                              helperText={touched.displayName && errors.displayName}
                              style={{width: "30vw"}}
                          />
                      </Grid>
                  </Grid>
              </div>

              <div id="row2" style={{marginTop: "15px", display:"flex", justifyContent:"center"}}>
                  {/* Using Grid for the form fields */}
                  <Grid container spacing={3}>
                      {/* First field: Legal Name */}
                      <Grid item xs sm={6}>
                          <InputLabel htmlFor="registrationType" style={{fontWeight:"bold"}}>Registration Type *</InputLabel>
                          <Field name="registrationType">
                              {() => (
                                  <ToggleButtonGroup
                                      value={values.registrationType}
                                      exclusive
                                      onChange={(_, newValue) => {
                                          if (newValue !== null) setFieldValue("registrationType", newValue);
                                      }}
                                      style={{ width: "30vw" }}
                                  >
                                      <ToggleButton sx={{
                                          "&.Mui-selected": {
                                              backgroundColor: "#00BFFF",
                                              color: "white",
                                              "&:hover": { backgroundColor: "#009ACD" },
                                          },
                                          borderRadius: "5px",
                                          padding: "10px 30px",
                                          fontWeight:"bold"
                                      }} value="NRIC">NRIC</ToggleButton>

                                      <ToggleButton sx={{
                                          "&.Mui-selected": {
                                              backgroundColor: "#00BFFF",
                                              color: "white",
                                              "&:hover": { backgroundColor: "#009ACD" },
                                          },
                                          borderRadius: "5px",
                                          padding: "10px 30px",
                                          fontWeight:"bold"
                                      }} value="BRN">BRN</ToggleButton>

                                      <ToggleButton sx={{
                                          "&.Mui-selected": {
                                              backgroundColor: "#00BFFF",
                                              color: "white",
                                              "&:hover": { backgroundColor: "#009ACD" },
                                          },
                                          borderRadius: "5px",
                                          padding: "10px 30px",
                                          fontWeight:"bold"
                                      }} value="Passport">Passport</ToggleButton>
                                  </ToggleButtonGroup>
                              )}
                          </Field>
                      </Grid>

                      <Grid item xs sm={6}>
                          <InputLabel htmlFor="tinCode" style={{fontWeight:"bold"}}>TIN Code *</InputLabel>
                          <Field
                              as={TextField}
                              id="tinCode"
                              name="tinCode"
                              placeholder="Enter TIN Code"
                              onChange={handleChange}
                              onBlur={handleBlur}
                              error={touched.tinCode && Boolean(errors.tinCode)}
                              helperText={touched.tinCode && errors.tinCode}
                              style={{ width: "30vw" }}
                          />  
                      </Grid>

                  </Grid>
              </div>
              
              <div id="row3" style={{marginTop: "15px", display:"flex", justifyContent:"center"}}>
                  <Grid container spacing={3}>
                      <Grid item xs sm={6}>
                          <InputLabel htmlFor="oldRegistrationNo" style={{fontWeight:"bold"}}>Old Registration No. *</InputLabel>
                          <Field
                              as={TextField}
                              id="oldRegistrationNo"
                              name="oldRegistrationNo"
                              placeholder="Enter Old Registration No."
                              onChange={handleChange}
                              onBlur={handleBlur}
                              error={touched.oldRegistrationNo && Boolean(errors.oldRegistrationNo)}
                              helperText={touched.oldRegistrationNo && errors.oldRegistrationNo}
                              style={{ width: "30vw" }}
                          />
                      </Grid>

                      <Grid item xs sm={6}>
                          <InputLabel htmlFor="registrationNo"  style={{fontWeight:"bold"}}>Registration No. *</InputLabel>
                          <Field
                              as={TextField}
                              id="registrationNo"
                              name="registrationNo"
                              placeholder="Enter Registration No."
                              onChange={handleChange}
                              onBlur={handleBlur}
                              error={touched.registrationNo && Boolean(errors.registrationNo)}
                              helperText={touched.registrationNo && errors.registrationNo}
                              style={{ width: "30vw" }}
                          />
                      </Grid>
                  </Grid>
              </div>

              <div id="row4" style={{marginTop: "15px", display:"flex", justifyContent:"center"}}>
                  <Grid container spacing={3}>
                      <Grid item xs sm={6}>
                          <InputLabel htmlFor="SSTRegistrationNo" style={{fontWeight:"bold"}}>SST Registration No.</InputLabel>
                          <Field
                              as={TextField}
                              id="SSTRegistrationNo"
                              name="SSTRegistrationNo"
                              placeholder="Enter SST Registration Code"
                              onChange={handleChange}
                              onBlur={handleBlur}
                              error={touched.SSTRegistrationNo && Boolean(errors.SSTRegistrationNo)}
                              helperText={touched.SSTRegistrationNo && errors.SSTRegistrationNo}
                              style={{ width: "30vw" }}
                          />
                      </Grid>
                      <Grid item xs sm={6}>
                          <InputLabel htmlFor="country" style={{fontWeight:"bold"}}>Country</InputLabel>
                          <Field
                            as={TextField}
                            id="country"
                            name="country"
                            value="Malaysia"
                            disabled
                            onChange={handleChange}
                            onBlur={handleBlur}
                            error={touched.country && Boolean(errors.country)}
                            helperText={touched.country && errors.country}
                            style={{ width: "30vw" }}
                            InputProps={{
                                endAdornment: (
                                    <InputAdornment position="end" style={{ outline: "none" }}>
                                        <Lock />
                                    </InputAdornment>
                                ),
                            }}
                            sx={{
                                "& .MuiInputBase-input.Mui-disabled": {
                                    WebkitTextFillColor: "#000000",
                                },
                            }}
                          />
                      </Grid>
                  </Grid>
              </div>

              <div id="row5" style={{marginTop: "15px", display:"flex", justifyContent:"center"}}>
                  <Grid container spacing={3}>
                      <Grid item xs sm={6}>
                            <InputLabel htmlFor="state" style={{fontWeight:"bold"}}>State *</InputLabel>
                            <Field
                                as={TextField}
                                id="state"
                                name="state"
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
                                    setFieldValue("city", "");
                                    APIGetAllCitiesByState(event.target.value);
                                }}
                                onBlur={(event) => {
                                    handleBlur(event);
                                    setFieldValue("city", "");
                                    APIGetAllCitiesByState(event.target.value);
                                }}
                                error={touched.state && Boolean(errors.state)}
                                helperText={touched.state && errors.state}
                                style={{ width: "30vw" }}
                            >
                                {
                                    stateList.map((item, idx) => (
                                        <MenuItem value={item.stateCode} key={idx}>{item.stateDescription}</MenuItem>
                                    ))
                                }
                            </Field>
                      </Grid>
                      <Grid item xs sm={6}>
                          <InputLabel htmlFor="city" style={{fontWeight:"bold"}}>City *</InputLabel>
                          <Field
                                disabled={cityList.length > 0 ? false : true}
                                as={TextField}
                                id="city"
                                name="city"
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
                                }}
                                onBlur={(event) => {
                                    handleBlur(event);
                                }}
                                error={touched.city && Boolean(errors.city)}
                                helperText={touched.city && errors.city}
                                style={{ width: "30vw" }}
                            >
                                {
                                    cityList.map((item, idx) => (
                                        <MenuItem value={item.cityCode} key={idx}>{item.cityDescription}</MenuItem>
                                    ))
                                }
                            </Field>
                      </Grid>
                  </Grid>
              </div>

              <div id="row6.1" style={{marginTop: "15px", display:"flex", justifyContent:"center"}}>
                  <Grid container spacing={3}>
                      <Grid item xs sm={6}>
                          <InputLabel htmlFor="address1" style={{fontWeight:"bold"}}>Address</InputLabel>
                          <Field
                              as={TextField}
                              id="address1"
                              name="address1"
                              placeholder="Line 1"
                              onChange={handleChange}
                              onBlur={handleBlur}
                              error={touched.address1 && Boolean(errors.address1)}
                              helperText={touched.address1 && errors.address1}
                              style={{ width: "61vw" }}
                          />
                      </Grid>
                  </Grid>
              </div>
              <div id="row6.2" style={{marginTop: "15px", display:"flex", justifyContent:"center"}}>
                  <Grid container spacing={3}>
                      <Grid item xs sm={6}>
                          <Field
                              as={TextField}
                              id="address2"
                              name="address2"
                              placeholder="Line 2"
                              onChange={handleChange}
                              onBlur={handleBlur}
                              error={touched.address2 && Boolean(errors.address2)}
                              helperText={touched.address2 && errors.address2}
                              style={{ width: "61vw" }}
                          />
                      </Grid>
                  </Grid>
              </div>
              <div id="row6.3" style={{marginTop: "15px", display:"flex", justifyContent:"center"}}>
                  <Grid container spacing={3}>
                      <Grid item xs sm={6}>
                          <Field
                              as={TextField}
                              id="address3"
                              name="address3"
                              placeholder="Line 3"
                              onChange={handleChange}
                              onBlur={handleBlur}
                              error={touched.address3 && Boolean(errors.address3)}
                              helperText={touched.address3 && errors.address3}
                              style={{ width: "61vw" }}
                          />
                      </Grid>
                  </Grid>
              </div>

              <div id='rowHeader2' style={{marginTop: "30px", display:"flex", justifyContent:"center"}}>
                <Grid container spacing={3}>
                    <Grid item xs sm={6} style={{width: "30vw"}}>
                        <h1 
                            className="title" 
                            style={{
                                fontSize: "30px", 
                            }}
                        >
                            Contact Person
                        </h1>
                    </Grid>
                    <Grid item xs sm={6}>
                          {/* Empty Field */}
                          <div style={{ width: "30vw" }}></div>
                    </Grid>
                </Grid>
              </div>

              <div id="row7" style={{marginTop: "15px", display:"flex", justifyContent:"center"}}>
                  <Grid container spacing={3}>
                      <Grid item xs sm={6}>
                          <InputLabel htmlFor="contactPersonTitle" style={{fontWeight:"bold"}}>Title *</InputLabel>
                          <Field
                              as={TextField}
                              id="contactPersonTitle"
                              name="contactPersons[0].contactPersonTitle"
                              select
                              onChange={handleChange}
                              onBlur={handleBlur}
                              error={touched.contactPersonTitle && Boolean(errors.contactPersonTitle)}
                              helperText={touched.contactPersonTitle && errors.contactPersonTitle}
                              style={{ width: "30vw" }}
                          >
                                <MenuItem value="Mr">Mr</MenuItem>
                                <MenuItem value="Mrs">Mrs</MenuItem>
                                <MenuItem value="Mdm">Mdm</MenuItem>
                          </Field>
                      </Grid>

                      <Grid item xs sm={6}>
                          <InputLabel htmlFor="contactPersonName"  style={{fontWeight:"bold"}}>Name *</InputLabel>
                          <Field
                              as={TextField}
                              id="contactPersonName"
                              name="contactPersons[0].contactPersonName"
                              placeholder="Enter Contact Person's Name"
                              onChange={handleChange}
                              onBlur={handleBlur}
                              error={touched.contactPersonName && Boolean(errors.contactPersonName)}
                              helperText={touched.contactPersonName && errors.contactPersonName}
                              style={{ width: "30vw" }}
                          />
                      </Grid>
                  </Grid>
              </div>

              <div id="row8" style={{marginTop: "15px", display:"flex", justifyContent:"center"}}>
                  <Grid container spacing={3}>
                      <Grid item xs sm={6}>
                          <InputLabel htmlFor="contactPersonNo" style={{fontWeight:"bold"}}>Contact No. *</InputLabel>
                          <Field
                              as={TextField}
                              id="contactPersonNo"
                              name="contactPersons[0].contactPersonNo"
                              placeholder="Enter Contact No."
                              onChange={handleChange}
                              onBlur={handleBlur}
                              error={touched.contactPersonNo && Boolean(errors.contactPersonNo)}
                              helperText={touched.contactPersonNo && errors.contactPersonNo}
                              style={{ width: "30vw" }}
                          />
                      </Grid>

                      <Grid item xs sm={6}>
                          <InputLabel htmlFor="email"  style={{fontWeight:"bold"}}>Email Address *</InputLabel>
                          <Field
                              as={TextField}
                              id="email"
                              name="contactPersons[0].email"
                              placeholder="Enter Email Address"
                              onChange={handleChange}
                              onBlur={handleBlur}
                              error={touched.email && Boolean(errors.email)}
                              helperText={touched.email && errors.email}
                              style={{ width: "30vw" }}
                          />
                      </Grid>
                  </Grid>
              </div>

              <div style={{
                      display: 'block',
                      marginLeft: 'auto', /* This will push the button to the right */
                      marginTop: '20px', /* Optional top margin for spacing */
                      float: 'right',
                  }}>
                  <Button onClick={onClose} color="secondary">
                      Cancel
                  </Button>
                  <Button type="submit" color="primary">
                      Save
                  </Button>
              </div>
          </Form>
            )}
          </Formik>
        </DialogContent>
      </Dialog>
    );
  }


export default ManageContactSubForm;
