import React, { useState, useEffect, useRef } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Box,
  Typography,
} from "@mui/material";
import { PhotoCamera, Delete, BrokenImageOutlined } from "@mui/icons-material";

const UploadPreviewImage = ({
  frameWidth,
  frameHeight,
  previewWidth,
  previewHeight,
  recordId,
  onImgUpload,
  imagePath,
  viewMode,
  disableClick,
}) => {
  const [image, setImage] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef();

  useEffect(() => {
    if (imagePath !== null) {
      setImage(
        `${import.meta.env.VITE_CMS_BACKEND_URL}/comm/images/getImage?filePath=${imagePath}`
      );
    }
  }, [imagePath]);

  const handleFile = (file) => {
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImage(e.target.result);
        if (!viewMode) {
          onImgUpload(file);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    handleFile(file);
  };

  const handleClickFrame = () => {
    if (image && !disableClick) {
      setPreviewOpen(true);
    } else if (!viewMode) {
      fileInputRef.current?.click();
    }
  };  

  const handleClickImage = (e) => {
    e.stopPropagation(); // prevent triggering file upload
    if (image && !disableClick) {
      setPreviewOpen(true);
    }
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    setImage(null);
    fileInputRef.current.value = null;
    if (!viewMode) {
      onImgUpload(null);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!viewMode) setIsDragging(true);
  };

  const handleDragLeave = () => {
    if (!viewMode) setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (!viewMode && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      handleFile(file);
    }
  };

  return (
    <div style={{ display: "contents", position: viewMode ? "static" : "absolute" }}>
      <div
        style={{
          width: frameWidth,
          height: frameHeight,
          border: `2px dashed ${isDragging ? "#60a5fa" : isHovered ? "#3b82f6" : "#d1d5db"}`,
          borderRadius: 8,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: isDragging ? "#e0f2fe" : "#f9fafb",
          cursor: !viewMode ? "pointer" : "default",
          position: "relative",
          overflow: "hidden",
          transition: "all 0.2s ease-in-out",
        }}
        onClick={handleClickFrame}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {image ? (
          <>
            <img
              src={image}
              alt="Preview"
              onClick={handleClickImage}
              style={{
                maxWidth: "100%",
                maxHeight: "100%",
                objectFit: "contain",
                borderRadius: 6,
                cursor: !viewMode ? "pointer" : "default",
              }}
            />
            {!viewMode && (
              <IconButton
                size="small"
                onClick={handleDelete}
                sx={{
                  position: "absolute",
                  bottom: 6,
                  right: 6,
                  backgroundColor: "rgba(255,255,255,0.9)",
                  "&:hover": {
                    backgroundColor: "rgba(255,255,255,1)",
                  },
                }}
              >
                <Delete fontSize="small" />
              </IconButton>
            )}
          </>
        ) : !viewMode ? (
          <div style={{ textAlign: "center" }}>
            <PhotoCamera fontSize="large" sx={{ color: "#9ca3af" }} />
            <div style={{ fontWeight: 500, color: "#4b5563", marginTop: 6 }}>
              Drag and drop image here
            </div>
            <div style={{ fontSize: 14, color: "#6b7280", marginBottom: 4 }}>or</div>
            <div
              style={{
                fontSize: 14,
                color: "#3b82f6",
              }}
            >
              Browse image
            </div>
          </div>
        ) : (
          <Box display="flex" justifyContent="center" alignItems="center" flexDirection="column" height="100%">
            <BrokenImageOutlined fontSize="large" color="disabled" />
            <Typography color="text.secondary" fontSize="8pt" mt={1}>
              No Image Available
            </Typography>
          </Box>
        )}
      </div>

      {!viewMode && (
        <input
          accept="image/*"
          ref={fileInputRef}
          type="file"
          style={{ display: "none" }}
          onChange={handleFileChange}
        />
      )}

      <Dialog open={previewOpen} onClose={() => setPreviewOpen(false)}>
        <DialogTitle>Image Preview</DialogTitle>
        <DialogContent>
          {image && <img src={image} alt="Full Preview" style={{ width: "100%" }} />} 
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreviewOpen(false)} color="secondary">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default UploadPreviewImage;
