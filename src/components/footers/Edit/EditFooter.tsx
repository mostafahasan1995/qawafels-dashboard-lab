import CreateModal from "@/components/common/CreateModal";
import { useState } from "react";
import { FooterGroup } from "../types";
import EditButton from "@/components/common/EditButton";
import EditImage from "./EditImage";
import EditText from "./EditText";
import { t } from "i18next";
import EditEmail from "./EditEmail";
const EditFooter = ({
  data,
  type,
  title = false,
}: //   onSuccess,
{
  data: FooterGroup;
  type: "text" | "image" | "url" | "email";
  title?: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <CreateModal
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      trigger={
        <EditButton
          onClick={() => setIsOpen(true)}
          title={title ? t("actions.edit") : ""}
        />
      }
    >
      {type === "image" && (
        <EditImage
          data={data}
          onSuccess={() => setIsOpen(false)}
          onClose={() => setIsOpen(false)}
        />
      )}
      {type === "text" && (
        <EditText
          data={data}
          onSuccess={() => setIsOpen(false)}
          onClose={() => setIsOpen(false)}
        />
      )}
      {type === "email" && (
        <EditEmail
          data={data}
          onSuccess={() => setIsOpen(false)}
          onClose={() => setIsOpen(false)}
        />
      )}
    </CreateModal>
  );
};
export default EditFooter;
