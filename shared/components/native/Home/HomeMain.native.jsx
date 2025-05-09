import React, { useState } from 'react';
import DashboardScreen from '../Home/Dashboard';
import { createBottomTabNavigator } from '../../../../client/mobile/modules';
import { Icon } from '../../../../client/mobile/modules';

const Tab = createBottomTabNavigator();

const HomeMain = () => {
  return (
    <Tab.Navigator
      initialRouteName="Dashboard"
      screenOptions={{
        tabBarActiveTintColor: 'tomato',
        tabBarInactiveTintColor: 'gray',
      }}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen}
        options={{ 
            headerShown: false,
            tabBarIcon: ({ color, size }) => (
              <Icon name="apps" size={size} color={color} /> // Ionicons Dashboard Icon
            ),
        }} />
      {/* <Tab.Screen name="Reports" component={ReportsScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} /> */}
    </Tab.Navigator>
  );
};

export default HomeMain;
