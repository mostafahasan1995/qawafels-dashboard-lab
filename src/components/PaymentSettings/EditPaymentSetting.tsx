import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Button } from "../ui/button";
import { Pencil } from "lucide-react";
import { paySetting } from "./types";
import CreateSheet from "../common/CreateSheet";
import { SheetHeader, SheetTitle } from "../ui/sheet";
import { t } from "i18next";
import z from "zod";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Form from "../form/Form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import FileUpload from "../form/form-elements/FileInputExample";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { toast } from "react-toastify";

/** Laravel / Spatie may send `original_url` or `full_url` instead of `url`. */
function pickLogoFormValue(
  logo:
    | {
        id?: string | null;
        url?: string | null;
        original_url?: string | null;
        full_url?: string | null;
      }
    | null
    | undefined,
): { id: string | null; url: string } {
  if (!logo) return { id: null, url: "" };
  const url =
    (logo.url && String(logo.url).trim()) ||
    (logo.original_url && String(logo.original_url).trim()) ||
    (logo.full_url && String(logo.full_url).trim()) ||
    "";
  const id = logo.id != null && logo.id !== "" ? String(logo.id) : null;
  return { id, url };
}

function buildFormValuesFromPaySetting(data: paySetting) {
  return {
    name: data?.name || "",
    files: data.media_files?.logo
      ? pickLogoFormValue(data.media_files.logo)
      : { url: "", id: null },
    payment_methods: (data.payment_methods ?? []).map((item) => ({
      id: item.id,
      name: item.name,
      status: item.status,
      files: item.media_files?.logo
        ? pickLogoFormValue(item.media_files.logo)
        : { id: null, url: "" },
    })),
  };
}

const formSchema = z.object({
  name: z.string().nonempty(t("create.required")),
  files: z.object({
    id: z.string().optional().nullable(),
    url: z.string().nonempty(t("create.required")),
  }),
  payment_methods: z.array(
    z.object({
      id: z.string(),
      name: z.string().nonempty(t("create.required")),
      status: z.boolean(),
      files: z.object({
        id: z.string().optional().nullable(),
        url: z.string().nonempty(t("create.required")),
      }),
    }),
  ),
});
export default function EditPaymentSetting({ data }: { data: paySetting }) {
  const [open, setOpen] = useState(false);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: buildFormValuesFromPaySetting(data),
  });

  const wasOpenRef = useRef(false);
  useEffect(() => {
    if (open && !wasOpenRef.current) {
      form.reset(buildFormValuesFromPaySetting(data));
    }
    wasOpenRef.current = open;
  }, [open, data, form]);

  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (values: any) => {
      const res = await request(`/admin/payment-settings/${data.id}`, {
        method: "PUT",
        body: values,
      });

      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ["payment-settings"] });
        toast.success(t("actions.updated"));
        setOpen(false);
      } else {
        const apiMessage =
          typeof res.message === "string" && res.message.trim()
            ? res.message
            : null;
        toast.error(apiMessage ?? t("paymentSettings.saveFailed"));
      }
      return res;
    },
    onError: (e: any) => {
      const from422 =
        e?.errors?.errors ??
        e?.errors?.message ??
        (typeof e?.errors === "string" ? e.errors : null);
      const msg =
        from422 ??
        (typeof e?.message === "string" ? e.message : null) ??
        t("paymentSettings.saveFailed");
      toast.error(Array.isArray(msg) ? msg.join(", ") : String(msg));
    },
  });
  async function onSubmit(values: z.infer<typeof formSchema>) {
    const payload = {
      name: values.name,
      files: [{ collection_name: "logo", url: values.files.url }],
      payment_methods: values.payment_methods.map((item) => ({
        id: item.id,
        name: item.name,
        status: item.status,
        files: [{ collection_name: "logo", url: item.files.url }],
      })),
    };

    mutation.mutate(payload);
  }

  function onInvalidSubmit() {
    toast.error(t("paymentSettings.fixFormErrors"));
  }
  return (
    <CreateSheet
      isOpen={open}
      setIsOpen={setOpen}
      trigger={
        <Button
          variant="outline"
          className="w-full rounded-2xl bg-brand-500 text-white hover:bg-brand-600 hover:text-brand-50 transition-all"
        >
          <Pencil className="w-4 h-4 ml-2" />
          {t("paymentSettings.editService")}
        </Button>
      }
      contentProps={{ className: "px-3 overflow-y-auto" }}
    >
      <FormProvider {...form}>
        <Form onSubmit={form.handleSubmit(onSubmit, onInvalidSubmit)}>
          <SheetHeader>
            <SheetTitle className="text-xl font-bold">
              {t("paymentSettings.editService")}
            </SheetTitle>
          </SheetHeader>

          {data && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex flex-col h-full"
            >
              {/* Scrollable content */}
              <div className="flex-1 pr-2 space-y-8 ">
                {/* Service Info */}
                <div className="space-y-2">
                  <FormField
                    name="name"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="block text-gray-800 dark:text-white mb-1">
                          {t("paymentSettings.name")}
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
                </div>

                <div className="space-y-2">
                  <FormField
                    name="files"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <FileUpload
                            modelName="PaymentPurpose"
                            setValue={field.onChange}
                            collection="logo"
                            file={field.value}
                            className="w-full min-h-full"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                {/* Payment Methods */}
                <div className="space-y-5">
                  <div className="flex justify-between items-center">
                    <h3 className="font-semibold text-lg">
                      {" "}
                      {t("paymentSettings.method")}
                    </h3>
                  </div>

                  <div className="space-y-4">
                    {data.payment_methods.map((method, idx) => (
                      <div
                        key={method.id}
                        className="rounded-md border border-gray-200 p-3 space-y-2"
                      >
                        <FormField
                          name={`payment_methods.${idx}.name`}
                          control={form.control}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="block text-gray-800 dark:text-white mb-1">
                                {t("animal.name")}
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
                        <FormField
                          name={`payment_methods.${idx}.files`}
                          control={form.control}
                          render={({ field }) => (
                            <FormItem>
                              <FormControl>
                                <FileUpload
                                  modelName="PaymentMethod"
                                  setValue={field.onChange}
                                  collection="logo"
                                  file={field.value}
                                  className="w-full min-h-full"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          name={`payment_methods.${idx}.status`}
                          control={form.control}
                          render={({ field }) => (
                            <div className="flex items-center gap-2">
                              <span className="text-sm">
                                {t("status.title")} :
                              </span>
                              <motion.button
                                type="button"
                                whileTap={{ scale: 0.95 }}
                                onClick={() => field.onChange(!field.value)}
                                className={`w-14 h-7 rounded-full transition-all flex items-center px-1
                ${field.value ? "bg-success-500 justify-end" : "bg-gray-300 justify-start"}`}
                              >
                                <div className="w-5 h-5 bg-white rounded-full shadow" />
                              </motion.button>
                            </div>
                          )}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sticky footer */}
              <div className="flex gap-3 mt-4 p-3 bg-white sticky -bottom-1 z-30">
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
            </motion.div>
          )}
        </Form>
      </FormProvider>
    </CreateSheet>
  );
}
