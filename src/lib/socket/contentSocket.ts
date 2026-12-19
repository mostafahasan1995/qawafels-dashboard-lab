import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

const SOCKET_URL =
  import.meta.env.VITE_CONTENT_SOCKET_URL ||
  "https://realtime-staging.qawafels.com/content";

/**
 * Notify all website visitors that content/settings changed so they can
 * refetch instantly without a page refresh.
 *
 * Connects lazily on first save, authenticates with the admin token, and
 * emits `content:invalidate` on the /content namespace.
 */
export const emitContentInvalidate = (
  keys: string[],
  token?: string,
): Promise<boolean> => {
  return new Promise((resolve) => {
    try {
      if (!socket) {
        socket = io(SOCKET_URL, {
          transports: ["polling"],
          upgrade: false,
          withCredentials: true,
          auth: token ? { token } : {},
          autoConnect: false,
          reconnection: true,
          reconnectionAttempts: 3,
          timeout: 8000,
        });

        socket.on("connect_error", (error) => {
          console.warn("[Content Socket] connection error:", error.message);
        });
      }

      if (token) {
        const currentAuth = (socket.auth as Record<string, unknown>) || {};
        if (token !== currentAuth.token) {
          socket.auth = { token };
          if (socket.connected) {
            socket.disconnect();
            void socket.connect();
          }
        }
      }

      let settled = false;
      const finish = (ok: boolean) => {
        if (!settled) {
          settled = true;
          resolve(ok);
        }
      };

      const send = () => {
        socket!.timeout(5000).emit(
          "content:invalidate",
          { keys },
          (err: unknown, res: unknown) => {
            finish(!err && !!(res as { success?: boolean })?.success);
          },
        );
      };

      if (socket.connected) {
        send();
      } else {
        socket.once("connect", send);
        socket.connect();
      }

      setTimeout(() => finish(false), 9000);
    } catch {
      resolve(false);
    }
  });
};
