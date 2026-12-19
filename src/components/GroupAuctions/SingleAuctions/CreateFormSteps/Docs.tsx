import UploadFile from "@/components/common/UploadFile";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

export default function SingleAuctionDocs() {
  const form = useFormContext();
  const { t } = useTranslation();

  return (
    <>
      <FormField
        name="medical_exam_certificate"
        control={form.control}
        render={({ field }) => (
          <FormItem className="flex justify-between items-center">
            <FormLabel className="block text-gray-800 dark:text-white mb-1">
              {t("docs.medical")}
            </FormLabel>
            <FormControl>
              <UploadFile
                modelName="SingleAuction"
                setValue={field.onChange}
                fieldName="medical_exam_certificate"
                value={field.value || undefined}
                onDelete={() => {
                  form.setValue("medical_exam_certificate", {
                    id: null,
                    url: "",
                  });
                }}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        name="owner_document"
        control={form.control}
        render={({ field }) => (
          <FormItem className="flex justify-between items-center">
            <FormLabel className="block text-gray-800 dark:text-white mb-1">
              {t("docs.owner")}
            </FormLabel>
            <FormControl>
              <UploadFile
                modelName="SingleAuction"
                setValue={field.onChange}
                fieldName="owner_document"
                value={field.value || undefined}
                onDelete={() => {
                  form.setValue("owner_document", {
                    id: null,
                    url: "",
                  });
                }}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        name="info_certificate"
        control={form.control}
        render={({ field }) => (
          <FormItem className="flex justify-between items-center">
            <FormLabel className="block text-gray-800 dark:text-white mb-1">
              {t("docs.info")}
            </FormLabel>
            <FormControl>
              <UploadFile
                modelName="SingleAuction"
                setValue={field.onChange}
                fieldName="info_certificate"
                value={field.value || undefined}
                onDelete={() => {
                  form.setValue("info_certificate", {
                    id: null,
                    url: "",
                  });
                }}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
}
