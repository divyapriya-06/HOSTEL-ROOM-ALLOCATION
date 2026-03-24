import 'react-native-gesture-handler';
import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthProvider } from './src/core/AuthContext';
import { AdminProvider } from './src/core/AdminContext';

import SplashScreen from './src/portal/splash/SplashScreen';
import LoginPage from './src/portal/auth/LoginPage';
import StudentHome from './src/portal/student/StudentHome';
import WardenHome from './src/portal/warden/WardenHome';
import AdminHome from './src/portal/admin/AdminHome';
import {
  RequestDetailPage,
  HostelListPage,
  HostelDetailPage,
} from './src/portal/admin/AdminHome';

const Stack = createNativeStackNavigator();

function AppNavigation() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Splash" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Login" component={LoginPage} />
        <Stack.Screen name="StudentHome" component={StudentHome} />
        <Stack.Screen name="WardenHome" component={WardenHome} />
        <Stack.Screen name="AdminHome" component={AdminHome} />
        {/* Admin sub-screens */}
        <Stack.Screen
          name="RequestDetail"
          component={RequestDetailPage}
          options={{
            headerShown: true,
            headerTitle: 'Request Detail',
            headerBackTitle: 'Back',
            headerTintColor: '#8A2BE2',
            headerStyle: { backgroundColor: '#FCF4FF' },
          }}
        />
        <Stack.Screen
          name="HostelList"
          component={HostelListPage}
          options={{
            headerShown: true,
            headerTitle: 'Hostel List',
            headerBackTitle: 'Back',
            headerTintColor: '#8A2BE2',
            headerStyle: { backgroundColor: '#FCF4FF' },
          }}
        />
        <Stack.Screen
          name="HostelDetail"
          component={HostelDetailPage}
          options={{
            headerShown: true,
            headerTitle: 'Hostel Detail',
            headerBackTitle: 'Back',
            headerTintColor: '#8A2BE2',
            headerStyle: { backgroundColor: '#FCF4FF' },
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AdminProvider>
        <AuthProvider>
          <AppNavigation />
        </AuthProvider>
      </AdminProvider>
    </GestureHandlerRootView>
  );
}
