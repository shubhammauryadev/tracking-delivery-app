import React, { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';

const LATITUDE_DELTA = 0.05;
const LONGITUDE_DELTA = 0.05;

const MapViewComponent = ({
  currentLocation,
  destinations,
  onLocationChange,
}) => {
  const mapRef = useRef(null);

  const coordinates = useMemo(
    () =>
      destinations
        .filter(destination => destination.location)
        .map(destination => ({
          latitude: destination.location.latitude,
          longitude: destination.location.longitude,
        })),
    [destinations],
  );

  const routeCoordinates = useMemo(
    () => [currentLocation, ...coordinates],
    [coordinates, currentLocation],
  );

  useEffect(() => {
    if (!mapRef.current || routeCoordinates.length === 0) {
      return;
    }

    mapRef.current.fitToCoordinates(routeCoordinates, {
      animated: true,
      edgePadding: {
        top: 70,
        right: 70,
        bottom: 70,
        left: 70,
      },
    });
  }, [routeCoordinates]);

  return (
    <View style={styles.container}>
      <MapView
        provider={PROVIDER_GOOGLE}
        ref={mapRef}
        style={styles.map}
        showsUserLocation={true}
        followsUserLocation={false}
        showsMyLocationButton={true}
        onUserLocationChange={event =>
          onLocationChange?.(event.nativeEvent.coordinate)
        }
        initialRegion={{
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
          latitudeDelta: LATITUDE_DELTA,
          longitudeDelta: LONGITUDE_DELTA,
        }}
      >
        <Marker
          coordinate={currentLocation}
          title="Driver"
          description="Current driver location"
          anchor={{ x: 0.5, y: 0.9 }}
          tracksViewChanges={true}
        >
          <View style={styles.driverMarker}>
            <Text style={styles.driverIcon}>🏍</Text>
          </View>
        </Marker>

        {destinations.map(
          (dest, index) =>
            dest.location && (
              <Marker
                key={`${dest.id}-${index + 1}`}
                identifier={`stop-${dest.id}-${index + 1}`}
                coordinate={dest.location}
                title={`Stop ${index + 1}`}
                description={dest.address}
                pinColor="#dc2626"
                tracksViewChanges={true}
              >
                <View style={styles.stopMarker}>
                  <Text style={styles.stopMarkerText}>{index + 1}</Text>
                </View>
              </Marker>
            ),
        )}
        {routeCoordinates.length > 1 && (
          <Polyline
            coordinates={routeCoordinates}
            strokeColor="#0066cc"
            strokeWidth={3}
          />
        )}
      </MapView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    ...StyleSheet.absoluteFillObject,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  driverMarker: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  driverIcon: {
    fontSize: 18,
  },
  stopMarker: {
    minWidth: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#dc2626',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  stopMarkerText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
});

export default MapViewComponent;
