import { AnimalGroup } from "@/components/GroupAuctions/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { t } from "i18next";
import { Dot } from "lucide-react";

export default function ServicesCard({
  animals,
  service,
}: {
  animals: AnimalGroup;
  service: "additional" | "custom";
}) {
  return (
    <Card className="shadow-md transition-all hover:scale-[1.02] duration-300 hover:shadow-xl dark:hover:shadow-gray-600 dark:bg-gray-900">
      <CardHeader>
        <CardTitle className="text-xl">
          {service === "additional"
            ? t("animalGroup.additional")
            : t("animalGroup.custom")}
        </CardTitle>
      </CardHeader>
      <CardContent className="w-full space-y-4 items-start">
        {service === "additional"
          ? animals?.additional_service.map((item) => (
              <div className="gap-2 flex">
                <Dot />
                <p className="text-gray-700 dark:text-white">{item.name}</p>
              </div>
            ))
          : animals?.custom_service.map((item) => (
              <div className="gap-2 flex">
                <Dot />
                <p className="text-gray-700 dark:text-white">{item.name}</p>
              </div>
            ))}
      </CardContent>
    </Card>
  );
}
