import { useState, useEffect } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { request } from "../../CubeFetcher";
import { Meta } from "@/components/common/Pagination/types";
import InfinitePagination from "@/components/common/Pagination/InfinitePagination";
import CardsSkeleton from "@/components/common/CardsSkeleton";
import { useTranslation } from "react-i18next";
import NotCard from "@/components/NotsTemplate/NotCard";
import { NotsTemplate } from "@/components/NotsTemplate/types";

const NotificationsTemplate = () => {
  const [cursor, setCursor] = useState<string>("");
  const [notification, setNotification] = useState<NotsTemplate[]>([]);

  const { data, isFetching, isLoading } = useQuery({
    queryKey: ["notifications", cursor],
    queryFn: () =>
      request<{ data: NotsTemplate[]; meta: Meta }>(
        `/admin/notification-templates?per_page=6&cursor=${cursor}`
      ),
    placeholderData: keepPreviousData,
  });
  console.log(data?.data);

  useEffect(() => {
    const nextPage = data?.data?.data || [];
    if (!nextPage.length) return;

    setNotification((prev) => {
      if (!cursor) {
        return nextPage;
      }

      const nextById = new Map(nextPage.map((b) => [b.id, b] as const));
      const merged = prev.map((b) => nextById.get(b.id) ?? b);
      const existingIds = new Set(prev.map((b) => b.id));
      for (const b of nextPage) {
        if (!existingIds.has(b.id)) merged.push(b);
      }
      return merged;
    });
  }, [data, cursor]);
  const { t } = useTranslation();
  return (
    <>
      <title>{`${t("titles.ataya")}${t("titles.nots")}`}</title>

      <div className="space-y-4">
        <h2 className="text-2xl font-extrabold">{t("not.title")}</h2>
        {isLoading && notification.length < 6 ? (
          <CardsSkeleton
            repeat={6}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-4"
          />
        ) : (
          <>
            <div className="grid lg:grid-cols-3 md:grid-cols-2  gap-4 p-5">
              {notification?.map((item: NotsTemplate) => (
                <NotCard
                  key={item.id}
                  className="bg-white p-4 rounded-2xl gap-1 transition-all duration-300 hover:scale-105 hover:shadow-xl"
                  not={item}
                />
              ))}
            </div>
            {data?.data?.meta.next_cursor && (
              <InfinitePagination
                setCursor={setCursor}
                meta={data?.data?.meta}
                isLoading={isFetching}
              />
            )}
          </>
        )}
      </div>
    </>
  );
};
export default NotificationsTemplate;
