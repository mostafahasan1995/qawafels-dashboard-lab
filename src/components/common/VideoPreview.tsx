import { useRef, useState } from "react";
import { Play, Pause } from "lucide-react";
import { cn } from "@/lib/utils";

function VideoPreview({ url, className }: { url: string; className?: string }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const togglePlay = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();

    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.pause();
    } else {
      video.play();
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <div
      className={cn(
        `relative w-full h-24 rounded-lg overflow-hidden group `,
        className
      )}
    >
      <video
        ref={videoRef}
        src={url}
        className="w-full h-full object-cover"
        muted
        playsInline
      />

      <button
        type="button"
        onClick={togglePlay}
        className="
          absolute inset-0 
          flex justify-center items-center
          bg-black/30 hover:bg-black/40
          opacity-0 group-hover:opacity-100
          transition-opacity duration-200
        "
      >
        {isPlaying ? (
          <Pause className="w-8 h-8 text-white" />
        ) : (
          <Play className="w-8 h-8 text-white" />
        )}
      </button>
    </div>
  );
}

export default VideoPreview;
