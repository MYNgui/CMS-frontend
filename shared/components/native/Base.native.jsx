import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import TopNavBar from './Common/TopNavBar';
import SideNavBar from './Common/SideNavBar';

function BaseScreen({ children, navigation }) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);

  const menuItems = [
    {
      label: 'Home',
      icon: 'home-outline',
      route: 'Base',
    },
    {
      label: 'Product',
      icon: 'cart-outline',
      children: [
        { label: 'Manage Product', icon: 'bag-outline', route: 'Product/Manage Product' },
      ],
    },
    {
      label: 'Contacts',
      icon: 'people-outline',
      route: 'Contacts',
    },
    // ... other menu items
  ];

  useEffect(() => {
    async function checkLogin() {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        navigation.replace('Login');
      } else {
        setUser({ token });
      }
      setLoading(false);
    }
    checkLogin();
  }, [navigation]);

  if (loading) {
    return <ActivityIndicator size="large" color="blue" style={{ flex: 1 }} />;
  }

  return (
    <View style={{ flex: 1 }}>
      <TopNavBar
        menuVisible={menuVisible}
        toggleMenu={() => setMenuVisible((prev) => !prev)}
        closeMenu={() => setMenuVisible(false)}
        toggleDrawer={() => setDrawerVisible((prev) => !prev)}
      />

      {/* This will render the current screen from MainNavigator */}
      <View style={{ flex: 1 }}>
        {children}
      </View>

      <SideNavBar
        visible={drawerVisible}
        menuItems={menuItems}
        onClose={() => setDrawerVisible(false)}
      />
    </View>
  );
}

export default BaseScreen;