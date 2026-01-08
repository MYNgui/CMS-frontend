import React from 'react';
import {
  Box,
  IconButton,
  TextField,
  Typography,
  Tooltip,
  Divider,
  Button,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import CleaningServicesIcon from '@mui/icons-material/CleaningServices';
import ShoppingCartCheckoutIcon from '@mui/icons-material/ShoppingCartCheckout';

export default function POSCartPanel({ items, totals, onQuantityChange, onRemove, onClear, onCheckout }) {
  const totalItems = items.length;
  const totalQuantity = items.reduce((sum, it) => sum + (it.quantity || 0), 0);

  return (
    <Box
      display="flex"
      flexDirection="column"
      height="100%"
      sx={{ overflow: 'hidden' }}
    >
      {/* Header */}
      <Box
        display="flex"
        alignItems="center"
        justifyContent="space-between"
        p={1.5}
        borderBottom="1px solid"
        borderColor="divider"
      >
        <Typography variant="h6" fontWeight={600}>
          Cart
        </Typography>
        <Tooltip title="Clear cart">
          <span>
            <IconButton
              size="small"
              onClick={onClear}
              disabled={items.length === 0}
            >
              <CleaningServicesIcon />
            </IconButton>
          </span>
        </Tooltip>
      </Box>

      {/* Cart Items List */}
      <Box
        flex={1}
        overflow="auto"
        px={1.5}
        py={1}
        display="flex"
        flexDirection="column"
        gap={1}
      >
        {items.length === 0 ? (
          <Typography
            variant="body2"
            color="text.secondary"
            textAlign="center"
            sx={{ mt: 5 }}
          >
            Your cart is empty.
          </Typography>
        ) : (
          items.map((it, idx) => (
            <React.Fragment key={it.itemId}>
              <Box
                display="flex"
                flexDirection="column"
                alignItems="stretch"
                py={0.5}
              >
                {/* Item Name */}
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Typography variant="subtitle2">{it.itemName}</Typography>
                  <IconButton
                    edge="end"
                    size="small"
                    onClick={() => onRemove(it.itemId)}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Box>

                {/* SKU */}
                <Typography variant="caption" color="text.secondary">
                  SKU: {it.sku ?? '-'}
                </Typography>

                {/* Price × Quantity = Subtotal */}
                <Box
                  display="flex"
                  alignItems="center"
                  justifyContent="space-between"
                  mt={0.5}
                >
                  <Typography variant="body2" sx={{ width: 100 }}>
                    RM {it.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </Typography>

                  <Box display="flex" alignItems="center" sx={{ flex: 1, justifyContent: 'center' }}>
                    <Typography variant="body2">×</Typography>
                    <TextField
                      value={it.quantity}
                      onChange={(e) => onQuantityChange(it.itemId, Number(e.target.value || 1))}
                      type="number"
                      size="small"
                      inputProps={{ min: 1, style: { textAlign: 'center' } }}
                      sx={{ width: 60, mx: 1 }}
                    />
                  </Box>

                  <Typography
                    variant="body2"
                    fontWeight={600}
                    sx={{ width: 120, textAlign: 'right' }}
                  >
                    = RM {(it.quantity * it.price).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </Typography>
                </Box>
              </Box>

              {idx < items.length - 1 && <Divider />}
            </React.Fragment>
          ))
        )}
      </Box>

      {/* Footer (Totals & Checkout) */}
      <Box
        borderTop="1px solid"
        borderColor="divider"
        p={2}
        bgcolor="background.paper"
        sx={{
          position: 'sticky',
          bottom: 0,
        }}
      >
        {/* Cart Summary */}
        <Box display="flex" justifyContent="space-between" mb={0.5}>
          <Typography variant="body2" color="text.secondary">
            Total Items:
          </Typography>
          <Typography variant="body2">{totalItems}</Typography>
        </Box>
        <Box display="flex" justifyContent="space-between" mb={0.5}>
          <Typography variant="body2" color="text.secondary">
            Total Quantity:
          </Typography>
          <Typography variant="body2">{totalQuantity}</Typography>
        </Box>

        {/* Totals */}
        <Box display="flex" justifyContent="space-between" mt={1}>
          <Typography variant="subtitle1">Subtotal:</Typography>
          <Typography variant="subtitle1" fontWeight={500}>
            RM {totals.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </Typography>
        </Box>
        <Box display="flex" justifyContent="space-between">
          <Typography variant="h6" fontWeight="bold">
            Grand Total:
          </Typography>
          <Typography variant="h6" fontWeight="bold">
            RM {totals.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
