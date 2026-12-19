import { useMemo, useState } from "react";
import CreateModal from "@/components/common/CreateModal";
import { Button } from "@/components/ui/button";
import { ReceiptText } from "lucide-react";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";
import Form from "@/components/form/Form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { t } from "i18next";
import { toast } from "react-toastify";
import { DatePicker } from "../common/DatePicker";
import FileUpload from "../form/form-elements/FileInputExample";

const parseMoney = (value: string): number => {
  const cleaned = (value ?? "").toString().replace(/[^0-9.]/g, "");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
};

const AddDeposite = ({
  maxAmount,
  onPaid,
}: {
  maxAmount: number;
  onPaid?: (..._args: [number]) => void;
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const formSchema = useMemo(
    () =>
      z.object({
        unique_id: z.string().min(1),
        date: z.string().min(1),
        payment_type: z.enum(["stc-pay", "bank-transfer"]),
        amount: z
          .string()
          .min(1)
          .refine((v) => parseMoney(v) > 0, t("refunds.moneyVal"))
          .refine(
            (v) => parseMoney(v) <= maxAmount,
            `${t("refunds.more")}(${maxAmount})`,
          ),
        media_files: z.object({
          id: z.string().optional().nullable(),
          url: z.string().min(1),
        }),
      }),
    [maxAmount],
  );

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      unique_id: "",
      amount: "",
      date: "",
      payment_type: "bank-transfer",
      media_files: {
        id: null,
        url: "",
      },
    },
  });
  async function onSubmit(values: z.infer<typeof formSchema>) {
    const paid = parseMoney(values.amount);
    onPaid?.(paid);
    toast.success(t("actions.updated"));
    console.log(values);
    setIsOpen(false);
  }
  const lan = localStorage.getItem("language");
  return (
    <CreateModal
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      contentProps={{
        className: "max-w-3xl w-full sm:max-w-4xl overflow-y-auto max-h-[90vh]",
      }}
      trigger={
        <Button
          variant="ghost"
          className="bg-success-50 text-success-800 text-sm  py-1 px-2 rounded-sm flex justify-between"
          size={"sm"}
        >
          {t("refunds.pay")}
          <ReceiptText className="size-3.5" />
        </Button>
      }
    >
      <div className=" overflow-auto">
        <h1 className="text-2xl font-bold  text-gray-800 dark:text-white  mb-3">
          {t("refunds.pay")}
        </h1>

        <FormProvider {...form}>
          <Form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-3 ">
              <FormField
                name="unique_id"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mb-1">
                      {t("refunds.id")}
                    </FormLabel>
                    <FormControl>
                      <input
                        className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                        {...field}
                      />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="payment_type"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mb-1">
                      {t("recharge.paymethod")}
                    </FormLabel>
                    <FormControl>
                      <Select
                        dir={lan === "ar" ? "rtl" : "ltr"}
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <SelectTrigger className="w-full border-none bg-gray-100 rounded-xl  px-3 py-2">
                          <SelectValue placeholder={t("status.selectStatus")} />
                        </SelectTrigger>
                        <SelectContent
                          className=" rounded-xl  text-gray-600 "
                          dir={lan == "ar" ? "rtl" : "ltr"}
                        >
                          <SelectItem value="stc-pay">STC Pay</SelectItem>
                          <SelectItem value="bank-transfer">
                            {t("recharge.bank_transfer")}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="amount"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mb-1">
                      {t("refunds.amount")}
                    </FormLabel>
                    <FormControl>
                      <input
                        className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                        {...field}
                      />
                    </FormControl>
                    <p className="text-gray-500 text-sm mt-1">
                      {t("refunds.max")} {maxAmount}
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="date"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mb-1">
                      {t("refunds.date")}
                    </FormLabel>
                    <FormControl>
                      <DatePicker
                        dates="before"
                        value={String(field.value)}
                        onChange={field.onChange}
                        className="w-full  px-3 py-3 h-full rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              name="media_files"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("refunds.pic")}
                  </FormLabel>
                  <FormControl>
                    <FileUpload
                      modelName="User"
                      setValue={field.onChange}
                      collection="profile"
                      file={field.value}
                    />
                  </FormControl>
                  <p className="text-red-500 text-sm mt-1">
                    {form.formState.errors.media_files?.url?.message}
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />
            <p className="text-red-700">{t("refunds.note")}</p>
            <div className="flex gap-3 mt-3">
              <Button
                className="px-4 py-2 rounded-xl bg-brand-500  hover:bg-brand-600 text-white text-sm"
                type="submit"
                // isLoading={mutation.isPending}
              >
                {t("market.confirm")}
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
      </div>
    </CreateModal>
  );
};
export default AddDeposite;
