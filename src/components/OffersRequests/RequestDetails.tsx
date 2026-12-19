import { useState } from "react";
import CreateModal from "../common/CreateModal";
import { Button } from "../ui/button";
import { SaudiRiyal, Settings } from "lucide-react";
import { t } from "i18next";
import { IOfferRequest } from "./types";
import z from "zod";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Form from "../form/Form";
import { toast } from "react-toastify";
import { request } from "@/CubeFetcher";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { Input } from "../ui/input";
import { parseMoneyValue } from "@/utils/money";

const formSchema = z.object({
  status: z.string(),
  full_amount: z.string().nonempty(),
});
export function RequestDetails({ data }: { data: IOfferRequest }) {
  const [isOpen, setIsOpen] = useState(false);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      status: data?.status,
      // The API formats money ("20,000.00"), which a number input cannot show.
      full_amount: String(parseMoneyValue(data.full_amount) ?? ""),
    },
  });

  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (values: { status: string; full_amount?: number }) => {
      const res = await request(`/admin/auction-purchase-offers/${data.id}`, {
        method: "PUT",
        body: values,
      });

      if (res.success) {
        queryClient.invalidateQueries({
          queryKey: ["requests", data.animal_type],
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
    const full = parseMoneyValue(values.full_amount);
    if (values.status === "accepted") {
      const auction = parseMoneyValue(data.auction_price);
      if (full === undefined || (auction !== undefined && full < auction)) {
        form.setError("full_amount", {
          type: "manual",
          message: t("requests.priceError"),
        });
        return;
      }
    }

    // The update is a PUT: send the status and the amount, as a number, every time.
    mutation.mutate({
      status: values.status,
      full_amount: full ?? parseMoneyValue(data.full_amount),
    });
  }
  return (
    <CreateModal
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      trigger={
        <Button size={"icon"} variant={"secondary"}>
          <Settings className="size-4" />
        </Button>
      }
    >
      <FormProvider {...form}>
        <Form
          className="w-full max-w-lg space-y-4"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          {/* Title */}
          <h2 className="text-right text-lg font-semibold">
            {t("requests.manage")}
          </h2>

          {/* Fields */}
          <div className="space-y-3 text-right">
            <div className="rounded-lg border p-3 flex justify-between">
              <span className="text-muted-foreground">
                {t("requests.offered")}
              </span>
              <span>{data.buyer.name}</span>
            </div>

            <div className="rounded-lg border p-3 flex justify-between">
              <span className="text-muted-foreground">اخر سعر</span>

              <span className="flex items-center gap-2 text-brand-500">
                {data.auction_price || "-"}

                <SaudiRiyal className="size-4" />
              </span>
            </div>
            <div className="rounded-lg border p-3 flex justify-between">
              <span className="text-muted-foreground">
                {data.animal_type === "horse"
                  ? t("requests.forHorse")
                  : t("requests.forCamel")}
              </span>
              <span>{data.animal?.unique_id || "-"}</span>
            </div>

            <FormField
              name="full_amount"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("requests.offeredPrice")}
                  </FormLabel>
                  <FormControl>
                    <div className="relative w-full">
                      <Input
                        type="number"
                        className="w-full pe-12 px-3 py-2 rounded-md text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                        value={field.value ?? ""}
                        onChange={(e) => field.onChange(e.target.value)}
                      />
                      <span className="absolute end-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-300">
                        <SaudiRiyal className="size-4" />
                      </span>
                    </div>
                  </FormControl>
                  <span className="min-h-2 text-xs">
                    <FormMessage />
                  </span>
                </FormItem>
              )}
            />

            {/* Note */}
            <div className="rounded-lg border border-brand-200 bg-brand-50 p-4 text-sm text-brand-700 inline-block text-start">
              {data.animal_type === "horse"
                ? t("requests.horseNot")
                : t("requests.camelNot")}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-3">
            <Button
              type="submit"
              size={"sm"}
              isLoading={
                mutation.isPending && form.getValues("status") === "accepted"
              }
              className="rounded-2xl bg-linear-to-br p-5 text-white
          from-brand-500 to-brand-700 font-bold shadow-lg
          transition-all duration-300 hover:scale-105
          hover:shadow-[0_0_30px_rgba(16,185,129,0.8)]"
              onClick={() => {
                form.setValue("status", "accepted");
              }}
            >
              {t("offerReq.save&App")}
            </Button>

            <Button
              type="submit"
              size={"sm"}
              isLoading={
                mutation.isPending && form.getValues("status") === "rejected"
              }
              className="rounded-2xl bg-linear-to-br p-5 text-white
          from-red-500 to-red-700 font-bold shadow-lg
          transition-all duration-300 hover:scale-105
          hover:shadow-[0_0_30px_rgba(239,68,68,0.85)]"
              onClick={() => {
                form.setValue("status", "rejected");
              }}
            >
              {t("status.rejected")}
            </Button>
            <Button
              type="submit"
              size={"sm"}
              isLoading={
                mutation.isPending && form.getValues("status") === "cancelled"
              }
              className="rounded-2xl bg-linear-to-br p-5 text-white
          from-gray-500 to-gray-700 font-bold shadow-lg
          transition-all duration-300 hover:scale-105
          hover:shadow-[0_10px_30px_rgba(0,0,0,0.35)]"
              onClick={() => {
                form.setValue("status", "cancelled");
              }}
            >
              {t("offerReq.cancel")}
            </Button>
          </div>
        </Form>
      </FormProvider>
    </CreateModal>
  );
}
