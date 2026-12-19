/// <reference types="vite/client" />
// ImportMeta.env fallback for server builds where vite/client may not resolve
declare global {
  interface ImportMetaEnv {
    readonly VITE_API_BASE_URL?: string;
    readonly VITE_FIREBASE_API_KEY?: string;
    readonly VITE_FIREBASE_AUTH_DOMAIN?: string;
    readonly VITE_FIREBASE_PROJECT_ID?: string;
    readonly VITE_FIREBASE_STORAGE_BUCKET?: string;
    readonly VITE_FIREBASE_MESSAGING_SENDER_ID?: string;
    readonly VITE_FIREBASE_APP_ID?: string;
    readonly VITE_FIREBASE_VAPID_KEY?: string;
    readonly VITE_AUCTIONS_SOCKET_URL?: string;
    readonly VITE_YEARLY_AUCTIONS_SOCKET_URL?: string;
    readonly VITE_VOICE_STREAM_URL?: string;
    readonly VITE_LIVEKIT_URL?: string;
    readonly VITE_GOOGLE_MAPS_API_KEY?: string;
    readonly NEXT_PUBLIC_GOOGLE_MAP_API_KEY?: string;
    readonly DEV?: boolean;
    readonly MODE?: string;
  }

  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }
}

// file-saver (in case @types/file-saver isn't installed)
declare module "file-saver" {
  export function saveAs(
    data: Blob | File | string,
    filename?: string,
    options?: { autoBump?: boolean }
  ): void;
}

export { };
