import { useEffect, useState } from "react";
import { FaqCategoryIndex, FaqsDetails } from "./types";
import { Button } from "../ui/button";
import { Loader2, Pencil, Plus } from "lucide-react";
import { FormProvider, useForm } from "react-hook-form";
import Form from "../form/Form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { toast } from "react-toastify";
import CategorySelect from "./SelectCategory";
import CreateSheet from "../common/CreateSheet";
import { Textarea } from "../ui/textarea";
import { t } from "i18next";

const formSchema = z.object({
  title_ar: z.string().nonempty("الحقل مطلوب"),
  title_en: z.string().nonempty("الحقل مطلوب"),
  body_ar: z.string().nonempty("الحقل مطلوب"),
  body_en: z.string().nonempty("الحقل مطلوب"),
  faq_category_id: z.string().nonempty("الحقل مطلوب"),
});

export default function CreateFaq({
  edit,
  id,
}: {
  edit?: boolean;
  id?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["faq", "category", id],
    queryFn: () => request<FaqsDetails>(`/admin/faqs/${id}`),
    enabled: !!edit && !!id && !isOpen,
  });

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title_ar: "",
      title_en: "",
      body_ar: "",
      body_en: "",
      faq_category_id: "",
    },
  });

  useEffect(() => {
    if (data?.data) {
      form.setValue("title_ar", data.data.title_ar);
      form.setValue("title_en", data.data.title_en);
      form.setValue("body_ar", data.data.body_ar);
      form.setValue("body_en", data.data.body_en);
      form.setValue("faq_category_id", data.data.faq_category.id);
    }
  }, [data?.data, form]);
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (values: z.infer<typeof formSchema>) => {
      const res = edit
        ? await request(`/admin/faqs/${id}`, {
            method: "POST",
            body: {
              _method: "put",
              ...values,
            },
          })
        : await request("/admin/faqs", {
            method: "POST",
            body: {
              ...values,
            },
          });
      return res;
    },
    onSuccess: async (res: any) => {
      if (res?.success) {
        await queryClient.invalidateQueries({ queryKey: ["faq"] });
        await queryClient.refetchQueries({ queryKey: ["faq"] });
        toast.success(edit ? t("actions.updated") : t("actions.added"));
        form.reset();
        setIsOpen(false);
      }
    },
    onError: (e: any) => {
      if (e.errors.errors) toast.error(e.errors.errors);
      setIsOpen(false);
    },
  });

  const categories = useQuery({
    queryKey: ["faq", "categories"],
    queryFn: () => request<FaqCategoryIndex[]>("/admin/faq-categories"),
  });
  const onSubmit = (values: any) => {
    mutation.mutate(values);
  };

  return (
    <CreateSheet
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      trigger={
        edit ? (
          <Button variant="outline" size="sm" className="py-1 px-2 rounded-sm">
            <Pencil className="h-4 w-4 text-camel" />
          </Button>
        ) : (
          <Button
            variant="ghost"
            className="py-1 px-2 gap-1 text-white bg-brand-500 rounded-md"
          >
            <Plus className="h-4 w-4" /> {t("actions.add")}
          </Button>
        )
      }
      contentProps={{ className: "p-4 overflow-y-auto" }}
    >
      <div>
        <h1 className="text-2xl mb-3">
          {edit ? t("settings.editQues") : t("settings.addQues")}
        </h1>

        {isLoading ? (
          <div className="py-4 flex justify-center">
            <Loader2 className="w-4 h-4 animate-spin" />
          </div>
        ) : (
          <FormProvider {...form}>
            <Form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                name="title_ar"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("settings.arQues")}</FormLabel>
                    <FormControl>
                      <input
                        {...field}
                        className="w-full px-3 py-2 rounded-xl bg-gray-100"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                name="title_en"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("settings.enQues")}</FormLabel>
                    <FormControl>
                      <input
                        {...field}
                        className="w-full px-3 py-2 rounded-xl bg-gray-100"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="body_ar"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("settings.arAnswer")}</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        className="w-full h-auto px-3 py-2 rounded-xl bg-gray-100"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                name="body_en"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("settings.enAnswer")}</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        className="w-full h-auto px-3 py-2 rounded-xl bg-gray-100"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="faq_category_id"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <CategorySelect
                        categories={categories.data?.data || []}
                        value={field.value}
                        trigger={
                          <FormLabel className="block text-gray-800 dark:text-white mb-1">
                            {t("transport.cat")}
                          </FormLabel>
                        }
                        onChange={field.onChange}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex gap-3 mt-4">
                <Button
                  className="px-4 py-2 rounded-xl bg-brand-500  hover:bg-brand-600 text-white text-sm"
                  type="submit"
                  isLoading={mutation.isPending}
                >
                  {t("actions.save")}
                </Button>

                <Button variant="secondary" onClick={() => setIsOpen(false)}>
                  {t("actions.cancel")}
                </Button>
              </div>
            </Form>
          </FormProvider>
        )}
      </div>
    </CreateSheet>
  );
}
