import { Outlet } from "react-router-dom";
import AppHeader from "./AppHeader";
import AppSideBar from "./AppSideBarV2";
import { SidebarProvider } from "@/components/ui/sidebar";
import GlobalLoadingIndicator from "@/components/common/GlobalLoadingIndicator";

// const LayoutContent: React.FC = () => {
//   const lan = localStorage.getItem("language");

//   return (
//     <div
//       className="min-h-screen xl:flex bg-gray-50"
//       dir={lan == "ar" ? "rtl" : "ltr"}
//     >
//       <div>
//         <AppSidebar />
//         <Backdrop />
//       </div>
//       <div className="">
//         <AppHeader />
//         <div className="p-4 mx-auto max-w-(--breakpoint-2xl) md:p-6">
//           <Outlet />
//         </div>
//       </div>
//     </div>
//   );
// };

const AppLayout: React.FC = () => {
  const lan = localStorage.getItem("language");
  return (
    <SidebarProvider
      dir={lan === "ar" ? "rtl" : "ltr"}
      className="flex bg-muted min-h-screen overflow-hidden"
    >
      <AppSideBar />
      <main className="flex-1 bg-muted dark:bg-accent overflow-x-hidden">
        <GlobalLoadingIndicator />
        <AppHeader />
        <div className="p-4 md:p-6">
          <div className="animate-in fade-in-0 slide-in-from-bottom-1 duration-300">
            <Outlet />
          </div>
        </div>
      </main>
    </SidebarProvider>
  );
};

export default AppLayout;
