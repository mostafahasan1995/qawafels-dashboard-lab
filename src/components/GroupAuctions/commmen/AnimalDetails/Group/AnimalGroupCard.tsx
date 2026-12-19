import { AnimalGroup } from "@/components/GroupAuctions/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AnimalGroupCard({ animals }: { animals: AnimalGroup }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="text-xl">تفاصيل المجموعة</CardTitle>
        </div>
      </CardHeader>

      <CardContent className="w-full grid lg:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-4 items-start">
        <div className="gap-2 grid">
          <span className="text-gray-800 font-semibold text-md border-b border-gray-200 pb-1 inline-block w-2/3">
            العدد
          </span>
          <p className="text-gray-700">{animals?.count}</p>
        </div>
        <div className="gap-2 grid">
          <span className="text-gray-800 font-semibold text-md border-b border-gray-200 pb-1 inline-block w-2/3">
            السلالة
          </span>
          <p className="text-gray-700">{animals?.breed}</p>
        </div>

        <div className="gap-2 grid">
          <span className="text-gray-800 font-semibold text-md border-b border-gray-200 pb-1 inline-block w-2/3">
            اللون
          </span>
          <p className="text-gray-700">{animals?.animal_color}</p>
        </div>
      </CardContent>
    </Card>
  );
}
