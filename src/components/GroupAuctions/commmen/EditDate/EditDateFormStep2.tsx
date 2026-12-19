import z from "zod";
import { GroupAuctionDetails } from "../../types";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import Form from "@/components/form/Form";
import {
  FormField,
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { DatePicker } from "@/components/common/DatePicker";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { toast } from "react-toastify";
import { Dispatch, SetStateAction } from "react";
import { TimePicker } from "@/components/common/TimePicker";
import { t } from "i18next";

const formSchema = z.object({
  auction_start_date: z.string().min(1),
  work_start_time: z.string(),
  work_end_time: z.string(),
});
// .refine(
//   (data) => {
//     const start = new Date(`2000-01-01T${data.work_start_time}`);
//     const end = new Date(`2000-01-01T${data.work_end_time}`);
//     return start < end;
//   },
//   {
//     message: t("editDate.workMsg"),
//     path: ["work_end_time"],
//   },
// );

export default function EditDateFormStep2({
  data,
  step,
  setStep,
  setIsOpen,
}: {
  data: GroupAuctionDetails;
  step?: number;
  setStep?: Dispatch<SetStateAction<number>>;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
}) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      auction_start_date: data.auction_start_date
        ? String(data.auction_start_date).split("T")[0] || ""
        : "",
      work_start_time: data.work_start_time || "00:00",
      work_end_time: data.work_end_time || "00:00",
    },
  });
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (values: any) => {
      const res = await request(`/admin/group-auctions/${data.id}`, {
        method: "PUT",
        body: {
          ...values,
        },
      });

      if (res.success) {
        queryClient.invalidateQueries({
          queryKey: ["auctions", "group", data.auction_type],
        });
        toast.success(t("actions.updated"));
        setIsOpen(false);
      }
      return res;
    },
    onError: (e: any) => {
      if (e.errors.errors) toast.error(e.errors.errors);
    },
  });
  console.log(form.getValues());
  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (data.subscription_end_date) {
      const auctionStart = new Date(values.auction_start_date);
      const subEnd = new Date(data.subscription_end_date);
      if (auctionStart <= subEnd) {
        form.setError("auction_start_date", {
          type: "manual",
          message: t("editDate.auctionMsg"),
        });

        return;
      }
    }
    const start = new Date(`2000-01-01T${values.work_start_time}`);
    const end = new Date(`2000-01-01T${values.work_end_time}`);
    if (end <= start) {
      form.setError("work_end_time", {
        type: "manual",
        message: t("editDate.workMsg"),
      });

      return;
    }
    console.log(values);
    mutation.mutate(values);
  }
  return (
    <>
      <div className=" overflow-auto">
        <h1 className="text-2xl font-bold  text-gray-800 dark:text-white  mb-3">
          {t("editDate.ATitle")}
        </h1>
      </div>
      <FormProvider {...form}>
        <Form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            name="auction_start_date"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="block text-gray-800 dark:text-white mb-1">
                  {t("editDate.AStart")}
                </FormLabel>
                <FormControl>
                  <DatePicker
                    dates="after"
                    value={String(field.value)}
                    onChange={field.onChange}
                    className="w-full  px-3 py-3 h-full rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                  />
                </FormControl>

                <FormMessage />
                {data.auction_type === "public" && (
                  <span className="text-sm text-yellow-700 flex gap-1">
                    {t("editDate.endMsg")}
                    <p dir="ltr">
                      {String(data.subscription_end_date).split("T")[0]}
                    </p>
                  </span>
                )}
              </FormItem>
            )}
          />
          <FormField
            name="work_start_time"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="block text-gray-800 dark:text-white mb-1">
                  {t("groupAuction.auctionStart")}
                </FormLabel>
                <FormControl>
                  <TimePicker {...field} removeSec />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            name="work_end_time"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="block text-gray-800 dark:text-white mb-1">
                  {t("groupAuction.auctionEnd")}
                </FormLabel>
                <FormControl>
                  <TimePicker {...field} removeSec />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex gap-3 mt-2">
            <Button
              className="px-4 py-2 rounded-xl bg-brand-500  hover:bg-brand-600 text-white text-sm"
              type="submit"
              isLoading={mutation.isPending}
            >
              {t("actions.save")}
            </Button>
            <Button
              className="px-4 py-2 rounded-xl bg-gray-100 text-sm"
              variant={"secondary"}
              onClick={() => {
                if (step) {
                  setStep?.(1);
                  return;
                }
                setIsOpen(false);
              }}
            >
              {step ? t("actions.prev") : t("actions.cancel")}
            </Button>
          </div>
        </Form>
      </FormProvider>
    </>
  );
}
