import z from "zod";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import CreateModal from "@/components/common/CreateModal";
import { Button } from "@/components/ui/button";
import Form from "@/components/form/Form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { RadioTower } from "lucide-react";
import { Video } from "../../types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const formSchema = z.object({
  video: z.object({
    url: z.string(),
    position: z.string(),
  }),
});
export default function EditLiveVideo({
  id,
  data,
  max,
}: {
  id: string;
  data?: Video[];
  max: number;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      video: data?.[0] && { url: data?.[0].url, position: data?.[0].position },
    },
  });
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (values: Video[]) => {
      const res = await request(`/admin/group-auctions/${id}`, {
        method: "PUT",
        body: { videos: values },
      });

      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ["auctions", "group"] });
        toast.success(t("actions.updated"));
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
    const payload =
      data?.filter((item) => item.position !== values.video.position) || [];

    if (values.video.url) {
      payload.push(values.video);
    }

    console.log(payload);
    mutation.mutate(payload);
  }

  const lan = localStorage.getItem("language");
  return (
    <CreateModal
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      trigger={
        <Button
          variant="ghost"
          className="bg-red-50 text-red-800 text-sm w-full py-1 px-2 rounded-sm flex justify-between  hover:bg-red-100 hover:text-red-900"
          size={"sm"}
        >
          {t("all.liveLink")}
          <RadioTower className="transition-all animate-pulse size-4" />
        </Button>
      }
    >
      <div className=" overflow-auto">
        <h1 className="text-2xl font-bold  text-gray-800 dark:text-white  mb-3">
          {t("all.editLive")}
        </h1>

        <FormProvider {...form}>
          <Form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
            <FormField
              name="video.position"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("all.selectDay")}
                  </FormLabel>
                  <FormControl>
                    <Select
                      onValueChange={(v) => {
                        const val = data?.find(
                          (item) => item.position === v,
                        )?.url;
                        form.setValue("video", { position: v, url: val ?? "" });
                      }}
                      {...field}
                      dir={lan == "ar" ? "rtl" : "ltr"}
                    >
                      <SelectTrigger className="w-full border-none bg-gray-100 rounded-lg px-3 py-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from(
                          { length: max > 1 ? max - 1 : 1 },
                          (_, i) => {
                            const dayNumber = i + 1;
                            return (
                              <SelectItem
                                key={dayNumber}
                                value={String(dayNumber)}
                              >
                                {t("all.day")} {dayNumber}
                              </SelectItem>
                            );
                          },
                        )}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="video.url"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("auctionDetails.url")}
                  </FormLabel>
                  <FormControl>
                    <input
                      className="w-full px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      {...field}
                      dir="ltr"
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
