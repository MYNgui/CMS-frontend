import React, { useEffect, useState } from 'react';
import {
  Box, Typography, IconButton, TextField, MenuItem,
  Button, InputAdornment
} from '@mui/material';
import { Close, Visibility, VisibilityOff } from '@mui/icons-material';
import { Formik, Form, Field, useFormik } from 'formik';
import * as yup from 'yup';
import axios from 'axios';
import AvatarUploadPreview from './AvatarUploadPreview.web';
import { useNotifyBar } from './NotifyBarContext.web';
import * as jwtDecode from 'jwt-decode';

function MyProfile() {
  const [user, setUser] = useState(null);
  const [roles, setRoles] = useState([]);
  const [companies, setCompanies] = useState([]);

  const { showNotifyBar } = useNotifyBar();

  const isEditMode = !!user;

  const userValidationSchema = yup.object({
    username: yup.string().required('Username is required')
    .matches(
      /^[a-zA-Z0-9_]+$/,
      'Username can only contain letters, numbers, and underscores'
    ),
    name: yup.string().required('Name is required'),
    email: yup.string().email('Invalid email').required('Email is required'),
    roleCode: yup.string().required('Role is required'),
    companyCode: yup.string().required('Company is required'),
    ...(isEditMode
      ? {
          newPassword: yup
            .string()
            .trim()
            .notRequired()
            .min(6, 'Password must be at least 6 characters'),
        }
      : {
          password: yup
            .string()
            .trim()
            .required('Password is required')
            .min(6, 'Password must be at least 6 characters'),
        }),
  });

  useEffect(() => {
    fetchUser();
    fetchRoles();
    fetchCompanies();
  }, []);

  const API_URL = `${import.meta.env.VITE_CMS_BACKEND_URL}/api`;
  const api = axios.create({ baseURL: API_URL });

  const fetchUser = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const decoded = jwtDecode.jwtDecode(token);
      //console.log(decoded);

      setUser(decoded.userDetails);
    } catch (err) {
      console.error("JWT decode failed", err);
      localStorage.removeItem("token");
      navigate("/login");
    }
  };

  const fetchRoles = async () => {
    const res = await api.get('/users/getAllRoles');
    setRoles(res.data);
  };

  const fetchCompanies = async () => {
    const res = await api.get('/companies/getAllCompanies');
    setCompanies(res.data);
  };

  const initialValues = {
    username: user?.username || '',
    name: user?.name || '',
    email: user?.email || '',
    roleCode: user?.roleCode || '',
    companyCode: user?.companyCode || '',
    profilePicture: user?.profilePicture || null,
    status: user?.status || 'ACTIVE',
    ...(isEditMode ? { newPassword: '' } : { password: '' }),
  };

  const handleSubmit = async (values, { resetForm, setFieldError }) => {
    try {
      let imagePath = null;

      if(values.profilePicture !== null) {
        imagePath = await uploadFileInChunks(values.profilePicture);
        //console.log(imagePath);
      }

      if(imagePath !== null) {
        values.profilePicture = imagePath;
      }

      let res;
      let action = '';

      if (user) {
        action = 'U';
        res = await api.put(`/users/${values.username}/update`, values);
      } else {
        action = 'C';
        res = await api.post(`/users/create`, values);
      }

      localStorage.setItem("token", res.data.token);
      //console.log(res);
      showNotifyBar({ message: "Profile updated successfully.", type: 'success', duration: 5 });

      fetchUser();

      resetForm();
    }
    catch (error) {
      if(error.response){
        let errorResponse = error.response?.data;
        if(errorResponse.errorType === 'DUP') {
          showNotifyBar({ message: errorResponse.error, type: 'fail', duration: 5 });

          if(errorResponse.errorFields.length > 0) {
            errorResponse.errorFields.forEach(ef => {
              setFieldError(ef, ' ');
            });
          }
        }
      }
      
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
      formData.append("directory", "users")
  
      let response = await fetch(`${import.meta.env.VITE_CMS_BACKEND_URL}/comm/images/uploadImage`, {
        method: "POST",
        body: formData,
      });

      //console.log(response);

      const resultData = await response.json();
      if (resultData.fileName) {
        console.log("Uploaded File Name:", resultData.fileName);
        //console.log("Uploaded File Path:", resultData.filePath); // Use this to display or access the file
        //console.log("Uploaded File URL:", resultData.fileURL);

        res = resultData.filePath;
      }
    }

    console.log("File uploaded in chunks successfully.");

    return res;
  };

  return (
    <Formik
      initialValues={initialValues}
      enableReinitialize={true}
      validationSchema={userValidationSchema}
      onSubmit={handleSubmit}
    >
      {({ values, setFieldValue, touched, errors }) => {
        const [showPassword, setShowPassword] = useState(true);
        const toggleVisibility = () => setShowPassword(prev => !prev);

        return (
          <Form style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <Box
              sx={{
                position: 'sticky',
                top: 0,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                backgroundColor: 'background.paper',
                p: 2,
                borderBottom: '1px solid #ccc',
                zIndex: 1000,
              }}
            >
              <Typography variant="h5">
                My Profile
              </Typography>
            </Box>

            {/* Body */}
            <Box flex="1" overflow="auto" p={2} display="flex" flexDirection="column" gap={3}>
              {/* Profile Picture */}
              <Box display="flex" justifyContent="center" width="100%">
                <AvatarUploadPreview
                  frameSize={300}
                  iconSize={150}
                  recordId="profile-pic"
                  imagePath={values.profilePicture}
                  viewMode={false}
                  onImgUpload={file => setFieldValue('profilePicture', file)}
                />
              </Box>

              {/* Company & Username */}
              <Box display="flex" flexDirection="row" width="100%">
                <Box display="flex" alignItems="center" gap={2}>
                  <Box width="200px">
                    <Typography
                      variant="body2"
                      color={touched.companyCode && errors.companyCode ? 'error' : 'textSecondary'}
                    >
                      Company*
                    </Typography>
                  </Box>

                  <Field name="companyCode">
                    {({ field }) => (
                      <TextField
                        {...field}
                        select
                        fullWidth
                        disabled={isEditMode ? true : false}
                        error={touched.companyCode && Boolean(errors.companyCode)}
                        helperText={touched.companyCode && errors.companyCode}
                        style={{ width: '25vw' }}
                        size="small"
                        variant="outlined"
                      >
                        {companies.map(c => (
                          <MenuItem key={c.companyCode} value={c.companyCode}>{c.displayName}</MenuItem>
                        ))}
                      </TextField>
                    )}
                  </Field>
                </Box>

                <Box marginX={5} />

                <Box display="flex" alignItems="center" gap={2}>
                  <Box width="200px">
                    <Typography
                      variant="body2"
                      color={touched.username && errors.username ? 'error' : 'textSecondary'}
                    >
                      Username*
                    </Typography>
                  </Box>
                  <Field
                    name="username"
                    as={TextField}
                    variant="outlined"
                    size="small"
                    disabled={isEditMode ? true : false}
                    error={touched.username && !!errors.username}
                    helperText={touched.username && errors.username}
                    style={{ width: '25vw' }}
                  />
                </Box>
              </Box>

              {/* Name & Email */}
              <Box display="flex" flexDirection="row" width="100%">
                <Box display="flex" alignItems="center" gap={2}>
                  <Box width="200px">
                    <Typography
                      variant="body2"
                      color={touched.name && errors.name ? 'error' : 'textSecondary'}
                    >
                      Name*
                    </Typography>
                  </Box>
                  <Field
                    name="name"
                    as={TextField}
                    variant="outlined"
                    size="small"
                    error={touched.name && !!errors.name}
                    helperText={touched.name && errors.name}
                    style={{ width: '25vw' }}
                  />
                </Box>

                <Box marginX={5} />

                <Box display="flex" alignItems="center" gap={2}>
                  <Box width="200px">
                    <Typography
                      variant="body2"
                      color={touched.email && errors.email ? 'error' : 'textSecondary'}
                    >
                      Email*
                    </Typography>
                  </Box>
                  <Field
                    name="email"
                    as={TextField}
                    variant="outlined"
                    size="small"
                    error={touched.email && !!errors.email}
                    helperText={touched.email && errors.email}
                    style={{ width: '25vw' }}
                  />
                </Box>
              </Box>

              {/* Password Field with Toggle */}
              {isEditMode ? (
                <Box display="flex" alignItems="center" gap={2}>
                  <Box width="200px">
                    <Typography
                      variant="body2"
                      color={touched.password && errors.password ? 'error' : 'textSecondary'}
                    >
                      New Password
                    </Typography>
                  </Box>

                  <Field name="newPassword">
                    {({ field }) => (
                      <TextField
                        {...field}
                        type={showPassword ? 'text' : 'password'}
                        size="small"
                        variant="outlined"
                        placeholder="Leave blank to keep current password"
                        error={touched.newPassword && !!errors.newPassword}
                        helperText={touched.newPassword && errors.newPassword}
                        style={{ width: '25vw' }}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton onClick={toggleVisibility} edge="end">
                                {showPassword ? <Visibility /> : <VisibilityOff />}
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                      />
                    )}
                  </Field>
                </Box>
              ) : (
                <Box display="flex" alignItems="center" gap={2}>
                  <Box width="200px">
                    <Typography
                      variant="body2"
                      color={touched.password && errors.password ? 'error' : 'textSecondary'}
                    >
                      Password*
                    </Typography>
                  </Box>

                  <Field name="password">
                    {({ field }) => (
                      <TextField
                        {...field}
                        type={showPassword ? 'text' : 'password'}
                        size="small"
                        variant="outlined"
                        error={touched.password && !!errors.password}
                        helperText={touched.password && errors.password}
                        style={{ width: '25vw' }}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton onClick={toggleVisibility} edge="end">
                                {showPassword ? <Visibility /> : <VisibilityOff />}
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                      />
                    )}
                  </Field>
                </Box>
              )}

              {/* Role & Status */}
              <Box display="flex" flexDirection="row" width="100%">
                <Box display="flex" alignItems="center" gap={2}>
                  <Box width="200px">
                    <Typography
                      variant="body2"
                      color={touched.roleCode && errors.roleCode ? 'error' : 'textSecondary'}
                    >
                      Role*
                    </Typography>
                  </Box>

                  <Field name="roleCode">
                    {({ field }) => (
                      <TextField
                        {...field}
                        select
                        fullWidth
                        disabled={isEditMode ? true : false}
                        error={touched.roleCode && Boolean(errors.roleCode)}
                        helperText={touched.roleCode && errors.roleCode}
                        style={{ width: '25vw' }}
                        size="small"
                        variant="outlined"
                      >
                        {roles.map(r => (
                          <MenuItem key={r.roleCode} value={r.roleCode}>{r.roleName}</MenuItem>
                        ))}
                      </TextField>
                    )}
                  </Field>
                </Box>

                <Box marginX={5} />

                <Box display="flex" alignItems="center" gap={2}>
                  <Box width="200px">
                    <Typography
                      variant="body2"
                      color='textSecondary'
                    >
                      Status
                    </Typography>
                  </Box>

                  <Field name="status">
                    {({ field }) => (
                      <TextField
                        {...field}
                        select
                        fullWidth
                        disabled={isEditMode ? true : false}
                        error={touched.status && Boolean(errors.status)}
                        helperText={touched.status && errors.status}
                        style={{ width: '25vw' }}
                        size="small"
                        variant="outlined"
                      >
                        <MenuItem value="ACTIVE">Active</MenuItem>
                        <MenuItem value="INACTIVE">Inactive</MenuItem>
                      </TextField>
                    )}
                  </Field>
                </Box>
              </Box>
            </Box>

            {/* Footer */}
            <Box
              sx={{
                position: 'sticky',
                bottom: 0,
                p: 2,
                borderTop: '1px solid #ccc',
                backgroundColor: 'background.paper',
                display: 'flex',
                gap: 2,
              }}
            >
              <Button type="submit" variant="contained">
                Update
              </Button>
            </Box>
          </Form>
        );
      }}
    </Formik>
  );
}

export default MyProfile;
