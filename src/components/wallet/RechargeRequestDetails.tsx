import { request } from "@/CubeFetcher";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { IRechargeRequestDetails } from "./types";
import Loading from "../common/Loading";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import { Country } from "../transportations/types";
import { useTranslation } from "react-i18next";
import EditRechargeRequest from "./EditRechargeRequest";
import BackButton from "../common/BackButton";
import { Button } from "../ui/button";
import { Download } from "lucide-react";

export default function RechargeRequestDetails() {
  const { id } = useParams<{ id?: string }>();
  const { data, isLoading } = useQuery({
    queryKey: ["rechrage"],
    queryFn: () =>
      request<IRechargeRequestDetails>(`/admin/wallet-top-up-requests/${id}`),
  });

  const country = useQuery({
    queryKey: ["countries", data?.data?.user.country_id],
    queryFn: async () =>
      request<Country>(`/admin/countries/${data?.data?.user.country_id}`),
    enabled: !!data?.data?.user.country_id,
  });
  const { t } = useTranslation();

  return (
    <>
      <title>{`${t("titles.ataya")}${t("titles.rechargeDetails")}`}</title>
      {isLoading ? (
        <Loading />
      ) : (
        <div className="flex-1 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3 lg:p-6 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
              {t("recharge.detailsTitle")}
            </h3>

            <div className="flex items-center gap-2 shrink-0">
              {data?.data?.status === "pending" && (
                <EditRechargeRequest data={data.data} />
              )}
              <BackButton />
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl">
                {t("recharge.reqDetailstitle")}{" "}
              </CardTitle>
            </CardHeader>
            <CardContent className="w-full  grid lg:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-4 ">
              <div>
                <span className="text-gray-800 font-medium text-lg">
                  {t("recharge.id")}
                </span>
                <Input
                  className="bg-muted rounded-lg p-2 mt-2 h-10"
                  value={data?.data?.unique_id}
                  readOnly
                />
              </div>
              <div>
                <span className="text-gray-800 font-medium text-lg">
                  {" "}
                  {t("recharge.amount")}
                </span>
                <Input
                  className="bg-muted rounded-lg p-2 mt-2 h-10"
                  value={data?.data?.amount}
                  readOnly
                />
              </div>
              <div>
                <span className="text-gray-800 font-medium text-lg">
                  {" "}
                  {t("status.title")}
                </span>
                <Input
                  className="bg-muted rounded-lg p-2 mt-2 h-10"
                  value={t(
                    `financialTransactions.status.${data?.data?.status}`,
                  )}
                  readOnly
                />
              </div>
              <div>
                <span className="text-gray-800 font-medium text-lg">
                  {t("recharge.requestDate")}
                </span>
                <Input
                  className="bg-muted rounded-lg p-2 mt-2 h-10"
                  value={String(data?.data?.top_up_date)}
                  readOnly
                />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">
                {" "}
                {t("recharge.userInfo")}
              </CardTitle>
            </CardHeader>
            <CardContent className="w-full  grid lg:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-4 ">
              <div>
                <span className="text-gray-800 font-medium text-lg">
                  {" "}
                  {t("owner.name")}
                </span>
                <Input
                  className="bg-muted rounded-lg p-2 mt-2 h-10"
                  value={data?.data?.user.name}
                  readOnly
                />
              </div>
              <div>
                <span className="text-gray-800 font-medium text-lg">
                  {" "}
                  {t("create.country")}
                </span>
                <Input
                  className="bg-muted rounded-lg p-2 mt-2 h-10"
                  value={country.data?.data?.name || ""}
                  readOnly
                />
              </div>
              <div>
                <span className="text-gray-800 font-medium text-lg">
                  {t("recharge.email")}
                </span>
                <Input
                  className="bg-muted rounded-lg p-2 mt-2 h-10"
                  value={data?.data?.user.email}
                  readOnly
                />
              </div>
              <div className="text-start">
                <span className="text-gray-800 font-medium text-lg">
                  {t("owner.phone")}
                </span>
                <Input
                  className="bg-muted rounded-lg p-2 mt-2 h-10 "
                  dir="ltr"
                  value={data?.data?.user.phone}
                  readOnly
                />
              </div>
              {data?.data?.user.email_verified_at && (
                <div>
                  <span className="text-gray-800 font-medium text-lg">
                    {t("recharge.emailVer")}
                  </span>
                  <Input
                    className="bg-muted rounded-lg p-2 mt-2 h-10"
                    value={
                      data?.data?.user.email_verified_at
                        ? new Date(data.data.user.email_verified_at)
                          .toISOString()
                          .replace("T", " ")
                          .split(".")[0]
                        : ""
                    }
                    readOnly
                  />
                </div>
              )}

              {data?.data?.user.updated_at && (
                <div>
                  <span className="text-gray-800 font-medium text-lg">
                    {t("recharge.updatedAt")}
                  </span>
                  <Input
                    className="bg-muted rounded-lg p-2 mt-2 h-10"
                    value={
                      data?.data?.user.updated_at
                        ? new Date(data.data.user.updated_at)
                          .toISOString()
                          .replace("T", " ")
                          .split(".")[0]
                        : ""
                    }
                    readOnly
                  />
                </div>
              )}
              {data?.data?.user.deleted_at && (
                <div>
                  <span className="text-gray-800 font-medium text-lg">
                    {t("recharge.deletedAt")}
                  </span>
                  <Input
                    className="bg-muted rounded-lg p-2 mt-2 h-10"
                    value={String(data?.data?.user.deleted_at)}
                    readOnly
                  />
                </div>
              )}
            </CardContent>
          </Card>
          {data?.data?.payment_method_details && (
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">
                  {" "}
                  {t("recharge.paymentMethodinfo")}{" "}
                </CardTitle>
              </CardHeader>
              <CardContent className="w-full  grid lg:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-4 ">
                <div>
                  <span className="text-gray-800 font-medium text-lg">
                    {" "}
                    {t("recharge.paymethod")}
                  </span>
                  <Input
                    className="bg-muted rounded-lg p-2 mt-2 h-10"
                    value={t(`recharge.${data?.data?.payment_method}`)}
                    readOnly
                  />
                </div>
                <div>
                  <span className="text-gray-800 font-medium text-lg ">
                    {t("recharge.accountHolder")}
                  </span>
                  <Input
                    className="bg-muted rounded-lg p-2 mt-2 h-10"
                    value={
                      data?.data?.payment_method_details.account_holder_name
                    }
                    readOnly
                  />
                </div>
                <div>
                  <span className="text-gray-800 font-medium text-lg ">
                    {t("recharge.accountNumber")}
                  </span>
                  <Input
                    className="bg-muted rounded-lg p-2 mt-2 h-10"
                    value={data?.data?.payment_method_details.account_number}
                    readOnly
                  />
                </div>
                <div>
                  <span className="text-gray-800 font-medium text-lg ">
                    iban
                  </span>
                  <Input
                    className="bg-muted rounded-lg p-2 mt-2 h-10"
                    value={data?.data?.payment_method_details.iban}
                    readOnly
                  />
                </div>
                {data?.data?.media_file?.[0].uuid && (
                  <div>
                    <span className="text-gray-800 font-medium text-lg">
                      الفاتورة
                    </span>
                    <a
                      href={`${import.meta.env.VITE_API_BASE_URL_MEDIA || "https://api-staging.qawafels.com"}/media/${data.data.media_file[0].uuid}`}
                      download={"payment_proof"}
                      target="_blank"
                    >
                      <Button className="text-success-700 border border-success-700 flex items-center justify-center gap-3 bg-white hover:bg-white mt-2 font-bold text-base">
                        <Download className="size-5 font-bold" />
                        تحميل صورة الوصل
                      </Button>
                    </a>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </>
  );
}
