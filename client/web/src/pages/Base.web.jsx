import React, { useEffect, useState } from "react";
import { useNavigate, Outlet } from "react-router-dom";
import { CssBaseline, Box } from "@mui/material";
import TopNavBar from "./Common/TopNavBar.web";
import * as jwtDecode from "jwt-decode";
import { menuItems } from "./routeAccess";

function Base() {
  const [roleCode, setRoleCode] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return navigate("/login");

    try {
      const decoded = jwtDecode.jwtDecode(token);
      setRoleCode(decoded.userDetails.roleCode);
    } catch (err) {
      localStorage.removeItem("token");
      navigate("/login");
    }
  }, [navigate]);

  const filterMenuByRole = (items, role) =>
    items
      .filter(item => !item.allowedRoles || item.allowedRoles.includes(role))
      .map(item => ({
        ...item,
        submenu: item.submenu
          ? item.submenu.filter(
              sub => !sub.allowedRoles || sub.allowedRoles.includes(role)
            )
          : undefined,
      }));

  const filteredMenuItems = filterMenuByRole(menuItems, roleCode);

  return (
    <Box sx={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      <CssBaseline />

      {/* Top Navigation */}
      <TopNavBar menuItems={filteredMenuItems} />

      {/* Main Content */}
      <Box sx={{ flexGrow: 1, overflowY: "auto" }}>
        <Outlet />
      </Box>
    </Box>
  );
}

export default Base;
