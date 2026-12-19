import Spinner from "@/components/common/Spinner";

const Loading = () => {
  return (
    <div className="flex items-center flex-col gap-8 justify-center min-h-screen  overflow-hidden">
      {/* <img
        src="./images/logo/logo.png"
        alt="Logo"
        className={cn("sm:max-w-sm max-w-80 animate-pulse", className)}
      /> */}
      <Spinner size="lg" />
    </div>
  );
};

export default Loading;
