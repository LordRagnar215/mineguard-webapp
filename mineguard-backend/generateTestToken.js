const admin = require("firebase-admin");
const serviceAccount = require("../mineguard-9e7ce-firebase-adminsdk-fbsvc-3b11b91369.json"); // Your Firebase JSON file

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const messaging = admin.messaging();

async function generateTestToken() {
  try {
    const testToken = await messaging.send({
      token: "test", // Placeholder (FCM will replace this with a valid token)
      notification: {
        title: "Test Notification",
        body: "This is a test FCM token",
      },
    });
    console.log("Generated Test FCM Token:", testToken);
  } catch (error) {
    console.error("Error generating test FCM token:", error);
  }
}

generateTestToken();
