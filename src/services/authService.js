import auth from '@react-native-firebase/auth';
import { db, firebaseAuth, FieldValue } from './firebase';

const USERS_COLLECTION = 'users';
const DELIVERIES_COLLECTION = 'deliveries';

const buildSeedDeliveries = uid => [
  {
    orderId: '1001',
    customerName: 'Aarav Mehta',
    address: 'MG Road, Bengaluru',
    status: 'pending',
    driverId: uid,
    priority: 1,
    location: {
      latitude: 12.9784,
      longitude: 77.6408,
    },
  },
  {
    orderId: '1002',
    customerName: 'Neha Sharma',
    address: 'Indiranagar, Bengaluru',
    status: 'pending',
    driverId: uid,
    priority: 2,
    location: {
      latitude: 12.9756,
      longitude: 77.605,
    },
  },
  {
    orderId: '1003',
    customerName: 'Rohan Verma',
    address: 'Koramangala, Bengaluru',
    status: 'pending',
    driverId: uid,
    priority: 3,
    location: {
      latitude: 12.9352,
      longitude: 77.6245,
    },
  },
  {
    orderId: '1004',
    customerName: 'Priya Nair',
    address: 'Jayanagar 4th Block, Bengaluru',
    status: 'pending',
    driverId: uid,
    priority: 4,
    location: {
      latitude: 12.925,
      longitude: 77.5938,
    },
  },
  {
    orderId: '1005',
    customerName: 'Kiran Rao',
    address: 'HSR Layout Sector 2, Bengaluru',
    status: 'pending',
    driverId: uid,
    priority: 5,
    location: {
      latitude: 12.9166,
      longitude: 77.6101,
    },
  },
  {
    orderId: '1006',
    customerName: 'Sneha Iyer',
    address: 'BTM Layout 2nd Stage, Bengaluru',
    status: 'pending',
    driverId: uid,
    priority: 6,
    location: {
      latitude: 12.9116,
      longitude: 77.6474,
    },
  },
  {
    orderId: '1007',
    customerName: 'Vikram Shetty',
    address: 'Whitefield Main Road, Bengaluru',
    status: 'pending',
    driverId: uid,
    priority: 7,
    location: {
      latitude: 12.9698,
      longitude: 77.75,
    },
  },
];

// create driver profile
const createDriverProfile = async user => {
  const userRef = db.collection(USERS_COLLECTION).doc(user.uid);

  await userRef.set(
    {
      uid: user.uid,
      email: user.email,
      role: 'driver',
      phoneNumber: user.phoneNumber || '',
      isPhoneVerified: Boolean(user.phoneNumber),
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );
};

// seed driver deliveries
const seedDriverDeliveries = async uid => {
  const existingDeliveries = await db
    .collection(DELIVERIES_COLLECTION)
    .where('driverId', '==', uid)
    .limit(1)
    .get();

  if (!existingDeliveries.empty) {
    return;
  }

  const batch = db.batch();

  buildSeedDeliveries(uid).forEach(delivery => {
    const docRef = db.collection(DELIVERIES_COLLECTION).doc();
    batch.set(docRef, {
      ...delivery,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
  });

  await batch.commit();
};

// setup driver account and seed data
export const setupDriverAccount = async user => {
  await createDriverProfile(user);
  await seedDriverDeliveries(user.uid);
};

// Login with email and seed data
export const loginWithEmail = async (email, password) => {
  try {
    const credential = await auth().signInWithEmailAndPassword(email, password);
    await setupDriverAccount(credential.user);
    return credential.user;
  } catch (error) {
    throw error;
  }
};

// register with emai and seed data
export const registerWithEmail = async (email, password) => {
  try {
    const credential = await auth().createUserWithEmailAndPassword(
      email,
      password,
    );
    await setupDriverAccount(credential.user);
    return credential.user;
  } catch (error) {
    if (error.code === 'auth/email-already-in-use') {
      console.log('That email address is already in use!');
    }

    if (error.code === 'auth/invalid-email') {
      console.log('That email address is invalid!');
    }

    console.error(error);
    throw error;
  }
};

// Send OTP to phone
export const sendPhoneOtp = async (phoneNumber, appVerifier) => {
  try {
    const confirmationResult = await firebaseAuth.signInWithPhoneNumber(
      phoneNumber,
      appVerifier,
    );
    return confirmationResult;
  } catch (error) {
    console.error('Error sending OTP:', error);
    throw error;
  }
};

// Verify OTP
export const verifyOtp = async (confirmationResult, otp) => {
  try {
    const result = await confirmationResult.confirm(otp);
    return result.user;
  } catch (error) {
    console.error('Error verifying OTP:', error);
    throw error;
  }
};
