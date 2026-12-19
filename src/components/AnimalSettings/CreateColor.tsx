import z from "zod";
import { AnimalColorType } from "./types";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { toast } from "react-toastify";
import CreateModal from "../common/CreateModal";
import { Button } from "../ui/button";
import { Pencil, Plus } from "lucide-react";
import Form from "../form/Form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { useTranslation } from "react-i18next";

const formSchema = z.object({
  name: z.string().nonempty("حقل الاسم مطلوب"),
});
export default function CreateColor({
  animalType,
  edit,
  data,
}: {
  animalType: "camel" | "horse";
  edit?: boolean;
  data?: AnimalColorType;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: data?.name || "",
    },
  });
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (values: z.infer<typeof formSchema>) => {
      const res = edit
        ? await request(`/admin/animal-colors/${data?.id}`, {
            method: "POST",
            body: {
              _method: "put",
              type: animalType,
              ...values,
            },
          })
        : await request("/admin/animal-colors", {
            method: "POST",
            body: {
              type: animalType,
              ...values,
            },
          });

      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ["AnimalColor"] });
        toast.success(edit ? t("actions.updated") : t("actions.added"));
        setIsOpen(false);
      }
      return res;
    },
    onError: (e: any) => {
      if (e.errors.errors) toast.error(e.errors.errors);
      console.log(e);
    },
  });
  async function onSubmit(values: z.infer<typeof formSchema>) {
    mutation.mutate(values);
  }
  return (
    <CreateModal
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      trigger={
        edit ? (
          <Button
            variant="outline"
            className="  text-sm   py-1 px-2  rounded-sm"
            size={"sm"}
          >
            <Pencil className="w-4 h-4 text-camel   hover:text-brand-500" />
          </Button>
        ) : (
          <Button
            variant={"ghost"}
            className=" w-full px-3 py-2 text-brand-500 text-base hover:text-brand-600"
          >
            <Plus className="w-4 h-4" />
            {t("horseSettings.addColor")}
          </Button>
        )
      }
    >
      <div className=" overflow-auto">
        <h1 className="text-2xl font-bold  text-gray-800 dark:text-white  mb-3">
          {edit
            ? t("horseSettings.editColorTitle")
            : t("horseSettings.addColorTitle")}
        </h1>

        <FormProvider {...form}>
          <Form onSubmit={form.handleSubmit(onSubmit)}>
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
                      className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      {...field}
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
}
