import React from "react";
import { Dialog, DialogContent, DialogTrigger } from "../ui/dialog";

import { AspectRatio } from "../ui/aspect-ratio";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../ui/carousel";
import { IFile } from "../Auctions/types";

export default function ViewMultipleImages({
  trigger,
  images,
}: {
  trigger: React.ReactNode;
  images?: IFile[];
}) {
  console.log(images);
  const lan = localStorage.getItem("language");
  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="p-10">
        <Carousel
          opts={{
            align: "start",
            direction: lan === "ar" ? "rtl" : "ltr",
          }}
          orientation="horizontal"
        >
          <CarouselContent className="">
            {images?.map((item, idx) => (
              <>
                <CarouselItem key={idx} className="pt-1">
                  <div className="p-1">
                    <AspectRatio
                      ratio={10 / 10}
                      className="bg-muted rounded-lg"
                      key={item.url}
                    >
                      <img
                        src={item.url}
                        alt="Photo by Drew Beamer"
                        className="h-full w-full rounded-lg object-cover dark:brightness-[0.2] dark:grayscale"
                      />
                    </AspectRatio>
                  </div>
                </CarouselItem>
              </>
            ))}
          </CarouselContent>
          {images && images?.length > 1 && (
            <>
              <CarouselPrevious className="-left-8 border-0" />
              <CarouselNext className="-right-8 border-0" />
            </>
          )}
        </Carousel>
      </DialogContent>
    </Dialog>
  );
}
