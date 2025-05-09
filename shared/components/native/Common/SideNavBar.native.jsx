// SideNavBar.native.js
import React, { useRef, useEffect, useState } from 'react';
import {
  Animated,
  TouchableWithoutFeedback,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Easing,
  PanResponder,
} from 'react-native';
import { Icon } from '../../../../client/mobile/modules';
import { useNavigation, useRoute } from '../../../../client/mobile/modules';
import styles from '../../../css/native/Common/SideNavBar.native.styles';

const DRAWER_WIDTH = 250;
const SWIPE_THRESHOLD = 50;

const SideNavBar = ({ visible, menuItems, onClose }) => {
  const slideAnim = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const navigation = useNavigation();
  const route = useRoute();
  const [expanded, setExpanded] = useState({});
  const heights = useRef({});

  // Initialize animated height values for submenus
  menuItems.forEach((item) => {
    if (item.children) {
      if (!heights.current[item.label]) {
        heights.current[item.label] = new Animated.Value(0);
      }
    }
  });

  const animateClose = (callback = () => {}) => {
    Animated.timing(slideAnim, {
      toValue: -DRAWER_WIDTH,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      onClose();
      callback();
    });
  };

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: visible ? 0 : -DRAWER_WIDTH,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [visible]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dx) > Math.abs(gestureState.dy * 3);
      },
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dx < 0) {
          slideAnim.setValue(gestureState.dx);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx < -SWIPE_THRESHOLD || gestureState.vx < -0.3) {
          animateClose();
        } else {
          Animated.spring(slideAnim, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  const toggleSubMenu = (label, count) => {
    const isNowExpanded = !expanded[label];
    setExpanded((prev) => ({ ...prev, [label]: isNowExpanded }));

    Animated.timing(heights.current[label], {
      toValue: isNowExpanded ? count * 45 : 0,
      duration: 200,
      easing: Easing.out(Easing.ease),
      useNativeDriver: false,
    }).start();
  };

  const handleNavigate = (routeName) => {
    if (!routeName || route.name === routeName) {
        // Either no route, or already on the same screen
        animateClose(); // just close drawer
        return;
      }
    
      animateClose(() => {
        navigation.navigate(routeName);
      });
  };

  const handleOverlayPress = () => {
    animateClose();
  };

  if (!visible) return null;

  return (
    <TouchableWithoutFeedback onPress={handleOverlayPress}>
      <View style={styles.overlay}>
        <Animated.View 
          style={[styles.drawer, { transform: [{ translateX: slideAnim }] }]}
          {...panResponder.panHandlers}
        >
          <Text style={styles.title}>Menu</Text>
          <ScrollView>
            {menuItems.map((item, index) => {
              const isExpandable = item.children && item.children.length > 0;
              const isExpanded = expanded[item.label];
              
              return (
                <View key={index}>
                  <TouchableOpacity
                    style={styles.menuItem}
                    onPress={() =>
                      isExpandable
                        ? toggleSubMenu(item.label, item.children.length)
                        : handleNavigate(item.route)
                    }
                  >
                    <Icon
                      name={item.icon}
                      size={20}
                      color={item.isDanger ? 'red' : '#333'}
                      style={styles.menuIcon}
                    />
                    <Text style={[styles.menuText, item.isDanger && { color: 'red' }]}>
                      {item.label}
                    </Text>
                    {isExpandable && (
                      <Icon
                        name={isExpanded ? 'chevron-up' : 'chevron-down'}
                        size={18}
                        style={{ marginLeft: 'auto', color: '#888' }}
                      />
                    )}
                  </TouchableOpacity>

                  {isExpandable && (
                    <Animated.View
                      style={{
                        height: heights.current[item.label],
                        overflow: 'hidden',
                      }}
                    >
                      {item.children.map((child, cIndex) => (
                        <TouchableOpacity
                          key={cIndex}
                          style={styles.subMenuItem}
                          onPress={() => handleNavigate(child.route)}
                        >
                          <Icon
                            name={child.icon}
                            size={18}
                            style={{ marginRight: 8 }}
                            color="#666"
                          />
                          <Text style={styles.subMenuText}>{child.label}</Text>
                        </TouchableOpacity>
                      ))}
                    </Animated.View>
                  )}
                </View>
              );
            })}
          </ScrollView>
        </Animated.View>
      </View>
    </TouchableWithoutFeedback>
  );
};

export default SideNavBar;