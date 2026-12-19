import { Card, CardContent } from "../ui/card";
import HelpCardEdit from "./Edit/HelpCardEdit";
import { FooterGroup } from "./types";
import { isTranslatableText } from "./utils";
export interface HelpCardProps {
  help?: FooterGroup;
  constactUs?: FooterGroup;
  faq?: FooterGroup;
  privacy?: FooterGroup;
  terms?: FooterGroup;
}
const HelpCard = ({ help, constactUs, faq, privacy, terms }: HelpCardProps) => {
  const lan = localStorage.getItem("language");
  return (
    <Card
      className="
        w-full
        transition-all duration-300
        hover:scale-[1.02]
        hover:shadow-2xl
      "
    >
      <CardContent className="flex flex-col gap-4">
        {/* Title */}
        <div className="flex justify-between">
          <h3 className="text-lg sm:text-xl font-semibold text-brand-500">
            {isTranslatableText(help) &&
              (lan === "ar" ? help.value.ar : help.value.en)}
          </h3>
          {help && (
            <HelpCardEdit
              help={help}
              constactUs={constactUs}
              faq={faq}
              privacy={privacy}
              terms={terms}
              title
            />
          )}
        </div>

        {/* Links */}
        <div className="grid grid-cols-2 gap-3 mt-2 ">
          <a
            href="https://qawafels.com/contact"
            target="_blank"
            className="leading-relaxed text-sm sm:text-base hover:underline cursor-pointer text-center"
          >
            {isTranslatableText(constactUs) &&
              (lan === "ar" ? constactUs.value.ar : constactUs.value.en)}
          </a>
          <a
            href="https://qawafels.com/faqs"
            target="_blank"
            className="leading-relaxed text-sm sm:text-base hover:underline cursor-pointer text-center"
          >
            {isTranslatableText(faq) &&
              (lan === "ar" ? faq.value.ar : faq.value.en)}
          </a>
          <a
            href="https://qawafels.com/privacy"
            target="_blank"
            className="leading-relaxed text-sm sm:text-base hover:underline cursor-pointer text-center"
          >
            {isTranslatableText(privacy) &&
              (lan === "ar" ? privacy.value.ar : privacy.value.en)}
          </a>
          <a
            href="https://qawafels.com/term-conditions"
            target="_blank"
            className="leading-relaxed text-sm sm:text-base hover:underline cursor-pointer text-center"
          >
            {isTranslatableText(terms) &&
              (lan === "ar" ? terms.value.ar : terms.value.en)}
          </a>
        </div>
      </CardContent>
    </Card>
  );
};

export default HelpCard;
