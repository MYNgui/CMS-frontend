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
import { Delete, AccountCircle } from "@mui/icons-material";

const AvatarUploadPreview = ({
  frameSize = 120,
  iconSize = 50,
  recordId,
  imagePath,
  viewMode = false,
  onImgUpload,
  disableClick,
}) => {
  const [image, setImage] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const fileInputRef = useRef();

  useEffect(() => {
    if (!imagePath) {
      setImage(null);
      return;
    }

    if (typeof imagePath === "string") {
      setImage(
        `${import.meta.env.VITE_CMS_BACKEND_URL}/comm/images/getImage?filePath=${imagePath}`
      );
    } else if (imagePath instanceof File) {
      const reader = new FileReader();
      reader.onload = (e) => setImage(e.target.result);
      reader.readAsDataURL(imagePath);
    }
  }, [imagePath]);

  const handleFile = (file) => {
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = frameSize;
          canvas.height = frameSize;
          const ctx = canvas.getContext("2d");

          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;

          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, frameSize, frameSize);
          const resizedDataUrl = canvas.toDataURL("image/jpeg", 0.85);
          setImage(resizedDataUrl);

          if (!viewMode) {
            fetch(resizedDataUrl)
              .then((res) => res.blob())
              .then((blob) => {
                const resizedFile = new File([blob], file.name, { type: "image/jpeg" });
                onImgUpload(resizedFile);
              });
          }
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    handleFile(file);
  };

  const handleClick = () => {
    if (image && !disableClick) {
      setPreviewOpen(true);
    } else if (!viewMode) {
      fileInputRef.current?.click();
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

  return (
    <>
      <Box
        sx={{
          position: "relative",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
        }}
      >
        {/* Avatar Frame */}
        <Box
          onClick={handleClick}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          sx={{
            width: frameSize,
            height: frameSize,
            borderRadius: "50%",
            backgroundColor: "#f9fafb",
            overflow: "hidden",
            cursor: "pointer",
            position: "relative",
            border: `1px solid ${!image && !viewMode ? "#d1d5db" : "#ccc"}`,
            "&:hover": {
              border: !image && !viewMode ? `2px dashed #3b82f6` : undefined,
            },
          }}
        >
          {image ? (
            <img
              src={image}
              alt="Profile"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                borderRadius: "50%",
                display: "block",
              }}
            />
          ) : (
            <Box
              sx={{
                width: "100%",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
              }}
            >
              <AccountCircle
                sx={{
                  color: "#9ca3af",
                  fontSize: iconSize,
                }}
              />
              {!viewMode && (
                <Typography
                  sx={{
                    fontSize: iconSize * 0.2,
                    color: "#6b7280",
                    mt: 0.5,
                  }}
                >
                  Upload Photo
                </Typography>
              )}
            </Box>
          )}
          {!viewMode && (
            <input
              accept="image/*"
              ref={fileInputRef}
              type="file"
              style={{ display: "none" }}
              onChange={handleFileChange}
            />
          )}
        </Box>

        {/* Delete Button Below Circle */}
          <IconButton
            size="small"
            onClick={handleDelete}
            sx={{
              width: 31,
              height: 31,
              mt: 1,
              alignSelf: "flex-end",
              backgroundColor: "rgba(0,0,0,0.6)",
              color: "white",
              visibility: image && !viewMode ? 'visible': 'hidden',
              display: viewMode ? 'none' : 'block',
              "&:hover": {
                backgroundColor: "rgba(0,0,0,0.8)",
              },
            }}
          >
            <Delete fontSize="small" />
          </IconButton>
      </Box>

      {/* Preview Dialog */}
      <Dialog open={previewOpen} onClose={() => setPreviewOpen(false)}>
        <DialogTitle>Profile Preview</DialogTitle>
        <DialogContent>
          {image && (
            <img
              src={image}
              alt="Preview"
              style={{
                maxWidth: "100%",
                maxHeight: "70vh",
                objectFit: "contain",
                display: "block",
                margin: "0 auto",
              }}
            />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreviewOpen(false)} color="secondary">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default AvatarUploadPreview;
