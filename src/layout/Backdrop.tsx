import { useSidebar } from "@/components/ui/sidebar";

const Backdrop: React.FC = () => {
  const { isMobile, toggleSidebar } = useSidebar();

  if (!isMobile) return null;

  return (
    <div
      className="fixed inset-0 bg-gray-900/50 lg:hidden"
      onClick={toggleSidebar}
    />
  );
};

export default Backdrop;
