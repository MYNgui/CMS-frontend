import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Tabs,
  Tab,
  Card,
  CardContent,
  Grid,
  Divider,
} from '@mui/material';
import { Edit, Close } from '@mui/icons-material';

function RFQDetailsPage({ goTo, selectedRFQFromMain }) {
  const [tab, setTab] = useState('items');

  if (!selectedRFQFromMain) return null;

  return (
    <Box height="100%" display="flex" flexDirection="column">
      <Box
        position="sticky"
        top={0}
        zIndex={2}
        bgcolor="background.paper"
        borderBottom="1px solid"
        borderColor="divider"
      >
        <Box p={2} display="flex" justifyContent="space-between">
          <Box>
            <Typography variant="h6" fontWeight="bold">
              {selectedRFQFromMain.rfqCode}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Request For Quotation
            </Typography>
          </Box>

          <Box>
            <Button
              startIcon={<Edit />}
              onClick={() =>
                goTo('form', selectedRFQFromMain, 'detail')
              }
            >
              Edit
            </Button>
            <Button onClick={() => goTo('main')}>
              <Close />
            </Button>
          </Box>
        </Box>

        <Divider />

        <Tabs
          value={tab}
          onChange={(e, v) => setTab(v)}
          sx={{ px: 2 }}
        >
          <Tab value="items" label="Items" />
          <Tab value="suppliers" label="Suppliers" />
        </Tabs>
      </Box>

      <Box p={3} flex={1} overflow="auto">
        {tab === 'items' &&
          selectedRFQFromMain.items.map((item) => (
            <Card key={item.rfqDetailCode} sx={{ mb: 2 }}>
              <CardContent>
                <Typography fontWeight="bold">
                  {item.itemCode}
                </Typography>

                <Grid container spacing={2} mt={1}>
                  <Grid item xs={6} sm={3}>
                    <Typography variant="caption">Qty</Typography>
                    <Typography>{item.requestedQty}</Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          ))}
      </Box>
    </Box>
  );
}

export default RFQDetailsPage;
