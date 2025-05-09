import React from 'react';
import { View, Text, TouchableOpacity, Modal, Pressable } from 'react-native';
import { useNavigation } from '../../../../client/mobile/modules';
import { Icon } from '../../../../client/mobile/modules';
import styles from '../../../css/native/Common/TopNavBar.native.styles';

const TopNavBar = ({ menuVisible, toggleMenu, closeMenu, toggleDrawer }) => {
  const navigation = useNavigation();

  const handleLogout = () => {
    navigation.replace('Login');
    closeMenu();
  };

  return (
    <View style={styles.container}>
      {/* Drawer Toggle Button (Left) */}
      <TouchableOpacity onPress={toggleDrawer}>
        <Icon name="menu" size={28} />
      </TouchableOpacity>

      {/* Middle Main Contents */}
      <View style={styles.topBarContainer}>
        <Text style={styles.title}>My App</Text>
        <View style={{flexDirection: 'row'}}>
          <Text style={styles.title}>right 1</Text>
          <Text style={styles.title}>right 2</Text>
        </View>
      </View>
      

      {/* Avatar Menu (Right) */}
      <TouchableOpacity onPress={toggleMenu}>
        <Icon name="person-circle" size={30} />
      </TouchableOpacity>

      {/* Popup Menu */}
      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        onRequestClose={closeMenu}
      >
        <Pressable style={styles.overlay} onPress={closeMenu}>
          <View style={styles.popup}>
            <TouchableOpacity onPress={() => { navigation.navigate('UserProfile'); closeMenu(); }}>
              <Text style={styles.menuItem}>User Profile</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => { navigation.navigate('Settings'); closeMenu(); }}>
              <Text style={styles.menuItem}>Settings</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleLogout}>
              <Text style={[styles.menuItem, styles.logoutText]}>Logout</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
};

export default TopNavBar;
