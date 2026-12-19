import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardFooter } from "../ui/card";
import { Separator } from "../ui/separator";
import LinkCardEdit from "./Edit/LinksCardEdit";
import { FooterGroup, LinkIndex } from "./types";
import { isTranslatableText } from "./utils";
import { request } from "@/CubeFetcher";
export interface LinksProps {
  important?: FooterGroup;
  horse?: FooterGroup;
  camel?: FooterGroup;
  copyRight?: FooterGroup;
}
const Links = ({ important, copyRight }: LinksProps) => {
  const { data } = useQuery({
    queryKey: ["links"],
    queryFn: () => request<{ data: LinkIndex[] }>("/admin/links"),
  });
  const lan = localStorage.getItem("language");
  return (
    <Card className="w-full transition-all hover:scale-[1.02] duration-300 hover:shadow-2xl">
      <CardContent className="flex flex-col gap-4">
        <div className="flex justify-between">
          <h3 className="text-xl font-semibold text-brand-500">
            {isTranslatableText(important) &&
              (lan === "ar" ? important.value.ar : important.value.en)}
          </h3>
          <LinkCardEdit
            important={important}
            copyRight={copyRight}
            title
            links={data?.data?.data}
          />
        </div>
        <div className="flex justify-around items-center flex-wrap gap-3">
          {data?.data?.data?.map((item) => (
            <a
              href={item.url}
              className="leading-relaxed hover:underline"
              target="_blank"
            >
              {lan === "ar" ? item.name_ar : item.name_en}
            </a>
          ))}
        </div>
      </CardContent>
      <CardFooter className="mt-auto">
        <div className="w-full space-y-4">
          <Separator />
          <p className="leading-relaxed text-sm sm:text-base text-gray-500 text-center">
            {isTranslatableText(copyRight) &&
              (lan === "ar" ? copyRight.value.ar : copyRight.value.en)}
          </p>
        </div>
      </CardFooter>
    </Card>
  );
};

export default Links;
