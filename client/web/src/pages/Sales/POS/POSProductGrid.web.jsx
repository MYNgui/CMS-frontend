import React from 'react';
import {
  Grid, Card, CardContent, Typography,
  Box, Skeleton, Button, CardActions
} from '@mui/material';
import UploadPreviewImage from '../../Common/UploadPreviewImage.web';

export default function POSProductGrid({ loading, products, onAdd }) {
  if (loading) {
    return (
      <Grid container spacing={2}>
        {Array.from({ length: 8 }).map((_, i) => (
          <Grid key={i} item xs={6} md={4} lg={3}>
            <Skeleton variant="rectangular" width="100%" height={200} />
            <Skeleton />
            <Skeleton width="60%" />
          </Grid>
        ))}
      </Grid>
    );
  }

  return (
    <Grid container spacing={2}>
      {products.map((p) => (
        <Grid key={p.id ?? p.itemId} item xs={6} md={4} lg={3}>
          <Card
            sx={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            {/* Product Image */}
            <Box sx={{ p: 1, display: 'flex', justifyContent: 'center' }}>
              <UploadPreviewImage
                frameWidth="200px"
                frameHeight="200px"
                recordId={`pos-thumb-${p.id ?? p.itemId}`}
                viewMode
                imagePath={p.itemImage}
              />
            </Box>

            {/* Product Info */}
            <CardContent sx={{ flexGrow: 1 }}>
              <Typography variant="subtitle2" noWrap title={p.itemName}>
                {p.itemName}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                SKU: {p.sku ?? '-'}
              </Typography>
              <Typography variant="subtitle1" sx={{ mt: 0.5 }}>
                RM {Number(p.sellingPrice || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </Typography>
            </CardContent>

            {/* Add to Cart button */}
            <CardActions sx={{ justifyContent: 'center', pb: 2 }}>
              <Button
                variant="contained"
                size="small"
                onClick={() => onAdd(p)}
              >
                Add to Cart
              </Button>
            </CardActions>
          </Card>
        </Grid>
      ))}

      {/* Empty state */}
      {products.length === 0 && (
        <Grid item xs={12}>
          <Box p={3} textAlign="center" color="text.secondary">
            <Typography>No items found.</Typography>
            <Typography variant="caption">
              Try another keyword or scan a code.
            </Typography>
          </Box>
        </Grid>
      )}
    </Grid>
  );
}
