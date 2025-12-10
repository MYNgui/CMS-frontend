import React, { useState, useEffect, useRef } from "react";
import { Grid, Card, CardContent, Typography, CardMedia, Button, Box } from "@mui/material";
import axios from "axios";
import CustomMap from '../Common/Map.web';
import CustomDialog from '../Common/NotificationDialog.web';
import ManageFloorSubForm from './ManageFloorSubForm.web';

function ManageFloorMainForm({ navigateToWarehouse, navigateToCanvas }) {
  const [warehouses, setWarehouses] = useState([]);
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);
  const [floors, setFloors] = useState([]);
  const [currentFloor, setCurrentFloor] = useState(null);
  const dialogRef = useRef();
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Fetch warehouses on component mount
  useEffect(() => {
    const fetchWarehouses = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_CMS_BACKEND_URL}/crud/warehouses/getWarehouses`);
        setWarehouses(response.data);
      } catch (error) {
        console.error("Failed to fetch warehouses:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchWarehouses();
  }, []);

  const showDialog = (message, options) => {
    let buttonOptions = [];
    options.forEach(option => {
      buttonOptions.push(
        {
          text: option.buttonText,
          onClick: option.onClick,
          className: option.buttonClassName,
        }
      );
    });

    dialogRef.current.open(message, buttonOptions);
  };

  const handleFormOpen = (floor = null) => {
    setCurrentFloor(floor);
    setIsFormOpen(true);
  };

  const handleFormClose = (event, reason) => {
    // Prevent dialog from closing on backdrop click or Escape key press
    if (reason === "backdropClick" || reason === "escapeKeyDown") {
      return;
    }

    setCurrentFloor(null);
    setIsFormOpen(false);
  };

  const fetchFloors = async (warehouse) => {
    setLoading(true);

    try {
      const response = await axios.get(
        `${import.meta.env.VITE_CMS_BACKEND_URL}/crud/floors/getFloors/${warehouse.warehouseCode}`
      );
      setFloors(response.data);
    } catch (error) {
      console.error("Failed to fetch floors:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch floors for the selected warehouse
  const handleWarehouseSelect = async (warehouse) => {
    setSelectedWarehouse(warehouse);
    
    fetchFloors(warehouse);
  };

  if (loading) {
    return <Typography variant="h6">Loading...</Typography>;
  }

  // If no warehouses exist, show the "Manage Warehouse" button
  if (!selectedWarehouse && warehouses.length === 0) {
    return (
      <div style={{ textAlign: "center", marginTop: "20px" }}>
        <Typography variant="h6" gutterBottom>
          No warehouses available.
        </Typography>
        <Button variant="contained" color="primary" onClick={navigateToWarehouse}>
          Manage Warehouses
        </Button>
      </div>
    );
  }

  return (
    <div>
      {/* Custom Dialog */}
      <CustomDialog ref={dialogRef} />

      {/* If no warehouse is selected, show warehouse selection */}
      {!selectedWarehouse ? (
        <div>
          <Box p={3}>
            <Typography variant="h5" gutterBottom>
              Select a Warehouse
            </Typography>
            <Grid container spacing={2}>
              {warehouses.map((warehouse) => (
                <Grid item xs={12} sm={6} md={4} key={warehouse.id} style={{width: '30%'}}>
                  <Card
                    elevation={3}
                    style={{
                      borderRadius: "12px",
                      overflow: "hidden",
                      cursor: "pointer",
                    }}
                    onClick={() => handleWarehouseSelect(warehouse)}
                  >
                    <CardContent>
                      <Typography variant="h6">{warehouse.warehouseCode}</Typography>
                      <CustomMap
                        disabled
                        mapSize={{
                          height: '300px',
                          width:'300px'
                        }}
                        //defaultLocation={[warehouse.latitude, warehouse.longitude]}
                        locationData={warehouse}
                        // onMarkerSelected={(loc) => {
                        //   console.log(loc);
                        //   setSelectedLocation([loc.latitude, loc.longitude]);
                        //   handleMarkerClick(loc.id);
                        // }}
                        selectedLocation={[warehouse.latitude, warehouse.longitude]}
                      />
                      <Typography variant="body2" color="textSecondary">
                        Location: {warehouse.warehouseName}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        </div>
      ) : (
        // If a warehouse is selected, show its floors
        <div>
          <ManageFloorSubForm
            warehouseCode={selectedWarehouse.warehouseCode}
            open={isFormOpen}
            onClose={handleFormClose}
            onSuccess={
              (action) => {
                let displayMessage = '';
                if(action === 'C') {
                  displayMessage = 'Floor created successfully!';
                }
                else if(action === 'U') {
                  displayMessage = 'Floor updated successfully!';
                }
                
                showDialog(displayMessage, 
                  [
                    {
                      buttonText: 'OK',
                      onClick: () => 
                        {
                          fetchFloors(selectedWarehouse);
                        },
                      buttonClassName: 'dialog-confirm'
                    },
                  ]
                );
              }
            }
            floor={currentFloor}
          />

          <Button
            variant="outlined"
            onClick={() => setSelectedWarehouse(null)}
            style={{ marginBottom: "16px" }}
          >
            Back
          </Button>
          <Typography variant="h5" gutterBottom>
            Floors in {selectedWarehouse.warehouseName}
          </Typography>
          <Grid container spacing={2}>
            {floors.map((floor) => (
              <Grid item xs={12} sm={6} md={4} key={floor.id} style={{width: '30%'}}>
                <Card elevation={3} style={{ borderRadius: "12px", overflow: "hidden", cursor: "pointer" }} 
                  onClick={() => {
                    handleFormOpen(floor);
                  }}
                >
                  <CardContent>
                    <Typography variant="h4">{floor.floorCode}</Typography>
                    <Typography variant="h5">Level: {floor.floorLevelCode}</Typography>
                    <Typography variant="h6">Description: {floor.floorLevelDescription}</Typography>
                    <Typography variant="body2">
                      Dimension: {floor.dimension}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
            <Grid item xs={12} sm={6} md={4}>
              <Card
                elevation={3}
                style={{
                  borderRadius: "12px",
                  overflow: "hidden",
                  backgroundColor: "#f5f5f5",
                  cursor: "pointer",
                }}
                onClick={navigateToCanvas}
              >
                <CardContent style={{ textAlign: "center" }}>
                  <Button variant="contained" onClick={() => {handleFormOpen();}}>
                    Add Floor
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </div>
      )}
    </div>
  );
}

export default ManageFloorMainForm;
