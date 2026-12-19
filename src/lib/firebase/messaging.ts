import { firebaseApp } from "./app";
import {
  getMessaging,
  getToken,
  isSupported,
  onMessage,
  type MessagePayload,
  type Messaging,
} from "firebase/messaging";

export const FCM_TOKEN_STORAGE_KEY = "ataya_admin_fcm_token";

export type DeviceType = "android" | "ios" | "web" | "unknown";

type StoredFcmToken = {
  token: string;
  deviceType: DeviceType;
  updatedAt?: string;
};

type MessagingInit = {
  messaging: Messaging;
  registration: ServiceWorkerRegistration;
} | null;

let messagingInitPromise: Promise<MessagingInit> | null = null;

const detectDeviceType = (): DeviceType => {
  if (typeof navigator === "undefined") return "unknown";

  const ua = navigator.userAgent.toLowerCase();
  const platform = navigator.platform?.toLowerCase() || "";

  if (ua.includes("android")) return "android";

  const isiOSDevice =
    /iphone|ipad|ipod/.test(ua) ||
    (platform === "macintel" && (navigator as any).maxTouchPoints > 1);

  if (isiOSDevice) return "ios";

  return "web";
};

const ensureMessaging = async (): Promise<MessagingInit> => {
  if (typeof window === "undefined") return null;

  if (!("serviceWorker" in navigator)) {
    console.info("[firebase-admin] Service workers not supported in this browser.");
    return null;
  }

  const supported = await isSupported().catch(() => false);
  if (!supported) {
    console.info("[firebase-admin] Messaging is not supported in this environment.");
    return null;
  }

  if (!messagingInitPromise) {
    messagingInitPromise = (async () => {
      const swUrlBase = "/firebase-messaging-sw.js";
      const versioned = `${swUrlBase}?v=3`;
      let registration: ServiceWorkerRegistration | null = null;

      const tryRegister = async (url: string) => {
        console.log("[firebase-admin] Registering service worker at:", url);
        return navigator.serviceWorker.register(url, { scope: "/" });
      };

      try {
        registration = await tryRegister(versioned);
        console.log("[firebase-admin] Service worker registered (versioned).");
      } catch (error) {
        console.error(
          "[firebase-admin] Failed to register versioned service worker; retrying without query.",
          error,
        );
        registration = await tryRegister(swUrlBase).catch((err) => {
          console.error(
            "[firebase-admin] Failed to register fallback service worker",
            err,
          );
          return null;
        });
      }

      if (!registration) {
        console.error("[firebase-admin] Service worker registration failed.");
        return null;
      }

      console.log("[firebase-admin] Service worker active state:", registration.active?.state);
      const messaging = getMessaging(firebaseApp);
      console.log("[firebase-admin] Messaging instance created");
      return { messaging, registration };
    })().catch((error) => {
      console.error("[firebase-admin] Failed to initialize messaging", error);
      return null;
    });
  }

  return messagingInitPromise;
};

