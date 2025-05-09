import React from '../../../client/mobile/modules';
import { createNativeStackNavigator } from '../../../client/mobile/modules';
import { NavigationContainer } from '../../../client/mobile/modules';
import BaseScreen from '../../components/native/Base';
import LoginScreen from '../../components/native/Authentication/Login';
import ForgotPasswordScreen from '../../components/native/Authentication/ForgotPassword';
import RegisterScreen from '../../components/native/Authentication/Register';
import HomeMain from '../../components/native/Home/HomeMain.native';

const Stack = createNativeStackNavigator();

function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Base" screenOptions={{ headerShown: false }}>
        {/* Auth Screens */}
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        
        <Stack.Screen name="Base">
          {props => (
            <BaseScreen {...props}>
              <HomeMain {...props} />
            </BaseScreen>
          )}
        </Stack.Screen>
        
        <Stack.Screen name="Product/Manage Product">
          {props => (
            <BaseScreen {...props}>
              {/* <HomeMain {...props} /> */}
            </BaseScreen>
          )}
        </Stack.Screen>

      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default AppNavigator;