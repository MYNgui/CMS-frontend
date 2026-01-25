import React, { useEffect, useState, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  AppBar,
  Toolbar,
  Box,
  Button,
  Typography,
  IconButton,
  Paper,
  Menu,
  MenuItem,
  Tooltip
} from "@mui/material";
import { Edit, Dehaze, DarkMode, LightMode } from "@mui/icons-material";
import * as jwtDecode from "jwt-decode";
import { motion, AnimatePresence } from "framer-motion";
import AvatarUploadPreview from "./AvatarUploadPreview.web";
import { useThemeContext } from "../../context/ThemeContext";
import "../../css/Common/TopNavBar.web.styles.css";

const TopNavBar = ({ menuItems }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { mode, toggleTheme } = useThemeContext();

  const [currentUser, setCurrentUser] = useState(null);
  const [activeModule, setActiveModule] = useState(null);
  const [moduleAnchor, setModuleAnchor] = useState(null);
  const [showProfileCard, setShowProfileCard] = useState(false);

  const cardRef = useRef(null);
  const iconRef = useRef(null);

  const isActive = (path) => location.pathname === path;

  /* ===============================
     AUTH + AUTO MODULE DETECT
  ================================ */
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const decoded = jwtDecode.jwtDecode(token);
      setCurrentUser(decoded.userDetails);

      const matched = menuItems.find(
        m =>
          m.path === location.pathname ||
          m.submenu?.some(sub => sub.path === location.pathname)
      );

      setActiveModule(matched || null);
    } catch {
      localStorage.removeItem("token");
      navigate("/login");
    }
  }, [location.pathname, menuItems, navigate]);

  /* ===============================
     CLICK OUTSIDE PROFILE CARD
  ================================ */
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        cardRef.current &&
        !cardRef.current.contains(e.target) &&
        iconRef.current &&
        !iconRef.current.contains(e.target)
      ) {
        setShowProfileCard(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  /* ===============================
     MODULE SELECTION
  ================================ */
  const handleModuleSelect = (module) => {
    setActiveModule(module);
    setModuleAnchor(null);

    if (module.path && !module.submenu) {
      navigate(module.path);
    }
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        backgroundColor: 'var(--topnav-bg)',
        color: 'var(--text-primary)',
        borderBottom: '1px solid var(--topnav-border)',
        boxShadow: 'var(--topnav-shadow)',
        backdropFilter: 'saturate(180%) blur(6px)'
      }}
    >

      <Toolbar sx={{ backgroundColor: 'var(--topnav-toolbar-bg)' }}>
        {/* LEFT: MODULE SELECTOR */}
        <Box sx={{ display: "flex", alignItems: "center", flexGrow: 1 }}>
          <Box
            className="module-trigger"
            onClick={(e) => setModuleAnchor(e.currentTarget)}
          >
            <Dehaze />
          </Box>

          <Menu
            anchorEl={moduleAnchor}
            open={Boolean(moduleAnchor)}
            onClose={() => setModuleAnchor(null)}
            classes={{ paper: "module-menu" }}
          >
            {menuItems.map(module => (
              <MenuItem
                key={module.label}
                disableRipple
                onClick={() => handleModuleSelect(module)}
                className={`module-menu-item ${
                  activeModule?.label === module.label ? "active" : ""
                }`}
              >
                <Typography fontWeight="bold">
                  {module.label}
                </Typography>
              </MenuItem>
            ))}
          </Menu>

          {activeModule && (
            <Box className="submenu-bar">
              <Typography className="module-title">
                {activeModule.label}
              </Typography>

              {activeModule.submenu?.map(sub => (
                <Button
                  key={sub.label}
                  component={Link}
                  to={sub.path}
                  className={`submenu-button ${
                    isActive(sub.path) ? "active" : ""
                  }`}
                >
                  <Typography fontWeight="bold">
                    {sub.label}
                  </Typography>
                </Button>
              ))}
            </Box>
          )}
        </Box>

        {/* RIGHT: THEME TOGGLE */}
        <Tooltip title="Toggle light / dark mode">
          <IconButton
            className="theme-toggle-button"
            size="large"
            onClick={toggleTheme}
          >
            {mode === "dark" ? <LightMode /> : <DarkMode />}
          </IconButton>
        </Tooltip>

        {/* AVATAR */}
        <Box ref={iconRef}>
          <IconButton onClick={() => setShowProfileCard(v => !v)}>
            <AvatarUploadPreview
              recordId={`avatar-${currentUser?.username}`}
              viewMode
              imagePath={currentUser?.profilePicture}
              frameSize={42}
              iconSize={42}
            />
          </IconButton>
        </Box>
      </Toolbar>

      {/* PROFILE CARD */}
      <AnimatePresence>
        {showProfileCard && (
          <motion.div
            ref={cardRef}
            className="profile-card"
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <Paper sx={{ p: 2, width: 280, }}>
              <Typography fontWeight="bold">
                {currentUser?.name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {currentUser?.username}
              </Typography>

              <Box
                sx={{
                  mt: 1,
                  display: "flex",
                  justifyContent: "space-between",
                  zIndex: 1500,
                }}
              >
                <Button
                  component={Link}
                  to="/my-profile"
                  size="small"
                  startIcon={<Edit />}
                >
                  Profile
                </Button>
                <Button
                  component={Link}
                  to="/logout"
                  size="small"
                  color="error"
                >
                  Logout
                </Button>
              </Box>
            </Paper>
          </motion.div>
        )}
      </AnimatePresence>
    </AppBar>
  );
};

export default TopNavBar;
