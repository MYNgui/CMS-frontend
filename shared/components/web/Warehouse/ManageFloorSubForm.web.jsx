import React, { useState, useEffect, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import {
  Button,
  Stack,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions,
  Divider,
  Chip,
} from "@mui/material";
import { Formik, Form, Field } from 'formik';
import * as yup from 'yup';
import axios from 'axios';
import CustomDialog from '../Common/NotificationDialog.web';

// Validation schema
const floorValidationSchema = yup.object({
    floorCode: yup.string().required('Floor Code is required'),
    floorLevelCode: yup.string().required('Floor Level Code is required'),
    //floorLevelDescription: yup.string().required('Floor Level Description is required'),
    dimension: yup.string().required('Dimension is required'),
});

const DraggableShelf = ({
  shelf,
  onPositionChange,
  setControlsEnabled,
  gridSize,
  shelves,
  onSelect,
  isSelected,
  onRotationChange,
  onHeightChange,
}) => {
  const meshRef = useRef();
  const [isDragging, setIsDragging] = useState(false);

  const getShelfDimensions = (shelf) => {
    switch (shelf.type) {
      case "square":
        return { width: 4, depth: 4 };
      case "rectangle":
        return { width: 6, depth: 3 };
      case "triangle":
        return { width: 3, depth: 3 };
      case "cylinder":
        return { radius: 2 }; // Cylinder uses radius instead of width/depth
      default:
        return { width: 4, depth: 4 };
    }
  };

  const handlePointerDown = () => {
    setIsDragging(true);
    setControlsEnabled(false);
  };

  const handlePointerMove = (event) => {
    if (!isDragging || !meshRef.current) return;

    const [x, , z] = event.point.toArray();
    const clampedX = Math.min(
      gridSize / 2 - 1,
      Math.max(-gridSize / 2 + 1, Math.round(x))
    );
    const clampedZ = Math.min(
      gridSize / 2 - 1,
      Math.max(-gridSize / 2 + 1, Math.round(z))
    );

    const { width, depth, radius } = getShelfDimensions(shelf);

    const isColliding = shelves.some((s) => {
      if (s.id === shelf.id) return false;

      const { width: otherWidth, depth: otherDepth, radius: otherRadius } = getShelfDimensions(s);
      const otherX = s.position_x;
      const otherZ = s.position_z;

      if (shelf.type === "cylinder" || s.type === "cylinder") {
        const radiusA = shelf.type === "cylinder" ? radius : Math.max(width, depth) / 2;
        const radiusB = s.type === "cylinder" ? otherRadius : Math.max(otherWidth, otherDepth) / 2;

        const distance = Math.sqrt((clampedX - otherX) ** 2 + (clampedZ - otherZ) ** 2);
        return distance < radiusA + radiusB;
      }

      const isOverlappingX =
        clampedX + width / 2 > otherX - otherWidth / 2 &&
        clampedX - width / 2 < otherX + otherWidth / 2;

      const isOverlappingZ =
        clampedZ + depth / 2 > otherZ - otherDepth / 2 &&
        clampedZ - depth / 2 < otherZ + otherDepth / 2;

      return isOverlappingX && isOverlappingZ;
    });

    if (!isColliding) {
      meshRef.current.position.set(clampedX, 0, clampedZ);
      onPositionChange([clampedX, 0, clampedZ]);
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    setControlsEnabled(true);
  };

  return (
    <mesh
      ref={meshRef}
      position={[shelf.position_x, shelf.position_y, shelf.position_z]}
      rotation={[shelf.rotation_x, shelf.rotation_y, shelf.rotation_z]}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onClick={() => onSelect(shelf.id)}
    >
      {shelf.type === "square" && <boxGeometry args={[4, shelf.height, 4]} />}
      {shelf.type === "rectangle" && <boxGeometry args={[6, shelf.height, 3]} />}
      {shelf.type === "triangle" && <coneGeometry args={[3, shelf.height, 3]} />}
      {shelf.type === "cylinder" && (
        <cylinderGeometry args={[2, 2, shelf.height, 32]} />
      )}
      <meshStandardMaterial color={isSelected ? "blue" : shelf.color} />
    </mesh>
  );
};

function ManageFloorSubForm({ warehouseCode, open, onClose, onSuccess, floor, viewMode }) {
    const [origFloorCode, setOrigFloorCode] = useState([]);
    const [shelves, setShelves] = useState([]);
    const [deletedShelves, setDeletedShelves] = useState([]);
    const [color, setColor] = useState("#ff0000");
    const [shelfType, setShelfType] = useState("");
    const [shelfHeight, setShelfHeight] = useState(1); // New state for height
    const [gridSize, setGridSize] = useState(10); // Grid size retained
    const [shelfCount, setShelfCount] = useState(0);
    const [controlsEnabled, setControlsEnabled] = useState(true);
    const [selectedShelfId, setSelectedShelfId] = useState(null); // Shelf selection state
    const [shelfName, setShelfName] = useState(""); // New state for shelf name
    const initialValues = floor ||
    {
        floorCode: '',
        floorLevelCode: '',
        floorLevelDescription: '',
        dimension: '10x10',
        warehouseCode: warehouseCode ? warehouseCode : '',
        shelves: [],
    };

    const dialogSize = {
        height: "100vh", // Almost full height
        width: "95vw",  // Almost full width
        margin: 0, // No extra margin
    };

    const dialogRef = useRef();

    useEffect(() => {
        const fetchShelves = async () => {
            try {
              const response = await axios.get(`http://${import.meta.env.VITE_CMS_BACKEND_URL}:5000/crud/shelves/getShelvesByFloorCodeWarehouseCode/${warehouseCode}/${floor.floorCode}`);
              if(response.data != null && response.data.length > 0) {
                let allShelves = response.data;
                let floorShelves = [];

                let countShelf = 0;

                allShelves.forEach(async shelfitem => {
                    let shelfObj = {
                        id: countShelf,
                        shelfId: shelfitem.id,
                        shelfName: shelfitem.shelfName,
                        type: shelfitem.type,
                        color: shelfitem.color,
                        height: shelfitem.height,
                        position_x: shelfitem.position_x,
                        position_y: shelfitem.position_y,
                        position_z: shelfitem.position_z,
                        rotation_x: shelfitem.rotation_x,
                        rotation_y: shelfitem.rotation_y,
                        rotation_z: shelfitem.rotation_z,
                        floorCode: shelfitem.floorCode
                    }

                    floorShelves.push(shelfObj);

                    
                    countShelf++;
                });

                setShelfCount(countShelf);
                setShelves(floorShelves);
              }
            } catch (error) {
              console.error("Failed to fetch shelves:", error);
            }
        };
      
        if(floor) {
            fetchShelves();
            setOrigFloorCode(floor.floorCode);
            setGridSize(floor.dimension.split('x')[0]);
        }
    }, [floor]);

    const resetForm = () => {
        setShelves([]);
        setDeletedShelves([]);
        setShelfCount(0);
        setControlsEnabled(true);
        setSelectedShelfId(null);
        setGridSize(10);
    };

    const handleSubmit = async (values) => {
        try {

            let floorObj = {
                floorCode: values.floorCode,
                floorLevelCode: values.floorLevelCode,
                floorLevelDescription: values.floorLevelDescription,
                dimension: values.dimension,
                warehouseCode: values.warehouseCode,
            }

            let action = '';
            if (floor) {
              // Edit existing floor
              await axios.put(`http://${import.meta.env.VITE_CMS_BACKEND_URL}:5000/crud/floors/updateFloor/${floor.warehouseCode}/${origFloorCode}`, floorObj);
              action = 'U';
            } else {
              // Create new floor
              await axios.post(`http://${import.meta.env.VITE_CMS_BACKEND_URL}:5000/crud/floors/createFloor`, floorObj);
              action = 'C';
            }

            //Delete Shelves records
            if(deletedShelves.length > 0) {
                deletedShelves.forEach(deletedShelf => {
                    checkBeforeDelete(deletedShelf.shelfId);
                });
            }

            //Add or Edit if got Shelves records
            if (shelves.length > 0) {
                shelves.forEach(async shelfitem => {
                    let shelfObj = {
                        shelfCode: warehouseCode + '-' + values.floorCode + '-' + shelfitem.shelfName,
                        shelfName: shelfitem.shelfName,
                        type: shelfitem.type,
                        height: shelfitem.height,
                        position_x: shelfitem.position_x,
                        position_y: shelfitem.position_y,
                        position_z: shelfitem.position_z,
                        rotation_x: shelfitem.rotation_x,
                        rotation_y: shelfitem.rotation_y,
                        rotation_z: shelfitem.rotation_z,
                        warehouseCode: warehouseCode,
                        floorCode: values.floorCode
                    }
        
                    let shelfId = shelfitem.shelfId;
                    if (shelfId !== '') {
                      // Edit existing shelf
                      await axios.put(`http://${import.meta.env.VITE_CMS_BACKEND_URL}:5000/crud/shelves/updateShelf/${shelfId}`, shelfObj);
                    } else {
                      // Create new shelf
                      await axios.post(`http://${import.meta.env.VITE_CMS_BACKEND_URL}:5000/crud/shelves/createShelf`, shelfObj);
                    } 
                });
    
            }
        
            resetForm();
            onSuccess(action);
            onClose();
          } catch (error) {
            console.error('Error saving Floor:', error);
            alert('Failed to save the Floor. Please try again.');
          }
    };
      

    const addShelf = () => {
        if (!shelfName) {
            alert("Please enter a shelf name.");
            return;
        }

        let dupliFlag = false;
        //Check duplicate Shelf Name
        shelves.forEach(elm => {
            if(elm.shelfName.trim() === shelfName.trim()) {
                alert("Duplicated Shelf Name! Please use other Shelf Name!!!");
                dupliFlag = true;
            }
        });

        if(!dupliFlag) {
            const x = Math.floor(Math.random() * gridSize);
            const z = Math.floor(Math.random() * gridSize);

            setShelves((prev) => [
            ...prev,
            {
                id: shelfCount,
                shelfId: '',
                shelfName: shelfName, // Add the shelf name
                color,
                type: shelfType,
                height: shelfHeight, // Set height during creation
                position_x: x,
                position_y: 0,
                position_z: z,
                rotation_x: 0,
                rotation_y: 0,
                rotation_z: 0,
            },
            ]);
            setShelfName(""); // Clear the name field after adding
            setShelfCount((count) => count + 1);
        }
    };

    const deleteShelf = (id, shelfId) => {
        if(shelfId !== '') {
            setDeletedShelves((prev) => [
                ...prev,
                {
                    shelfId: shelfId
                },
            ]);
        }

        setShelves((prev) => {
        return prev.filter((shelf) => shelf.id !== id);
        });
        setControlsEnabled(true);
    };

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

    const checkBeforeDelete = async(id) => {
        try {
            await axios.delete(`http://${import.meta.env.VITE_CMS_BACKEND_URL}:5000/crud/shelves/deleteShelf/${id}`);
            showDialog('Shelf deleted successfully', 
              [
                {
                  buttonText: 'OK',
                  onClick: () => {

                  },
                  buttonClassName: 'dialog-confirm'
                }
              ]
            );
          } catch (error) {
            console.error('Error deleting shelf:', error);
            alert('Failed to delete shelf. Please try again.');
          }
    };

    const updateShelfPosition = (id, newPosition) => {
        setShelves((prev) =>
        prev.map((shelf) =>
            shelf.id === id ? { ...shelf, position_x: newPosition[0], position_y: newPosition[1], position_z: newPosition[2] } : shelf
        )
        );
    };

    const updateShelfRotation = (id, newRotation) => {
        setShelves((prev) =>
        prev.map((shelf) =>
            shelf.id === id ? { ...shelf, rotation_x: newRotation[0], rotation_y: newRotation[1], rotation_z: newRotation[2] } : shelf
        )
        );
    };

    const handleShelfSelect = (id) => {
        setSelectedShelfId(id);
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="false" PaperProps={{ style: dialogSize }}>
            {/* Custom Dialog */}
            <CustomDialog ref={dialogRef} />

            <DialogTitle>{floor ? 'Edit Floor' : 'Create New Floor'}</DialogTitle>
            <DialogContent>
                <Formik
                    initialValues={initialValues}
                    validationSchema={floorValidationSchema}
                    onSubmit={handleSubmit}
                >
                    {({ setFieldValue, errors, touched, handleChange, handleBlur }) => (
                    <Form>
                        <div style={{ display: "flex", flexDirection: "row", height: "78vh" }}>
                            {/* 3D Scene */}
                            <div style={{ flex: 1, backgroundColor: "#e0e0e0" }}>
                                <Canvas camera={{ position: [30, 30, 30], fov: 50 }}>
                                <ambientLight />
                                <pointLight position={[10, 10, 10]} />
                                <gridHelper args={[gridSize, gridSize]} />
                                <OrbitControls enabled={controlsEnabled} />

                                {shelves.map((shelf) => (
                                    <DraggableShelf
                                    key={shelf.id}
                                    shelf={shelf}
                                    shelves={shelves}
                                    gridSize={gridSize}
                                    onPositionChange={(newPosition) =>
                                        updateShelfPosition(shelf.id, newPosition)
                                    }
                                    setControlsEnabled={setControlsEnabled}
                                    onSelect={handleShelfSelect}
                                    isSelected={selectedShelfId === shelf.id}
                                    onRotationChange={updateShelfRotation}
                                    onHeightChange={(newHeight) => {
                                        setShelves((prev) =>
                                        prev.map((s) =>
                                            s.id === shelf.id ? { ...s, height: newHeight } : s
                                        )
                                        );
                                    }}
                                    />
                                ))}
                                </Canvas>
                            </div>

                            {/* Right Panel */}
                            <div
                                style={{
                                width: "40%",
                                padding: "10px",
                                //backgroundColor: "#f0f0f0",
                                overflowY: "auto",
                                }}
                            >
                                <Divider  variant="middle">
                                    <Chip label="Floor Details" size="medium" style={{fontSize: '18px'}} />
                                </Divider>

                                <div id="row1">
                                    <Field
                                        style={{
                                            margin: '15px',
                                            width: '45%'
                                        }}
                                        as={TextField}
                                        margin="normal"
                                        name="floorCode"
                                        type="text"
                                        required
                                        label="Floor Code"
                                        onChange={(event) => {
                                            handleChange(event);
                                            //updateSubFormData(event, "warehouseCode");
                                        }}
                                        onBlur={(event) => {
                                            handleBlur(event);
                                            //updateSubFormData(event, "warehouseCode");
                                        }}
                                        error={touched.floorCode && Boolean(errors.floorCode)}
                                        helperText={touched.floorCode && errors.floorCode}
                                    />

                                    <Field
                                        style={{
                                            margin: '15px',
                                            width: '45%'
                                        }}
                                        as={TextField}
                                        margin="normal"
                                        name="floorLevelCode"
                                        type="text"
                                        select
                                        required
                                        label="Floor Level Code"
                                        onChange={(event) => {
                                            handleChange(event);
                                            //updateSubFormData(event, "warehouseCode");
                                        }}
                                        onBlur={(event) => {
                                            handleBlur(event);
                                            //updateSubFormData(event, "warehouseCode");
                                        }}
                                        error={touched.floorLevelCode && Boolean(errors.floorLevelCode)}
                                        helperText={touched.floorLevelCode && errors.floorLevelCode}
                                    >
                                        <MenuItem value="LG">LG</MenuItem>
                                        <MenuItem value="UG">UG</MenuItem>
                                        <MenuItem value="1F">1F</MenuItem>
                                        <MenuItem value="2F">2F</MenuItem>
                                        <MenuItem value="3F">3F</MenuItem>
                                    </Field>
                                </div>

                                <div id="row2">
                                    <Field
                                        style={{
                                            margin: '15px',
                                            width: '95%'
                                        }}
                                        as={TextField}
                                        margin="normal"
                                        name="floorLevelDescription"
                                        type="text"
                                        label="Floor Level Description"
                                        onChange={(event) => {
                                            handleChange(event);
                                            //updateSubFormData(event, "warehouseCode");
                                        }}
                                        onBlur={(event) => {
                                            handleBlur(event);
                                            //updateSubFormData(event, "warehouseCode");
                                        }}
                                        error={touched.floorLevelDescription && Boolean(errors.floorLevelDescription)}
                                        helperText={touched.floorLevelDescription && errors.floorLevelDescription}
                                    />
                                </div>

                                <div id="row3">
                                    <Field
                                        style={{
                                            margin: '15px',
                                            width: '95%',
                                        }}
                                        as={TextField}
                                        margin="normal"
                                        name="dimension"
                                        type="text"
                                        select
                                        label="Dimension"
                                        onChange={(event) => {
                                            handleChange(event);

                                            let gSize = event.target.value.split('x');
                                            setGridSize(Number(gSize[0]));
                                            //updateSubFormData(event, "warehouseCode");
                                        }}
                                        onBlur={(event) => {
                                            handleBlur(event);
                                            
                                            let gSize = event.target.value.split('x');
                                            setGridSize(Number(gSize[0]));
                                            //updateSubFormData(event, "warehouseCode");
                                        }}
                                        error={touched.dimension && Boolean(errors.dimension)}
                                        helperText={touched.dimension && errors.dimension}
                                    >
                                        <MenuItem value="10x10">10x10</MenuItem>
                                        <MenuItem value="20x20">20x20</MenuItem>
                                        <MenuItem value="30x30">30x30</MenuItem>
                                    </Field>
                                </div>

                                <Divider  variant="middle">
                                    <Chip label="Shelf Details" size="medium"  style={{fontSize: '18px'}} />
                                </Divider>

                                <div id="row4">
                                    <Field
                                        style={{
                                            margin: '15px',
                                            width: '95%'
                                        }}
                                        as={TextField}
                                        margin="normal"
                                        name="shelfName"
                                        type="text"
                                        label="Shelf Name"
                                        onChange={(event) => {
                                            handleChange(event);
                                            setShelfName(event.target.value)
                                        }}
                                        onBlur={(event) => {
                                            handleBlur(event);
                                            setShelfName(event.target.value)
                                        }}
                                        error={touched.shelfName && Boolean(errors.shelfName)}
                                        helperText={touched.shelfName && errors.shelfName}
                                    />
                                </div>

                                <div id="row5">
                                    <Field
                                        style={{
                                            margin: '15px',
                                            width: '45%',
                                        }}
                                        as={TextField}
                                        margin="normal"
                                        name="type"
                                        type="text"
                                        select
                                        label="Type"
                                        onChange={(event) => {
                                            handleChange(event);
                                            setShelfType(event.target.value);
                                            //updateSubFormData(event, "warehouseCode");
                                        }}
                                        onBlur={(event) => {
                                            handleBlur(event);
                                            setShelfType(event.target.value);
                                            //updateSubFormData(event, "warehouseCode");
                                        }}
                                        error={touched.type && Boolean(errors.type)}
                                        helperText={touched.type && errors.type}
                                    >
                                        <MenuItem value="square">Square</MenuItem>
                                        <MenuItem value="rectangle">Rectangle</MenuItem>
                                        <MenuItem value="triangle">Triangle</MenuItem>
                                        <MenuItem value="cylinder">Cylinder</MenuItem>
                                    </Field>

                                    <Field
                                        style={{
                                            margin: '15px',
                                            width: '46%',
                                        }}
                                        as={TextField}
                                        margin="normal"
                                        name="height"
                                        type="number"
                                        InputProps={{ inputProps: { min: 1 } }}
                                        label="Height"
                                        onChange={(event) => {
                                            handleChange(event);
                                            setShelfHeight(Number(event.target.value))
                                        }}
                                        onBlur={(event) => {
                                            handleBlur(event);
                                            setShelfHeight(Number(event.target.value))
                                        }}
                                        error={touched.height && Boolean(errors.height)}
                                        helperText={touched.height && errors.height}
                                    />
                                </div>

                                <Button style={{ margin: '15px', width: '45%' }} variant="contained" 
                                    onClick={() => {
                                        addShelf();
                                        setFieldValue('shelfName', '');
                                    }}
                                >
                                    Add Shelf
                                </Button>

                                <Button style={{ margin: '15px', width: '45%' }} variant="outlined" onClick={() => setShelves([])}>
                                    Clear All Shelves
                                </Button>

                                <div style={{ marginTop: "20px" }}>
                                    <h3>Shelves:</h3>
                                    <ul style={{ paddingLeft: "10px" }}>
                                    {shelves.map((shelf) => (
                                        <li
                                        key={shelf.id}
                                        onClick={() => handleShelfSelect(shelf.id)}
                                        style={{
                                            listStyleType: 'none',
                                            cursor: "pointer",
                                            padding: "5px",
                                            backgroundColor:
                                            shelf.id === selectedShelfId ? "lightblue" : "transparent",
                                        }}
                                        >
                                        {shelf.shelfName || `Shelf ${shelf.id}`} (Type: {shelf.type})
                                        <Button 
                                            style={{
                                            color: 'red',
                                            }}
                                            variant="text" 
                                            onClick={() => {deleteShelf(shelf.id, shelf.shelfId)}}>Delete</Button>
                                        </li>
                                    ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                        <div>
                            <DialogActions>
                                <Button onClick={() => {
                                    resetForm();
                                    onClose();
                                }} color="secondary">
                                Cancel
                                </Button>
                                <Button type="submit" color="primary">
                                Save
                                </Button>
                            </DialogActions>
                        </div>
                    </Form>
                    )}
                </Formik>
            </DialogContent>
        </Dialog>
    );
}

export default ManageFloorSubForm;
