import { useState, useEffect } from 'react';
import { Platform } from 'react-native';

const useLocation = () => {
  const [location, setLocation] = useState(null);

  useEffect(() => {
    if (Platform.OS === 'web') {
      navigator.geolocation.getCurrentPosition(
        (pos) => setLocation(pos.coords),
        (err) => console.error(err)
      );
    }
  }, []);

  return location;
};

export default useLocation;
