// SideNavBar.native.styles.js
import { Dimensions, StyleSheet, Platform } from 'react-native';

const DRAWER_WIDTH = 250;
const SCREEN_HEIGHT = Dimensions.get('window').height;

export default StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: SCREEN_HEIGHT,
    backgroundColor: 'rgba(0,0,0,0.3)',
    zIndex: 99,
  },
  drawer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: DRAWER_WIDTH,
    height: '100%',
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 3, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 100,
  },
  title: {
    fontSize: 18,
    marginBottom: 20,
    fontWeight: 'bold',
  },
  scrollContent: {
    paddingBottom: 30,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  menuIcon: {
    marginRight: 10,
  },
  menuText: {
    fontSize: 16,
    color: '#333',
    flexShrink: 1,
  },
  chevronIcon: {
    marginLeft: 'auto',
    color: '#888',
  },
  subMenuContainer: {
    overflow: 'hidden',
  },
  subMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingLeft: 30,
  },
  subMenuIcon: {
    marginRight: 8,
  },
  subMenuText: {
    fontSize: 14,
    color: '#666',
  },
  ...Platform.select({
    android: {
      scrollView: {
        scrollbarThumbColor: 'rgba(0,0,0,0.5)',
        scrollbarSize: 4,
        scrollbarTrackColor: 'transparent',
      },
    },
  }),
});