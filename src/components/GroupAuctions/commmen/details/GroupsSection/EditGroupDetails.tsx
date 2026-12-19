import CreateModal from "@/components/common/CreateModal";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Pencil } from "lucide-react";
import z from "zod";
import { Group } from "../../../SingleAuctions/Group/types";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { t } from "i18next";
import Form from "@/components/form/Form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { toast } from "react-toastify";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSortGroupStore } from "../SortingDetailsStore";
import { parseMoneyValue } from "@/utils/money";
const formSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  auction_day: z.string().min(1),
  starting_price: z.string().optional().nullable(),
  market_entry_price: z.string().optional().nullable(),
});

/**
 * The API returns money as formatted strings ("5,000.00"). These fields used to be
 * `type="number"` inputs, which silently render any non-plain-numeric value as blank —
 * that is why a saved price showed up as an empty field while the tables beside it,
 * which render the same value as plain text, displayed it fine.
 *
 * They are now text inputs (matching EditAuctionDetails, which handles these same two
 * fields correctly), so the worst case is showing the value exactly as the API sent it
 * rather than showing nothing. Parsing is best-effort for a clean, editable value;
 * anything unparseable falls through to the raw string instead of being dropped.
 */
const toPriceInput = (value: unknown) => {
  if (value === null || value === undefined) return "";
  const n = parseMoneyValue(value);
  if (n !== undefined) return String(n);
  return String(value).trim();
};

const EditGroupDetails = ({
  group,
  day,
  animalType,
}: {
  group: Group;
  day: string;
  animalType: "camel" | "horse";
}) => {
  const [open, setOpen] = useState(false);
  const { maxAllowedDay, updateMaxAllowedDay } = useSortGroupStore();

  const queryClient = useQueryClient();
  const buildDefaults = () => ({
    id: group.id,
    name: group.name || "",
    starting_price: toPriceInput(group.starting_price),
    market_entry_price: toPriceInput(group.market_entry_price),
    auction_day: day || "1",
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: buildDefaults(),
  });

  // defaultValues are captured once on mount; re-seed on open so the modal always
  // reflects the current row (e.g. after a save, or when the row data arrives late).
  useEffect(() => {
    if (!open) return;
    form.reset(buildDefaults());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    open,
    group.id,
    group.name,
    group.starting_price,
    group.market_entry_price,
    day,
  ]);
  const mutation = useMutation({
    mutationFn: async (values: z.infer<typeof formSchema>) => {
      const { market_entry_price, starting_price, ...rest } = values;
      const body: Record<string, unknown> = { ...rest };
      const n = parseMoneyValue(market_entry_price);
      // Empty, 0, negative, or non-numeric → explicit null so the API clears the field
      if (n === undefined || n <= 0) {
        body.market_entry_price = null;
      } else {
        body.market_entry_price = String(n);
      }
      // Send a clean number, never the formatted string the API handed us. If it is
      // unparseable, omit it so saving another field cannot wipe the stored price.
      const start = parseMoneyValue(starting_price);
      if (start !== undefined && start > 0) {
        body.starting_price = String(start);
      }
      const res = await request("/admin/auction-groups/manage", {
        method: "POST",
        body,
      });
      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ["groups"] });
        toast.success(t("actions.updated"));
        setOpen(false);
        if (res.data.max_allowed_day) {
          updateMaxAllowedDay(res.data.max_allowed_day);
        }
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
  const daysCount = Math.max(0, Number(maxAllowedDay) || 1);
  const days = Array.from({ length: daysCount }, (_, i) => i + 1);
  const lan = localStorage.getItem("language");
  return (
    <CreateModal
      isOpen={open}
      setIsOpen={setOpen}
      trigger={
        <Button
          variant="ghost"
          className="bg-azure/10 text-azure-deep text-sm  py-1 px-2 rounded-sm flex justify-between hover:bg-azure/15 hover:text-azure-deep"
          size={"sm"}
        >
          {t("auctionGroup.edit")}
          <Pencil className="size-3.5" />
        </Button>
      }
      contentProps={{
        className: "min-w-fit overflow-y-auto max-h-[90vh]",
      }}
    >
      <div>
        <div className=" overflow-auto">
          <h1 className="text-2xl font-bold  text-gray-800 dark:text-white  mb-3">
            {t("room.editTitle")}
          </h1>

          <FormProvider {...form}>
            <Form
              onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
              className="space-y-3"
            >
              {animalType === "camel" && (
                <FormField
                  name="name"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="block text-gray-800 dark:text-white mb-1">
                        {t("room.name")}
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
                name="market_entry_price"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel> {t("create.entryPrice")}</FormLabel>
                    <FormControl>
                      <input
                        type="text"
                        inputMode="decimal"
                        className="w-full  px-3 py-2  rounded-lg bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                        value={field.value ?? ""}
                        onChange={field.onChange}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="starting_price"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel> {t("create.startingPrice")}</FormLabel>
                    <FormControl>
                      <input
                        type="text"
                        inputMode="decimal"
                        className="w-full  px-3 py-2  rounded-lg bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                        value={field.value ?? ""}
                        onChange={field.onChange}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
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
                  onClick={() => setOpen(false)}
                >
                  {t("actions.cancel")}
                </Button>
              </div>
            </Form>
          </FormProvider>
        </div>
      </div>
    </CreateModal>
  );
};
export default EditGroupDetails;
