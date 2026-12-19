import z from "zod";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import Form from "@/components/form/Form";
import {
  FormField,
  FormControl,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { t } from "i18next";
import { toast } from "react-toastify";

const formSchema = z.object({
  title: z.string().max(200),
});

interface CreateNotificationProps {
  edit?: boolean;
  data?: any;
  onAdd: (text: string) => void;
  groupAuctionId?: string;
  onSendAnnouncement?: (payload: {
    groupAuctionId: string;
    message: string;
    level?: string;
    title?: string;
  }) => boolean | void;
}

export default function CreateNotification({
  data,
  onAdd,
  groupAuctionId,
  onSendAnnouncement,
}: CreateNotificationProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: data?.title || "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const message = values.title.trim();
    
    if (!message) {
      toast.error(t("YEARLY_AUCTION_LIVE.announcement_empty"));
      return;
    }

    // If onSendAnnouncement is provided and groupAuctionId exists, send via socket
    if (onSendAnnouncement && groupAuctionId) {
      const result = onSendAnnouncement({
        groupAuctionId,
        message,
        level: "info",
        title: t("YEARLY_AUCTION_LIVE.admin_notification"),
      });
      
      // Only show success if sendAnnouncement returns true (or undefined for backward compatibility)
      if (result !== false) {
        toast.success(t("YEARLY_AUCTION_LIVE.announcement_sent"));
        form.reset();
      }
      // If result is false, error toast is already shown by sendAnnouncement's onError callback
    } else {
      // Fallback to local add
      onAdd(message);
      form.reset();
    }
  }

  return (
    <FormProvider {...form}>
      <Form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
        <FormField
          name="title"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Textarea
                  {...field}
                  className="w-full h-auto px-3 py-2 rounded-xl bg-white"
                  maxLength={200}
                />
              </FormControl>

              <span className="text-xs text-gray-400">
                {field.value.length}/200
              </span>

              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-sm"
        >
          {t("actions.save") || "حفظ"}
        </Button>
      </Form>
    </FormProvider>
  );
}
