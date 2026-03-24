const admin = require('firebase-admin');

const driverId = process.argv[2] || 'lqeknNnT7kMqa0NFXGsns0sNVPF2';

const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

const seedDelivery = async () => {
  const deliveryRef = db.collection('deliveries').doc();

  const payload = {
    orderId: `TERM-${Date.now()}`,
    customerName: 'Terminal Test Customer',
    address: 'Bellandur, Bengaluru',
    status: 'pending',
    driverId,
    location: {
      latitude: 12.9279,
      longitude: 77.6762,
    },
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  };

  await deliveryRef.set(payload);

  console.log('Created delivery:', deliveryRef.id);
  console.log(
    'If Cloud Functions are deployed and the driver has an fcmToken, the push notification should fire now.',
  );
};

seedDelivery()
  .then(() => process.exit(0))
  .catch(error => {
    console.error('Failed to seed delivery:', error);
    process.exit(1);
  });
