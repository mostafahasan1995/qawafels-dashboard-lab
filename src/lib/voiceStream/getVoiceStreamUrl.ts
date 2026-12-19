/**
 * WebSocket URL for the admin voice stream (frontend env; not returned by the API).
 * Prefer VITE_VOICE_STREAM_URL; older deployments may still set the legacy env name.
 */
export function getVoiceStreamWsUrl(): string {
  const primary = import.meta.env.VITE_VOICE_STREAM_URL?.trim();
  if (primary) return primary;
  return import.meta.env.VITE_LIVEKIT_URL?.trim() ?? "";
}

export function isVoiceStreamUrlConfigured(): boolean {
  return getVoiceStreamWsUrl().length > 0;
}
