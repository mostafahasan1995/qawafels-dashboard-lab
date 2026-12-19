import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Faq } from "./types";
import { request } from "@/CubeFetcher";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../ui/accordion";
import { Button } from "../ui/button";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { useState } from "react";
import CreateFaq from "./CreateFaqs";
import { t } from "i18next";

const FaqsCard = ({ id }: { id?: string }) => {
  const { data, isLoading } = useQuery({
    queryKey: ["faq"],
    queryFn: () => request<Faq[]>(`/admin/faqs`),
  });

  const faqs = (data?.data ?? []).filter((faq) =>
    id ? faq.faq_category_id === id : true
  );

  const queryClient = useQueryClient();
  const [isDeleting, setIsDeleting] = useState("");

  const handleDelete = async (id: string) => {
    try {
      setIsDeleting(id);

      const res = await request(`/admin/faqs/${id}`, {
        method: "DELETE",
      });

      setIsDeleting("");

      if (res.success) {
        toast.success(t("actions.deleted"));
        queryClient.invalidateQueries({
          queryKey: ["faq"],
        });
      }
    } catch (e) {
      console.error(e);
      setIsDeleting("");
    }
  };
  return isLoading ? null : (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{t("settings.ques")}</CardTitle>
          <CreateFaq />
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col  sm:w-1/2 justify-start">
          {faqs.length ? (
            faqs.map((item) => (
              <div className="flex items-center w-full justify-between">
                <Accordion type="single" collapsible key={item.id}>
                  <AccordionItem value={item.id}>
                    <div>
                      <AccordionTrigger>{item.title}</AccordionTrigger>
                    </div>
                    <AccordionContent className="text-gray-600">
                      {item.body}
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
                <div className="flex gap-1">
                  <Button
                    variant="outline"
                    className="py-1 px-2 rounded-sm"
                    size="sm"
                    onClick={() => handleDelete(item.id)}
                  >
                    {isDeleting === item.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4 text-red-500" />
                    )}
                  </Button>

                  <CreateFaq edit id={item.id} />
                </div>
              </div>
            ))
          ) : (
            <span>{t("settings.noQues")}</span>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default FaqsCard;
