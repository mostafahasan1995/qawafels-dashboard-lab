import BannerCard, { Banner } from "../../components/banners/Banner";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { request } from "../../CubeFetcher";
import CreateBanner from "@/components/banners/CreateBanner";
import CardsSkeleton from "@/components/common/CardsSkeleton";
import { useTranslation } from "react-i18next";
import NoDataCard from "@/components/common/NoDataCard";
import { useSearchParams } from "react-router-dom";
import {
  BANNER_SECTION_IDS,
  BANNER_SECTION_QUERY_PARAM,
  bannersListQueryKey,
  buildBannersListUrl,
  buildResortRequestBody,
  buildResortUrl,
  DEFAULT_BANNER_SECTION,
  isBannerCategory,
  parseBannersListFromApiResponse,
  sortBannersByServerOrder,
  type BannerCategory,
} from "@/lib/banners";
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
  rectSortingStrategy,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { SortableBannerWrapper } from "@/components/banners/SortableBannerWrapper";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import { cn } from "@/lib/utils";

const Banners = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawSection = searchParams.get(BANNER_SECTION_QUERY_PARAM);

  useEffect(() => {
    if (!rawSection) {
      setSearchParams(
        { [BANNER_SECTION_QUERY_PARAM]: DEFAULT_BANNER_SECTION },
        { replace: true },
      );
      return;
    }
    if (!isBannerCategory(rawSection)) {
      setSearchParams(
        { [BANNER_SECTION_QUERY_PARAM]: DEFAULT_BANNER_SECTION },
        { replace: true },
      );
    }
  }, [rawSection, setSearchParams]);

  const section: BannerCategory = useMemo(() => {
    if (rawSection && isBannerCategory(rawSection)) return rawSection;
    return DEFAULT_BANNER_SECTION;
  }, [rawSection]);

  const setSection = useCallback(
    (next: BannerCategory) => {
      setSearchParams({ [BANNER_SECTION_QUERY_PARAM]: next }, { replace: true });
    },
    [setSearchParams],
  );

  const [ordered, setOrdered] = useState<Banner[]>([]);
  const [initialOrdered, setInitialOrdered] = useState<Banner[]>([]);

  const { data: fetchedList, isFetching, isLoading } = useQuery({
    queryKey: bannersListQueryKey(section),
    queryFn: async () => {
      const res = await request(buildBannersListUrl(section));
      return parseBannersListFromApiResponse(res) as Banner[];
    },
  });

  useEffect(() => {
    if (fetchedList === undefined) {
      setOrdered([]);
      setInitialOrdered([]);
      return;
    }
    const sorted = sortBannersByServerOrder(fetchedList);
    setOrdered(sorted);
    setInitialOrdered(sorted);
  }, [fetchedList]);

  const isOrderChanged = useMemo(
    () =>
      ordered.length !== initialOrdered.length ||
      ordered.some((b, i) => b.id !== initialOrdered[i]?.id),
    [ordered, initialOrdered],
  );

  const resortMutation = useMutation({
    mutationFn: async () => {
      const body = buildResortRequestBody(ordered);
      return request(buildResortUrl(section), {
        method: "POST",
        body,
      });
    },
    onSuccess: (res) => {
      if (res.success) {
        toast.success(t("banners.reorder.success"));
        queryClient.invalidateQueries({ queryKey: bannersListQueryKey(section) });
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
      const oldIndex = items.findIndex((b) => b.id === active.id);
      const newIndex = items.findIndex((b) => b.id === over.id);
      if (oldIndex < 0 || newIndex < 0) return items;
      return arrayMove(items, oldIndex, newIndex);
    });
  }, []);

  const sectionHeading = t(`banners.sections.${section}.heading`);
  const documentTitle = `${t("titles.ataya")}${t("titles.banners")} — ${sectionHeading}`;

  const showSkeleton = (isLoading || isFetching) && ordered.length === 0;

  return (
    <>
      <title>{documentTitle}</title>

      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-2xl font-extrabold">{t("banners.title")}</h2>
            <p className="text-sm text-muted-foreground">{sectionHeading}</p>
          </div>
          <CreateBanner section={section} />
        </div>

        <div
          role="tablist"
          aria-label={t("banners.sectionTabsAria")}
          className="flex flex-wrap gap-2 border-b border-gray-200 pb-3"
        >
          {BANNER_SECTION_IDS.map((id) => (
            <Button
              key={id}
              type="button"
              role="tab"
              aria-selected={section === id}
              variant={section === id ? "default" : "outline"}
              className={cn(
                "rounded-xl px-4 py-2 text-sm",
                section === id
                  ? "bg-brand-500 text-white hover:bg-brand-600"
                  : "border-gray-200 bg-white text-gray-800 hover:bg-gray-50",
              )}
              onClick={() => setSection(id)}
            >
              {t(`banners.sections.${id}.tab`)}
            </Button>
          ))}
        </div>

        {ordered.length > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              className="rounded-xl bg-brand-500 px-4 py-2 text-sm text-white hover:bg-brand-600"
              onClick={() => resortMutation.mutate()}
              isLoading={resortMutation.isPending}
              disabled={!isOrderChanged || resortMutation.isPending}
            >
              {t("banners.reorder.saveOrder")}
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="rounded-xl bg-gray-100 px-4 py-2 text-sm"
              disabled={!isOrderChanged || resortMutation.isPending}
              onClick={() => setOrdered(initialOrdered)}
            >
              {t("banners.reorder.resetOrder")}
            </Button>
          </div>
        )}

        {ordered.length < 1 ? (
          showSkeleton ? (
            <CardsSkeleton repeat={8} />
          ) : (
            <div className="mt-3 w-full p-10">
              <NoDataCard />
            </div>
          )
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={ordered.map((b) => b.id)}
              strategy={rectSortingStrategy}
            >
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {ordered.map((item) => (
                  <SortableBannerWrapper key={item.id} id={item.id}>
                    <BannerCard
                      className="gap-1 rounded-2xl bg-white p-4"
                      banner={item}
                      bannerCategory={section}
                    />
                  </SortableBannerWrapper>
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>
    </>
  );
};

export default Banners;
