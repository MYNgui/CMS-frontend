import React, { useState, useMemo } from 'react';
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  Checkbox,
  CircularProgress,
  Button,
  InputBase,
  Divider,
  IconButton,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';

function ListSideBar({
  title = 'List',
  items = [],
  selectedItem,
  selectedCodes = [],
  onItemToggle,
  onItemClick,
  onNew,
  getItemLabel = (item) => item.name || '',
  getItemIcon,
  getItemCode,
  totalCount,
  loading = false,
}) {
  if (typeof getItemCode !== 'function') {
    throw new Error('ListSideBar: getItemCode is required and must be a function');
  }

  const [search, setSearch] = useState('');

  const filteredItems = useMemo(() => {
    return items.filter((item) =>
      getItemLabel(item).toLowerCase().includes(search.toLowerCase())
    );
  }, [items, search, getItemLabel]);

  return (
    <Box display="flex" flexDirection="column" height="100%" width="100%" borderRight="2px solid #e0e0e0">
      {/* Header */}
      <Box px={2} py={1.5} bgcolor="#f4f6f8" borderBottom="1px solid #ddd">
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
          <Typography variant="subtitle1" fontWeight="bold">
            {title}
          </Typography>
          {onNew && (
            <Button variant="contained" size="small" startIcon={<AddIcon />} onClick={onNew}>
              New
            </Button>
          )}
        </Box>
        {/* Search Filter */}
        <Box display="flex" alignItems="center" bgcolor="white" borderRadius={1} border="1px solid #ccc" px={1}>
          <SearchIcon fontSize="small" color="action" />
          <InputBase
            placeholder="Search..."
            fullWidth
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ ml: 1, fontSize: '0.875rem' }}
          />
        </Box>
      </Box>

      {/* List Content */}
      <Box flex={1} overflow="auto">
        {loading ? (
          <Box display="flex" justifyContent="center" alignItems="center" height="100%">
            <CircularProgress size={24} />
          </Box>
        ) : (
          <List dense disablePadding>
            {filteredItems.map((item) => {
              const code = getItemCode(item);
              const isSelected = selectedCodes?.includes(code);
              const isActive = selectedItem && getItemCode(selectedItem) === code;

              return (
                <ListItem
                  key={code}
                  disableGutters
                  onClick={() => onItemClick?.(item)}
                  sx={{
                    px: 2,
                    py: 1,
                    borderBottom: '1px solid #eee',
                    backgroundColor: isSelected || isActive ? '#edf4ff' : 'transparent',
                    '&:hover': { backgroundColor: '#f5faff' },
                    cursor: 'pointer',
                    transition: 'background-color 0.2s ease',
                  }}
                >
                  <Checkbox
                    edge="start"
                    size="small"
                    checked={isSelected}
                    onClick={(e) => {
                      e.stopPropagation();
                      onItemToggle?.(item);
                    }}
                    tabIndex={-1}
                    disableRipple
                  />
                  {getItemIcon && <Box sx={{ ml: 1, mr: 1 }}>{getItemIcon(item)}</Box>}
                  <ListItemText
                    primary={
                      <Typography variant="body2" noWrap color="textPrimary">
                        {getItemLabel(item)}
                      </Typography>
                    }
                  />
                </ListItem>
              );
            })}
          </List>
        )}
      </Box>

      {/* Footer */}
      <Box px={2} py={1.2} borderTop="1px solid #ddd" bgcolor="#f8f9fa">
        <Typography variant="caption" color="text.secondary">
          Selected {selectedCodes?.length} of {filteredItems.length} shown
        </Typography>
      </Box>
    </Box>
  );
}

export default ListSideBar;
