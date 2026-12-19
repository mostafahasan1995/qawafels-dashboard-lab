import { useState } from "react";
import CreateModal from "../common/CreateModal";
import { Button } from "../ui/button";
import { ContactUs } from "./types";
import { t } from "i18next";
import { Eye } from "lucide-react";
import { EnvelopeIcon } from "@/icons";

export function ViewInquiry({ data }: { data: ContactUs }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <CreateModal
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      trigger={
        <Button
          variant="secondary"
          size="icon"
          className="transition-all duration-150 hover:scale-105"
        >
          <Eye className="size-4" />
        </Button>
      }
      contentProps={{
        className: "max-w-xl w-full sm:max-w-2xl overflow-y-auto max-h-[90vh]",
      }}
    >
      <div className="p-6 w-full max-w-2xl bg-white dark:bg-gray-900 rounded-xl shadow-lg">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-5 flex items-center justify-start gap-2">
          <div className="p-2 rounded-xl bg-linear-to-br from-brand-500 to-brand-700 shadow-lg">
            <EnvelopeIcon className="text-2xl text-white" />
          </div>
          {t("inquiry.details")}
        </h2>

        {/* Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-gray-700 dark:text-gray-300 mb-4">
          <div>
            <span className="font-semibold">{t("animal.name")}: </span>
            {data.name}
          </div>
          <div>
            <span className="font-semibold">{t("recharge.email")}: </span>
            <span dir="ltr">{data.email}</span>
          </div>
          <div>
            <span className="font-semibold">{t("owner.phone")}: </span>
            <span dir="ltr">{data.phone}</span>
          </div>

          <div>
            <span className="font-semibold">{t("inquiry.method")}: </span>
            <span className="px-2 py-1 bg-success-100 dark:bg-success-900 text-success-800 dark:text-success-300 rounded-full text-xs font-medium">
              {t(`inquiry.${data.contact_method}`)}
            </span>
          </div>
        </div>

        {/* Message Section */}
        {data.message_body && (
          <div className="mb-4">
            <span className="font-semibold block mb-1">
              {t("inquiry.message")}:
            </span>
            <div className="max-h-60 overflow-y-auto p-4 bg-gray-50 dark:bg-gray-800 rounded-lg text-gray-900 dark:text-gray-100 whitespace-pre-wrap shadow-inner">
              <span className="block font-semibold my-2">
                {data.subject.name}
              </span>
              {data.message_body}
            </div>
          </div>
        )}

        {/* Attachments */}
        {data.media_files?.attachments && (
          <div className="mb-4">
            <span className="font-semibold block mb-1">
              {t("inquiry.attachments")}:
            </span>
            <a
              href={data.media_files.attachments}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block px-3 py-2 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-100 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              {t("actions.download")}
            </a>
          </div>
        )}
        <div className="flex justify-end">
          <span className="text-sm text-gray-600" dir="ltr">
            {new Date(data.created_at).toLocaleString()}
          </span>
        </div>
        {/* Close Button */}
        <div className="flex justify-start mt-2">
          <Button
            variant="secondary"
            className="px-4 py-2 rounded-lg"
            onClick={() => setIsOpen(false)}
          >
            {t("actions.close")}
          </Button>
        </div>
      </div>
    </CreateModal>
  );
}
