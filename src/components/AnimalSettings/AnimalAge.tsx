import { Loader2, Trash2 } from "lucide-react";
import { Button } from "../ui/button";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { AnimalAgeType } from "./types";
import CreateAge from "./CreateAge";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../ui/sheet";
import CorrectTranslationModal from "../common/Translations/CorrectTranslationModal";
import { useTranslation } from "react-i18next";
import {
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { SortableAnimalAgeRow } from "./SortableAnimalAgeRow";
import {
  ANIMAL_AGES_CAMEL_QUERY_KEY,
  ANIMAL_AGES_REORDER_URL,
  buildAnimalAgesReorderBody,
  parseAnimalAgesListFromApiResponse,
  sortAnimalAgesByServerOrder,
} from "@/lib/animalAges";

export default function AnimalAges({ trigger }: { trigger: React.ReactNode }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ANIMAL_AGES_CAMEL_QUERY_KEY,
    queryFn: () =>
      request<AnimalAgeType[]>(`/admin/animal-ages?type=camel`),
  });

  const [ordered, setOrdered] = useState<AnimalAgeType[]>([]);
  const [initialOrdered, setInitialOrdered] = useState<AnimalAgeType[]>([]);
  const [isDeleting, setIsDeleting] = useState("");

  useEffect(() => {
    if (data === undefined) return;
    const parsed = parseAnimalAgesListFromApiResponse(data);
    const sorted = sortAnimalAgesByServerOrder(parsed);
    setOrdered(sorted);
    setInitialOrdered(sorted);
  }, [data]);

  const isOrderChanged = useMemo(
    () =>
      ordered.length !== initialOrdered.length ||
      ordered.some((row, i) => row.id !== initialOrdered[i]?.id),
    [ordered, initialOrdered],
  );

  const reorderMutation = useMutation({
    mutationFn: async () => {
      const body = buildAnimalAgesReorderBody(ordered);
      return request(ANIMAL_AGES_REORDER_URL, {
        method: "PATCH",
        body,
      });
    },
    onSuccess: (res) => {
      if (res.success) {
        toast.success(t("banners.reorder.success"));
        queryClient.invalidateQueries({ queryKey: ["AnimalAge"] });
        queryClient.invalidateQueries({ queryKey: ["config"] });
      } else {
        toast.error(t("banners.reorder.failed"));
      }
    },
    onError: () => {
      toast.error(t("banners.reorder.failed"));
    },
  });

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setOrdered((items) => {
      const oldIndex = items.findIndex((row) => row.id === active.id);
      const newIndex = items.findIndex((row) => row.id === over.id);
      if (oldIndex < 0 || newIndex < 0) return items;
      return arrayMove(items, oldIndex, newIndex);
    });
  }, []);

  const handleDelete = async (id: string) => {
    try {
      setIsDeleting(id);
      const res = await request(`/admin/animal-ages/${id}`, {
        method: "DELETE",
      });
      setIsDeleting("");
      if (res.success) {
        toast.success(t("actions.deleted"));
        queryClient.invalidateQueries({ queryKey: ["AnimalAge"] });
        queryClient.invalidateQueries({ queryKey: ["config"] });
      }
    } catch {
      setIsDeleting("");
    }
  };

  const lan = localStorage.getItem("language");
  const dragDisabled = reorderMutation.isPending || !!isDeleting;

  return (
    <Sheet>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent
        className="overflow-y-auto px-6 bg-gray-50"
        side={lan === "ar" ? "right" : "left"}
        dir={lan === "ar" ? "rtl" : "ltr"}
      >
        <SheetHeader className="pb-4 border-b">
          <SheetTitle className="text-xl font-bold">
            {t("camelSettings.camelAges")}
          </SheetTitle>
        </SheetHeader>

        {isLoading && (
          <div className="flex justify-center py-6">
            <Loader2 className="h-5 w-5 animate-spin text-gray-500" />
          </div>
        )}

        {!isLoading && ordered.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button
              type="button"
              className="rounded-xl bg-brand-500 px-4 py-2 text-sm text-white hover:bg-brand-600"
              onClick={() => reorderMutation.mutate()}
              isLoading={reorderMutation.isPending}
              disabled={!isOrderChanged || reorderMutation.isPending}
            >
              {t("banners.reorder.saveOrder")}
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="rounded-xl bg-gray-100 px-4 py-2 text-sm"
              disabled={!isOrderChanged || reorderMutation.isPending}
              onClick={() => setOrdered(initialOrdered)}
            >
              {t("banners.reorder.resetOrder")}
            </Button>
          </div>
        )}

        {!isLoading && ordered.length > 0 && (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={ordered.map((item) => item.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-3 mt-4">
                {ordered.map((item) => (
                  <SortableAnimalAgeRow
                    key={item.id}
                    id={item.id}
                    disabled={dragDisabled}
                  >
                    <div
                      className="flex items-center justify-between bg-white border rounded-xl px-4 py-3 shadow-sm hover:shadow-md transition"
                      onSelect={(e) => e.preventDefault()}
                    >
                      <span className="font-medium text-gray-700">
                        {item.name}
                      </span>

                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          className="text-sm py-1 px-2 rounded-sm"
                          size={"sm"}
                          onClick={() => handleDelete(item.id)}
                          disabled={dragDisabled}
                        >
                          {isDeleting === item.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4 text-red-500" />
                          )}
                        </Button>

                        <CreateAge edit data={item} />

                        <CorrectTranslationModal
                          keyValue="name"
                          model="AnimalAge"
                          id={item.id}
                          key={item.id}
                        />
                      </div>
                    </div>
                  </SortableAnimalAgeRow>
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}

        {!isLoading && ordered.length === 0 && (
          <p className="mt-6 text-center text-sm text-gray-500">
            {t("actions.noData")}
          </p>
        )}

        <SheetFooter className="sticky bottom-0 bg-gray-50 pt-4 mt-6 border-t">
          <CreateAge />
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
