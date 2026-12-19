import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { FaqCategoryIndex } from "./types";
import { request } from "@/CubeFetcher";
import { Button } from "../ui/button";
import CategoriesSheet from "./CategoriesSheet";
import { Settings } from "lucide-react";
import { useState } from "react";
import FaqsCard from "./FaqsCard";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";

const FaqCategoriesCard = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["faq", "categories"],
    queryFn: () => request<FaqCategoryIndex[]>("/admin/faq-categories"),
  });
  const [id, setId] = useState<string>();
  const categories = data?.data ?? [];
  const { t } = useTranslation();
  return isLoading ? null : (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg"> {t("settings.search")}</CardTitle>

          <CategoriesSheet
            trigger={
              <Button
                variant="ghost"
                className="bg-gray-100 text-gray-800 text-sm py-1 px-2 rounded-sm"
              >
                {t("settingsButton.title")}
                <Settings className="size-3.5" />
              </Button>
            }
            data={categories}
          />
        </div>
      </CardHeader>

      <CardContent>
        <div className="flex gap-4 items-center flex-wrap">
          {categories.length ? (
            categories.map((item) => (
              <Button
                key={item.id}
                className={cn(
                  "bg-brand-50 hover:bg-brand-200 text-brand-500 rounded-2xl",
                  item.id == id && "bg-brand-200"
                )}
                onClick={() => {
                  if (item.id == id) setId("");
                  else setId(item.id);
                }}
              >
                {item.name}
              </Button>
            ))
          ) : (
            <span>{t("settings.noCat")}</span>
          )}
        </div>
        <div className="mt-4">
          <FaqsCard id={id} />
        </div>
      </CardContent>
    </Card>
  );
};

export default FaqCategoriesCard;
