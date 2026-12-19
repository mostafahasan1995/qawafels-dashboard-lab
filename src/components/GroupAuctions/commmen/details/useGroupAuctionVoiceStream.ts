import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import {
  ConnectionState,
  Room,
  RoomEvent,
  Track,
  type RemoteParticipant,
  type RemoteTrack,
  type RemoteTrackPublication,
} from "livekit-client";

type UseArgs = {
  voiceStreamWsUrl: string;
  /** Latest token from group auction show response; may be stale until refetch */
  streamToken: string | null | undefined;
  auctionIsLive: boolean;
  fetchFreshToken: () => Promise<string | null>;
  remoteAudioContainerRef: RefObject<HTMLDivElement | null>;
};

export function useGroupAuctionVoiceStream({
  voiceStreamWsUrl,
  streamToken,
  auctionIsLive,
  fetchFreshToken,
  remoteAudioContainerRef,
}: UseArgs) {
  const roomRef = useRef<Room | null>(null);
  const remoteElsRef = useRef<Map<string, HTMLAudioElement>>(new Map());

  const [isConnecting, setIsConnecting] = useState(false);
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isMicOn, setIsMicOn] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const clearRemoteElements = useCallback(() => {
    remoteElsRef.current.forEach((el) => {
      el.remove();
    });
    remoteElsRef.current.clear();
  }, []);

  const bindRoomEvents = useCallback(
    (room: Room) => {
      room.on(
        RoomEvent.TrackSubscribed,
        (
          track: RemoteTrack,
          publication: RemoteTrackPublication,
          participant: RemoteParticipant,
        ) => {
          if (track.kind !== Track.Kind.Audio || participant.isLocal) return;
          const container = remoteAudioContainerRef.current;
          if (!container) return;
          const sid = publication.trackSid;
          if (remoteElsRef.current.has(sid)) return;
          const el = track.attach() as HTMLAudioElement;
          el.autoplay = true;
          el.setAttribute("playsinline", "true");
          container.appendChild(el);
          remoteElsRef.current.set(sid, el);
        },
      );

      room.on(
        RoomEvent.TrackUnsubscribed,
        (
          track: RemoteTrack,
          publication: RemoteTrackPublication,
          participant: RemoteParticipant,
        ) => {
          if (participant.isLocal) return;
          const sid = publication.trackSid;
          const el = remoteElsRef.current.get(sid);
          if (el) {
            track.detach(el);
            el.remove();
            remoteElsRef.current.delete(sid);
          } else {
            track.detach();
          }
        },
      );

      room.on(RoomEvent.Disconnected, () => {
        if (roomRef.current === room) {
          roomRef.current = null;
        }
        setIsConnected(false);
        setIsMicOn(false);
        setIsConnecting(false);
        setIsReconnecting(false);
        clearRemoteElements();
      });
    },
    [remoteAudioContainerRef, clearRemoteElements],
  );

  const disconnectRoom = useCallback(async () => {
    const r = roomRef.current;
    roomRef.current = null;
    if (r) {
      r.removeAllListeners();
      await r.disconnect().catch(() => undefined);
    }
    clearRemoteElements();
    setIsConnected(false);
    setIsMicOn(false);
    setIsConnecting(false);
    setIsReconnecting(false);
  }, [clearRemoteElements]);

  useEffect(() => {
    return () => {
      const r = roomRef.current;
      roomRef.current = null;
      if (r) {
        r.removeAllListeners();
        void r.disconnect();
      }
      remoteElsRef.current.forEach((el) => el.remove());
      remoteElsRef.current.clear();
    };
  }, []);

  const ensureConnected = useCallback(
    async (preferFreshToken: boolean): Promise<Room | null> => {
      const url = voiceStreamWsUrl.trim();
      if (!url) {
        setErrorMessage("VOICE_ERR_NO_STREAM_URL");
        return null;
      }

      let token: string | null | undefined = preferFreshToken
        ? null
        : streamToken;
      if (preferFreshToken || !token) {
        token = await fetchFreshToken();
      }
      if (!token) {
        setErrorMessage("VOICE_ERR_NO_TOKEN");
        return null;
      }

      let room = roomRef.current;
      if (room && room.state === ConnectionState.Connected) {
        return room;
      }

      if (room) {
        room.removeAllListeners();
        await room.disconnect().catch(() => undefined);
        roomRef.current = null;
      }

      if (preferFreshToken) setIsReconnecting(true);
      else setIsConnecting(true);
      setErrorMessage(null);

      room = new Room({
        adaptiveStream: true,
        dynacast: true,
      });
      bindRoomEvents(room);
      roomRef.current = room;

      try {
        await room.connect(url, token, { autoSubscribe: true });
        setIsConnected(true);
        return room;
      } catch {
        setErrorMessage("VOICE_ERR_CONNECTION");
        room.removeAllListeners();
        await room.disconnect().catch(() => undefined);
        roomRef.current = null;
        return null;
      } finally {
        setIsConnecting(false);
        setIsReconnecting(false);
      }
    },
    [
      voiceStreamWsUrl,
      streamToken,
      fetchFreshToken,
      bindRoomEvents,
    ],
  );

  /** Connect (if needed) and publish microphone; remote audio attaches automatically (non-local only). */
  const startVoiceStream = useCallback(async () => {
    if (!auctionIsLive) return;
    setErrorMessage(null);

    const room =
      roomRef.current?.state === ConnectionState.Connected
        ? roomRef.current
        : await ensureConnected(false);

    if (!room) return;

    try {
      await room.startAudio();
    } catch {
      /* may fail before user gesture; Start button is a gesture */
    }

    try {
      await room.localParticipant.setMicrophoneEnabled(true);
      setIsMicOn(room.localParticipant.isMicrophoneEnabled);
    } catch {
      setErrorMessage("VOICE_ERR_MIC");
    }
  }, [auctionIsLive, ensureConnected]);

  /** Stop broadcasting; stay in room to keep hearing others (no local playback of self). */
  const stopVoiceStream = useCallback(async () => {
    const room = roomRef.current;
    if (!room || room.state !== ConnectionState.Connected) return;
    try {
      await room.localParticipant.setMicrophoneEnabled(false);
      setIsMicOn(room.localParticipant.isMicrophoneEnabled);
    } catch {
      setErrorMessage("VOICE_ERR_STOP_MIC");
    }
  }, []);

  /** After full disconnect or failed token: refetch token, reconnect, then publish mic. */
  const resumeVoiceStream = useCallback(async () => {
    if (!auctionIsLive) return;
    setErrorMessage(null);

    if (roomRef.current?.state === ConnectionState.Connected) {
      const room = roomRef.current;
      try {
        await room.startAudio();
        await room.localParticipant.setMicrophoneEnabled(true);
        setIsMicOn(room.localParticipant.isMicrophoneEnabled);
      } catch {
        setErrorMessage("VOICE_ERR_MIC");
      }
      return;
    }

    const room = await ensureConnected(true);
    if (!room) return;

    try {
      await room.startAudio();
    } catch {
      /* ignore */
    }

    try {
      await room.localParticipant.setMicrophoneEnabled(true);
      setIsMicOn(room.localParticipant.isMicrophoneEnabled);
    } catch {
      setErrorMessage("VOICE_ERR_MIC");
    }
  }, [auctionIsLive, ensureConnected]);

  return {
    isConnecting,
    isReconnecting,
    isConnected,
    isMicOn,
    errorMessage,
    setErrorMessage,
    startVoiceStream,
    stopVoiceStream,
    resumeVoiceStream,
    disconnectRoom,
  };
}