export const requestFcmToken = async () => {
  console.log("[firebase-admin] requestFcmToken: start");
  const deviceType = detectDeviceType();

  if (typeof window === "undefined") {
    console.warn("[firebase-admin] Server-side; cannot request token.");
    return { token: null, reason: "server" as const, deviceType };
  }

  const vapidKey =
    import.meta.env.VITE_FIREBASE_VAPID_KEY ||
    "BF_fk8VuaX-TqUZVcjDRS84qaUJOfuPtKGC0xlXRB4GQW2KHT0bT1Mhgk6Aa0RO6vEoZ-c0LZyAzwVw7UX3MhEE";
  
  console.log("[firebase-admin] VAPID key present:", !!vapidKey);
  if (!vapidKey) {
    console.warn(
      "[firebase-admin] Missing VITE_FIREBASE_VAPID_KEY; push will not register.",
    );
    return {
      token: null,
      reason: "missing_vapid_key" as const,
      deviceType,
    };
  }

  if (!("Notification" in window)) {
    console.info("[firebase-admin] Notifications are not supported in this browser.");
    return {
      token: null,
      reason: "notifications_not_supported" as const,
      deviceType,
    };
  }

  console.log("[firebase-admin] Requesting notification permission...");
  const permission = await Notification.requestPermission();
  console.log("[firebase-admin] Notification permission result:", permission);
  if (permission !== "granted") {
    console.info(`[firebase-admin] Notification permission: ${permission}`);
    return { token: null, reason: permission as "denied" | "default", deviceType };
  }

  console.log("[firebase-admin] Ensuring messaging setup...");
  const setup = await ensureMessaging();
  if (!setup) {
    console.error("[firebase-admin] Messaging not available after ensureMessaging");
    return {
      token: null,
      reason: "messaging_not_available" as const,
      deviceType,
    };
  }

  console.log("[firebase-admin] Getting FCM token...");
  const token = await getToken(setup.messaging, {
    vapidKey,
    serviceWorkerRegistration: setup.registration,
  }).catch((error) => {
    console.error("[firebase-admin] Error while retrieving FCM token", error);
    return null;
  });

  console.log(
    "[firebase-admin] FCM token result:",
    token ? "TOKEN_RECEIVED" : "TOKEN_NULL",
  );
  return { token, reason: "granted" as const, deviceType };
};

export const getStoredFcmToken = () => {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(FCM_TOKEN_STORAGE_KEY);
    if (!raw) return null;

    try {
      const parsed = JSON.parse(raw) as StoredFcmToken;
      if (parsed && typeof parsed.token === "string") {
        return {
          token: parsed.token,
          deviceType: parsed.deviceType || detectDeviceType(),
          updatedAt: parsed.updatedAt,
        };
      }
    } catch {
      /* not JSON; fall through */
    }

    return {
      token: raw,
      deviceType: detectDeviceType(),
    };
  } catch {
    return null;
  }
};

export const setStoredFcmToken = (
  token: string,
  deviceType: DeviceType = detectDeviceType(),
) => {
  if (typeof window === "undefined") return;
  try {
    const payload: StoredFcmToken = {
      token,
      deviceType,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(
      FCM_TOKEN_STORAGE_KEY,
      JSON.stringify(payload),
    );
    console.log(
      "[firebase-admin] Token stored to localStorage under key:",
      FCM_TOKEN_STORAGE_KEY,
    );
    const stored = window.localStorage.getItem(FCM_TOKEN_STORAGE_KEY);
    console.log(
      "[firebase-admin] Verification: stored token =",
      stored ? "PRESENT" : "MISSING",
      "| device:",
      deviceType,
    );
  } catch (err) {
    console.error("[firebase-admin] Failed to store token to localStorage", err);
  }
};

export const clearStoredFcmToken = () => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(FCM_TOKEN_STORAGE_KEY);
    console.log("[firebase-admin] FCM token cleared from localStorage");
  } catch (err) {
    console.error("[firebase-admin] Failed to clear FCM token", err);
  }
};

export const getOrRequestFcmToken = async () => {
  const stored = getStoredFcmToken();
  if (stored) {
    console.log(
      "[firebase-admin] getOrRequestFcmToken: stored token = PRESENT",
      "| device:",
      stored.deviceType,
    );
    const { token, deviceType, updatedAt } = stored;
    return { token, deviceType, updatedAt, reason: "stored" as const };
  }

  console.log("[firebase-admin] getOrRequestFcmToken: stored token = MISSING");
  const { token, reason, deviceType } = await requestFcmToken();
  if (token) {
    setStoredFcmToken(token, deviceType);
  }
  return { token, reason, deviceType };
};

export const subscribeToForegroundMessages = (
  handler: (payload: MessagePayload) => void,
) => {
  if (typeof window === "undefined") return () => {};

  let unsubscribe: () => void = () => {};

  ensureMessaging()
    .then((setup) => {
      if (!setup) return;
      unsubscribe = onMessage(setup.messaging, handler);
    })
    .catch((error) => {
      console.error("[firebase-admin] Failed to attach foreground listener", error);
    });

  return () => unsubscribe();
};

export type { MessagePayload };
