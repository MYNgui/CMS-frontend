import React, { useEffect, useState } from 'react';
import {
  Box, Typography, TextField, Button, Paper
} from '@mui/material';
import { Formik, Form, Field } from 'formik';
import * as yup from 'yup';
import axios from 'axios';
import { useNotifyBar } from '../Common/NotifyBarContext.web';

const SendEmailPage = ({ order, onClose, pdfAttachment }) => {
  const { showNotifyBar } = useNotifyBar();
  const API_URL = `${import.meta.env.VITE_CMS_BACKEND_URL}/comm`;

  const [pdfUrl, setPdfUrl] = useState(null);

  useEffect(() => {
    if (pdfAttachment) {
      const url = URL.createObjectURL(pdfAttachment);
      setPdfUrl(url);

      return () => {
        URL.revokeObjectURL(url);
      };
    }
  }, [pdfAttachment]);

  const initialValues = {
    to: order?.supplierContactDetails?.email || '',
    subject: `Purchase Order #${order?.orderCode}`,
    message: '',
  };

  const emailSchema = yup.object({
    to: yup.string().email('Invalid email').required('Recipient is required'),
    subject: yup.string().required('Subject is required'),
    message: yup.string().required('Message cannot be empty'),
  });

  const handleSubmit = async (values, { resetForm }) => {
    try {
      const formData = new FormData();
      formData.append('to', values.to);
      formData.append('subject', values.subject);
      formData.append('message', values.message);

      if (pdfAttachment) {
        const filename = `PO-${order.orderCode}.pdf`;
        formData.append('attachment', pdfAttachment, filename);
      }

      let res = await axios.post(`${API_URL}/email/send`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      //console.log(res);

      showNotifyBar({ message: "Email sent successfully.", type: 'success', duration: 5 });
      resetForm();
      onClose();
    } catch (error) {
      console.error('Failed to send email:', error);
      showNotifyBar('Failed to send email.', 'error');
    }
  };

  const handleDownload = () => {
    if (!pdfUrl) return;
    const link = document.createElement('a');
    link.href = pdfUrl;
    link.download = `PO-${order.orderCode}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Paper elevation={3} sx={{ m: 4, p: 4 }}>
      <Typography variant="h5" gutterBottom>Send Email</Typography>

      <Formik
        initialValues={initialValues}
        validationSchema={emailSchema}
        onSubmit={handleSubmit}
      >
        {({ errors, touched }) => (
          <Form>
            <Box display="flex" flexDirection="column" gap={3}>
              <Field name="to">
                {({ field }) => (
                  <TextField
                    {...field}
                    label="To"
                    fullWidth
                    error={touched.to && Boolean(errors.to)}
                    helperText={touched.to && errors.to}
                  />
                )}
              </Field>
              <Field name="subject">
                {({ field }) => (
                  <TextField
                    {...field}
                    label="Subject"
                    fullWidth
                    error={touched.subject && Boolean(errors.subject)}
                    helperText={touched.subject && errors.subject}
                  />
                )}
              </Field>
              <Field name="message">
                {({ field }) => (
                  <TextField
                    {...field}
                    label="Message"
                    multiline
                    rows={6}
                    fullWidth
                    error={touched.message && Boolean(errors.message)}
                    helperText={touched.message && errors.message}
                  />
                )}
              </Field>

              {pdfAttachment && pdfUrl && (
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Attached: <strong>{`PO-${order.orderCode}.pdf`}</strong>
                  </Typography>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={handleDownload}
                  >
                    Download Attachment
                  </Button>
                </Box>
              )}

              <Box display="flex" justifyContent="flex-end" gap={2}>
                <Button type="submit" variant="contained" color="primary">Send</Button>
                <Button variant="outlined" onClick={onClose}>Cancel</Button>
              </Box>
            </Box>
          </Form>
        )}
      </Formik>
    </Paper>
  );
};

export default SendEmailPage;
