import { AnimalGroup } from "@/components/GroupAuctions/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dot } from "lucide-react";

export default function ServicesCard({
  animals,
  service,
}: {
  animals: AnimalGroup;
  service: "additional" | "custom";
}) {
  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle className="text-xl">
          {service === "additional" ? "خدمات إضافية" : "خدمات خاصة"}
        </CardTitle>
      </CardHeader>
      <CardContent className="w-full space-y-4 items-start">
        {service === "additional"
          ? animals?.additional_service.map((item) => (
              <div className="gap-2 flex">
                <Dot />
                <p className="text-gray-700">{item.name}</p>
              </div>
            ))
          : animals?.custom_service.map((item) => (
              <div className="gap-2 flex">
                <Dot />
                <p className="text-gray-700">{item.name}</p>
              </div>
            ))}
      </CardContent>
    </Card>
  );
}
