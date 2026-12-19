import { FormProvider, useForm } from "react-hook-form";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import Form from "@/components/form/Form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { request } from "@/CubeFetcher";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import { PhoneInput } from "../common/PhoneInput";
import { useConfig } from "../Config/configRequest";
import SelectWithSearch from "../common/SelectWithSearch";

const formSchema = z.object({
  name: z.string().optional().nullable(),
  country_id: z.string().min(1),
  phone: z.string().min(1),
  gender: z.enum(["male", "female"]),
});

export default function CreateUserForm({ onClose }: { onClose: () => void }) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const mutation = useMutation({
    mutationFn: async (values: z.infer<typeof formSchema>) => {
      const res = await request(`/admin/users`, {
        method: "POST",
        body: values,
      });

      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ["users"] });
        toast.success(t("actions.added"));
        onClose();
      }
      return res;
    },
    onError: (e: any) => {
      if (e.errors.errors) toast.error(e.errors.errors);
    },
  });
  async function onSubmit(values: z.infer<typeof formSchema>) {
    console.log(values);
    mutation.mutate(values);
  }
  const countries = useConfig({ countries: true });
  return (
    <FormProvider {...form}>
      <Form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="space-y-4 ">
          <>
            <FormField
              name="name"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("animal.name")}
                  </FormLabel>
                  <FormControl>
                    <input
                      placeholder={t("create.optional") + "..."}
                      className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      {...field}
                      value={field.value ?? ""}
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
                    <PhoneInput {...field} international defaultCountry="SA" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="country_id"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel> {t("commen.country")}</FormLabel>
                  <FormControl>
                    <SelectWithSearch
                      placeholder={t("commen.selectCountry")}
                      value={field.value || ""}
                      setValue={field.onChange}
                      items={countries.data?.data?.countries || []}
                      isLoading={countries.isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="gender"
              control={form.control}
              render={({ field }) => (
                <FormItem className={"flex space-x-3"}>
                  <FormLabel className="flex items-center ">
                    {" "}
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
          </>
        </div>
      </Form>
    </FormProvider>
  );
}
