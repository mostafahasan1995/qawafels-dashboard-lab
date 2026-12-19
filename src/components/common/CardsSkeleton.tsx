import { Skeleton } from "../ui/skeleton";

const CardSkeleton = () => {
  return (
    <div className="animate-pulse shadow-xl rounded-xl  dark:bg-gray-900 dark:text-white">
      <Skeleton className="gap-6 rounded-xl rounded-b-none border h-40 py-6  bg-black/10  " />
      <Skeleton className=" justify-start  rounded-xl rounded-t-none border h-25 p-6  bg-white/5  ">
        <Skeleton className="h-2 w-30 rounded-sm mb-2 border p-3  bg-black/10" />
        <Skeleton className="h-2 w-50 rounded-sm  border p-3  bg-black/10" />
      </Skeleton>
    </div>
  );
};
const CardsSkeleton = ({
  className,
  repeat = 1,
}: {
  className?: string;
  repeat?: number;
}) => {
  return (
    <div
      className={
        className ?? "grid lg:grid-cols-4 md:grid-cols-3 gap-8 p-5 mt-8"
      }
    >
      {Array.from({ length: repeat }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
};
export default CardsSkeleton;
