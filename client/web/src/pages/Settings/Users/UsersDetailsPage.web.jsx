import React, { useEffect, useState, useRef } from 'react';
import {
  Box, Typography, Button, IconButton, useTheme,
  Grid, Paper, Skeleton, Menu, MenuItem
} from '@mui/material';
import { Apartment, ArrowDropDown, Close, Edit, HistoryToggleOff, Mail, People } from '@mui/icons-material';
import InboxIcon from '@mui/icons-material/MoveToInbox';
import ListSideBar from '../../Common/ListSideBar.web';
import { useNotifyBar } from '../../Common/NotifyBarContext.web';
import StatusChip from '../../Common/StatusChip.web';
import AvatarUploadPreview from '../../Common/AvatarUploadPreview.web';

// For Display Time
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
dayjs.extend(relativeTime);

function ItemsDetailsPage({ goTo, selectedItemFromMain, setSelectedItemFromMain }) {
  const [items, setItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedCodes, setSelectedCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const scrollContainerRef = useRef(null);
  const theme = useTheme();
  const { showNotifyBar } = useNotifyBar();

  useEffect(() => {
    fetchItems();
  }, []);

  useEffect(() => {
    if (selectedItemFromMain) {
      const item = items.find(u => u.username === selectedItemFromMain?.username);
      setSelectedItem(item);
    }
  }, [items]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    const handleScroll = () => setScrolled(container.scrollTop > 0);
    container?.addEventListener('scroll', handleScroll);
    return () => container?.removeEventListener('scroll', handleScroll);
  }, []);

  const fetchItems = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_CMS_BACKEND_URL}/api/users/getAllUsers`);
      const data = await res.json();
      setItems(data);
    } catch (err) {
      showNotifyBar('Failed to fetch users.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleItemClick = (item) => {
    setSelectedItem(item);
    setSelectedItemFromMain(item);
  };

  const renderSkeleton = () => (
    <Box p={3}>
      <Skeleton variant="text" width="40%" height={40} />
      <Box mt={3}><Skeleton variant="rectangular" width="100%" height={300} /></Box>
    </Box>
  );

  const getLastLoginDisplay = (lastLogin) => {
    if (!lastLogin) return '-';
    const now = new Date();
    const last = new Date(lastLogin);
    const hoursDiff = Math.abs(now - last) / 36e5;
  
    return hoursDiff < 24
      ? dayjs(last).fromNow() // e.g. "3 hours ago"
      : dayjs(last).format('DD MMM YYYY, h:mm A'); // e.g. "09 Jul 2025, 7:42 PM"
  };

  return (
    <Box display="flex" height="100%">
      {/* Sidebar */}
      <Box width={300}>
        <ListSideBar
          title="Users"
          items={items}
          selectedItem={selectedItem}
          selectedCodes={selectedCodes}
          onNew={() => goTo('form', null, 'detail')}
          onItemToggle={(item) =>
            setSelectedCodes(prev =>
              prev.includes(item.username) ? prev.filter(u => u !== item.username) : [...prev, item.username]
            )
          }
          onItemClick={handleItemClick}
          getItemCode={(item) => item.username}
          getItemLabel={(item) => item.name}
          totalCount={items.length}
          loading={loading}
        />
      </Box>

      {/* Main Content */}
      <Box flexGrow={1} overflow="auto" ref={scrollContainerRef}>
        {!selectedItem ? (
          loading ? renderSkeleton() : (
            <Box display="flex" justifyContent="center" alignItems="center" height="100%">
              <Box textAlign="center">
                <InboxIcon sx={{ fontSize: 80, color: 'text.disabled' }} />
                <Typography variant="h6" mt={2}>No User selected</Typography>
                <Typography variant="body2" color="text.secondary">Choose from the left to begin.</Typography>
              </Box>
            </Box>
          )
        ) : (
          <>
            {/* Header */}
            <Box
              position="sticky"
              top={0}
              zIndex={3}
              sx={{
                background: 'linear-gradient(to bottom, #fff, #f8f8f8)',
                boxShadow: scrolled ? theme.shadows[3] : 'none',
                borderBottom: '1px solid #ddd',
              }}
            >
              <Box display="flex" justifyContent="space-between" alignItems="center" p={2}>
                <Typography variant="h5">
                    {/* {selectedItem.name} */}
                </Typography>
                <Box display="flex" alignItems="center" gap={1}>
                  <Button variant="outlined" size="small" startIcon={<Edit />} onClick={() => goTo('form', selectedItem, 'detail')}>Edit</Button>
                  <IconButton onClick={() => goTo('main', null)} size="small"><Close /></IconButton>
                </Box>
              </Box>
            </Box>

            {/* Body */}
            <Box p={3}>
                {/* Profile Picture */}
                <Paper elevation={2} sx={{ p: 3, position: 'relative' }}>
                    {/* Top Right StatusChip */}
                    <Box position="absolute" top={16} right={16}>
                      <StatusChip status={selectedItem.statusDetails} size="medium" />
                    </Box>

                    <Box display="flex" flexDirection="row" columnGap={10}>
                        <AvatarUploadPreview
                            frameSize={250}
                            iconSize={250}
                            recordId={'avatar-' + selectedItem.id}
                            viewMode
                            imagePath={selectedItem.profilePicture}
                        />
                        <Box display="flex" flexDirection="column" justifyContent="space-between">
                          {/* Basic Info. */}
                          <Box>
                            <Typography variant="h5" gutterBottom>{selectedItem.name}</Typography>
                            <Typography fontWeight="bold" color="textSecondary">{selectedItem.username}</Typography>
                          </Box>

                          {/* User Details Info. */}
                          <Box display="flex" flexDirection="row" columnGap={15}>
                            <Box display="flex" flexDirection="column" rowGap={5}>
                              <Box>
                                <Box display="flex" flexDirection="row" columnGap={1}>
                                  <Apartment color="action" />
                                  <Typography color="textSecondary">Company</Typography>
                                </Box>
                                <Box display="flex" flexDirection="row">
                                  <Typography>{selectedItem.companyCode}</Typography>
                                </Box>
                              </Box>

                              <Box>
                                <Box display="flex" flexDirection="row" columnGap={1}>
                                  <Mail color="action" />
                                  <Typography color="textSecondary">Email</Typography>
                                </Box>
                                <Box display="flex" flexDirection="row">
                                  <Typography>{selectedItem.email}</Typography>
                                </Box>
                              </Box>
                            </Box>

                            <Box display="flex" flexDirection="column" rowGap={5}>
                              <Box>
                                <Box display="flex" flexDirection="row" columnGap={1}>
                                  <People color="action" />
                                  <Typography color="textSecondary">Role</Typography>
                                </Box>
                                <Box display="flex" flexDirection="row">
                                  <Typography>{selectedItem.roleName}</Typography>
                                </Box>
                              </Box>

                              <Box>
                                <Box display="flex" flexDirection="row" columnGap={1}>
                                  <HistoryToggleOff color="action" />
                                  <Typography color="textSecondary">Last Login Time</Typography>
                                </Box>
                                <Box display="flex" flexDirection="row">
                                  <Typography>{getLastLoginDisplay(selectedItem.lastLogin)}</Typography>
                                </Box>
                              </Box>
                            </Box>
                          </Box>
                        </Box>
                    </Box>
                </Paper>
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
}

export default ItemsDetailsPage;
