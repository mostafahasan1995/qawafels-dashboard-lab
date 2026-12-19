// Firebase Messaging service worker: handles background notifications for Admin panel
// v3 - fixed syntax for service worker compatibility
importScripts(
  "https://www.gstatic.com/firebasejs/11.0.2/firebase-app-compat.js",
);
importScripts(
  "https://www.gstatic.com/firebasejs/11.0.2/firebase-messaging-compat.js",
);

var firebaseConfig = {
  apiKey: "AIzaSyCf6iGsQ9qkhbuEcKUGmgjipdWu9cwNuyc",
  authDomain: "ataya-b42e1.firebaseapp.com",
  projectId: "ataya-b42e1",
  storageBucket: "ataya-b42e1.firebasestorage.app",
  messagingSenderId: "502296673521",
  appId: "1:502296673521:web:6158edfb7e67bf750d3d50",
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

var messaging = firebase.messaging();

messaging.onBackgroundMessage(function (payload) {
  console.log("[firebase-messaging-sw.js] Background message", payload);

  self.clients
    .matchAll({ type: "window", includeUncontrolled: true })
    .then(function (clientList) {
      clientList.forEach(function (client) {
        client.postMessage({
          type: "firebase-background-message",
          payload: payload,
        });
      });
    })
    .catch(function (err) {
      console.error(
        "[firebase-messaging-sw.js] Failed to postMessage to clients",
        err,
      );
    });

  if (payload.notification) {
    console.log(
      "[firebase-messaging-sw.js] Notification payload present; Firebase will display it. Skipping manual showNotification.",
    );
    return;
  }

  var notificationTitle =
    (payload.data && payload.data.title) || "إشعار جديد من لوحة إدارة قوافل";
  var notificationOptions = {
    body: (payload.data && payload.data.body) || "",
    icon: (payload.data && payload.data.icon) || "/logo.png",
    data: payload.data,
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
