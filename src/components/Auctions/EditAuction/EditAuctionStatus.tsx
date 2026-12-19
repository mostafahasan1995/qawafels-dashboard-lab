import { useState } from "react";
import CreateModal from "@/components/common/CreateModal";
import { Button } from "@/components/ui/button";
import { Pencil } from "lucide-react";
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
import { useTranslation } from "react-i18next";

const formSchema = z.object({
  status: z.string(),
});
const EditAuctionState = ({ id, status }: { id: string; status: string }) => {
  const [isOpen, setIsOpen] = useState(false);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      status: status || "",
    },
  });
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (values: z.infer<typeof formSchema>) => {
      const res = await request(`/admin/auctions/${id}`, {
        method: "POST",
        body: {
          _method: "put",
          ...values,
        },
      });

      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ["auctions"] });
        toast.success(t("actions.updated"));
        setIsOpen(false);
      }
      return res;
    },
    onError: (e: any) => {
      console.log(e);
      if (e.errors.errors) toast.error(e.errors.errors);
    },
  });
  async function onSubmit(values: z.infer<typeof formSchema>) {
    mutation.mutate(values);
  }
  const lan = localStorage.getItem("language");
  const options = ["accepted", "rejected"];
  return (
    <CreateModal
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      trigger={
        <Button
          variant="ghost"
          className="px-4 py-3 bg-azure/15 hover:bg-azure/25  text-azure-deep dark:bg-gray-600 hover:dark:bg-gray-700 dark:text-white rounded-xl font-semibold text-sm transition"
          size={"sm"}
        >
          {t("status.edit")}
          <Pencil className="w-4 h-4" />
        </Button>
      }
    >
      <div className=" overflow-auto">
        <h1 className="text-2xl font-bold  text-gray-800 dark:text-white  mb-3">
          {t("auctions.editStatus")}
        </h1>

        <FormProvider {...form}>
          <Form onSubmit={form.handleSubmit(onSubmit)}>
            <FormField
              name="status"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("status.title")}
                  </FormLabel>
                  <FormControl>
                    <Select
                      dir={lan === "ar" ? "rtl" : "ltr"}
                      onValueChange={field.onChange}
                      defaultValue={status}
                    >
                      <SelectTrigger className="w-full border-none bg-gray-100 rounded-xl  px-3 py-2">
                        <SelectValue placeholder={t("status.selectStatus")} />
                      </SelectTrigger>
                      <SelectContent
                        className=" rounded-xl  text-gray-600 "
                        dir={lan == "ar" ? "rtl" : "ltr"}
                      >
                        {options.map((item) => (
                          <SelectItem value={item} disabled={item === status}>
                            {t(`status.${item}`)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex gap-3 mt-3">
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
};
export default EditAuctionState;
