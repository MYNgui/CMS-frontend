import {
    DashboardOutlined,
    Inventory2Outlined,
    StickyNote2,
    ShoppingBagOutlined,
    HolidayVillageOutlined,
    Warehouse,
    Grid4x4,
    PeopleAltOutlined,
    SettingsOutlined,
    AssignmentInd,
    Print,
    ShoppingCart,
    RequestQuote,
  } from '@mui/icons-material';
  
  export const menuItems = [
    {
      label: 'Dashboard',
      icon: <DashboardOutlined />,
      path: '/',
    },
    {
      label: 'POS',
      icon: <ShoppingCart />,
      path: '/order/sales/pos',
    },
    {
      label: 'Inventory',
      icon: <Inventory2Outlined />,
      //allowedRoles: ['ADM'],
      submenu: [
        { label: 'Items', path: '/inventory/items', },
      ],
    },
    {
      label: 'Quotation',
      icon: <RequestQuote />,
      //allowedRoles: ['ADM'],
      submenu: [
        { label: 'RFQ', path: '/quotation/rfq', },
        { label: 'Sales Quotation', path: '/quotation/sales_quotation', },
      ],
    },
    {
      label: 'Purchases',
      icon: <ShoppingBagOutlined />,
      //allowedRoles: ['ADM'],
      submenu: [
        { label: 'Purchase Orders', icon: <StickyNote2 />, path: '/order/purchases/manage', },
      ],
    },
    {
      label: 'Warehouse',
      icon: <HolidayVillageOutlined />,
      allowedRoles: ['ADM'],
      submenu: [
        { label: 'Manage Warehouse', icon: <Warehouse />, path: '/warehouse/manage', allowedRoles: ['ADM'] },
        { label: 'Manage Floor', icon: <Grid4x4 />, path: '/warehouse/floor/manage', allowedRoles: ['ADM'] },
      ],
    },
    {
      label: 'Contacts',
      icon: <PeopleAltOutlined />,
      path: '/contact/manage',
      allowedRoles: ['ADM', 'MGR'],
    },
    {
      label: 'Settings',
      icon: <SettingsOutlined />,
      allowedRoles: ['ADM'],
      submenu: [
        { label: 'Company Profile', icon: <AssignmentInd />, path: '/setting/companyprofile', allowedRoles: ['ADM'] },
        { label: 'Users', icon: <AssignmentInd />, path: '/setting/users', allowedRoles: ['ADM'] },
      ],
    },
  ];
  
  export const getAllowedRolesForPath = (path) => {
    for (const item of menuItems) {
      if (item.path === path && item.allowedRoles) return item.allowedRoles;
      if (item.submenu) {
        for (const sub of item.submenu) {
          if (sub.path === path && sub.allowedRoles) return sub.allowedRoles;
        }
      }
    }
    return null;
  };
  