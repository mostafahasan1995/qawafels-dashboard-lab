import CreateModal from "@/components/common/CreateModal";
import { Button } from "@/components/ui/button";
import { request } from "@/CubeFetcher";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, Eye, SaudiRiyal } from "lucide-react";
import { useMemo, useState } from "react";
import { FinancialTransaction } from "./Payments";
import { t } from "i18next";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "react-toastify";
import z from "zod";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Form from "@/components/form/Form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import UploadFile from "@/components/common/UploadFile";

export default function PaymentDetails({ id }: { id: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [openUser, setOpenUser] = useState(false);
  const [openPay, setOpenPay] = useState(false);
  const [openApproveModal, setOpenApproveModal] = useState(false);
  const { data, isLoading } = useQuery({
    queryKey: ["financial-transactions", id],
    queryFn: () =>
      request<FinancialTransaction>(`/admin/financial-transactions/${id}`),
    enabled: !!id && isOpen,
  });
  console.log(data?.data?.payment_method_details);
  const formSchema = z
    .object({
      status: z.string().nonempty().min(1),
      files: z
        .object({
          id: z.string().nullable().optional(),
          url: z.string(),
        })
        .optional()
        .nullable(),
    })
    .superRefine((data, ctx) => {
      if (data.status === "approved" && !data.files?.url) {
        ctx.addIssue({
          path: ["files.url"],
          code: z.ZodIssueCode.custom,
          message: t("create.required"),
        });
      }
    });
  const lan = useMemo(() => localStorage.getItem("language") ?? "ar", []);
  const isRtl = lan === "ar";
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      status: data?.data?.status || "",
    },
  });
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (values: any) => {
      const res = await request(`/admin/financial-transactions/${id}`, {
        method: "PUT",
        body: values,
      });

      if (res.success) {
        queryClient.invalidateQueries({
          queryKey: ["financial-transactions"],
        });
        toast.success(t("actions.updated"));
        setIsOpen(false);
      }
      return res;
    },
    onError: (e: any) => {
      if (e.errors.errors) toast.error(e.errors.errors);
      console.log(e);
    },
  });
  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      if (values.files?.url) {
        await mutation.mutateAsync({
          files: [
            {
              collection_name: "payment_proof",
              url: values.files.url,
            },
          ],
        });
      }

      if (values.status !== "pending") {
        await mutation.mutateAsync({
          status: values.status,
        });
      }
    } catch (e) {
      console.log(e);
    }
  }

  return (
    <>
      <FormProvider {...form}>
        <CreateModal
          isOpen={isOpen}
          setIsOpen={setIsOpen}
          trigger={
            <Button size={"icon"} variant={"secondary"}>
              <Eye className="size-4" />
            </Button>
          }
          contentProps={{
            className: "w-full sm:max-w-2xl overflow-y-auto max-h-[90vh]",
          }}
        >
          {isLoading ? (
            <motion.div
              className="mt-5 flex flex-col gap-5 p-5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              {Array.from({ length: 4 }).map((_, idx) => (
                <motion.div
                  key={idx}
                  className="flex gap-4 bg-white dark:bg-gray-900 rounded-2xl shadow-lg overflow-hidden animate-pulse"
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: idx * 0.1, duration: 0.4 }}
                >
                  <div className="flex-1 flex flex-col justify-between p-4">
                    <div className="flex justify-between items-center mb-2">
                      <div className="h-4 w-24 bg-gray-300 dark:bg-gray-600 rounded-md" />
                      <div className="h-4 w-12 bg-gray-300 dark:bg-gray-600 rounded-md" />
                    </div>

                    <div className="flex-1 flex flex-col justify-center gap-2">
                      <div className="h-3 w-full bg-gray-300 dark:bg-gray-600 rounded-md" />
                      <div className="h-3 w-5/6 bg-gray-300 dark:bg-gray-600 rounded-md" />
                    </div>

                    <div className="flex justify-between items-center mt-3">
                      <div className="h-5 w-16 bg-gray-300 dark:bg-gray-600 rounded-md" />
                      <div className="h-5 w-10 bg-gray-300 dark:bg-gray-600 rounded-md" />
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          ) : data?.data ? (
            <Form className="space-y-3" onSubmit={form.handleSubmit(onSubmit)}>
              <div className="mb-4 flex items-center justify-between flex-wrap gap-2">
                <div className="text-2xl font-semibold">
                  {t("payments.title")}
                </div>
              </div>

              <div
                className={cn(
                  "rounded-2xl bg-linear-to-br p-5 text-white",
                  data.data.status === "pending"
                    ? "from-amber-500 to-amber-700"
                    : data.data.status === "approved"
                      ? "from-brand-500 to-brand-700"
                      : "from-red-500 to-red-700",
                )}
              >
                <div className="flex items-start justify-between ltr:flex-row-reverse">
                  <div className={cn(isRtl ? "text-right" : "text-left")}>
                    <div
                      className={cn(
                        "text-2xl font-extrabold flex items-center gap-1",
                        isRtl ? "justify-end" : "justify-start",
                      )}
                      dir="ltr"
                    >
                      <SaudiRiyal className="size-5" />

                      {data?.data?.amount}
                    </div>
                    <div className="mt-1 text-sm text-white/85" dir="ltr">
                      {data?.data?.transaction_date ?? data?.data?.created_at}
                    </div>
                    <div className="mt-1 text-sm text-white/90 font-semibold">
                      {t(`recharge.${data?.data?.payment_method}`)}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 items-end">
                    <div
                      className="inline-flex items-center rounded-full bg-white/40 px-3 py-1 text-sm font-semibold w-fit"
                      dir="ltr"
                    >
                      {data?.data?.unique_id}
                    </div>
                    <div className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-sm font-semibold">
                      {t(`financialTransactions.status.${data?.data?.status}`)}
                    </div>
                  </div>
                </div>
              </div>

              <Card className="rounded-2xl bg-white shadow-sm gap-2">
                <CardHeader className="flex items-center justify-between ">
                  <div className="flex-col items-center ">
                    <CardTitle className="font-semibold">
                      {t("payments.userDet")}
                    </CardTitle>
                    <CardDescription className="mt-1 text-sm text-muted-foreground">
                      {t(
                        `financialTransactions.direction.${data?.data?.direction}`,
                      )}
                    </CardDescription>
                  </div>
                  <Button
                    variant="ghost"
                    onClick={() => setOpenUser(!openUser)}
                  >
                    <ChevronDown
                      className={cn(
                        "size-4 transition-transform",
                        openUser && "rotate-180",
                      )}
                    />
                  </Button>
                </CardHeader>

                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{
                    height: openUser ? "auto" : 0,
                    opacity: openUser ? 1 : 0,
                  }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">
                        {t("animal.name")}
                      </Label>
                      <Input
                        value={data?.data?.user?.name ?? "-"}
                        readOnly
                        className={cn(
                          "mt-1 bg-slate-50",
                          isRtl ? "text-right" : "text-left",
                        )}
                      />
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">
                        {t("owner.phone")}
                      </Label>
                      <Input
                        value={data?.data?.user?.phone ?? "-"}
                        readOnly
                        dir="ltr"
                        className={cn("mt-1 bg-slate-50")}
                      />
                    </div>
                    <div className="mt-3">
                      <Label className="text-sm text-muted-foreground">
                        {t("actions.details")}
                      </Label>
                      <Input
                        value={data?.data?.detail || "-"}
                        readOnly
                        className={cn("mt-1 bg-slate-50")}
                      />
                    </div>
                    <div className="mt-3">
                      <Label className="text-sm text-muted-foreground">
                        {t("customer.balance")}
                      </Label>
                      <div className="relative w-full">
                        <Input
                          value={data?.data?.user?.available_balance || "-"}
                          readOnly
                          className={cn(
                            "mt-1 bg-slate-50 pe-2 text-brand-500 font-semibold",
                          )}
                        />
                        <span className="absolute end-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-300">
                          <SaudiRiyal className="size-4" />
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </motion.div>
              </Card>

              <Card className="rounded-2xl bg-white shadow-sm gap-2">
                <CardHeader className="flex items-center justify-between">
                  <div className="flex-col items-center">
                    <CardTitle className="font-semibold">
                      {t("payments.details")}
                    </CardTitle>
                  </div>
                  <Button variant="ghost" onClick={() => setOpenPay(!openPay)}>
                    <ChevronDown
                      className={cn(
                        "size-4 transition-transform",
                        openPay && "rotate-180",
                      )}
                    />
                  </Button>
                </CardHeader>

                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{
                    height: openPay ? "auto" : 0,
                    opacity: openPay ? 1 : 0,
                  }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">
                        {t("financialTransactions.filters.paymentMethod")}
                      </Label>
                      <Input
                        value={t(`recharge.${data?.data?.payment_method}`)}
                        readOnly
                        className={cn(
                          "mt-1 bg-slate-50",
                          isRtl ? "text-right" : "text-left",
                        )}
                      />
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">
                        {t("financialTransactions.filters.balanceChannel")}
                      </Label>
                      <Input
                        value={
                          data?.data?.balance_channel
                            ? t(
                                `financialTransactions.balanceChannel.${data.data.balance_channel}`,
                                { defaultValue: data.data.balance_channel },
                              )
                            : "-"
                        }
                        readOnly
                        className={cn(
                          "mt-1 bg-slate-50",
                          isRtl ? "text-right" : "text-left",
                        )}
                      />
                    </div>

                    {data?.data?.payment_method_details &&
                      typeof data.data.payment_method_details === "object" && (
                        <div className="mt-3 col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {Object.entries(
                            data.data.payment_method_details as Record<
                              string,
                              any
                            >,
                          ).map(([key, value], idx) => (
                            <div key={idx}>
                              <Label className="text-sm text-muted-foreground">
                                {t(`paymentDetails.${key}`)}
                              </Label>
                              <Input
                                value={
                                  typeof value === "object"
                                    ? JSON.stringify(value)
                                    : (value ?? "-")
                                }
                                readOnly
                                className={cn("mt-1 bg-slate-50")}
                                dir="ltr"
                              />
                            </div>
                          ))}
                        </div>
                      )}
                  </CardContent>
                </motion.div>
              </Card>

              <div className="lg:col-span-2 rounded-2xl bg-white p-4 shadow-sm">
                <div className="mb-3 font-semibold">
                  {t("payments.attachments")}
                </div>
                {data?.data?.media_file && data?.data?.media_file.length ? (
                  <div className="space-y-2">
                    {data?.data?.media_file.map((m: any, idx: number) => {
                      const url = m?.uuid || m?.original_url || m?.preview_url;
                      if (!url) return null;
                      const name =
                        m?.name || m?.file_name || `attachment-${idx + 1}`;
                      return (
                        <div
                          key={idx}
                          className={cn(
                            "flex items-center justify-between gap-2 rounded-xl border bg-slate-50 px-3 py-2",
                            isRtl ? "text-right" : "text-left",
                          )}
                        >
                          <div
                            className="text-sm flex-1 truncate"
                            dir="ltr"
                            title={name}
                          >
                            {name}
                          </div>
                          <a
                            href={`${import.meta.env.VITE_API_BASE_URL_MEDIA || "https://api-staging.qawafels.com"}/media/${url}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center rounded-lg bg-brand-500 px-3 py-1.5 text-sm font-semibold text-white"
                          >
                            {t("actions.download")}
                          </a>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-sm text-muted-foreground">
                    {t("payments.noAtt")}
                  </div>
                )}
              </div>
              {data.data.status === "pending" && (
                <div className="flex gap-3 mt-3">
                  <Button
                    type="button"
                    isLoading={
                      mutation.isPending &&
                      form.getValues("status") === "approved"
                    }
                    size={"sm"}
                    className="rounded-2xl bg-linear-to-br p-5 text-white
    from-brand-500 to-brand-700 font-bold shadow-lg
    transition-all duration-300 hover:scale-105
    hover:shadow-[0_0_30px_rgba(16,185,129,0.8)]"
                    onClick={() => {
                      form.setValue("status", "approved");
                      setOpenApproveModal(true);
                    }}
                  >
                    {t("financialTransactions.status.approved")}
                  </Button>

                  <Button
                    type="submit"
                    isLoading={
                      mutation.isPending &&
                      form.getValues("status") === "rejected"
                    }
                    size={"sm"}
                    className="rounded-2xl bg-linear-to-br p-5 text-white
    from-red-500 to-red-700 font-bold shadow-lg
    transition-all duration-300 hover:scale-105
    hover:shadow-[0_0_30px_rgba(239,68,68,0.85)]"
                    onClick={() => {
                      form.setValue("status", "rejected");
                      form.handleSubmit(onSubmit);
                    }}
                  >
                    {t("financialTransactions.status.rejected")}
                  </Button>
                </div>
              )}
            </Form>
          ) : (
            <div className="py-10 text-center text-muted-foreground">-</div>
          )}
        </CreateModal>
        <CreateModal isOpen={openApproveModal} setIsOpen={setOpenApproveModal}>
          <div className="space-y-6">
            {/* Header */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {t("modal.header")}
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                {t("modal.description")}
              </p>
            </div>

            {/* Upload Section */}
            <div className="p-4 rounded-xl border bg-gray-50 dark:bg-zinc-900/40 space-y-3">
              <FormField
                name="files"
                control={form.control}
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between gap-4">
                    <FormLabel className="text-gray-800 dark:text-white whitespace-nowrap">
                      {t("modal.uploadLabel")}
                    </FormLabel>

                    <FormControl>
                      <UploadFile
                        modelName="FinancialTransaction"
                        setValue={field.onChange}
                        fieldName="payment_proof"
                        value={field.value || undefined}
                        onDelete={() => {
                          form.setValue("files", {
                            id: null,
                            url: "",
                          });
                        }}
                        className="px-4 py-2"
                      />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />
              {form.formState.errors.files?.url?.message && (
                <p className="text-red-500 text-sm  ">
                  {form.formState.errors.files?.url?.message}
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-3 justify-start">
              <Button
                className="px-5 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-sm shadow-lg transition-all duration-300 hover:scale-105"
                onClick={() =>
                  form.handleSubmit((values) => {
                    setOpenApproveModal(false);
                    onSubmit(values);
                  })()
                }
              >
                {t("actions.save")}
              </Button>

              <Button
                className="px-5 py-2 rounded-xl text-sm shadow-lg transition-all duration-300 hover:scale-105"
                variant={"secondary"}
                onClick={() => setOpenApproveModal(false)}
              >
                {t("actions.cancel")}
              </Button>
            </div>
          </div>
        </CreateModal>
      </FormProvider>
    </>
  );
}
