export default function FieldSkeleton({ half = false }: { half?: boolean }) {
  return (
    <div className={`${half ? "w-1/2" : "w-full"} space-y-2`}>
      <div className="h-4 w-24 bg-gray-300 dark:bg-gray-700 rounded animate-pulse" />
      <div className="h-10 w-full bg-gray-300 dark:bg-gray-700 rounded-md animate-pulse" />
    </div>
  );
}
