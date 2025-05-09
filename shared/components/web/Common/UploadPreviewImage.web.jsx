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
import PhotoCamera from "@mui/icons-material/PhotoCamera";
import axios from 'axios';

const UploadPreviewImage = ({ frameWidth, frameHeight, previewWidth, previewHeight, recordId, onImgUpload, imagePath, viewMode }) => {
  const [image, setImage] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    if (imagePath !== null) {
      setImage(`http://${import.meta.env.VITE_CMS_BACKEND_URL}:5000/comm/images/getImage?filePath=${imagePath}`);
    }
  }, [imagePath]);

  const fieldId = "upload-button" + (recordId ? '-' + recordId : '');

  // Handle file selection
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImage(e.target.result);
        if(!viewMode) {
          onImgUpload(file);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div style={{
      display: 'inline-block',
      position: viewMode ? 'static' : 'absolute'
    }}>

      {/* Preview Frame */}
      {/* {image && (
        <div style={{ textAlign: "center" }}>
          <img
            src={image}
            alt="Preview"
            style={{ width: "100px", height: "100px", cursor: "pointer", border: "1px solid #ccc" }}
            onClick={() => setPreviewOpen(true)}
          />
        </div>
      )} */}

      <div style={{
          textAlign: "center"
        }}
      >
        <img
          //id="imgUpload"
          src={image === null ? '//:0' : image}
          alt=""
          style={{ width: frameWidth, height: frameHeight, cursor: image === null ? "auto" : "pointer", border: "1px solid #ccc", position: "sticky" }}
          onClick={() => image === null ? () => setPreviewOpen(false) : setPreviewOpen(true)}
        />
      </div>

      {/* Upload Picture Dialog */}
      <div style={{ marginBottom: "1em", textAlign: "center", display: viewMode ? 'none' : 'block' }}>
        <input
          accept="image/*"
          id={fieldId}
          type="file"
          style={{ display: "none" }}
          onChange={handleFileChange}
        />
        <label htmlFor={fieldId} style={{ cursor: "pointer" }}>
          <IconButton color="primary" component="span">
            <PhotoCamera />
          </IconButton>
          Upload Image
        </label>
      </div>

      {/* Full-Screen Preview Dialog */}
      <Dialog open={previewOpen} onClose={() => setPreviewOpen(false)}>
        <DialogTitle>Image Preview</DialogTitle>
        <DialogContent>
          {image && <img src={image} alt="Full Preview" style={{ width: "100%" }} />}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreviewOpen(false)} color="secondary">Close</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default UploadPreviewImage;
