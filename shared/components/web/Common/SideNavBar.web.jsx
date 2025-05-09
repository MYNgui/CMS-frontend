import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    Toolbar,
    Typography,
    IconButton,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    Collapse,
    Tooltip,
    Box,
    Paper
} from '@mui/material';
import {
    Menu,
    ChevronLeft,
    ExpandLess,
    ExpandMore
} from '@mui/icons-material';
import { web } from '../../../constants';
import '../../../css/web/Common/SideNavBar.web.styles.css';

function SideNavBar({ isCollapsed, toggleSubmenu, handleToggle, openSubmenu, menuItems }) {
    const location = useLocation();
    const { SIDE_BAR_COLLAPSED_WIDTH, SIDE_BAR_EXPANDED_WIDTH } = web.sidebarConfig;
    
    const isActive = (path) => location.pathname === path;
    
    const handleItemClick = (item) => {
        if (!isCollapsed && item.submenu) {
            toggleSubmenu(openSubmenu === item.label ? null : item.label);
        }
    };
    
    return (
        <Box 
            className="side-nav-container"
            sx={{ 
                width: isCollapsed ? SIDE_BAR_COLLAPSED_WIDTH : SIDE_BAR_EXPANDED_WIDTH
            }}
        >
            <Toolbar 
                className={`side-nav-toolbar ${!isCollapsed ? 'expanded' : ''}`}
            >
                {!isCollapsed && (
                    <Typography variant="h6" noWrap>
                        Custom Management System
                    </Typography>
                )}
                <IconButton onClick={handleToggle} sx={{ color: '#fff' }}>
                    {isCollapsed ? <Menu /> : <ChevronLeft />}
                </IconButton>
            </Toolbar>
            <List className="side-nav-list">
                {menuItems.map((item) => (
                    <div 
                        key={item.label} 
                        style={{ 
                            position: 'relative',
                            width: '100%'
                        }}
                        onMouseLeave={() => isCollapsed && toggleSubmenu(null)}
                    >
                        <Tooltip title={isCollapsed ? item.label : ""} placement="right" followCursor>
                            <ListItem
                                button
                                onClick={() => handleItemClick(item)}
                                component={item.path ? Link : undefined}
                                to={item.path || ''}
                                className={`side-nav-list-item ${!isCollapsed ? 'expanded' : ''} ${isActive(item.path) ? 'active' : ''} ${openSubmenu === item.label ? 'active' : ''}`}
                                onMouseEnter={() => isCollapsed && item.submenu && toggleSubmenu(item.label)}
                            >
                                <ListItemIcon
                                    className={`side-nav-icon ${isActive(item.path) ? 'active' : ''} ${openSubmenu === item.label ? 'active' : ''}`}
                                >
                                    {item.icon}
                                </ListItemIcon>
                                {!isCollapsed && (
                                    <ListItemText 
                                        primary={item.label} 
                                        className="side-nav-text"
                                    />
                                )}
                                {!isCollapsed && item.submenu && (
                                    <Box sx={{ ml: 'auto' }}>
                                        {openSubmenu === item.label ? <ExpandLess /> : <ExpandMore />}
                                    </Box>
                                )}
                            </ListItem>
                        </Tooltip>

                        {/* Desktop Submenu (expanded state) */}
                        {!isCollapsed && item.submenu && (
                            <Collapse in={openSubmenu === item.label} timeout="auto" unmountOnExit>
                                <List component="div" disablePadding sx={{ width: '100%' }}>
                                    {item.submenu.map((subItem) => (
                                        <ListItem
                                            button
                                            component={Link}
                                            to={subItem.path}
                                            key={subItem.label}
                                            className={`side-nav-submenu-item ${isActive(subItem.path) ? 'active' : ''}`}
                                        >
                                            <ListItemIcon 
                                                className={`side-nav-submenu-icon ${isActive(subItem.path) ? 'active' : ''}`}
                                            >
                                                {subItem.icon}
                                            </ListItemIcon>
                                            <ListItemText 
                                                primary={subItem.label} 
                                                primaryTypographyProps={{ 
                                                    fontSize: '0.875rem',
                                                    whiteSpace: 'nowrap',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis'
                                                }}
                                            />
                                        </ListItem>
                                    ))}
                                </List>
                            </Collapse>
                        )}

                        {/* Mobile Submenu (collapsed state) */}
                        {isCollapsed && item.submenu && (
                            <Paper
                                className="collapsed-submenu"
                                style={{ display: openSubmenu === item.label ? 'block' : 'none' }}
                                onMouseEnter={() => toggleSubmenu(item.label)}
                                onMouseLeave={() => toggleSubmenu(null)}
                            >
                                <List dense sx={{ py: 0 }}>
                                    {item.submenu.map((subItem) => (
                                        <ListItem
                                            button
                                            component={Link}
                                            to={subItem.path}
                                            key={subItem.label}
                                            className={`collapsed-submenu-item ${isActive(subItem.path) ? 'active' : ''}`}
                                        >
                                            <ListItemIcon 
                                                className={`collapsed-submenu-icon ${isActive(subItem.path) ? 'active' : ''}`}
                                            >
                                                {subItem.icon}
                                            </ListItemIcon>
                                            <ListItemText 
                                                primary={subItem.label} 
                                                primaryTypographyProps={{ 
                                                    fontSize: '0.875rem',
                                                    whiteSpace: 'nowrap',
                                                    lineHeight: '1.5'
                                                }}
                                            />
                                        </ListItem>
                                    ))}
                                </List>
                            </Paper>
                        )}
                    </div>
                ))}
            </List>
        </Box>
    );
}

export default SideNavBar;