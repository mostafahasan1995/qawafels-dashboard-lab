import { useQuery } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import Loading from "../common/Loading";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { CustomerDetails } from "./types";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { SaudiRiyal } from "lucide-react";
import BackButton from "../common/BackButton";
import UserFinances from "./UserFinances";

const CustomerDetailsPage = () => {
  const { id } = useParams<{ id?: string }>();
  const { data, isLoading } = useQuery({
    queryKey: ["users", id],
    queryFn: () => request<CustomerDetails>(`/admin/users/${id}`),
  });

  const { t } = useTranslation();
  return (
    <>
      <title>{`${t("titles.ataya")}${t("titles.customers")}`}</title>
      {isLoading ? (
        <Loading />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-end mb-2">
            <BackButton className="p-4 py-5" />
          </div>
          <div className="flex justify-between sm:flex-row flex-col gap-4">
            {/* user details */}
            <Card className="py-0 sm:w-7/11 bg-white shadow-xl overflow-hidden hover:shadow-2xl transition-shadow duration-300 ">
              {/* Header */}
              <CardHeader className=" bg-[radial-gradient(circle_at_top_left,#16a34a_0%,#16803d_25%,#14532d_100%)] p-6 flex justify-between items-center">
                <CardTitle className="text-white sm:text-2xl text-lg font-bold">
                  {[data?.data?.first_name, data?.data?.last_name]
                    .filter(Boolean)
                    .join(" ") || data?.data?.name || "—"}
                </CardTitle>
                <span
                  className={`px-4 py-1 text-sm font-semibold rounded-full uppercase tracking-wide ${
                    data?.data?.deleted_at
                      ? "bg-red-100 text-red-700"
                      : "bg-success-100 text-success-700"
                  }`}
                >
                  {data?.data?.deleted_at
                    ? t("customer.deleted")
                    : t("customer.active")}
                </span>
              </CardHeader>

              <CardContent className="p-6 space-y-4 grid md:grid-cols-2">
                <div className="flex items-center gap-3">
                  <span className="text-gray-500">
                    <i className="ri-mail-line"></i>
                  </span>
                  <span className="font-medium text-gray-700">
                    {t("recharge.email")} :
                  </span>
                  <span className="text-gray-900">
                    {data?.data?.email || "-"}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-gray-500">
                    <i className="ri-phone-line"></i>
                  </span>
                  <span className="font-medium text-gray-700">
                    {t("owner.phone")}:
                  </span>
                  <span className="text-gray-900" dir="ltr">
                    {data?.data?.phone}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-gray-500">
                    <i className="ri-profile-line"></i>
                  </span>
                  <span className="font-medium text-gray-700">
                    {t("userProfile.idNumber")}:
                  </span>
                  <span className="text-gray-900" dir="ltr">
                    {data?.data?.id_number || "-"}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-gray-500">
                    <i className="ri-map-pin-line"></i>
                  </span>
                  <span className="font-medium text-gray-700">
                    {t("auctionDetails.address")}:
                  </span>
                  <span className="text-gray-900">
                    {data?.data?.country?.name}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-gray-500">
                    <i className="ri-user-line"></i>
                  </span>
                  <span className="font-medium text-gray-700">
                    {t("animal.gender")}:
                  </span>
                  <span className="text-gray-900 capitalize">
                    {t(`gender.${data?.data?.gender}`) || "-"}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* avalable balance */}
            <Card className=" sm:w-5/11 rounded-2xl border-0  bg-[radial-gradient(circle_at_top_left,#16a34a_0%,#15803d_45%,#14532d_100%)] shadow-xl overflow-hidden hover:shadow-2xl transition-shadow duration-300">
              <CardHeader>
                <div className="w-fit px-5 py-2 bg-white/10 border border-white/20 rounded-full">
                  <CardTitle className="sm:text-2xl text-lg text-white front-semibold">
                    {t("customer.balance")}
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <span className="sm:text-3xl text-2xl text-white font-bold flex items-center">
                  {data?.data?.balance?.available_balance}
                  <SaudiRiyal className="size-8 text-[#FFD700] ms-2" />
                </span>
              </CardContent>
              <CardFooter>
                <span className="sm:text-base text-sm flex text-white">
                  {t("customer.withdraw")}
                  <p className="font-semibold ms-1">STC Pay.</p>
                </span>
              </CardFooter>
            </Card>
          </div>
          <div className="grid lg:grid-cols-4 grid-cols-2 gap-3">
            {/* total balance */}
            <Card className="gap-4 shadow-xl overflow-hidden hover:shadow-2xl transition-shadow duration-300">
              <CardHeader>
                <CardTitle className="sm:text-2xl text-lg text-brand-500 front-semibold">
                  {t("customer.total")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <span
                  className={`sm:text-2xl text-xl font-bold flex items-center ${
                    data?.data?.balance?.current_balance?.includes("-")
                      ? "text-red-700"
                      : "text-success-700"
                  }`}
                >
                  {data?.data?.balance?.current_balance}
                  <SaudiRiyal className="size-6 ms-2" />
                </span>
              </CardContent>
              <CardFooter>
                <span className="text-sm flex text-gray-600 font-semibold">
                  {t("customer.math")}
                </span>
              </CardFooter>
            </Card>
            {/* commision */}
            <Card className="gap-4 shadow-xl overflow-hidden hover:shadow-2xl transition-shadow duration-300">
              <CardHeader>
                <CardTitle className="sm:text-2xl text-lg text-brand-500 front-semibold">
                  {t("customer.comp")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <span
                  className={`sm:text-2xl text-xl font-bold flex items-center text-red-700`}
                >
                  {data?.data?.balance?.company_commission}
                  <SaudiRiyal className="size-6 ms-2" />
                </span>
              </CardContent>
              <CardFooter>
                <span className="text-sm flex text-gray-600 font-semibold">
                  {t("customer.comp")}
                </span>
              </CardFooter>
            </Card>

            {/* pending */}
            <Card className="gap-4 shadow-xl overflow-hidden hover:shadow-2xl transition-shadow duration-300">
              <CardHeader>
                <CardTitle className="sm:text-2xl text-lg text-brand-500 front-semibold">
                  {t("customer.pending")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <span
                  className={`sm:text-2xl text-xl font-bold flex items-center text-yellow-700`}
                >
                  {data?.data?.balance?.pending_balance}
                  <SaudiRiyal className="size-6 ms-2" />
                </span>
              </CardContent>
              <CardFooter>
                <span className="text-sm flex text-gray-600 font-semibold">
                  {t("customer.pendingDet")}
                </span>
              </CardFooter>
            </Card>
            {/* dues */}
            <Card className="gap-4 shadow-xl overflow-hidden hover:shadow-2xl transition-shadow duration-300">
              <CardHeader>
                <CardTitle className="sm:text-2xl text-lg text-brand-500 front-semibold">
                  {t("customer.due")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <span
                  className={`sm:text-2xl text-xl font-bold flex items-center text-red-700`}
                >
                  {data?.data?.balance?.amount_due}
                  <SaudiRiyal className="size-6 ms-2" />
                </span>
              </CardContent>
              <CardFooter>
                <span className="text-sm flex text-gray-600 font-semibold">
                  {t("customer.dueDet")}
                </span>
              </CardFooter>
            </Card>
          </div>

          {id && <UserFinances id={id} />}
        </div>
      )}
    </>
  );
};
export default CustomerDetailsPage;
