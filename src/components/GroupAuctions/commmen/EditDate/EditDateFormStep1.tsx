import z from "zod";
import { GroupAuctionDetails } from "../../types";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dispatch, SetStateAction } from "react";
import Form from "@/components/form/Form";
import { Button } from "@/components/ui/button";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { DatePicker } from "@/components/common/DatePicker";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { toast } from "react-toastify";
import { t } from "i18next";

const formSchema = z
  .object({
    subscription_start_date: z.string(),
    subscription_end_date: z.string(),
  })
  .superRefine((data, ctx) => {
    if (data.subscription_start_date && data.subscription_end_date) {
      const startDate = new Date(data.subscription_start_date);
      const endDate = new Date(data.subscription_end_date);

      if (endDate < startDate) {
        ctx.addIssue({
          path: ["subscription_end_date"],
          message: t("groupAuction.dateVal"),
          code: z.ZodIssueCode.custom,
        });
      }
    }
  });

export default function EditDateFormStep1({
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
      subscription_start_date:
        String(data.subscription_start_date).split("T")[0] || "",

      subscription_end_date:
        String(data.subscription_end_date).split("T")[0] || "",
    },
  });
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (values: z.infer<typeof formSchema>) => {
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
        if (step) {
          setStep?.(2);
          return;
        }
        toast.success(t("actions.updated"));
        setIsOpen(false);
      }
      return res;
    },
    onError: (e: any) => {
      if (e.errors.errors) toast.error(e.errors.errors);
    },
  });
  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (
      form.getFieldState("subscription_end_date").isDirty ||
      form.getFieldState("subscription_start_date").isDirty
    ) {
      mutation.mutate(values);
    } else {
      setStep?.(2);
    }
  }
  return (
    <>
      <div className=" overflow-auto">
        <h1 className="text-2xl font-bold  text-gray-800 dark:text-white  mb-3">
          {t("editDate.title")}
        </h1>
      </div>
      <FormProvider {...form}>
        <Form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            name="subscription_start_date"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="block text-gray-800 dark:text-white mb-1">
                  {t("editDate.start")}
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
              </FormItem>
            )}
          />

          <FormField
            name="subscription_end_date"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="block text-gray-800 dark:text-white mb-1">
                  {t("editDate.end")}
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
              </FormItem>
            )}
          />

          <div className="flex gap-3 mt-2">
            <Button
              className="px-4 py-2 rounded-xl bg-brand-500  hover:bg-brand-600 text-white text-sm"
              type="submit"
              isLoading={mutation.isPending}
            >
              {step ? t("actions.saveCon") : t("actions.save")}
            </Button>
            <Button
              className="px-4 py-2 rounded-xl bg-gray-100 text-sm"
              variant={"secondary"}
              onClick={() => setIsOpen(false)}
            >
              {t("actions.cancel")}
            </Button>
          </div>
        </Form>
      </FormProvider>
    </>
  );
}
