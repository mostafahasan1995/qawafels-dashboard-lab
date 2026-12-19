import { Card, CardContent } from "../ui/card";
import SocialMediaButton from "./SocialMediaButton";
import { FacebookIcon, InstagramIcon, YoutubeIcon } from "lucide-react";
import { FooterGroup } from "./types";
import { isImageValue, isSocialValue, isTranslatableText } from "./utils";
import EditFooter from "./Edit/EditFooter";
import EditSocial from "./Edit/EditSocial";

interface MainCardProps {
  title?: FooterGroup;
  desc?: FooterGroup;
  logo?: FooterGroup;
  facebook?: FooterGroup;
  instagram?: FooterGroup;
  youtube?: FooterGroup;
  twitter?: FooterGroup;
  follow?: FooterGroup;
}
const MainCard = ({
  title,
  desc,
  logo,
  facebook,
  instagram,
  youtube,
  twitter,
  follow,
}: MainCardProps) => {
  const lan = localStorage.getItem("language");

  return (
    <Card className="w-full transition-all hover:scale-[1.02] py-0 duration-300 hover:shadow-2xl">
      <CardContent className="flex flex-col md:flex-row items-center gap-6 p-6">
        <div className="w-full md:w-3/4 text-start">
          <div className="flex flex-col gap-3">
            <div className="flex space-x-4">
              <h3 className="text-2xl font-semibold text-brand-500">
                {isTranslatableText(title) &&
                  (lan === "ar" ? title.value.ar : title?.value.en)}
              </h3>
              {title && <EditFooter data={title} type="text" />}
            </div>
            <div className="flex space-x-4">
              <p className="text-lg text-muted-foreground leading-relaxed">
                {isTranslatableText(desc) &&
                  (lan === "ar" ? desc.value.ar : desc?.value.en)}
              </p>
              {desc && <EditFooter data={desc} type="text" />}
            </div>
            <div className="flex space-x-4">
              <h3 className="text-xl font-semibold text-brand-500">
                {isTranslatableText(follow) &&
                  (lan === "ar" ? follow.value.ar : follow?.value.en)}
              </h3>

              <EditSocial
                follow={follow}
                facebook={facebook}
                instagram={instagram}
                twitter={twitter}
                youtube={youtube}
              />
            </div>
            <div
              className="flex flex-wrap justify-around items-center mt-2 w-fit gap-2"
              dir="ltr"
            >
              <SocialMediaButton
                link={
                  isSocialValue(facebook)
                    ? facebook.value.value
                    : "https://facebook.com"
                }
                title="Facebook"
                icon={
                  isSocialValue(facebook) && facebook.value.image.url ? (
                    <img
                      src={facebook.value.image.url}
                      className="size-7 rounded-full"
                    />
                  ) : (
                    <FacebookIcon className="size-7" />
                  )
                }
                className="bg-linear-to-r from-[#1877F2] to-[#145DBF] hover:brightness-110 shadow-md hover:shadow-lg"
              />
              <SocialMediaButton
                link={
                  isSocialValue(instagram)
                    ? instagram.value.value
                    : "https://instagram.com"
                }
                title="Instagram"
                icon={
                  isSocialValue(instagram) && instagram.value.image.url ? (
                    <img
                      src={instagram.value.image.url}
                      className="size-7 rounded-full"
                    />
                  ) : (
                    <InstagramIcon className="size-7" />
                  )
                }
                className="bg-linear-to-r from-[#833ab4] via-[#fd1d1d] to-[#fcb045] hover:brightness-110"
              />{" "}
              <SocialMediaButton
                link={
                  isSocialValue(youtube)
                    ? youtube.value.value
                    : "https://youtube.com"
                }
                title="YouTube"
                icon={
                  isSocialValue(youtube) && youtube.value.image.url ? (
                    <img
                      src={youtube.value.image.url}
                      className="size-7 rounded-full"
                    />
                  ) : (
                    <YoutubeIcon className="size-7" />
                  )
                }
                className="bg-linear-to-r from-[#ff0000] to-[#cc0000] hover:brightness-110 shadow-md hover:shadow-lg"
              />
              <SocialMediaButton
                link={
                  isSocialValue(twitter) ? twitter.value.value : "https://x.com"
                }
                title="X.com"
                icon={
                  isSocialValue(twitter) && twitter.value.image.url ? (
                    <img
                      src={twitter.value.image.url}
                      className="size-7 rounded-full"
                    />
                  ) : (
                    <span className="text-2xl font-black tracking-tight leading-none size-7 mt-1">
                      X
                    </span>
                  )
                }
                className="bg-linear-to-br from-[#1a1a1a] via-[#000000] to-[#2b2b2b] hover:brightness-110 shadow-md hover:shadow-lg"
              />
            </div>
          </div>
        </div>

        <div className="w-full md:w-1/4 flex justify-center items-center md:justify-end flex-col">
          <img
            src={isImageValue(logo) ? logo.value.url : ""}
            alt="Qawafel Logo"
            className="size-40 object-contain"
          />
          {logo && <EditFooter data={logo} type="image" title />}
        </div>
      </CardContent>
    </Card>
  );
};

export default MainCard;
