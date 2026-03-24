import React, { useEffect, useState } from 'react';
import {
  View,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import Toast from 'react-native-toast-message';

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import PhoneVerificationScreen from '../screens/PhoneVerificationScreen';
import DeliveriesScreen from '../screens/DeliveriesScreen';
import RouteScreen from '../screens/RouteScreen';
import {
  getAuth,
  onAuthStateChanged,
  signOut,
} from '@react-native-firebase/auth';
import * as Icons from 'react-native-heroicons/outline';

const Stack = createStackNavigator();

const AppNavigator = () => {
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(getAuth(), authUser => {
      setUser(authUser);
      setInitializing(false);
    });

    return unsubscribe;
  }, []);

  if (initializing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0066cc" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <>
            <Stack.Screen
              name="Deliveries"
              component={DeliveriesScreen}
              options={{
                headerShown: true,
                title: 'My Deliveries',
                headerRight: () => (
                  <TouchableOpacity
                    style={styles.headerRight}
                    onPress={() =>
                      Alert.alert(
                        'Logout',
                        'Are you sure you want to logout?',
                        [
                          {
                            text: 'Cancel',
                            style: 'cancel',
                          },
                          {
                            text: 'Logout',
                            onPress: () => {
                              signOut(getAuth())
                                .then(() => {
                                  Toast.show({
                                    type: 'success',
                                    text1: 'Signed out successfully',
                                  });
                                })
                                .catch(error => {
                                  Toast.show({
                                    type: 'error',
                                    text1: 'Sign out failed',
                                    text2: error.message,
                                  });
                                });
                            },
                          },
                        ],
                      )
                    }
                  >
                    <Icons.ArrowLeftStartOnRectangleIcon
                      name="logout"
                      size={24}
                      color="black"
                    />
                  </TouchableOpacity>
                ),
              }}
            />
            <Stack.Screen
              name="Route"
              component={RouteScreen}
              options={({ navigation }) => ({
                headerShown: true,
                title: 'Optimized Route',
                headerBackTitleVisible: false,
                headerLeft: () => (
                  <TouchableOpacity
                    style={styles.headerLeft}
                    onPress={() => navigation.goBack()}
                  >
                    <Icons.ChevronLeftIcon size={24} color="#111827" />
                  </TouchableOpacity>
                ),
              })}
            />
            <Stack.Screen
              name="PhoneVerification"
              component={PhoneVerificationScreen}
            />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  headerLeft: {
    marginLeft: 12,
    padding: 4,
  },
  headerRight: {
    marginRight: 10,
  },
});

export default AppNavigator;
