import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  AppBar,
  Toolbar,
  Menu,
  MenuItem,
  IconButton,
  Typography,
} from "@mui/material";
import AccountCircle from "@mui/icons-material/AccountCircle";

const userMenu = [
  { name: "User Profile", value: "/user-profile" },
  { name: "Logout", value: "/logout" },
];

const TopNavBar = () => {
  const [userMenuAnchor, setUserMenuAnchor] = useState(null);

  const handleClose = () => {
    setUserMenuAnchor(null);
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
      <Toolbar sx={{ display: "flex", justifyContent: "flex-end" }}>
        <IconButton
          sx={{ color: "#000" }} // ✅ ensure icon color is dark
          onClick={(event) => setUserMenuAnchor(event.currentTarget)}
        >
          <AccountCircle fontSize="large" />
        </IconButton>

        <Menu
          anchorEl={userMenuAnchor}
          open={Boolean(userMenuAnchor)}
          onClose={handleClose}
        >
          {userMenu.map((menu) => (
            <MenuItem
              key={menu.value}
              component={Link}
              to={menu.value}
              onClick={handleClose}
            >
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
