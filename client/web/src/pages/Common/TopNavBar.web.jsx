import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Paper,
  Button,
  IconButton,
} from "@mui/material";
import { Edit } from "@mui/icons-material";
import * as jwtDecode from 'jwt-decode';
import { motion, AnimatePresence } from "framer-motion";
import AvatarUploadPreview from "./AvatarUploadPreview.web";

const TopNavBar = () => {
  const [showProfileCard, setShowProfileCard] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const cardRef = useRef();
  const iconRef = useRef();
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return navigate("/login");

    try {
      const decoded = jwtDecode.jwtDecode(token);
      setCurrentUser(decoded.userDetails);
    } catch (err) {
      console.error("JWT decode failed", err);
      localStorage.removeItem("token");
      navigate("/login");
    }
  }, [navigate]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        cardRef.current &&
        !cardRef.current.contains(event.target) &&
        iconRef.current &&
        !iconRef.current.contains(event.target)
      ) {
        setShowProfileCard(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const avatarProps = {
    recordId: `avatar-${currentUser?.username}`,
    viewMode: true,
    imagePath: currentUser?.profilePicture,
    disableClick: "true",
  };

  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{
        backgroundColor: "#f7f7fe",
        color: "#000",
        borderBottom: "1px solid #d1d9e6",
      }}
    >
      <Toolbar
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          pr: 2,
          position: "relative",
        }}
      >
        {/* Avatar Icon */}
        <Box ref={iconRef}>
          <IconButton onClick={() => setShowProfileCard((prev) => !prev)}>
            <AvatarUploadPreview
              {...avatarProps}
              frameSize={50}
              iconSize={50}
            />
          </IconButton>
        </Box>

        {/* Animate Presence: Mount/unmount animated */}
        <AnimatePresence>
          {showProfileCard && (
            <motion.div
              ref={cardRef}
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              transition={{ duration: 0.2 }}
              style={{
                position: "absolute",
                top: 0,
                right: 0, // fully flush to right edge
                zIndex: 10,
              }}
            >
              <Paper
                elevation={6}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  p: 2,
                  borderRadius: 3,
                  backgroundColor: "#fff",
                  width: 300,
                  boxShadow: "0px 8px 24px rgba(0,0,0,0.15)",
                }}
              >
                {/* Avatar Left */}
                <Box sx={{ flexShrink: 0, mr: 2 }}>
                  <AvatarUploadPreview
                    {...avatarProps}
                    frameSize={60}
                    iconSize={60}
                  />
                </Box>

                {/* Info + Actions Right */}
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="subtitle1">
                    {currentUser?.name || 'User Name'}
                  </Typography>
                  <Typography
                    variant="body2"
                    fontStyle="italic"
                    color="gray"
                    sx={{ mb: 1 }}
                  >
                    {currentUser?.username}
                  </Typography>

                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <Button
                      component={Link}
                      to="/my-profile"
                      size="small"
                      startIcon={<Edit fontSize="small" />}
                      sx={{ color: "blue", textTransform: "none", fontWeight: 500 }}
                    >
                      Edit My Profile
                    </Button>

                    <Button
                      component={Link}
                      to="/logout"
                      size="small"
                      sx={{ color: "red", textTransform: "none", fontWeight: 500 }}
                    >
                      Logout
                    </Button>
                  </Box>
                </Box>
              </Paper>
            </motion.div>
          )}
        </AnimatePresence>
      </Toolbar>
    </AppBar>
  );
};

export default TopNavBar;
