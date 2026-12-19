import { useQuery } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { Link, useParams } from "react-router-dom";
import { GroupAuctionDetails } from "../../types";
import Loading from "@/components/common/Loading";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import CreateSingleAuction from "../../SingleAuctions/CreateSingleAuction";
import ImportSingleAuctionsFromExcel from "../../SingleAuctions/ImportSingleAuctionsFromExcel";
import { canManageGroupAuctionAnimals } from "../../utils/invalidateGroupAuctionQueries";
import { computeAuctionState } from "../../utils/computeAuctionState";
import TopAnimalsTable from "./TopAnimalsTable";
// import ParticipatingUsersTable from "../ParticipatingUsers/ParticipatingUsersTable";
import YearlyAuctionLiveSection from "./YearlyAuctionLiveSection";
import { useTranslation } from "react-i18next";
import { useCallback, useEffect } from "react";
import { useSortGroupStore } from "./SortingDetailsStore";
import { BuyPaddle } from "../ParticipatingUsers/BuyPaddle";
import { toMoneyNumber } from "@/utils/money";
import BackButton from "@/components/common/BackButton";
import { YearlyAuctionSocketProvider } from "@/lib/socket";
import {
  getYearlySocket,
  getYearlySocketUrl,
} from "@/lib/socket/yearlySocketClient";
// import SocketStatusPanel from "./SocketStatusPanel";
import {
  CheckCircle,
  Clock,
  RadioTower,
  TrendingUp,
  Users,
  Award,
  XCircle,
  Sparkles,
  Trophy,
  Target,
  MapPin,
} from "lucide-react";
import { GroupAuctionMapView } from "@/components/common/GroupAuctionMapView";
import { parseMapCoordinate } from "@/lib/googleMaps/ensureGoogleMapsLoaded";
import GroupSectionCard from "./GroupsSection/GroupsSectionCard";
import { motion } from "framer-motion";
import ParticipatingUsersTable from "../ParticipatingUsers/ParticipatingUsersTable";
import { VoiceStreamPanel } from "./VoiceStreamPanel";
export type { LiveBidder } from "./YearlyAuctionLiveSection";

