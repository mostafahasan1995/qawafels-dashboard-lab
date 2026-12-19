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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { t } from "i18next";
import { toast } from "react-toastify";

const formSchema = z.object({
  status: z.string(),
});
const EditRefundStatus = () => {
  const [isOpen, setIsOpen] = useState(false);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });
  async function onSubmit(values: z.infer<typeof formSchema>) {
    toast.success(t("actions.updated"));
    console.log(values);
    setIsOpen(false);
  }
  const lan = localStorage.getItem("language");
  return (
    <CreateModal
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      trigger={
        <Button
          variant="ghost"
          className="bg-azure/10 text-azure-deep text-sm  py-1 px-2 rounded-sm flex justify-between"
          size={"sm"}
        >
          {t("status.edit")}
          <Pencil className="size-3.5" />
        </Button>
      }
    >
      <div className=" overflow-auto">
        <h1 className="text-2xl font-bold  text-gray-800 dark:text-white  mb-3">
          {t("status.edit")}
        </h1>

        <FormProvider {...form}>
          <Form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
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
                    >
                      <SelectTrigger className="w-full border-none bg-gray-100 rounded-xl  px-3 py-2">
                        <SelectValue placeholder={t("status.selectStatus")} />
                      </SelectTrigger>
                      <SelectContent
                        className=" rounded-xl  text-gray-600 "
                        dir={lan == "ar" ? "rtl" : "ltr"}
                      >
                        <SelectItem value="rejected">
                          {" "}
                          {t("status.rejected")}
                        </SelectItem>
                        <SelectItem value="accepted">
                          {" "}
                          {t("status.accepted")}
                        </SelectItem>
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
                // isLoading={mutation.isPending}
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
export default EditRefundStatus;
