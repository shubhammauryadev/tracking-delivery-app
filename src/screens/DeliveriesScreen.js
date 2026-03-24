import React, { useState, useEffect } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Text,
  StatusBar,
} from 'react-native';
import DeliveryItem from '../components/DeliveryItem';
import {
  requestUserPermission,
  setupNotificationListeners,
  subscribeToTokenRefresh,
  syncUserFcmToken,
} from '../services/notificationService';
import { getAuth } from '@react-native-firebase/auth';
import { subscribeToDriverDeliveries } from '../services/deliveryService';

const DeliveriesScreen = ({ navigation }) => {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = getAuth().currentUser;
    const unsubscribeNotifications = setupNotificationListeners(navigation);

    const setupNotifications = async () => {
      const permissionGranted = await requestUserPermission();

      if (permissionGranted && currentUser?.uid) {
        await syncUserFcmToken(currentUser.uid);
      }
    };

    setupNotifications();

    if (!currentUser?.uid) {
      setLoading(false);
      return unsubscribeNotifications;
    }

    const unsubscribeTokenRefresh = subscribeToTokenRefresh(currentUser.uid);

    const unsubscribeDeliveries = subscribeToDriverDeliveries(
      currentUser.uid,
      data => {
        setDeliveries(data);
        setLoading(false);
      },
      () => {
        setLoading(false);
      },
    );

    return () => {
      unsubscribeNotifications?.();
      unsubscribeTokenRefresh?.();
      unsubscribeDeliveries?.();
    };
  }, [navigation]);

  const navigateToRoute = () => {
    navigation.navigate('Route', { deliveries });
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0066cc" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle={'dark-content'} backgroundColor={'#f5f5f5'} />
      <FlatList
        data={deliveries}
        keyExtractor={item => item.id}
        renderItem={({ item }) => <DeliveryItem delivery={item} />}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.centered}>
            <Text>No deliveries assigned to you.</Text>
          </View>
        }
      />

      {deliveries.filter(d => d.status === 'pending').length > 0 && (
        <TouchableOpacity
          style={styles.optimizeButton}
          onPress={navigateToRoute}
        >
          <Text style={styles.optimizeButtonText}>Optimize Route</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    padding: 15,
    paddingBottom: 80,
  },
  optimizeButton: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: '#0066cc',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  optimizeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default DeliveriesScreen;
