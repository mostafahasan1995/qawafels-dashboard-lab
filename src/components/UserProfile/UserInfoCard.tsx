import { useQuery } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { UserProfile } from "./types";
import Loading from "../common/Loading";
import { Card, CardContent } from "../ui/card";
import EditProfile from "./EditProfile";

export default function UserInfoCard() {
  const { data, isLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: () => request<UserProfile>("/admin/profile"),
  });
  if (isLoading) return <Loading />;
  return (
    <Card>
      <CardContent className="w-full flex justify-between md:flex-row flex-col">
        <div className="flex items-center md:justify-start justify-center gap-4 md:flex-row flex-col">
          <div className="w-20 h-20 rounded-full overflow-hidden">
            <img
              src={data?.data?.media_files.profile.url}
              alt="user"
              className="w-full h-full object-cover rounded-full"
            />
          </div>
          <div className="order-3 md:order-2">
            <h4 className="mb-2 text-lg font-semibold  text-gray-800 dark:text-white/90 md:text-start text-center">
              {data?.data?.name}
            </h4>
            <div className="flex flex-col items-center gap-1 text-start md:flex-row md:gap-3 ">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {data?.data?.role}
              </p>
              <div className="hidden h-3.5 w-px bg-gray-300 dark:bg-gray-700 md:block"></div>
              <p className="text-sm text-gray-500 dark:text-gray-400" dir="ltr">
                {data?.data?.email}
              </p>
              <div className="hidden h-3.5 w-px bg-gray-300 dark:bg-gray-700 md:block"></div>
              <p className="text-sm text-gray-500 dark:text-gray-400" dir="ltr">
                {data?.data?.phone}
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center">
          <EditProfile data={data?.data} />
        </div>
      </CardContent>
    </Card>
  );
}
