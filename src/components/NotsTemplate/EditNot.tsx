import { useState } from "react";
import CreateModal from "../common/CreateModal";
import { NotsTemplate } from "./types";
import EditButton from "../common/EditButton";
import EditNotForm from "./EditNotForm";

const EditNot = ({
  data,
}: //   onSuccess,
{
  data: NotsTemplate;
  onSuccess?: () => void;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <CreateModal
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      trigger={<EditButton onClick={() => setIsOpen(true)} />}
      contentProps={{
        className: "max-w-lg w-full sm:max-w-xl overflow-y-auto max-h-[90vh]",
      }}
    >
      <EditNotForm data={data} onClose={() => setIsOpen(false)} />
    </CreateModal>
  );
};
export default EditNot;
