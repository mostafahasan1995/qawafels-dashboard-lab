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
import { AuctionGroup, AvailableGroup } from "./types";
import SelectWithSearch from "@/components/common/SelectWithSearch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEffect, useMemo, useState } from "react";
import { useSortGroupStore } from "../../commmen/details/SortingDetailsStore";
import { invalidateAfterAuctionGroupMutate } from "../../utils/invalidateGroupAuctionQueries";

const formSchema = z.object({
  single_auction_id: z.string(),
  //auction group id
  id: z.string().optional().nullable(),
});

type AvailableGroupsPayload =
  | AvailableGroup[]
  | {
      data?: AvailableGroup[];
    };

export default function AddToAuctionGroup({
  id,
  onSuccess,
  onClose,
}: {
  id: string;
  onSuccess?: () => void;
  onClose?: () => void;
}) {
  const [dayNumber, setDayNumber] = useState(1);
  const [selectedGroup, setSelectedGroup] = useState<AuctionGroup[] | []>([]);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      single_auction_id: id,
    },
  });

  const { data, isLoading } = useQuery({
    queryKey: ["available", id],
    queryFn: () =>
      request<AvailableGroupsPayload>(
        `/admin/auction-groups/available?single_auction_id=${id}`,
      ),
  });
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { groupId: groupAuctionId } = useSortGroupStore();
  const mutation = useMutation({
    mutationFn: async (values: z.infer<typeof formSchema>) => {
      const res = await request("/admin/auction-groups/manage", {
        method: "POST",
        body: values,
      });
      if (res.success) {
        await invalidateAfterAuctionGroupMutate(queryClient, groupAuctionId);
        toast.success(t("actions.updated"));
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
  const availableDays = useMemo(() => {
    const payload = data?.data;

    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.data)) return payload.data;

    return [];
  }, [data?.data]);

  useEffect(() => {
    const firstDay = availableDays[0]?.day_number;

    if (
      firstDay &&
      !availableDays.some((item) => Number(item.day_number) === dayNumber)
    ) {
      setDayNumber(Number(firstDay));
    }
  }, [availableDays, dayNumber]);

  useEffect(() => {
    const groups =
      availableDays.find((item) => Number(item.day_number) === dayNumber)
        ?.auction_groups ?? [];

    setSelectedGroup(groups);

    const currentGroupId = form.getValues("id");
    if (currentGroupId && !groups.some((group) => group.id === currentGroupId)) {
      form.setValue("id", null);
    }
  }, [availableDays, dayNumber, form]);
  async function onSubmit(values: z.infer<typeof formSchema>) {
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
      </div>
      <div>
        <h1 className="block text-gray-800 dark:text-white mb-3">
          {t("all.selectDay")}
        </h1>
        <Select
          value={String(dayNumber)}
          onValueChange={(v) => setDayNumber(Number(v))}
          dir={lan == "ar" ? "rtl" : "ltr"}
        >
          <SelectTrigger className="w-full border-none bg-gray-100 rounded-lg px-3 py-2">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {availableDays.map((item) => (
              <SelectItem key={item.id} value={String(item.day_number)}>
                {t("all.day")} {item.day_number}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <FormProvider {...form}>
        <Form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3 mt-3">
          <FormField
            name="id"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="block text-gray-800 dark:text-white mb-1">
                  {t("room.name")}
                </FormLabel>
                <FormControl>
                  <SelectWithSearch
                    buttonClass="w-full  bg-gray-100 border-none rounded-lg"
                    placeholder={t("room.select")}
                    value={field.value ?? undefined}
                    setValue={field.onChange}
                    items={
                      selectedGroup.map((group) => ({
                        id: group.id,
                        name: group.name,
                      })) || []
                    }
                    isLoading={isLoading}
                    className="max-h-60"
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
  );
}
