const http = require('http');
const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();
const PORT = process.env.PORT || 3001;

const sendPushToToken = async ({ token, title, body, data = {} }) => {
  if (!token) {
    console.log('❌ No FCM token provided');
    return null;
  }

  const message = {
    token,
    notification: {
      title,
      body,
    },
    data: Object.entries(data).reduce((acc, [key, value]) => {
      acc[key] = String(value);
      return acc;
    }, {}),
    android: {
      priority: 'high',
      notification: {
        sound: 'default',
      },
    },
    apns: {
      payload: {
        aps: {
          sound: 'default',
        },
      },
    },
  };

  try {
    const response = await admin.messaging().send(message);
    console.log('✅ Notification sent:', response);
    return response;
  } catch (error) {
    console.error('❌ FCM Error:', error);
    return null;
  }
};

const getUserToken = async userId => {
  if (!userId) {
    console.log('❌ No userId provided');
    return null;
  }

  try {
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      console.log(`❌ User not found: ${userId}`);
      return null;
    }

    const token = userDoc.data()?.fcmToken;

    console.log(`📱 Token for ${userId}:`, token);

    return token || null;
  } catch (error) {
    console.error('❌ Error fetching user:', error);
    return null;
  }
};

const sendJson = (response, statusCode, payload) => {
  response.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  response.end(JSON.stringify(payload));
};

const parseJsonBody = request =>
  new Promise((resolve, reject) => {
    let rawBody = '';

    request.on('data', chunk => {
      rawBody += chunk;
    });

    request.on('end', () => {
      if (!rawBody) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(rawBody));
      } catch (error) {
        reject(new Error('Invalid JSON body'));
      }
    });

    request.on('error', reject);
  });

const getBearerToken = request => {
  const authorizationHeader = request.headers.authorization || '';

  if (!authorizationHeader.startsWith('Bearer ')) {
    return null;
  }

  return authorizationHeader.slice('Bearer '.length).trim();
};

const handleDeliveryCompleteNotification = async (request, response) => {
  try {
    const idToken = getBearerToken(request);

    if (!idToken) {
      sendJson(response, 401, {
        success: false,
        message: 'Missing Firebase auth token',
      });
      return;
    }

    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const { deliveryId } = await parseJsonBody(request);

    if (!deliveryId) {
      sendJson(response, 400, {
        success: false,
        message: 'deliveryId is required',
      });
      return;
    }

    const deliveryDoc = await db.collection('deliveries').doc(deliveryId).get();

    if (!deliveryDoc.exists) {
      sendJson(response, 404, {
        success: false,
        message: `Delivery not found: ${deliveryId}`,
      });
      return;
    }

    const delivery = deliveryDoc.data();

    if (delivery?.driverId !== decodedToken.uid) {
      sendJson(response, 403, {
        success: false,
        message: 'You can only send notifications for your own delivery',
      });
      return;
    }

    if (delivery?.status !== 'delivered') {
      sendJson(response, 400, {
        success: false,
        message: 'Delivery status must be delivered before sending notification',
      });
      return;
    }

    const [customerToken, driverToken] = await Promise.all([
      delivery.customerFcmToken || getUserToken(delivery.customerId),
      getUserToken(delivery.driverId),
    ]);

    const notificationJobs = [];

    if (customerToken) {
      notificationJobs.push(
        sendPushToToken({
          token: customerToken,
          title: 'Order Delivered',
          body: `Order #${delivery.orderId} has been delivered successfully.`,
          data: {
            type: 'DELIVERY_COMPLETED',
            deliveryId,
            orderId: delivery.orderId,
          },
        }),
      );
    }

    if (driverToken) {
      notificationJobs.push(
        sendPushToToken({
          token: driverToken,
          title: 'Delivery Completed',
          body: `Order #${delivery.orderId} marked as delivered.`,
          data: {
            type: 'DRIVER_DELIVERY_COMPLETED',
            deliveryId,
            orderId: delivery.orderId,
          },
        }),
      );
    }

    const results = await Promise.all(notificationJobs);

    sendJson(response, 200, {
      success: true,
      deliveryId,
      notificationsSent: results.filter(Boolean).length,
      customerTokenFound: Boolean(customerToken),
      driverTokenFound: Boolean(driverToken),
    });
  } catch (error) {
    console.error('❌ API error:', error);
    sendJson(response, 500, {
      success: false,
      message: error.message || 'Internal server error',
    });
  }
};

const server = http.createServer(async (request, response) => {
  if (request.method === 'OPTIONS') {
    sendJson(response, 204, {});
    return;
  }

  if (
    request.method === 'POST' &&
    request.url === '/api/notifications/delivery-complete'
  ) {
    await handleDeliveryCompleteNotification(request, response);
    return;
  }

  sendJson(response, 404, {
    success: false,
    message: 'Route not found',
  });
});

server.listen(PORT, () => {
  console.log(`🚀 Notification API running on port ${PORT}`);
});
