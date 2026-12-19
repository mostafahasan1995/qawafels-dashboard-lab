import z from "zod";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import Form from "@/components/form/Form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { useSortGroupStore } from "../../commmen/details/SortingDetailsStore";
import { invalidateAfterAuctionGroupMutate } from "../../utils/invalidateGroupAuctionQueries";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEffect } from "react";
import { parseMoneyValue } from "@/utils/money";
import type { SingleAuction } from "../../types";

const formSchema = z.object({
  name: z.string().min(1),
  single_auction_id: z.string(),
  auction_day: z.string().min(1),
  starting_price: z.string().optional().nullable(),
  market_entry_price: z.string().optional().nullable(),
});

export default function CreateSingleAuctionGroupForm({
  id,
  animal_type,
  max,
  onSuccess,
  onClose,
}: {
  id: string;
  max: number;
  animal_type?: "camel" | "horse";
  onSuccess?: () => void;
  onClose?: () => void;
}) {
  const { updateMaxAllowedDay, groupId: groupAuctionId } = useSortGroupStore();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: animal_type === "horse" ? "test" : "",
      single_auction_id: id,
      auction_day: "",
      starting_price: "",
      market_entry_price: "",
    },
  });

  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const singleQuery = useQuery({
    queryKey: ["auctions", id],
    queryFn: () =>
      request<SingleAuction>(`/admin/single-auctions/${id}`),
    enabled: !!id,
  });

  useEffect(() => {
    const single = singleQuery.data?.data;
    if (!single) return;
    if (!form.getValues("starting_price") && single.starting_price != null) {
      form.setValue("starting_price", String(single.starting_price), {
        shouldValidate: false,
      });
    }
    if (
      !form.getValues("market_entry_price") &&
      single.market_entry_price != null &&
      single.market_entry_price !== ""
    ) {
      form.setValue("market_entry_price", String(single.market_entry_price), {
        shouldValidate: false,
      });
    }
  }, [singleQuery.data, form]);
  const mutation = useMutation({
    mutationFn: async (values: z.infer<typeof formSchema>) => {
      const { starting_price, market_entry_price, ...rest } = values;
      const body: Record<string, unknown> = { ...rest };
      const start = parseMoneyValue(starting_price);
      const entry = parseMoneyValue(market_entry_price);
      body.starting_price =
        start !== undefined && start > 0 ? String(start) : null;
      body.market_entry_price =
        entry !== undefined && entry > 0 ? String(entry) : null;
      const res = await request("/admin/auction-groups/manage", {
        method: "POST",
        body,
      });
      console.log(res);
      if (res.success) {
        await invalidateAfterAuctionGroupMutate(
          queryClient,
          groupAuctionId,
        );
        toast.success(t("actions.updated"));
        console.log(res.data);
        if (res.data.max_allowed_day)
          updateMaxAllowedDay(res.data.max_allowed_day);
        onSuccess?.();
      }

      return res;
    },
    onError: (e: any) => {
      if (e?.errors?.errors) {
        toast.error(e.errors.errors);
      }
      console.error(e);
    },
  });
  const daysCount = Math.max(0, Number(max) || 1);
  const days = Array.from({ length: daysCount }, (_, i) => i + 1);
  async function onSubmit(values: z.infer<typeof formSchema>) {
    console.log(values);
    mutation.mutate(values);
  }
  const lan = localStorage.getItem("language");
  return (
    <div>
      <div className=" overflow-auto">
        <h1 className="text-2xl font-bold  text-gray-800 dark:text-white  mb-3">
          {/* {t(`footerEdit.${data.key}`)} */}
          {t("room.sortTitle")}
        </h1>

        <FormProvider {...form}>
          <Form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
            {animal_type === "camel" && (
              <FormField
                name="name"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mb-1">
                      {animal_type === "camel"
                        ? t("room.sortTitle")
                        : t("room.horseSortTitle")}
                    </FormLabel>
                    <FormControl>
                      <input
                        className="w-full  px-3 py-2  rounded-lg bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                        {...field}
                        value={field.value ?? undefined}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              name="auction_day"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("all.selectDay")}
                  </FormLabel>
                  <FormControl>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      dir={lan == "ar" ? "rtl" : "ltr"}
                    >
                      <SelectTrigger className="w-full border-none bg-gray-100 rounded-lg px-3 py-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {days.map((item) => (
                          <SelectItem value={String(item)}>
                            {t("all.day")} {item}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {/* Market entry price and auction opening price are intentionally NOT
                shown here. Sorting an auction into a room is not where prices are
                set: they are inherited from the single auction by the effect above
                and still submitted, and they stay editable in the room edit modal. */}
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
                onClick={() => onClose?.()}
              >
                {t("actions.cancel")}
              </Button>
            </div>
          </Form>
        </FormProvider>
      </div>
    </div>
  );
}
