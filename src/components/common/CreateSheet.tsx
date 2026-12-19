import * as SheetPrimitive from "@radix-ui/react-dialog";

import { Sheet, SheetContent, SheetTrigger } from "../ui/sheet";

export interface CreateSheetProps extends SheetPrimitive.DialogProps {
  title?: string;
  description?: string;
  trigger?: React.ReactNode;
  onCancel?: () => void;
  contentProps?: SheetPrimitive.DialogContentProps;
  isOpen: boolean;
  setIsOpen?: React.Dispatch<React.SetStateAction<boolean>>;
}

function CreateSheet({
  children,
  trigger,
  contentProps,
  isOpen,
  setIsOpen,
  ...props
}: React.PropsWithChildren<CreateSheetProps>) {
  const lan = localStorage.getItem("language");
  return (
    <Sheet onOpenChange={setIsOpen} open={isOpen} {...props}>
      {trigger && <SheetTrigger asChild>{trigger}</SheetTrigger>}
      <SheetContent dir={lan === "ar" ? "rtl" : "ltr"} {...contentProps}>
        {children}
      </SheetContent>
    </Sheet>
  );
}

export default CreateSheet;
