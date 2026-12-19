import { StrictMode, useEffect, useRef, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "swiper/swiper-bundle.css";
import "flatpickr/dist/flatpickr.css";
import "react-toastify/dist/ReactToastify.css";
import App from "./App.tsx";
import { AppWrapper } from "./components/common/PageMeta.tsx";
import { ThemeProvider } from "./context/ThemeContext.tsx";
import "./utils/i18n.ts";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ToastContainer, toast } from "react-toastify";
import { AuthProvider } from "./context/AuthContext.tsx";
import { TooltipProvider } from "./components/ui/tooltip.tsx";
import { subscribeToForegroundMessages } from "./lib/firebase";
import { initZodErrorMap } from "./lib/zod/errorMap";
import { hideMissingPlaceholderImages } from "./lib/placeholderImagesHotfix";

// Initialize global Zod error messages
initZodErrorMap();

// HOTFIX: hide the backend's missing placeholder images (see placeholderImagesHotfix.ts)
hideMissingPlaceholderImages();

// App version - increment this to clear localStorage on deploy
const APP_VERSION = "5.4.4";
const APP_VERSION_KEY = "app_version";

// Check and clear localStorage if version changed
(function checkAppVersion() {
  const storedVersion = localStorage.getItem(APP_VERSION_KEY);
  if (storedVersion !== APP_VERSION) {
    const storedLanguage = localStorage.getItem("language");
    const storedTheme = localStorage.getItem("theme");
    console.log(
      `🔄 App version changed from ${storedVersion} to ${APP_VERSION}. Clearing localStorage...`,
    );
    localStorage.clear();
    if (storedLanguage) localStorage.setItem("language", storedLanguage);
    if (storedTheme) localStorage.setItem("theme", storedTheme);
    localStorage.setItem(APP_VERSION_KEY, APP_VERSION);
  }
})();

type FirebaseNotificationPayload = {
  notification?: { title?: string; body?: string };
  data?: Record<string, string>;
  messageId?: string;
};

// Firebase Push Notification Handler
function FirebaseNotificationHandler({ children }: { children: ReactNode }) {
  const processedMessagesRef = useRef<Map<string, number>>(new Map());
  useEffect(() => {
    let detachForegroundListener = () => {};
    const lan = localStorage.getItem("language") || "ar";

    const shouldShowPayload = (payload: FirebaseNotificationPayload) => {
      const now = Date.now();
      const dedupeTtlMs = 7000;
      const candidateKeys: string[] = [];

      if (payload.messageId) candidateKeys.push(payload.messageId);
      if (payload.data?.notification_id)
        candidateKeys.push(`notification:${payload.data.notification_id}`);
      if (payload.data?.id) candidateKeys.push(`id:${payload.data.id}`);

      const fallbackKey = `${payload.notification?.title ?? ""}|${payload.notification?.body ?? ""}`;
      const dedupeKey = candidateKeys[0] || fallbackKey;

      const lastShownAt = processedMessagesRef.current.get(dedupeKey);
      if (lastShownAt && now - lastShownAt < dedupeTtlMs) {
        console.log("[firebase-admin] 🔁 Duplicate notification skipped", {
          dedupeKey,
        });
        return false;
      }

      processedMessagesRef.current.set(dedupeKey, now);

      processedMessagesRef.current.forEach((timestamp, key) => {
        if (now - timestamp > dedupeTtlMs * 3) {
          processedMessagesRef.current.delete(key);
        }
      });

      return true;
    };

    const showFirebaseToast = (payload: FirebaseNotificationPayload) => {
      if (!shouldShowPayload(payload)) return;
      const title =
        payload.notification?.title || "إشعار جديد من لوحة إدارة قوافل";
      const body = payload.notification?.body;
      const message = body ? `${title}: ${body}` : title;

      toast.info(message, {
        rtl: lan === "ar",
        position: lan === "ar" ? "top-right" : "top-left",
        autoClose: 5000,
      });

      console.log("[firebase-admin] 📬 Toast shown for notification:", {
        title,
        body,
      });

      window.dispatchEvent(
        new CustomEvent("new-notification", {
          detail: { title, body, timestamp: new Date().toISOString() },
        }),
      );
    };

    const swMessageHandler = (event: MessageEvent) => {
      if (!event?.data || typeof event.data !== "object") return;
      const data = event.data as any;
      if (data.type !== "firebase-background-message") return;

      const payload = data.payload as FirebaseNotificationPayload;

      console.log(
        "[firebase-admin] 🔔 Background FCM message forwarded from service worker:",
        payload,
      );
      showFirebaseToast(payload);
    };

    const setupMessaging = async () => {
      console.log("[firebase-admin] Setting up message handlers...");

      // Only setup message handlers, don't generate token here
      // Token should only be generated during login process

      // Handle foreground messages - show toast and log to console
      const messageHandler = (payload: FirebaseNotificationPayload) => {
        console.log(
          "[firebase-admin] 🔔 Foreground FCM message received:",
          payload,
        );

        showFirebaseToast(payload);
      };

      // Store handler for testing
      (
        window as Window & {
          __firebaseMessageHandlers?: Array<typeof messageHandler>;
        }
      ).__firebaseMessageHandlers =
        (
          window as Window & {
            __firebaseMessageHandlers?: Array<typeof messageHandler>;
          }
        ).__firebaseMessageHandlers || [];
      (
        window as Window & {
          __firebaseMessageHandlers?: Array<typeof messageHandler>;
        }
      ).__firebaseMessageHandlers?.push(messageHandler);

      detachForegroundListener = subscribeToForegroundMessages(messageHandler);
    };

    setupMessaging().catch((error) =>
      console.error("[firebase-admin] Messaging setup failed", error),
    );

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.addEventListener("message", swMessageHandler);
    }

    return () => {
      detachForegroundListener();
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.removeEventListener(
          "message",
          swMessageHandler,
        );
      }
    };
  }, []);

  return <>{children}</>;
}

const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <AppWrapper>
            <AuthProvider>
              <FirebaseNotificationHandler>
                <App />
                <ToastContainer
                  position="top-right"
                  autoClose={5000}
                  hideProgressBar={false}
                  newestOnTop
                  closeOnClick
                  rtl={localStorage.getItem("language") === "ar"}
                />
              </FirebaseNotificationHandler>
            </AuthProvider>
          </AppWrapper>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </StrictMode>,
);
