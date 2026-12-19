import { t } from "i18next";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { NotsTemplate } from "./types";
import EditNot from "./EditNot";

const NotCard = ({
  not,
  className,
}: {
  not: NotsTemplate;
  className?: string;
}) => {
  const lan = localStorage.getItem("language");

  const renderWithPlaceholders = (text: string) =>
    text.split(/(\{\w+\})/g).map((part, i) =>
      /^\{\w+\}$/.test(part) ? (
        <span
          key={i}
          className="mx-0.5 inline-block rounded bg-dawn-pink px-1.5 py-px align-middle text-xs font-semibold text-brand-500"
        >
          {part.slice(1, -1)}
        </span>
      ) : (
        <span key={i}>{part}</span>
      ),
    );
  const getNotificationIcon = (key: string) => {
    const lowerKey = key.toLowerCase();

    // ✅ Success / Accepted / Approved / Sold
    if (
      lowerKey.includes("accepted") ||
      lowerKey.includes("approved") ||
      lowerKey.includes("sold") ||
      lowerKey.includes("processed") ||
      lowerKey.includes("activated")
    ) {
      return "✅";
    }

    // ❌ Rejected / Failed
    if (lowerKey.includes("rejected") || lowerKey.includes("failed")) {
      return "❌";
    }

    // ↩️ Withdrawn
    if (lowerKey.includes("withdrawn")) {
      return "↩️";
    }

    // 💰 Refund / Wallet
    if (lowerKey.includes("refund") || lowerKey.includes("wallet")) {
      return "💰";
    }

    // 🛒 Purchase / Buy
    if (lowerKey.includes("purchase") || lowerKey.includes("buy")) {
      return "🛒";
    }

    // 🏷 Offer
    if (lowerKey.includes("offer")) {
      return "🏷️";
    }

    // 🏆 Auction
    if (lowerKey.includes("auction")) {
      return "🏆";
    }

    // ➕ Added / Created / New
    if (
      lowerKey.includes("added") ||
      lowerKey.includes("created") ||
      lowerKey.includes("new")
    ) {
      return "🆕";
    }

    // 🔔 Default
    return "🔔";
  };
  return (
    <Card className={`flex flex-col justify-between h-full ${className}`}>
      <CardHeader>
        <CardTitle>
          <div className="flex justify-between items-center font-semibold lg:text-xl text-brand-500">
            {t(`not.${not.key}`, {
              defaultValue: not.key.replace(/_/g, " "),
            })}{" "}
            <span className="text-2xl">{getNotificationIcon(not.key)}</span>
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className="w-full gap-2 items-start flex flex-col">
        <span className="font-bold">
          {renderWithPlaceholders(lan === "ar" ? not.title.ar : not.title.en)}
        </span>
        <span className="text-gray-700">
          {renderWithPlaceholders(lan === "ar" ? not.body.ar : not.body.en)}
        </span>
      </CardContent>

      <CardFooter className="mt-2 px-auto">
        <EditNot data={not} />
      </CardFooter>
    </Card>
  );
};

export default NotCard;
