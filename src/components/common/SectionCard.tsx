import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";

interface SectionCardsProps {
  title?: string;
  footer?: React.ReactNode;
  description?: string;
  badge?: React.ReactNode;
  className?: string;
}
export function SectionCard({
  title,
  badge,
  footer,
  description,
  className,
}: SectionCardsProps) {
  return (
    <Card className={className}>
      <CardHeader className="">
        <CardDescription className=" font-semibold text-sm text-gray-500">
          {description}
        </CardDescription>
        <CardAction>{badge}</CardAction>

        <CardTitle className="text-3xl font-semibold tabular-nums ">
          {title}
        </CardTitle>
      </CardHeader>
      <CardFooter className=" text-sm  text-gray-500 ">{footer}</CardFooter>
    </Card>
  );
}
