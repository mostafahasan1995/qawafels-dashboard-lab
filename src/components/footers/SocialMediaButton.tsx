import { ButtonHTMLAttributes, ReactElement, useRef, useState } from "react";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";

interface SocialMediaButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  title: string;
  icon: ReactElement;
  link?: string;
}

export default function SocialMediaButton({
  title,
  icon,
  link,
  className,
  ...props
}: SocialMediaButtonProps) {
  const [hovered, setHovered] = useState(false);
  const ref = useRef<HTMLSpanElement | null>(null);

  return (
    <a href={link} target="_blank">
      <Button
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={cn(
          "flex p-2 items-center justify-center rounded-lg text-white gap-0 hover:shadow-xl",
          className
        )}
        {...props}
      >
        {icon}
        <div
          style={{ width: hovered ? ref.current?.offsetWidth || 0 : 0 }}
          className="overflow-x-hidden transition-all duration-300 ease-out"
        >
          <span ref={ref} className="px-1.5 text-lg font-semibold">
            {title}
          </span>
        </div>
      </Button>
    </a>
  );
}
