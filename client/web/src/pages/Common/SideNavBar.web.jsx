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
    ExpandMore,
    CatchingPokemon
} from '@mui/icons-material';
import { web } from '../../constants';
import '../../css/Common/SideNavBar.web.styles.css';

function SideNavBar({ isCollapsed, toggleSubmenu, handleToggle, openSubmenu, menuItems }) {
    const location = useLocation();
    const { SIDE_BAR_COLLAPSED_WIDTH, SIDE_BAR_EXPANDED_WIDTH } = web.sidebarConfig;

    const isActive = (path) => location.pathname === path;
    const isSubmenuActive = (submenu = []) => submenu.some(sub => isActive(sub.path));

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
            <Toolbar className={`side-nav-toolbar ${!isCollapsed ? 'expanded' : ''}`}>
                {!isCollapsed && (
                    <Box display="flex" alignItems="center" gap={2}>
                        <CatchingPokemon fontSize="medium" />
                        <Typography variant="h6" noWrap fontWeight="bold">Poko</Typography>
                    </Box>
                )}
                <IconButton onClick={handleToggle} sx={{ color: '#fff' }}>
                    {isCollapsed ? <Menu /> : <ChevronLeft />}
                </IconButton>
            </Toolbar>

            <List className="side-nav-list">
                {menuItems.map((item) => {
                    const isItemActive = isActive(item.path);
                    const submenuHasActive = isSubmenuActive(item.submenu);
                    const expanded = openSubmenu === item.label;

                    const listItemClasses = [
                        'side-nav-list-item',
                        !isCollapsed ? 'expanded' : '',
                        item.submenu ? 'has-submenu' : '',
                        isItemActive || submenuHasActive || expanded ? 'active' : '',
                        item.submenu && submenuHasActive && isCollapsed ? 'submenu-active collapsed' : ''
                    ].join(' ');

                    return (
                        <div key={item.label} style={{ position: 'relative', width: '100%' }}
                            onMouseLeave={() => isCollapsed && toggleSubmenu(null)}
                        >
                            <Tooltip title={isCollapsed ? item.label : ""} placement="right" followCursor>
                                <ListItem
                                    button
                                    onClick={() => handleItemClick(item)}
                                    component={item.path ? Link : undefined}
                                    to={item.path || ''}
                                    className={listItemClasses}
                                    onMouseEnter={() => isCollapsed && item.submenu && toggleSubmenu(item.label)}
                                >
                                    <ListItemIcon className="side-nav-icon">
                                        {React.cloneElement(item.icon, {
                                            style: {
                                                color: (isItemActive || submenuHasActive) ? '#56a6f5' : '#aaaaaa'
                                            }
                                        })}
                                    </ListItemIcon>

                                    {!isCollapsed && (
                                        <ListItemText
                                            primary={item.label}
                                            className="side-nav-text"
                                            style={{ color: (isItemActive || submenuHasActive) ? '#56a6f5' : '#aaaaaa' }}
                                            primaryTypographyProps={{ fontWeight: 'bold' }}
                                        />
                                    )}

                                    {!isCollapsed && item.submenu && (
                                        <Box sx={{ ml: 'auto' }}>
                                            {expanded ? <ExpandLess style={{color : (isItemActive || submenuHasActive) ? '#56a6f5' : '#aaaaaa'}} /> : <ExpandMore style={{color : (isItemActive || submenuHasActive) ? '#56a6f5' : '#aaaaaa'}}/>}
                                        </Box>
                                    )}
                                </ListItem>
                            </Tooltip>

                            {!isCollapsed && item.submenu && (
                                <Collapse in={expanded} timeout="auto" unmountOnExit>
                                    <List component="div" disablePadding sx={{ width: '100%' }}>
                                        {item.submenu.map((subItem) => (
                                            <ListItem
                                                button
                                                component={Link}
                                                to={subItem.path}
                                                key={subItem.label}
                                                className={`side-nav-submenu-item ${isActive(subItem.path) ? 'active' : ''}`}
                                            >
                                                <ListItemText
                                                    primary={subItem.label}
                                                    primaryTypographyProps={{
                                                        fontSize: '0.875rem',
                                                        whiteSpace: 'nowrap',
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        fontWeight:"bold",
                                                    }}
                                                />
                                            </ListItem>
                                        ))}
                                    </List>
                                </Collapse>
                            )}

                            {isCollapsed && item.submenu && (
                                <Paper
                                    className="collapsed-submenu"
                                    style={{ display: expanded ? 'block' : 'none' }}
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
                                                <ListItemText
                                                    primary={subItem.label}
                                                    primaryTypographyProps={{
                                                        fontSize: '0.875rem',
                                                        whiteSpace: 'nowrap',
                                                        lineHeight: '1.5',
                                                        fontWeight: "bold",
                                                    }}
                                                />
                                            </ListItem>
                                        ))}
                                    </List>
                                </Paper>
                            )}
                        </div>
                    );
                })}
            </List>
        </Box>
    );
}

export default SideNavBar;
