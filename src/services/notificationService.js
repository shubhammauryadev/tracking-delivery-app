import notifee, { AndroidImportance } from '@notifee/react-native';
import messaging from '@react-native-firebase/messaging';
import { Alert, PermissionsAndroid, Platform } from 'react-native';
import { db, FieldValue } from './firebase';

const DELIVERY_CHANNEL_ID = 'delivery-updates';

const ensureNotificationChannel = async () => {
  if (Platform.OS !== 'android') {
    return null;
  }

  return notifee.createChannel({
    id: DELIVERY_CHANNEL_ID,
    name: 'Delivery Updates',
    importance: AndroidImportance.HIGH,
    sound: 'default',
  });
};

// request user permission for notifications
export const requestUserPermission = async () => {
  if (Platform.OS === 'android') {
    if (Platform.Version < 33) {
      await ensureNotificationChannel();
      return true;
    }

    const result = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
      {
        title: 'Notification permission',
        message:
          'Allow notifications so you can receive new delivery assignments and delivery updates.',
        buttonPositive: 'Allow',
        buttonNegative: 'Deny',
      },
    );

    const isGranted = result === PermissionsAndroid.RESULTS.GRANTED;

    if (isGranted) {
      await ensureNotificationChannel();
    }

    return isGranted;
  }

  const authStatus = await messaging().requestPermission();
  await notifee.requestPermission();
  const enabled =
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL;

  if (enabled) {
    console.log('Authorization status:', authStatus);
  }
};

// sync user fcm token
export const syncUserFcmToken = async userId => {
  if (!userId) {
    return null;
  }

  try {
    const token = await messaging().getToken();

    await db.collection('users').doc(userId).set(
      {
        fcmToken: token,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );

    return token;
  } catch (error) {
    console.error('Error syncing FCM token:', error);
    return null;
  }
};

export const subscribeToTokenRefresh = userId => {
  if (!userId) {
    return () => {};
  }

  return messaging().onTokenRefresh(async token => {
    try {
      await db.collection('users').doc(userId).set(
        {
          fcmToken: token,
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true },
      );
    } catch (error) {
      console.error('Error handling token refresh:', error);
    }
  });
};

// setup notification listeners
export const setupNotificationListeners = navigation => {
  // Foreground states
  const unsubscribe = messaging().onMessage(async remoteMessage => {
    console.log('📩 Foreground message:', remoteMessage);

    const title = remoteMessage.notification?.title || 'Delivery Update';
    const body =
      remoteMessage.notification?.body || 'You have a new notification.';

    try {
      const channelId = await ensureNotificationChannel();

      await notifee.displayNotification({
        title,
        body,
        android: channelId
          ? {
              channelId,
              pressAction: {
                id: 'default',
              },
            }
          : undefined,
      });
    } catch (error) {
      console.error('Error showing foreground notification:', error);
      Alert.alert(title, body);
    }
  });

  // Background/quit states handled when user taps notification
  messaging().onNotificationOpenedApp(remoteMessage => {
    console.log(
      'Notification caused app to open from background state:',
      remoteMessage.notification,
    );
    navigation.navigate('Deliveries');
  });

  // Check whether an initial notification is available
  messaging()
    .getInitialNotification()
    .then(remoteMessage => {
      if (remoteMessage) {
        console.log(
          'Notification caused app to open from quit state:',
          remoteMessage.notification,
        );
        navigation.navigate('Deliveries');
      }
    });

  return unsubscribe;
};
