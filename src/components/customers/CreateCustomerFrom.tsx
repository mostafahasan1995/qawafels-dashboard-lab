import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import { PhoneInput } from "@/components/common/PhoneInput";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import Form from "@/components/form/Form";
import { request } from "@/CubeFetcher";
import { t } from "i18next";
import { Customer } from "./types";
import SelectWithSearch from "../common/SelectWithSearch";
import { useConfig } from "../Config/configRequest";
import { Loader2 } from "lucide-react";

const formSchema = z.object({
  first_name: z.string().optional().nullable(),
  last_name: z.string().optional().nullable(),
  phone: z.string().min(1),
  email: z.string().optional().nullable(),
  country_id: z.string().min(1),
  state_id: z.string().min(1),
  gender: z.enum(["male", "female"]),
});

export interface CreateCustomerFormProps {
  edit?: boolean;
  data?: Customer;
  onClose: () => void;
  onSuccess?: () => void;
  setIsLoading?: React.Dispatch<React.SetStateAction<boolean>>;
}
export default function CreateCustomerForm({
  edit,
  data,
  onClose,
  onSuccess,
  setIsLoading,
}: CreateCustomerFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      first_name: data?.first_name ?? data?.name?.split(" ")[0] ?? "",
      last_name: data?.last_name ?? data?.name?.split(" ").slice(1).join(" ") ?? "",
      email: data?.email || "",
      phone: data?.phone || "",
      country_id: data?.country?.id.toString() || "",
      state_id: data?.state?.id.toString() || "",
      gender: data?.gender || "male",
    },
  });
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (values: z.infer<typeof formSchema>) => {
      setIsLoading?.(true);

      const res = edit
        ? await request(`/admin/users/${data?.id}`, {
            method: "PUT",
            body: values,
          })
        : await request("/admin/users", {
            method: "POST",
            body: values,
          });

      if (res.success) {
        setIsLoading?.(false);
        onSuccess?.();
        queryClient.invalidateQueries({ queryKey: ["users"] });
        toast.success(edit ? t("actions.updated") : t("actions.added"));
        onClose();
      }
      return res;
    },
    onError: (e: any) => {
      if (e.errors.errors) toast.error(e.errors.errors);
      setIsLoading?.(false);
    },
  });
  const countries = useConfig({ countries: true });
  const countryId = form.watch("country_id");

  const states = useConfig({ states: true, country_id: countryId });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    mutation.mutate(values);
  }
  return (
    <div className="p-3 overflow-y-auto">
      <h1 className="text-2xl font-bold  text-gray-800 dark:text-white  mb-3">
        {edit ? t("users.edit") : t("users.addTitle")}
      </h1>
      {countries.isLoading || states.isLoading ? (
        <div className="w-full flex items-center justify-center my-3">
          <Loader2 className={"h-4 w-4 animate-spin"} />
        </div>
      ) : (
        <FormProvider {...form}>
          <Form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="space-y-4">
              <FormField
                name="first_name"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mb-1">
                      {t("userProfile.fName")}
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
                name="last_name"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mb-1">
                      {t("userProfile.lName")}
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
                name="phone"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mb-1">
                      {t("owner.phone")}
                    </FormLabel>
                    <FormControl>
                      <PhoneInput
                        className="w-full h-11/12 rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                        {...field}
                        international
                        defaultCountry="SA"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="email"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mb-1">
                      {t("recharge.email")}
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
                name="country_id"
                control={form.control}
                render={({ field }) => {
                  return (
                    <FormItem>
                      <FormLabel> {t("create.country")}</FormLabel>
                      <FormControl>
                        <SelectWithSearch
                          buttonClass="w-full px-3 py-5 rounded-lg bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                          placeholder={t("commen.selectCountry")}
                          value={field.value || data?.country?.id || ""}
                          setValue={field.onChange}
                          items={countries.data?.data?.countries || []}
                          isLoading={countries.isPending}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  );
                }}
              />

              <FormField
                name="state_id"
                control={form.control}
                render={({ field }) => {
                  return (
                    <FormItem>
                      <FormLabel>{t("create.state")}</FormLabel>
                      <FormControl>
                        <SelectWithSearch
                          buttonClass="w-full px-3 py-5 rounded-lg bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                          placeholder={t("commen.selectState")}
                          value={field.value || data?.state?.id || ""}
                          setValue={field.onChange}
                          items={states.data?.data?.states || []}
                          isLoading={states.isPending}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  );
                }}
              />

              <FormField
                name="gender"
                render={({ field }) => (
                  <FormItem className={"flex space-x-3"}>
                    <FormLabel className="flex items-center ">
                      {t("animal.gender")}
                    </FormLabel>
                    <FormControl>
                      <div className="flex gap-6 items-center h-10">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            checked={field.value === "female"}
                            onChange={() => field.onChange("female")}
                          />
                          <span> {t("gender.female")}</span>
                        </label>

                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            checked={field.value === "male"}
                            onChange={() => {
                              field.onChange("male");
                            }}
                          />
                          <span> {t("gender.male")}</span>
                        </label>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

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
                onClick={onClose}
              >
                {t("actions.cancel")}
              </Button>
            </div>
          </Form>
        </FormProvider>
      )}
    </div>
  );
}
