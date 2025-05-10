import React, { useState, useEffect, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for marker icons
import L from 'leaflet';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});

L.Marker.prototype.options.icon = DefaultIcon;

// Component for handling map click events
const MapClickHandler = ({ onMapClick }) => {
    useMapEvents({
        click: onMapClick,
    });

    return null; // This component does not render anything
};

const MapCenterUpdater = ({ lat, lng, zoom, pointNewLocation }) => {
    const map = useMap();

    useEffect(() => {
      if (lat && lng) {
        map.setView([lat, lng], zoom); // Set center and zoom level
        if(pointNewLocation) {
            pointNewLocation({ latitude: lat, longitude: lng });
        }
      }
    }, [lat, lng, zoom, map]);

    return null;
  };

const Map = ({ mapSize, viewMode, disabled, onMarkerSelected, locationData, recordId, defaultLocation, selectedLocation, onLocationSelected }) => {
    const [locations, setLocations] = useState([]);
    const [newLocation, setNewLocation] = useState(null);

    useEffect(() => {
        if(locationData && locationData.length > 0) {
            // console.log(locationData);
            setLocations(locationData);
        }

        if (newLocation) {
            //console.log("Updated newLocation:", newLocation);
        }

        if (selectedLocation) {
            //console.log("Updated selectedLocation:", selectedLocation);
        }
    }, [locationData, locations, newLocation, selectedLocation]);
    
    const handleMapClick = (e) => {
        const { lat, lng } = e.latlng;
        if(!viewMode) {
            setNewLocation({ latitude: lat, longitude: lng });
            onLocationSelected(e.latlng);
        }   
    };

    const handleMarkerClick = (loc) => {
        onMarkerSelected(loc);
    };

    return (
        <div style={{ paddingBottom: '10px' }}>
            {/* Map */}
            <MapContainer
                center={defaultLocation} // Coordinates for Sibu, Sarawak
                zoom={viewMode ? 13 : 15}
                style={{ height: mapSize ? mapSize.height : '400px', width: mapSize ? mapSize.width : '100%' }}
                scrollWheelZoom={disabled ? false : true} 
                dragging={disabled ? false : true} 
                zoomControl={disabled ? false : true} 
                doubleClickZoom={disabled ? false : true} // Disable double-click zooming
                boxZoom={disabled ? false : true}         // Disable box zooming
                keyboard={disabled ? false : true}        // Disable keyboard interactions
                touchZoom={disabled ? false : true}       // Disable pinch-to-zoom on touch devices
            >

                {selectedLocation && selectedLocation.length > 0 &&
                    <MapCenterUpdater 
                        lat={selectedLocation[0]}
                        lng={selectedLocation[1]} zoom={selectedLocation[2] ? selectedLocation[2] : 20}
                        pointNewLocation={setNewLocation}
                    />
                }

                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />

				<MapClickHandler onMapClick={disabled ? '' : handleMapClick} />

                {viewMode ? (
                        locations && locations.map((loc, index) => (
                            <Marker 
                                key={index}
                                position={[loc.latitude, loc.longitude]}
                                eventHandlers={{
                                    click: () => handleMarkerClick(loc), // Marker onClick handler
                                }}
                            >
                                {/* <Popup>{loc.name}</Popup> */}
                            </Marker>
                        ))
                    ) 
                    : 
                    (
                        newLocation && (
                            <Marker position={[newLocation.latitude, newLocation.longitude]}>
                                <Popup>
                                    <div>Lat: {newLocation.latitude}, Lon: {newLocation.longitude}</div>
                                </Popup>
                            </Marker>
                        )
                    )
                }
            </MapContainer>
        </div>
    );
};

export default Map;
