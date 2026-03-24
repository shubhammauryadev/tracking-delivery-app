import { db, FieldValue } from './firebase';

const DELIVERIES_COLLECTION = 'deliveries';
const DELIVERY_STATUS_ORDER = {
  pending: 0,
  delivered: 1,
};

export const subscribeToDriverDeliveries = (driverId, onUpdate, onError) => {
  return db
    .collection(DELIVERIES_COLLECTION)
    .where('driverId', '==', driverId)
    .onSnapshot(
      querySnapshot => {
        const deliveries = querySnapshot.docs
          .map(document => ({
            id: document.id,
            ...document.data(),
          }))
          .sort((first, second) => {
            const firstStatusOrder =
              DELIVERY_STATUS_ORDER[first.status] ?? Number.MAX_SAFE_INTEGER;
            const secondStatusOrder =
              DELIVERY_STATUS_ORDER[second.status] ?? Number.MAX_SAFE_INTEGER;

            if (firstStatusOrder !== secondStatusOrder) {
              return firstStatusOrder - secondStatusOrder;
            }

            const firstPriority = first.priority ?? Number.MAX_SAFE_INTEGER;
            const secondPriority = second.priority ?? Number.MAX_SAFE_INTEGER;
            return firstPriority - secondPriority;
          });

        onUpdate(deliveries);
      },
      error => {
        console.error('Error subscribing to deliveries:', error);
        onError?.(error);
      },
    );
};

// Update delivery status
export const updateDeliveryStatus = async (deliveryId, status) => {
  try {
    await db.collection(DELIVERIES_COLLECTION).doc(deliveryId).update({
      status,
      updatedAt: FieldValue.serverTimestamp(),
    });
  } catch (error) {
    console.error('Error updating delivery status:', error);
    throw error;
  }
};

// Simple nearest neighbor route optimization (MVP)
// Assuming currentLoc and destinations are { latitude, longitude } objects
export const optimizeRoute = (currentLoc, deliveries) => {
  const pendingDeliveries = deliveries.filter(d => d.status === 'pending' && d.location);
  
  if (pendingDeliveries.length === 0) return [];

  let optimized = [];
  let unvisited = [...pendingDeliveries];
  let currentLocation = currentLoc;

  while (unvisited.length > 0) {
    let nearestIdx = 0;
    let minDistance = Number.MAX_VALUE;

    for (let i = 0; i < unvisited.length; i++) {
      const dist = getDistance(currentLocation, unvisited[i].location);
      if (dist < minDistance) {
        minDistance = dist;
        nearestIdx = i;
      }
    }

    const nearest = unvisited.splice(nearestIdx, 1)[0];
    optimized.push(nearest);
    currentLocation = nearest.location;
  }

  return optimized;
};

// Haversine formula for distance
const getDistance = (loc1, loc2) => {
  const toRadian = n => (n * Math.PI) / 180;
  const R = 6371; // km
  
  const dLat = toRadian(loc2.latitude - loc1.latitude);
  const dLon = toRadian(loc2.longitude - loc1.longitude);
  
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(toRadian(loc1.latitude)) * Math.cos(toRadian(loc2.latitude)) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
    
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};
