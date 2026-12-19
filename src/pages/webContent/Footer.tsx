import CardsSkeleton from "@/components/common/CardsSkeleton";
import HelpCard from "@/components/footers/HelpCard";
import InfoCard from "@/components/footers/InfoCard";
import Links from "@/components/footers/Links";
import MainCard from "@/components/footers/MainCard";
import { FooterGroup } from "@/components/footers/types";
import { request } from "@/CubeFetcher";
import { useQuery } from "@tanstack/react-query";
import { t } from "i18next";

const Footers = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["footer"],
    queryFn: () => request<FooterGroup[]>("/admin/footer"),
  });
  const footerMap = data?.data?.reduce<Record<string, FooterGroup>>(
    (acc, item) => {
      acc[item.key] = item;
      return acc;
    },
    {},
  );
  console.log(data?.data);

  return isLoading ? (
    <>
      <CardsSkeleton repeat={1} className="w-full p-6" />
      <CardsSkeleton repeat={3} className="grid md:grid-cols-3 gap-8 p-5 " />
    </>
  ) : (
    <>
      <title>{`${t("titles.ataya")}${t("titles.footer")}`}</title>
      <div className="space-y-4">
        <h2 className="text-2xl font-extrabold">{t("titles.footer")}</h2>
        {footerMap && (
          <div className="p-6 space-y-5">
            <MainCard
              title={footerMap["ataya_title"]}
              desc={footerMap["ataya_description"]}
              logo={footerMap["ataya_logo"]}
              facebook={footerMap["facebook"]}
              instagram={footerMap["instagram"]}
              youtube={footerMap["youtube"]}
              twitter={footerMap["twitter"]}
              follow={footerMap["follow_us"]}
            />

            <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              <InfoCard
                location={footerMap["location"]}
                email={footerMap["email"]}
              />
              <HelpCard
                help={footerMap["support_help"]}
                constactUs={footerMap["contact_us"]}
                faq={footerMap["faq"]}
                privacy={footerMap["privacy_policy"]}
                terms={footerMap["terms_conditions"]}
              />
              <Links
                important={footerMap["important_links"]}
                copyRight={footerMap["copyright"]}
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
};
export default Footers;
