import * as DialogPrimitive from "@radix-ui/react-dialog";

import { Dialog, DialogContent, DialogTrigger } from "../ui/dialog";

export interface CreateModalProps extends DialogPrimitive.DialogProps {
  title?: string;
  description?: string;
  trigger?: React.ReactNode;
  onCancel?: () => void;
  contentProps?: DialogPrimitive.DialogContentProps;
  isOpen: boolean;
  setIsOpen?: React.Dispatch<React.SetStateAction<boolean>>;
}

function CreateModal({
  children,
  trigger,
  contentProps,
  isOpen,
  setIsOpen,
  ...props
}: React.PropsWithChildren<CreateModalProps>) {
  return (
    <Dialog onOpenChange={setIsOpen} open={isOpen} {...props}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="max-h-11/12 overflow-auto" {...contentProps}>
        {children}
      </DialogContent>
    </Dialog>
  );
}

export default CreateModal;
