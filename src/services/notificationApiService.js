import { NOTIFICATION_API_BASE_URL } from '../config/api';
import { getAuth } from '@react-native-firebase/auth';

export const sendDeliveryCompleteNotification = async deliveryId => {
  const currentUser = getAuth().currentUser;
  const idToken = currentUser ? await currentUser.getIdToken() : null;

  const response = await fetch(
    `${NOTIFICATION_API_BASE_URL}/api/notifications/delivery-complete`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
      },
      body: JSON.stringify({ deliveryId }),
    },
  );

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      payload.message || 'Failed to send delivery completion notification',
    );
  }

  return payload;
};
