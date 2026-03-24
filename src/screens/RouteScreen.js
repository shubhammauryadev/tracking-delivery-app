import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  PermissionsAndroid,
  Platform,
  StatusBar,
} from 'react-native';
import {
  optimizeRoute,
  updateDeliveryStatus,
} from '../services/deliveryService';
import { sendDeliveryCompleteNotification } from '../services/notificationApiService';
import MapViewComponent from '../components/MapViewComponent';
import DeliveryItem from '../components/DeliveryItem';

const RouteScreen = ({ route }) => {
  const { deliveries } = route.params;
  const [remainingDeliveries, setRemainingDeliveries] = useState(deliveries);
  const [optimizedDeliveries, setOptimizedDeliveries] = useState([]);
  const [currentLocation, setCurrentLocation] = useState({
    latitude: 12.9716,
    longitude: 77.5946,
  });

  useEffect(() => {
    requestLocationPermission();
  }, []);

  useEffect(() => {
    setRemainingDeliveries(deliveries);
  }, [deliveries]);

  useEffect(() => {
    const nextRoute = optimizeRoute(currentLocation, remainingDeliveries);
    setOptimizedDeliveries(nextRoute);
  }, [currentLocation, remainingDeliveries]);

  const requestLocationPermission = async () => {
    if (Platform.OS !== 'android') {
      return true;
    }

    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Location permission',
          message:
            'Driver location is needed to show your live position and optimize deliveries.',
          buttonPositive: 'Allow',
          buttonNegative: 'Deny',
        },
      );

      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (error) {
      console.error('Error requesting location permission:', error);
      return false;
    }
  };

  const handleLocationChange = location => {
    if (!location?.latitude || !location?.longitude) {
      return;
    }

    setCurrentLocation(prevLocation => {
      if (
        prevLocation.latitude === location.latitude &&
        prevLocation.longitude === location.longitude
      ) {
        return prevLocation;
      }

      return location;
    });
  };

  const handleDeliveryComplete = async deliveryId => {
    try {
      await updateDeliveryStatus(deliveryId, 'delivered');

      setRemainingDeliveries(prev =>
        prev.map(delivery =>
          delivery.id === deliveryId
            ? { ...delivery, status: 'delivered' }
            : delivery,
        ),
      );

      try {
        await sendDeliveryCompleteNotification(deliveryId);
      } catch (notificationError) {
        console.error(
          'Delivery updated but notification API failed:',
          notificationError,
        );
      }
    } catch (error) {
      console.error('Failed to update delivery status:', error);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle={'dark-content'} backgroundColor={'#f5f5f5'} />
      <View style={styles.mapContainer}>
        <MapViewComponent
          currentLocation={currentLocation}
          destinations={optimizedDeliveries}
          onLocationChange={handleLocationChange}
        />
      </View>

      <View style={styles.listContainer}>
        <FlatList
          data={optimizedDeliveries}
          keyExtractor={item => item.id}
          renderItem={({ item, index }) => (
            <DeliveryItem
              delivery={item}
              index={index + 1}
              onComplete={() => handleDeliveryComplete(item.id)}
              showActions={true}
            />
          )}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  mapContainer: {
    height: '40%',
    width: '100%',
  },
  listContainer: {
    height: '60%',
    padding: 15,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
});

export default RouteScreen;
