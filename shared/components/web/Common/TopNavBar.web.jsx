import React, { useState } from "react";
import { Link } from "react-router-dom";
import "../../../css/web/Common/TopNavBar.web.styles.css";
import {
  AppBar,
  Toolbar,
  Menu,
  MenuItem,
  Button,
  IconButton,
  Box,
  Typography,
} from "@mui/material";
import AccountCircle from "@mui/icons-material/AccountCircle";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import ArrowDropUpIcon from "@mui/icons-material/ArrowDropUp";
import Logo from "../../../assets/Logo.png";

const allMainMenus = [
  { mainMenu: { name: "Dashboard", value: "/dashboard" }, subMenus: [] },
  {
    mainMenu: { name: "Reports", value: "/reports" },
    subMenus: [
      { name: "Sales", value: "/reports/sales" },
      { name: "Inventory", value: "/reports/inventory" },
    ],
  },
  {
    mainMenu: { name: "Settings", value: "/settings" },
    subMenus: [{ name: "Account Security", value: "/settings/account-security" }],
  },
];

const userMenu = [
  { name: "User Profile", value: "/user-profile" },
  { name: "Logout", value: "/logout" },
];

const TopNavBar = () => {
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [activeMenu, setActiveMenu] = useState(null);
  const [userMenuAnchor, setUserMenuAnchor] = useState(null);

  const handleMainMenuClick = (event, menu) => {
    if (menu.subMenus.length === 0) return; // If no submenu, do nothing
    setMenuAnchor(event.currentTarget);
    setActiveMenu(activeMenu === menu.mainMenu.value ? null : menu.mainMenu.value);
  };

  const handleClose = () => {
    setMenuAnchor(null);
    setActiveMenu(null);
    setUserMenuAnchor(null);
  };

  return (
    <AppBar position="static" className="top-nav">
      <Toolbar sx={{ display: "flex", justifyContent: "flex-end" }}>
        {/* Right Side - User Menu */}
        <IconButton
          color="inherit"
          className="user-icon"
          onClick={(event) => setUserMenuAnchor(event.currentTarget)}
        >
          <AccountCircle fontSize="large" /> {/* ✅ Large User Icon */}
        </IconButton>

        {/* User Menu Dropdown */}
        <Menu anchorEl={userMenuAnchor} open={Boolean(userMenuAnchor)} onClose={handleClose}>
          {userMenu.map((menu) => (
            <MenuItem key={menu.value} component={Link} to={menu.value} onClick={handleClose}>
              <Typography variant="body1" fontSize="18px" fontFamily="monospace">
                {menu.name}
              </Typography>
            </MenuItem>
          ))}
        </Menu>

      </Toolbar>
    </AppBar>
  );
};

export default TopNavBar;
