import { useState } from "react";
import { Label } from "../../components/ui/label";
import DataTable from "../../modules/dataTable";
import { request } from "../../CubeFetcher";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "../../components/ui/avatar";
import { Button } from "../../components/ui/button";
import { ImageIcon, Loader2, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MedicalIndexPayload, MedicalServices, getMedicalImageUrl, medicalPackagesCount } from "@/components/MedicalServices/types";
import CreateMedicalService from "@/components/MedicalServices/CreateMedicalService";
import SpecialtyMenu from "@/components/MedicalServices/Specialty";
import { Meta } from "@/components/common/Pagination/types";
import TablePagination from "@/components/common/Pagination/TablePagination";
import TableSkeleton from "@/components/common/TableSkeleton";
import { useTranslation } from "react-i18next";
import DeleteButton from "@/components/common/DeleteButton";

const Medical = () => {
  const [isDeleting, setIsDeleting] = useState("");
  const [cursor, setCursor] = useState("");
  const { data, isLoading } = useQuery({
    queryKey: ["veterinary", cursor],
    queryFn: () =>
      request<MedicalIndexPayload>(`/admin/medical-services?per_page=7&cursor=${cursor}`),
  });
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const payload = (data as { data?: MedicalIndexPayload } | undefined)?.data;
  const meta = payload?.medical_services?.meta;
  const indexStates = payload?.states;
  const indexSpecialties = payload?.specialties;

  const rawLegacy = data as
    | {
        data?: { medical_services?: { data?: MedicalServices[]; meta?: Meta } };
        medical_services?: { data?: MedicalServices[]; meta?: Meta };
      }
    | undefined;
  const medicalServicesData =
    payload?.medical_services?.data ??
    rawLegacy?.data?.medical_services?.data ??
    rawLegacy?.medical_services?.data ??
    [];
  const metaLegacy =
    rawLegacy?.data?.medical_services?.meta ?? rawLegacy?.medical_services?.meta;

  const rows = medicalServicesData;
  const listMeta = meta ?? metaLegacy;

  const handleDeleteService = async (id: string) => {
    try {
      setIsDeleting(id);
      const res = await request(`/admin/medical-services/${id}`, {
        method: "DELETE",
      });
      setIsDeleting("");
      if (res?.success !== false) {
        toast.success(t("actions.deleted"));
        queryClient.invalidateQueries({ queryKey: ["veterinary"] });
      } else {
        toast.error(res?.message ?? t("actions.error"));
      }
    } catch {
      setIsDeleting("");
      toast.error(t("actions.error"));
    }
  };
  return (
    <>
      <title>{`${t("titles.ataya")}${t("titles.vet")}`}</title>
      <div className="flex items-center  justify-between  pt-5 px-6">
        <Label className="text-2xl font-extrabold">{t("vet.title")}</Label>
        <div className="flex gap-3 sm:flex-row flex-col">
          <CreateMedicalService
            referenceStates={indexStates}
            referenceSpecialties={indexSpecialties}
          />
          <SpecialtyMenu />
        </div>
      </div>
      {isLoading ? (
        <TableSkeleton
          cols={[
            t("vet.docName"),
            t("owner.phone"),
            t("vet.whatsNum"),
            t("create.state"),
            t("vet.specialization"),
            t("transport.cat"),
            t("vet.packagesCount"),
            t("actions.title"),
          ]}
        />
      ) : (
        <>
          <div className="mt-4  bg-white  border rounded-xl">
            <DataTable
              columns={[
                {
                  accessorKey: "doctor_name",
                  header: t("vet.docName"),
                  cell: ({ row }) => (
                    <div className="flex gap-4 items-center justify-start w-fit ms-5">
                      <Avatar className="size-16 rounded-xl ring-2 ring-gray-100 shadow-lg overflow-hidden order-1">
                        <AvatarImage
                          src={getMedicalImageUrl(row.original)}
                          alt={row.original.doctor_name}
                          className="object-cover size-16"
                        />
                        <AvatarFallback className="bg-linear-to-br from-gin to-dawn-pink">
                          <ImageIcon className="size-6 text-brand-500" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col items-end gap-0.5 order-2">
                        <span className=" text-gray-900 text-base">
                          {row.original.doctor_name}
                        </span>
                      </div>
                    </div>
                  ),
                },
                {
                  accessorKey: "phone",
                  header: t("owner.phone"),
                  cell: ({ row }) => {
                    return <span dir="ltr">{row.original.phone_number}</span>;
                  },
                },
                {
                  accessorKey: "whatsapp_number",
                  header: t("vet.whatsNum"),
                  cell: ({ row }) => {
                    return (
                      <span dir="ltr">{row.original.whatsapp_number}</span>
                    );
                  },
                },
                {
                  accessorKey: "state.name",
                  header: t("create.state"),
                  cell: ({ row }) =>
                    row.original.state?.name ?? row.original.city?.name ?? "-",
                },
                {
                  accessorKey: "specialty.name",
                  header: t("vet.specialization"),
                },
                {
                  accessorKey: "animal_type",
                  header: t("transport.cat"),
                  cell: ({ row }) =>
                    row.original.animal_type === "horse"
                      ? t("transport.horses")
                      : row.original.animal_type === "camel"
                        ? t("transport.camels")
                        : "—",
                },
                {
                  accessorKey: "packages",
                  header: t("vet.packagesCount"),
                  cell: ({ row }) => {
                    const n = medicalPackagesCount(row.original);
                    return (
                      <span className="text-sm text-muted-foreground">
                        {n > 0 ? n : "—"}
                      </span>
                    );
                  },
                },
                {
                  accessorKey: "actions",
                  header: t("actions.title"),
                  cell: ({ row }) => (
                    <div className="flex space-x-2">
                      <DeleteButton
                        trigger={
                          <Button
                            variant="ghost"
                            className="bg-red-500   hover:bg-red-600  text-sm  hover:text-white text-white py-1 px-2  rounded-sm"
                            size={"sm"}
                          >
                            {t("actions.delete")}
                            {isDeleting === row.original.id ? (
                              <Loader2 className={"h-4 w-4 animate-spin"} />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </Button>
                        }
                        onClick={() => handleDeleteService(row.original.id)}
                        className="w-fit space-y-2"
                      />

                      <CreateMedicalService
                        edit
                        data={row.original}
                        referenceStates={indexStates}
                        referenceSpecialties={indexSpecialties}
                      />
                    </div>
                  ),
                },
              ]}
              data={rows}
            />
          </div>
          {listMeta && (
            <TablePagination
              meta={listMeta}
              setCursor={setCursor}
            />
          )}
        </>
      )}
    </>
  );
};
export default Medical;
