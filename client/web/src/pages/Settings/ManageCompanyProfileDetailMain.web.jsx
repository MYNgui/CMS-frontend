import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from "react-router-dom";
import { Button, TextField, InputLabel, ToggleButton, ToggleButtonGroup, Grid, InputAdornment  } from '@mui/material';
import {
    Lock
} from '@mui/icons-material';
import { Formik, Form, Field } from 'formik';
import * as yup from 'yup';
import axios from 'axios';
import LoadingSpinner from '../Common/LoadingSpinner.web'; // Import LoadingSpinner
import CustomDialog from '../Common/NotificationDialog.web';

// Validation schema
const companyProfileValidationSchema = yup.object({
    legalName: yup.string().required('Legal Name is required'),
    displayName: yup.string().required('Display Name is required'),
    registrationType: yup.string().required('Please select a Registration Type'),
    tinCode: yup.string().required('TIN Code is required'),
    oldRegistrationNo: yup.string().required('Old Registration No. is required'),
    registrationNo: yup.string().required('Registration No. is required'),
    contactNo: yup.string().required('Company\'s Contact No. is required'),
    email: yup.string().required('Company\'s Email Address is required'),
});

function ManageCompanyProfileDetailMain({ selectedCompany, onBack, sidebarIsCollapsed }) {
    const location = useLocation(); // Get the current page path
    const [isLoading, setIsLoading] = useState(false); // State to track loading
    const API_URL = `${import.meta.env.VITE_CMS_BACKEND_URL}/crud`;
    // Axios instance for API requests
    const api = axios.create({
        baseURL: API_URL,
    });
    const [company, setCompany] = useState([]);
    const [initialValue, setInitialValue] = useState({
        legalName: '',
        displayName: '',
        registrationType: '',
        registrationNo: '',
        oldRegistrationNo: '',
        tinCode: '',
        msicCode: '', 
        ttrnCode: '',
        country: 'Malaysia',
        currency: 'MYR',
        contactNo: '',
        email: '',
    });
    const dialogRef = useRef();

    const handleSubmit = async (values, { resetForm }) => {
        try {
            //console.log(values);
            let action = '';
            let displayMessage = '';
            if (company.length > 0) {
              // Edit existing product
              await axios.put(`${import.meta.env.VITE_CMS_BACKEND_URL}/crud/companies/updateCompany/${company[0].companyCode}`, values);
              action = 'U';
              displayMessage = 'Company Profile successfully updated.';
            } else {
              // Create new product
              await axios.post(`${import.meta.env.VITE_CMS_BACKEND_URL}/crud/companies/createCompany`, values);
              action = 'C';
              displayMessage = 'Company Profile successfully created.';
            }
            resetForm();
            showDialog(displayMessage, 
            [
                {
                    buttonText: 'OK',
                    onClick: () => 
                        {
                            onBack();
                        },
                    buttonClassName: 'dialog-confirm'
                },
            ]
            );
            
            //onSuccess(action);
            //onClose();
          } catch (error) {
        console.error('Error saving Company Profile:', error);
        alert('Failed to save the Company Profile. Please try again.');
      }
    };

    useEffect(() => {
        fetchCompanyInfo(selectedCompany.companyCode);
    }, []);

    const fetchCompanyInfo = async (companyCode) => {
        try {
            console.log(companyCode);
            showLoadingSpinner();
            const response = await api.get(`/companies/getCompanyByCode/${companyCode}`);

            //Only read company data if got record, else skip
            if(response.data.length > 0) {
                setCompany(response.data);
                setInitialValue(response.data[0]);
            }
            
            hideLoadingSpinner();
            } catch (error) {
            console.error('Error fetching Company Info:', error);
            hideLoadingSpinner();
            }
    };

    const showDialog = (message, options) => {
        let buttonOptions = [];
        options.forEach(option => {
        buttonOptions.push(
            {
                text: option.buttonText,
                onClick: option.onClick,
                className: option.buttonClassName,
            }
        );
        });

        dialogRef.current.open(message, buttonOptions);
    };

    const showLoadingSpinner = () => {
        setIsLoading(true); // Show loading spinner
    };

    const hideLoadingSpinner = () => {
        setTimeout(() => {
        setIsLoading(false); // Hide loading spinner
        }, 1000);
    };

    return (
        <div>
            {/* Loading Spinner Component */}
            <LoadingSpinner loading={isLoading} sidebarIsCollapsed={sidebarIsCollapsed} />

            {/* Custom Dialog */}
            <CustomDialog ref={dialogRef} />

            <div style={{ display: "flex" }}>
                <Button variant="outlined" onClick={onBack}>Back</Button>
            </div>

            <div>
                {/* Breadcrumb Navigation */}
                {/* <nav className="breadcrumb">
                    <BreadcrumbLink to="/" label="Home" icon={<Home className="icon" />} currentPath={location.pathname} />
                    <span className="breadcrumb-separator">{">"}</span>
                    <BreadcrumbLink to="/settings" label="Settings" icon={<Settings className="icon" />} currentPath={location.pathname} />
                    <span className="breadcrumb-separator">{">"}</span>
                    <span className="breadcrumb-current">Company Profile</span>
                </nav> */}

                {/* Title & Validation Status */}
                {/* <div className="title-container">
                    <h1 className="title">
                        Company Profile
                        {validationStatus === "success" ? (
                            <CheckCircle className="icon-success" />
                        ) : (
                            <AlertTriangle className="icon-warning" />
                        )}
                    </h1>
                </div> */}
            </div>

            <div style={{
                    display: 'grid',
                    justifyContent: 'center',
                    alignItems: 'center',
                    height: '90vh',
                    width: '100%', /* Ensure full width */
                    overflowY: 'auto', /* or scroll */
                    zoom: '90%',
                    //backgroundColor: 'grey',
                }}>
                <div>
                    <Formik
                        enableReinitialize 
                        initialValues={initialValue}
                        validationSchema={companyProfileValidationSchema}
                        onSubmit={handleSubmit}
                    >
                        {({ values, setFieldValue, errors, touched, handleChange, handleBlur }) => (
                        <Form>
                            <div className="title-container">
                                <h1 className="title">
                                    Company Profile
                                    {/* {validationStatus === "success" ? (
                                        <CheckCircle className="icon-success" />
                                    ) : (
                                        <AlertTriangle className="icon-warning" />
                                    )} */}
                                </h1>
                            </div>

                            <div id="title1" style={{marginTop: '20px'}} className="title-container">
                                <h1 className="title" style={{fontSize: "20px"}}>
                                    Section 1 : Company Information
                                    {/* {validationStatus === "success" ? (
                                        <CheckCircle className="icon-success" />
                                    ) : (
                                        <AlertTriangle className="icon-warning" />
                                    )} */}
                                </h1>
                            </div>
                            <div id="row0">
                                {/* Using Grid for the form fields */}
                                <Grid container spacing={3}>
                                    {/* First field: Legal Name */}
                                    <Grid item xs sm={6}>
                                        <InputLabel shrink={false} htmlFor="companyCode" style={{fontWeight:"bold"}}>Company Code *</InputLabel>
                                        <Field
                                            as={TextField}
                                            variant="outlined"
                                            margin="normal"
                                            id="companyCode"
                                            name="companyCode"
                                            type="text"
                                            placeholder="Enter Company Code"
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            error={touched.companyCode && Boolean(errors.companyCode)}
                                            helperText={touched.companyCode && errors.companyCode}
                                            style={{width: "30vw"}}
                                        />
                                    </Grid>
                                </Grid>
                            </div>
                            <div id="row1">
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

                            <div id="row2" style={{marginTop: "15px"}}>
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
                            
                            <div id="row3" style={{marginTop: "15px"}}>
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

                            <div id="row4" style={{marginTop: "15px"}}>
                                <Grid container spacing={3}>
                                    <Grid item xs sm={6}>
                                        <InputLabel htmlFor="msicCode" style={{fontWeight:"bold"}}>MSIC Code</InputLabel>
                                        <Field
                                            as={TextField}
                                            id="msicCode"
                                            name="msicCode"
                                            placeholder="Enter MSIC Code"
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            error={touched.msicCode && Boolean(errors.msicCode)}
                                            helperText={touched.msicCode && errors.msicCode}
                                            style={{ width: "30vw" }}
                                        />
                                    </Grid>

                                </Grid>
                            </div>

                            <div id="row5" style={{marginTop: "15px"}}>
                                <Grid container spacing={3}>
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

                                    <Grid item xs sm={6}>
                                        <InputLabel htmlFor="currency" style={{fontWeight:"bold"}}>Currency</InputLabel>
                                        <Field
                                            as={TextField}
                                            id="currency"
                                            name="currency"
                                            value="MYR : Malaysian Ringgit"
                                            disabled
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            error={touched.currency && Boolean(errors.currency)}
                                            helperText={touched.currency && errors.currency}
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

                            <div id="title2" style={{marginTop: '50px'}} className="title-container">
                                <h1 className="title" style={{fontSize: "20px"}}>
                                    Section 2 : Company Contact
                                    {/* {validationStatus === "success" ? (
                                        <CheckCircle className="icon-success" />
                                    ) : (
                                        <AlertTriangle className="icon-warning" />
                                    )} */}
                                </h1>
                            </div>

                            <div id="row6" style={{marginTop: "15px"}}>
                                <Grid container spacing={3}>
                                    <Grid item xs sm={6}>
                                        <InputLabel htmlFor="contactNo" style={{fontWeight:"bold"}}>Contact No. *</InputLabel>
                                        <Field
                                            as={TextField}
                                            id="contactNo"
                                            name="contactNo"
                                            placeholder="Enter Company's Contact No."
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            error={touched.contactNo && Boolean(errors.contactNo)}
                                            helperText={touched.contactNo && errors.contactNo}
                                            style={{ width: "30vw" }}
                                        />
                                    </Grid>

                                    <Grid item xs sm={6}>
                                        <InputLabel htmlFor="email"  style={{fontWeight:"bold"}}>Email Address *</InputLabel>
                                        <Field
                                            as={TextField}
                                            id="email"
                                            name="email"
                                            placeholder="Enter Company's Email Address"
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            error={touched.email && Boolean(errors.email)}
                                            helperText={touched.email && errors.email}
                                            style={{ width: "30vw" }}
                                        />
                                    </Grid>
                                </Grid>
                            </div>

                            <div>
                                <Button type="submit" color="primary" style={{
                                    display: 'block',
                                    marginLeft: 'auto', /* This will push the button to the right */
                                    marginTop: '20px', /* Optional top margin for spacing */
                                }}>
                                    Save
                                </Button>
                            </div>
                        </Form>
                        )}
                    </Formik>
                </div>
            </div>
        </div>
    );
}

/* Breadcrumb Link Component */
const BreadcrumbLink = ({ to, label, icon, currentPath }) => {
  return (
    <Link to={to} className={`breadcrumb-link ${currentPath === to ? "breadcrumb-current" : ""}`}>
      {icon}
      {label}
    </Link>
  );
};

export default ManageCompanyProfileDetailMain;
