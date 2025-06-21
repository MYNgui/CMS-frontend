import React, { useEffect, useState } from "react";
import { useNavigate, Outlet } from "react-router-dom";
import {
  CssBaseline,
  Box,
  Drawer,
} from '@mui/material';
import {
  Dashboard,
  Receipt,
  Settings,
  Inventory,
  Build,
  ProductionQuantityLimits,
  Bento,
  PeopleAlt,
  Engineering,
  PointOfSale,
  Paid,
  Warehouse,
  HolidayVillage,
  Grid4x4,
  AssignmentInd,
  Article,
  StickyNote2,
  TakeoutDiningOutlined,
  ShoppingCartOutlined,
  ShoppingBagOutlined,
  DashboardOutlined,
  HolidayVillageOutlined,
  PeopleAltOutlined,
  SettingsOutlined,
  InventoryOutlined,
  Inventory2Outlined
} from '@mui/icons-material';
import TopNavBar from "./Common/TopNavBar.web";
import SideNavBar from "./Common/SideNavBar.web";
import { web } from "../constants";

function Base() {
  const collapsedWidth = web.sidebarConfig.SIDE_BAR_COLLAPSED_WIDTH;
  const expandedWidth = web.sidebarConfig.SIDE_BAR_EXPANDED_WIDTH;

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [openSubmenu, setOpenSubmenu] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
    }
  }, []);

  const handleToggle = () => {
    setIsCollapsed(!isCollapsed);
    setOpenSubmenu(null); // Close submenu when collapsing
  };

  const toggleSubmenu = (menu) => {
    setOpenSubmenu(menu);
  };

  const menuItems = [
    { label: 'Dashboard', icon: <DashboardOutlined />, path: '/' },
    {
      label: 'Inventory',
      icon: <Inventory2Outlined />,
      submenu: [
        { label: 'Items', path: '/inventory/items' },
      ],
    },
    // {
    //   label: 'Product',
    //   icon: <TakeoutDiningOutlined />,
    //   submenu: [
    //     { label: 'Manage Product', icon: <Bento />, path: '/product/manage' },
    //   ],
    // },
    // {
    //   label: 'Purchases',
    //   icon: <ShoppingBagOutlined />,
    //   submenu: [
    //     { label: 'Purchase Orders', icon: <StickyNote2 />, path: '/order/purchase/manage' },
    //   ],
    // },
    // {
    //   label: 'Sales',
    //   icon: <ShoppingCartOutlined />,
    //   submenu: [
    //     { label: 'Sales Orders', icon: <StickyNote2 />, path: '/order/sale/manage' },
    //   ],
    // },
    {
      label: 'Warehouse',
      icon: <HolidayVillageOutlined />,
      submenu: [
        { label: 'Manage Warehouse', icon: <Warehouse />, path: '/warehouse/manage' },
        { label: 'Manage Floor', icon: <Grid4x4 />, path: '/warehouse/floor/manage' },
      ],
    },
    // {
    //   label: 'Transaction',
    //   icon: <PointOfSale />,
    //   submenu: [
    //     { label: 'Manage Transaction', icon: <Paid />, path: '/transaction/manage' },
    //   ],
    // },
    // {
    //   label: 'Invoices',
    //   icon: <Receipt />,
    //   submenu: [
    //     { label: 'Manage Invoices', icon: <Build />, path: '/invoices/manage' },
    //   ],
    // },
    {
      label: 'Contacts',
      icon: <PeopleAltOutlined />,
      path: '/contact/manage',
    },
    {
      label: 'Settings',
      icon: <SettingsOutlined />,
      submenu: [
        { label: 'Company Profile', icon: <AssignmentInd />, path: '/setting/companyprofile' },
      ],
    },
  ];

  return (
    <Box sx={{ display: "flex", height: "100vh", overflow: 'hidden' }}>
      <CssBaseline />
      {/* Sidebar */}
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
          menuItems={menuItems}
        />
      </Drawer>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          bgcolor: "background.default",
          width: `calc(100% - ${isCollapsed ? collapsedWidth : expandedWidth}px)`,
          transition: "width 0.2s ease-in-out",
          //overflowY: 'auto',
          position: 'relative',
          zIndex: 1100
        }}
      >
        {/* Sticky Top Navbar */}
        <Box sx={{ position: 'sticky', top: 0, zIndex: 1300 }}>
          <TopNavBar />
        </Box>
        
        {/* Scrollable Content Area */}
        <Box
          sx={{
            overflowY: 'auto',
            height: 'calc(100vh - 64px)', // adjust 64px if TopNavBar height changes
            padding: 0, // add padding here
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}

export default Base;