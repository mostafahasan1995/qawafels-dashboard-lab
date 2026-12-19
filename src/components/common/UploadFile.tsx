import { useRef } from "react";
import { IFile } from "../Auctions/types";
import { Input } from "../ui/input";
import { useMutation } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { Eye, File, Loader2, Trash2 } from "lucide-react";
import { t } from "i18next";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";

export interface UploadFileProps {
  modelName: string;
  fieldName: string;
  setValue: (file: { id?: string | null; url: string }) => void;
  onDelete?: () => void;
  value: IFile | undefined;
  className?: string;
}

const UploadFile = ({
  fieldName,
  modelName,
  setValue,
  onDelete,
  value,
  className,
}: UploadFileProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const mutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("model_name", modelName);

      formData.append(`media[${fieldName}]`, file);

      const res = await request("/admin/media/upload", {
        method: "POST",
        body: formData,
      });

      if (res.success) {
        setValue({ id: null, url: res.data[0]?.url });
      }
      return res;
    },
  });
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files || event.target.files.length === 0) return;
    const selectedFile = event.target.files[0];
    mutation.mutate(selectedFile);

    event.target.value = "";
  };

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const formData = new FormData();
      formData.append("media_ids[0]", id);

      const res = await request("/admin/media/remove", {
        method: "POST",
        body: formData,
      });

      return res;
    },
  });

  const handleDelete = (file: IFile) => {
    if (!file.url) return;

    if (file.id) {
      deleteMutation.mutate(file.id);
    }
    setValue({ id: null, url: "" });
    onDelete?.();
  };

  return (
    <div className="flex items-center space-x-2">
      {value && value.url && (
        <Button
          variant="destructive"
          className="text-white"
          onClick={() => handleDelete(value)}
        >
          <Trash2 className="size-4" />
        </Button>
      )}
      {value && value.url && (
        <Button
          type="button"
          variant={"secondary"}
          onClick={() => window.open(value.url, "_blank")}
        >
          <Eye className="size-4" />
        </Button>
      )}
      {!value?.url && (
        <Button
          variant={"secondary"}
          onClick={() => inputRef?.current?.click()}
          disabled={mutation.isPending}
          className={cn(
            "rounded-md border  bg-background border-[#D1D1D6] border-dashed flex justify-center items-center relative ",
            className,
          )}
        >
          <div className="flex items-center justify-center w-full h-full">
            <Input
              hidden
              ref={inputRef}
              type="file"
              onChange={handleFileChange}
              disabled={!!value?.url || mutation.isPending}
            />
            {mutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : value && value?.url?.length !== 0 ? (
              <File className="w-4 h-4 " />
            ) : (
              <span>{t("fileUploader.addFile")}</span>
            )}
          </div>
        </Button>
      )}
    </div>
  );
};
export default UploadFile;
