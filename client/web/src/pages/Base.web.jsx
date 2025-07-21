// Base.jsx
import React, { useEffect, useState } from "react";
import { useNavigate, Outlet } from "react-router-dom";
import {
  CssBaseline,
  Box,
  Drawer,
} from '@mui/material';
import TopNavBar from "./Common/TopNavBar.web";
import SideNavBar from "./Common/SideNavBar.web";
import { web } from "../constants";
import * as jwtDecode from 'jwt-decode';
import { menuItems } from "./routeAccess";

function Base() {
  const collapsedWidth = web.sidebarConfig.SIDE_BAR_COLLAPSED_WIDTH;
  const expandedWidth = web.sidebarConfig.SIDE_BAR_EXPANDED_WIDTH;

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [openSubmenu, setOpenSubmenu] = useState(null);
  const [roleCode, setRoleCode] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const decoded = jwtDecode.jwtDecode(token);
      setRoleCode(decoded.userDetails.roleCode);
    } catch (err) {
      console.error("JWT decode failed", err);
      localStorage.removeItem("token");
      navigate("/login");
    }
  }, []);

  const handleToggle = () => {
    setIsCollapsed(!isCollapsed);
    setOpenSubmenu(null);
  };

  const toggleSubmenu = (menu) => {
    setOpenSubmenu(menu);
  };

  const filterMenuByRole = (items, role) =>
    items
      .filter(item => !item.allowedRoles || item.allowedRoles.includes(role))
      .map(item => ({
        ...item,
        submenu: item.submenu
          ? item.submenu.filter(sub => !sub.allowedRoles || sub.allowedRoles.includes(role))
          : undefined,
      }));

  const filteredMenuItems = filterMenuByRole(menuItems, roleCode);

  return (
    <Box sx={{ display: "flex", height: "100vh", overflow: 'hidden' }}>
      <CssBaseline />
      <Drawer
        variant="permanent"
        sx={{
          width: isCollapsed ? collapsedWidth : expandedWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: isCollapsed ? collapsedWidth : expandedWidth,
            transition: "width 0.2s ease-in-out",
            boxSizing: "border-box",
            overflow: 'visible',
            zIndex: 1200,
            borderRight: 'none',
            boxShadow: '2px 0 8px rgba(0,0,0,0.1)'
          },
        }}
      >
        <SideNavBar
          isCollapsed={isCollapsed}
          toggleSubmenu={toggleSubmenu}
          handleToggle={handleToggle}
          openSubmenu={openSubmenu}
          menuItems={filteredMenuItems}
        />
      </Drawer>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          bgcolor: "background.default",
          width: `calc(100% - ${isCollapsed ? collapsedWidth : expandedWidth}px)`,
          transition: "width 0.2s ease-in-out",
          position: 'relative',
          zIndex: 1100
        }}
      >
        <Box sx={{ position: 'sticky', top: 0, zIndex: 1300 }}>
          <TopNavBar />
        </Box>

        <Box
          sx={{
            overflowY: 'auto',
            height: 'calc(100vh - 64px)',
            padding: 0,
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}

export default Base;