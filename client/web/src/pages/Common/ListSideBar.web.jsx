import React from 'react';
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  Checkbox,
  CircularProgress,
  Button,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';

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
  getItemCode, // Required prop
  totalCount,
  loading = false,
}) {
  if (typeof getItemCode !== 'function') {
    throw new Error('ListSideBar: getItemCode is required and must be a function');
  }

  return (
    <Box
      display="flex"
      flexDirection="column"
      height="100%"
      borderRight="2px solid #e0e0e0"
    >
      {/* Header */}
      <Box
        display="flex"
        alignItems="center"
        justifyContent="space-between"
        px={2}
        py={1.5}
        borderBottom="1px solid #e0e0e0"
        backgroundColor="#f8f7f7"
      >
        <Typography variant="subtitle1" fontWeight="bold">
          {title}
        </Typography>
        {onNew && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            size="small"
            onClick={onNew}
          >
            New
          </Button>
        )}
      </Box>

      {/* List Content */}
      <Box flex={1} overflow="auto">
        {loading ? (
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            height="100%"
            py={4}
          >
            <CircularProgress size={24} />
          </Box>
        ) : (
          <List dense disablePadding>
            {items.map((item) => {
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
                    py: 0.8,
                    borderBottom: '1px solid #e0e0e0',
                    cursor: 'pointer',
                    backgroundColor: isSelected || isActive ? '#e3f2fd' : 'transparent',
                    '&:hover': {
                      backgroundColor: isSelected ? '#d0e7fc' : '#f7f7fe',
                    },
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
                  {getItemIcon && (
                    <Box sx={{ ml: 1, mr: 1 }}>{getItemIcon(item)}</Box>
                  )}
                  <ListItemText
                    primary={
                      <Typography variant="body2" color="primary" noWrap>
                        {getItemLabel(item)}
                      </Typography>
                    }
                    sx={{ cursor: 'pointer' }}
                  />
                </ListItem>
              );
            })}
          </List>
        )}
      </Box>

      {/* Footer */}
      <Box
        px={2}
        py={1}
        borderTop="1px solid #e0e0e0"
        fontSize="0.875rem"
        color="text.secondary"
      >
        Total Count:{' '}
        <Typography component="span" color="primary">
          {totalCount}
        </Typography>
      </Box>
    </Box>
  );
}

export default ListSideBar;
