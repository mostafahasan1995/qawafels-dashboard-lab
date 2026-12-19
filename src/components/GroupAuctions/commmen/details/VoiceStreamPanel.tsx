import { useCallback, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  Mic,
  MicOff,
  Radio,
  Unplug,
  RefreshCw,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getVoiceStreamWsUrl,
  isVoiceStreamUrlConfigured,
} from "@/lib/voiceStream/getVoiceStreamUrl";
import { useGroupAuctionVoiceStream } from "./useGroupAuctionVoiceStream";

const ERROR_I18N: Record<string, string> = {
  VOICE_ERR_NO_STREAM_URL: "voiceStream.errors.noStreamUrl",
  VOICE_ERR_NO_TOKEN: "voiceStream.errors.noToken",
  VOICE_ERR_CONNECTION: "voiceStream.errors.connection",
  VOICE_ERR_MIC: "voiceStream.errors.mic",
  VOICE_ERR_STOP_MIC: "voiceStream.errors.stopMic",
};

type Props = {
  streamToken: string | null | undefined;
  auctionIsLive: boolean;
  fetchFreshToken: () => Promise<string | null>;
  refetchAuction: () => Promise<unknown>;
};

export function VoiceStreamPanel({
  streamToken,
  auctionIsLive,
  fetchFreshToken,
  refetchAuction,
}: Props) {
  const { t } = useTranslation();
  const remoteAudioContainerRef = useRef<HTMLDivElement>(null);
  const voiceStreamWsUrl = getVoiceStreamWsUrl();
  const streamUrlOk = isVoiceStreamUrlConfigured();

  const {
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
  } = useGroupAuctionVoiceStream({
    voiceStreamWsUrl,
    streamToken,
    auctionIsLive,
    fetchFreshToken,
    remoteAudioContainerRef,
  });

  const errorDisplay = useMemo(() => {
    if (!errorMessage) return null;
    const key = ERROR_I18N[errorMessage];
    return key ? t(key) : errorMessage;
  }, [errorMessage, t]);

  const streamAvailable =
    auctionIsLive && !!streamToken?.length && streamUrlOk;

  const statusLabel = useMemo(() => {
    if (!auctionIsLive) return t("voiceStream.status.auctionNotLive");
    if (!streamUrlOk) return t("voiceStream.status.streamUrlNotConfigured");
    if (!streamToken) return t("voiceStream.status.noToken");
    if (isReconnecting) return t("voiceStream.status.reconnecting");
    if (isConnecting) return t("voiceStream.status.connecting");
    if (isConnected && isMicOn) return t("voiceStream.status.streaming");
    if (isConnected) return t("voiceStream.status.listening");
    return t("voiceStream.status.disconnected");
  }, [
    auctionIsLive,
    streamUrlOk,
    streamToken,
    isConnecting,
    isReconnecting,
    isConnected,
    isMicOn,
    t,
  ]);

  const busy = isConnecting || isReconnecting;

  const onRefetch = useCallback(async () => {
    setErrorMessage(null);
    await refetchAuction();
  }, [refetchAuction, setErrorMessage]);

  return (
    <Card className="my-4 border-azure/30 bg-linear-to-br from-azure/10 to-white shadow-md dark:border-azure/40 dark:from-azure-deep/40 dark:to-gray-900/40">
      <CardHeader className="pb-2">
        <CardTitle className="flex flex-wrap items-center gap-2 text-lg text-azure-deep dark:text-white/90">
          <Radio className="size-5 shrink-0 text-azure" />
          {t("voiceStream.title")}
        </CardTitle>
        <p className="text-sm text-azure-deep/80 dark:text-white/70">
          {t("voiceStream.subtitle")}
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        <div
          ref={remoteAudioContainerRef}
          className="sr-only"
          aria-hidden
        />

        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-medium text-gray-700 dark:text-gray-200">
            {t("voiceStream.statusLabel")}:
          </span>
          <span
            className={
              streamAvailable
                ? "text-success-700 dark:text-success-400"
                : "text-amber-800 dark:text-amber-200"
            }
          >
            {statusLabel}
          </span>
        </div>

        {isMicOn && (
          <p className="flex items-center gap-1.5 text-sm text-success-700 dark:text-success-400">
            <Mic className="size-4" />
            {t("voiceStream.micOn")}
          </p>
        )}
        {isConnected && !isMicOn && streamAvailable && (
          <p className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-300">
            <MicOff className="size-4" />
            {t("voiceStream.micOffListening")}
          </p>
        )}

        {errorDisplay && (
          <div
            className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200"
            role="alert"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{errorDisplay}</span>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            className="bg-azure hover:bg-azure-deep text-white"
            disabled={
              !streamAvailable ||
              busy ||
              (isConnected && isMicOn)
            }
            onClick={() => void startVoiceStream()}
          >
            {busy ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Mic className="size-4" />
            )}
            <span className="ms-1.5">{t("voiceStream.start")}</span>
          </Button>

          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={!isConnected || !isMicOn || busy}
            onClick={() => void stopVoiceStream()}
          >
            <MicOff className="size-4" />
            <span className="ms-1.5">{t("voiceStream.stop")}</span>
          </Button>

          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={!streamAvailable || busy}
            onClick={() => void resumeVoiceStream()}
          >
            <RefreshCw className="size-4" />
            <span className="ms-1.5">{t("voiceStream.resume")}</span>
          </Button>

          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={!isConnected || busy}
            onClick={() => void disconnectRoom()}
          >
            <Unplug className="size-4" />
            <span className="ms-1.5">{t("voiceStream.leaveRoom")}</span>
          </Button>

          {auctionIsLive && !streamToken && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => void onRefetch()}
            >
              <RefreshCw className="size-4" />
              <span className="ms-1.5">{t("voiceStream.refreshToken")}</span>
            </Button>
          )}
        </div>

        {!auctionIsLive && (
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {t("voiceStream.hint.notLive")}
          </p>
        )}
        {auctionIsLive && !streamUrlOk && (
          <p className="text-xs text-amber-800 dark:text-amber-200">
            {t("voiceStream.hint.configureStreamUrl")}
          </p>
        )}
        {auctionIsLive && streamUrlOk && !streamToken && (
          <p className="text-xs text-amber-800 dark:text-amber-200">
            {t("voiceStream.hint.noTokenDetail")}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