const GroupAuctionDetailsPage = () => {
  const { id } = useParams<{ id?: string }>();
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["auctions", id],
    queryFn: () => request<GroupAuctionDetails>(`/admin/group-auctions/${id}`),
  });

  const fetchStreamToken = useCallback(async () => {
    const r = await refetch();
    return r.data?.data?.stream_token ?? null;
  }, [refetch]);

  const { setGroupDetails, reset } = useSortGroupStore();
  const token = localStorage.getItem("access_token") ?? undefined;

  // Debug logs for socket connection
  useEffect(() => {
    if (!id) return;

    const socket = getYearlySocket(token);
    const finalUrl = getYearlySocketUrl();

    console.log("[GroupAuctionDetailsPage] Socket Debug Info:", {
      finalUrl,
      socketUrl: finalUrl,
      socketOpts: {
        transports: socket.io.opts.transports,
        upgrade: socket.io.opts.upgrade,
        path: socket.io.opts.path,
        withCredentials: socket.io.opts.withCredentials,
      },
      connected: socket.connected,
      transport: socket.io.engine?.transport?.name || "unknown",
      groupAuctionId: id,
    });

    const handleConnect = () => {
      console.log(
        "[GroupAuctionDetailsPage] Socket connected, joining group_auction room:",
        id,
      );
    };

    const handleDisconnect = (reason: string) => {
      console.log("[GroupAuctionDetailsPage] Socket disconnected:", reason);
    };

    const handleConnectError = (error: Error) => {
      console.error(
        "[GroupAuctionDetailsPage] Socket connect_error:",
        error.message,
      );
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);

    // Log when joining rooms (handled by useYearlyAuctionSocket, but we can monitor)
    const originalEmit: any = socket.emit.bind(socket);
    (socket as any).emit = function (event: any, ...args: any[]) {
      if (event === "group_auction:join" || event === "auction_group:join") {
        console.log(`[GroupAuctionDetailsPage] Emitting ${event}:`, args);
      }
      return originalEmit(event, ...args);
    };

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
    };
  }, [id, token]);

  useEffect(() => {
    if (data?.data?.id && data?.data?.max_allowed_day !== undefined) {
      setGroupDetails(data.data.id, data.data.max_allowed_day);
    }

    return () => {
      // cleanup when leaving the group
      reset();
    };
  }, [data, setGroupDetails, reset]);
  const lan = localStorage.getItem("language");
  const { t } = useTranslation();
  const mapLat = parseMapCoordinate(
    data?.data?.lat ?? data?.data?.latitude,
  );
  const mapLng = parseMapCoordinate(
    data?.data?.lng ?? data?.data?.longitude,
  );
  const hasMapLocation = mapLat != null && mapLng != null;
  const displayAuctionState = data?.data
    ? computeAuctionState(data.data)
    : data?.data?.auction_state;

  return (
    <>
      <title>{`${t("titles.ataya")}${t("titles.groupDetails")}`}</title>
      {isLoading ? (
        <Loading />
      ) : (
        <>
          <div className="flex items-center justify-between mb-2">
            <div className="flex-1" />
            <div className="flex items-center gap-2">
              <BackButton className="p-4 py-5" />
            </div>
          </div>
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col md:flex-row items-start md:items-center justify-between md:space-x-6 space-y-4 md:space-y-0"
          >
            <div className="w-full md:w-1/2">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-bold bg-linear-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent dark:from-white dark:to-gray-300">
                  {data?.data?.title}
                </h3>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, delay: 0.3 }}
                  className="flex items-center justify-end gap-3 "
                >
                  <div
                    className={`flex gap-2 items-center py-2 px-4 rounded-full shadow-lg rtl:flex-wrap-reverse
                  ${
                    displayAuctionState === "live"
                      ? "bg-linear-to-r from-red-500 to-rose-600 text-white shadow-tia-maria/30"
                      : displayAuctionState === "upcoming"
                        ? "bg-linear-to-r from-amber-500 to-yellow-500 text-white shadow-amber-500/30"
                        : "bg-linear-to-r from-gray-500 to-slate-600 text-white shadow-gray-500/30"
                  }
              `}
                  >
                    {displayAuctionState === "live" ? (
                      <RadioTower className="transition-all animate-pulse size-5" />
                    ) : displayAuctionState === "ended" ? (
                      <CheckCircle className="size-5" />
                    ) : (
                      <Clock className="size-5 animate-[spin_10s_linear_infinite]" />
                    )}
                    <span className="font-semibold">
                      {t(`status.${displayAuctionState}`)}
                    </span>
                  </div>
                </motion.div>
              </div>

              <p className="text-gray-600 mt-2 text-base">
                {data?.data?.description}
              </p>
            </div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              whileHover={{ scale: 1.02 }}
              className="w-full md:w-1/2 bg-linear-to-br from-white to-gray-50 border border-gray-100 flex items-center justify-between rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden"
            >
              <div className="p-5">
                <span className="text-xs text-gray-400 uppercase tracking-wider">
                  {t("all.sponcer")}
                </span>
                <h3 className="text-xl font-bold text-gray-800 dark:text-white/90 mt-1">
                  {lan === "en"
                    ? data?.data?.sponsor_en
                    : data?.data?.sponsor_ar}
                </h3>
              </div>
              <div className="bg-linear-to-br from-dawn-pink to-gin p-4 h-full flex items-center">
                <img
                  src={data?.data?.logo.url}
                  className="object-contain h-20 max-w-32 rounded-xl"
                />
              </div>
            </motion.div>
          </motion.div>

          {data?.data && (
            <VoiceStreamPanel
              streamToken={data.data.stream_token}
              auctionIsLive={data.data.auction_state === "live"}
              fetchFreshToken={fetchStreamToken}
              refetchAuction={refetch}
            />
          )}

          <>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h2 className="text-xl font-bold bg-linear-to-r from-brand-500 to-camel bg-clip-text text-transparent my-4 flex items-center gap-2">
                <Sparkles className="size-5 text-brand-500" />
                {t("groupAuctionDetails.statistics")}
              </h2>
            </motion.div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 ">
              {/* Sold Animals Card */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                whileHover={{ scale: 1.03, y: -5 }}
              >
                <Card className="relative overflow-hidden border-0 bg-linear-to-br from-brand-500 to-camel text-white shadow-xl shadow-brand-500/20 hover:shadow-2xl hover:shadow-brand-500/30 transition-all duration-300">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-10 translate-x-10" />
                  <div className="absolute bottom-0 left-0 w-16 h-16 bg-white/10 rounded-full translate-y-8 -translate-x-8" />
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div className="p-2 rounded-xl bg-white/20 backdrop-blur-sm">
                        <Trophy className="size-5" />
                      </div>
                    </div>
                    <CardTitle className="text-sm font-medium text-white/90 mt-2">
                      {data?.data?.animal_type === "horse"
                        ? t("groupAuctionDetails.soldHorses")
                        : t("groupAuctionDetails.soldCamels")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold ">
                      {data?.data?.statistics.auction_groups?.sold || 0}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Not Sold Animals Card */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                whileHover={{ scale: 1.03, y: -5 }}
              >
                <Card className="relative overflow-hidden border-0 bg-linear-to-br from-tia-maria to-camel text-white shadow-xl shadow-tia-maria/20 hover:shadow-2xl hover:shadow-tia-maria/30 transition-all duration-300">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-10 translate-x-10" />
                  <div className="absolute bottom-0 left-0 w-16 h-16 bg-white/10 rounded-full translate-y-8 -translate-x-8" />
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div className="p-2 rounded-xl bg-white/20 backdrop-blur-sm">
                        <XCircle className="size-5" />
                      </div>
                    </div>
                    <CardTitle className="text-sm font-medium text-white/90 mt-2">
                      {data?.data?.animal_type === "horse"
                        ? t("groupAuctionDetails.notSoldHorses")
                        : t("groupAuctionDetails.notSoldCamels")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold">
                      {data?.data?.statistics.auction_groups?.unsold || 0}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Participating Animals Card */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.3 }}
                whileHover={{ scale: 1.03, y: -5 }}
              >
                <Card className="relative overflow-hidden border-0 bg-linear-to-br from-azure to-azure-deep text-white shadow-xl shadow-azure/20 hover:shadow-2xl hover:shadow-azure-deep/30 transition-all duration-300">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-10 translate-x-10" />
                  <div className="absolute bottom-0 left-0 w-16 h-16 bg-white/10 rounded-full translate-y-8 -translate-x-8" />
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div className="p-2 rounded-xl bg-white/20 backdrop-blur-sm">
                        <Target className="size-5" />
                      </div>
                    </div>
                    <CardTitle className="text-sm font-medium text-white/90 mt-2">
                      {data?.data?.animal_type === "horse"
                        ? t("groupAuctionDetails.participatingHorses")
                        : t("groupAuctionDetails.participatingCamels")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold">
                      {data?.data?.statistics.auction_groups?.total || 0}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Withdrawn Animals Card */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.4 }}
                whileHover={{ scale: 1.03, y: -5 }}
              >
                <Card className="relative overflow-hidden border-0 bg-linear-to-br from-amber-500 to-orange-600 text-white shadow-xl shadow-amber-500/20 hover:shadow-2xl hover:shadow-amber-500/30 transition-all duration-300">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-10 translate-x-10" />
                  <div className="absolute bottom-0 left-0 w-16 h-16 bg-white/10 rounded-full translate-y-8 -translate-x-8" />
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div className="p-2 rounded-xl bg-white/20 backdrop-blur-sm">
                        <TrendingUp className="size-5" />
                      </div>
                    </div>
                    <CardTitle className="text-sm font-medium text-white/90 mt-2">
                      {data?.data?.animal_type === "horse"
                        ? t("groupAuctionDetails.withdrawnHorses")
                        : t("groupAuctionDetails.withdrawnCamels")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold">
                      {data?.data?.statistics.auction_groups?.withdrawn || 0}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Participants Card */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.5 }}
                whileHover={{ scale: 1.03, y: -5 }}
              >
                <Card className="relative overflow-hidden border-0 bg-linear-to-br from-camel to-apache text-white shadow-xl shadow-camel/20 hover:shadow-2xl hover:shadow-camel/30 transition-all duration-300">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-10 translate-x-10" />
                  <div className="absolute bottom-0 left-0 w-16 h-16 bg-white/10 rounded-full translate-y-8 -translate-x-8" />
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div className="p-2 rounded-xl bg-white/20 backdrop-blur-sm">
                        <Users className="size-5" />
                      </div>
                    </div>
                    <CardTitle className="text-sm font-medium text-white/90 mt-2">
                      {t("groupAuctionDetails.participants")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold">
                      {data?.data?.statistics.paddles_count || 0}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </>
          {data?.data?.id && (
            <YearlyAuctionSocketProvider
              groupAuctionId={data.data.id}
              token={token}
              onConnect={() => {
                console.log("[GroupAuctionDetailsPage] Socket connected");
              }}
              onConnectError={(error) => {
                console.error(
                  "[GroupAuctionDetailsPage] Socket connect error:",
                  error.message,
                );
              }}
            >
              {data?.data?.auction_state === "live" && (
                <div className="my-4">
                  <YearlyAuctionLiveSection
                    groupAuctionId={data.data.id}
                    groupAuction={data.data}
                  />
                </div>
              )}
              <div className="my-3">
                <GroupSectionCard
                  canEdit={data.data.auction_state === "upcoming"}
                  animalType={data.data.animal_type}
                />
              </div>
            </YearlyAuctionSocketProvider>
          )}
          <>
            {data?.data?.id && data.data.auction_state === "upcoming" && (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.7 }}
                className="bg-linear-to-br from-amber-50 to-orange-50/50 rounded-2xl border border-amber-100 p-6 my-3 shadow-xl"
              >
                <div className="flex justify-between items-center flex-wrap mb-4">
                  <h2 className="text-xl font-bold text-amber-700 flex items-center gap-2">
                    <Clock className="size-5 text-amber-500" />
                    {data?.data?.animal_type === "horse"
                      ? t("groupAuctionDetails.horsesIn")
                      : t("groupAuctionDetails.camelsIn")}
                  </h2>
                  <div className="flex gap-2 flex-wrap">
                    <Link
                      to={{
                        pathname: `/group-auctions/${id}/${data.data.auction_state}/${data.data.animal_type}/participating-animals`,
                        search: `?auction_state=upcoming&status=pending&type=${data.data.auction_type}`,
                      }}
                    >
                      <Button
                        variant={"secondary"}
                        className="bg-linear-to-r from-amber-500 to-orange-500 text-white text-base px-5 py-2 hover:from-amber-600 hover:to-orange-600 rounded-full shadow-lg shadow-amber-500/20"
                      >
                        {t("actions.showAll")}
                      </Button>
                    </Link>
                  </div>
                </div>
                <TopAnimalsTable
                  groupId={data?.data?.id}
                  animalType={data.data.animal_type}
                  auctionStatus="upcoming"
                  status="pending"
                  visibleCount={10}
                  hideToggle
                />
              </motion.div>
            )}
          </>
          <>
            {data?.data && (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.6 }}
                className="bg-linear-to-br from-white to-gray-50/50 rounded-2xl border border-gray-100 p-6 my-3 shadow-xl hover:shadow-2xl transition-all duration-300"
              >
                <div className="flex justify-between items-center flex-wrap mb-4">
                  <h2 className="text-xl font-bold bg-linear-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent flex items-center gap-2">
                    <Award className="size-5 text-brand-500" />
                    {data?.data?.animal_type === "horse"
                      ? t("groupAuctionDetails.horse")
                      : t("groupAuctionDetails.camel")}
                  </h2>
                  <div className="flex gap-2 flex-wrap">
                    {canManageGroupAuctionAnimals(data.data.auction_state) && (
                      <>
                        <CreateSingleAuction
                          maxDay={data.data.max_allowed_day}
                          animalType={data.data.animal_type}
                          groupId={data.data.id}
                          withSort
                        />
                        <ImportSingleAuctionsFromExcel
                          groupId={data.data.id}
                          animalType={data.data.animal_type}
                          onImportSuccess={() => {
                            void refetch();
                          }}
                        />
                      </>
                    )}
                    <Link
                      to={{
                        pathname: `/group-auctions//${id}/${data.data.auction_state}/${data.data.animal_type}/participating-animals`,
                        search: `type=${data.data.auction_type}`,
                      }}
                    >
                      <Button
                        variant={"secondary"}
                        className="bg-linear-to-r from-brand-500 to-camel text-white text-base px-5 py-2 hover:from-brand-600 hover:to-camel rounded-full shadow-lg shadow-brand-500/20 hover:shadow-xl transition-all duration-300"
                      >
                        {t("actions.showAll")}
                      </Button>
                    </Link>
                  </div>
                </div>
                <TopAnimalsTable
                  groupId={data?.data?.id}
                  animalType={data.data.animal_type}
                  visibleCount={10}
                  hideToggle
                  inGroup={false}
                  status="accepted"
                />
              </motion.div>
            )}
          </>

          <>
            {id && (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.8 }}
                className="bg-linear-to-br from-white to-dawn-pink/40 rounded-2xl border border-apache/30 p-6 shadow-xl"
              >
                <div className="flex justify-between items-center flex-wrap mb-4">
                  <h2 className="text-xl font-bold bg-linear-to-r from-camel to-apache bg-clip-text text-transparent flex items-center gap-2">
                    <Users className="size-5 text-camel" />
                    {t("groupAuctionDetails.users")}
                  </h2>
                  {data?.data?.auction_state !== "ended" && (
                    <div className="flex space-x-3">
                      <BuyPaddle
                        groupId={id}
                        paddlePrice={toMoneyNumber(
                          data?.data?.normal_paddle_price,
                          0,
                        )}
                        premuimPrice={toMoneyNumber(
                          data?.data?.premium_paddle_price,
                          0,
                        )}
                        premuimUse={toMoneyNumber(
                          data?.data?.premium_use_times,
                          1,
                        )}
                      />
                    </div>
                  )}
                </div>
                <ParticipatingUsersTable groupId={id} />
              </motion.div>
            )}
          </>
          <>
            {data?.data?.id && data.data.auction_state !== "upcoming" && (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.9 }}
                className="bg-linear-to-br from-white to-success-50/30 rounded-2xl border border-success-100 p-6 my-3 shadow-xl"
              >
                <div className="flex justify-between items-center flex-wrap mb-4">
                  <h2 className="text-xl font-bold bg-linear-to-r from-brand-500 to-camel bg-clip-text text-transparent flex items-center gap-2">
                    <Trophy className="size-5 text-brand-500" />
                    {data?.data?.animal_type === "horse"
                      ? t("groupAuctionDetails.horsesSold")
                      : t("groupAuctionDetails.camelsSold")}
                  </h2>
                  <div className="flex gap-2 flex-wrap">
                    <Link
                      to={{
                        pathname: `/group-auctions/${id}/${data.data.auction_state}/${data.data.animal_type}/participating-animals`,
                        search: `?status=sold&auction_state=ended&type=${data.data.auction_type}`,
                      }}
                    >
                      <Button
                        variant={"secondary"}
                        className="bg-linear-to-r from-brand-500 to-camel text-white text-base px-5 py-2 hover:from-brand-600 hover:to-camel rounded-full shadow-lg shadow-brand-500/20"
                      >
                        {t("actions.showAll")}
                      </Button>
                    </Link>
                  </div>
                </div>
                <TopAnimalsTable
                  groupId={data?.data?.id}
                  animalType={data.data.animal_type}
                  auctionStatus="ended"
                  status="sold"
                  visibleCount={10}
                  hideToggle
                />
              </motion.div>
            )}
          </>

          {hasMapLocation && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="mt-6 mb-2 rounded-2xl border border-gray-100 bg-white p-4 shadow-lg dark:border-white/10 dark:bg-gray-900/40"
            >
              <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-gray-800 dark:text-white">
                <MapPin className="size-5 text-brand-500" />
                {t("groupAuctionDetails.location")}
              </h2>
              <GroupAuctionMapView
                latitude={mapLat}
                longitude={mapLng}
                interactive={false}
                className="h-72 w-full"
              />
              <a
                href={`https://www.google.com/maps?q=${mapLat},${mapLng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block text-sm font-medium text-brand-500 hover:underline dark:text-success-400"
              >
                {t("offers.openInGoogleMaps")}
              </a>
            </motion.div>
          )}
        </>
      )}
    </>
  );
};
export default GroupAuctionDetailsPage;
