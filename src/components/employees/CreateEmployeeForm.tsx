"use client";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, type Resolver, useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import FileUpload from "@/components/form/form-elements/FileInputExample";

import { PhoneInput } from "@/components/common/PhoneInput";
import { useEffect, useState } from "react";
import { EyeIcon, EyeOff } from "lucide-react";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import Form from "@/components/form/Form";
import { request } from "@/CubeFetcher";
import { Employee, Permission } from "./types";
import PermissionsSelect from "./PermissionsSelect";
import { dirtyValues } from "@/components/UserProfile/EditProfileForm";
import { t } from "i18next";

const buildFormSchema = (edit?: boolean) =>
  z
    .object({
      name: z.string().min(1),
      phone: z.string().min(1),
      email: z.string().email().optional().or(z.literal("")),
      password: edit
        ? z.string().optional().or(z.literal(""))
        : z.string().min(1),
      password_confirmation: edit
        ? z.string().optional().or(z.literal(""))
        : z.string().min(1),
      permission_ids: z.array(z.string()).min(1),
      media_files: z
        .array(
          z.object({
            id: z.string().optional().nullable(),
            url: z.string().optional().nullable(),
          }),
        )
        .optional()
        .nullable(),
    })
    .superRefine((data, ctx) => {
      const hasPassword = Boolean(data.password && data.password.trim());
      const hasConfirmation = Boolean(
        data.password_confirmation && data.password_confirmation.trim(),
      );

      if (edit) {
        // On edit, password is optional. But if user enters one field, enforce both + match.
        if (hasPassword || hasConfirmation) {
          if (!hasPassword) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ["password"],
              message: "يرجى إدخال كلمة المرور",
            });
          }
          if (!hasConfirmation) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ["password_confirmation"],
              message: "يرجى إدخال تأكيد كلمة المرور",
            });
          }
        }
      }

      if (
        (hasPassword || hasConfirmation) &&
        data.password !== data.password_confirmation
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["password_confirmation"],
          message: "تأكيد كلمة المرور لا يطابق كلمة المرور",
        });
      }
    });

type CreateEmployeeFormValues = z.infer<ReturnType<typeof buildFormSchema>>;

export interface CreateEmployeeFormProps {
  edit?: boolean;
  data?: Employee;
  onClose: () => void;
  onSuccess?: () => void;
  setIsLoading?: React.Dispatch<React.SetStateAction<boolean>>;
}
export default function CreateEmployeeForm({
  edit,
  data,
  onClose,
  onSuccess,
  setIsLoading,
}: CreateEmployeeFormProps) {
  const form = useForm<CreateEmployeeFormValues>({
    resolver: zodResolver(
      buildFormSchema(!!edit),
    ) as unknown as Resolver<CreateEmployeeFormValues>,
    defaultValues: {
      name: data?.name || "",
      email: data?.email || "",
      phone: data?.phone || "",
      password: "",
      password_confirmation: "",
      permission_ids: data?.permission_ids || [],
      media_files: data?.media_files?.profile?.url
        ? [
            {
              id: data.media_files.profile.id,
              url: data.media_files.profile.url,
            },
          ]
        : [
            {
              id: null,
              url: "",
            },
          ],
    },
  });

  const employeeDetails = useQuery({
    queryKey: ["employees", data?.id],
    queryFn: () => request<any>(`/admin/employees/${data?.id}`),
    enabled: !!edit && !!data?.id,
  });

  useEffect(() => {
    if (!edit) return;
    const employee = employeeDetails.data?.data;
    if (!employee) return;

    const profileUrl = employee?.media_files?.profile?.url;
    const profileId = employee?.media_files?.profile?.id;
    const permissionIds = Array.isArray(employee?.permissions)
      ? employee.permissions.map((p: any) => String(p.id))
      : [];

    form.reset({
      name: employee?.name || "",
      email: employee?.email || "",
      phone: employee?.phone || "",
      password: "",
      password_confirmation: "",
      permission_ids: permissionIds,
      media_files: profileUrl
        ? [
            {
              id: profileId ?? null,
              url: profileUrl,
            },
          ]
        : [
            {
              id: null,
              url: "",
            },
          ],
    });
  }, [edit, employeeDetails.data, form]);
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (values: CreateEmployeeFormValues) => {
      setIsLoading?.(true);

      const firstMediaUrl = values.media_files?.[0]?.url;

      const res = edit
        ? await request(`/admin/employees/${data?.id}`, {
            method: "POST",
            body: {
              _method: "put",
              ...values,
              ...(firstMediaUrl
                ? {
                    media_files: [
                      {
                        collection_name: "profile",
                        url: firstMediaUrl,
                      },
                    ],
                  }
                : {}),
            },
          })
        : await request("/admin/employees", {
            method: "POST",
            body: {
              ...values,
              ...(firstMediaUrl
                ? {
                    media_files: [
                      {
                        collection_name: "profile",
                        url: firstMediaUrl,
                      },
                    ],
                  }
                : {}),
            },
          });

      if (res.success) {
        setIsLoading?.(false);
        onSuccess?.();
        queryClient.invalidateQueries({ queryKey: ["employees"] });
        toast.success(edit ? t("actions.updated") : t("actions.added"));
        onClose();
      } else {
        setIsLoading?.(false);
        toast.error(res.message || t("actions.error"));
      }
      return res;
    },
    onError: (e: any) => {
      console.error("[employees] save failed", e);
      if (e.errors?.errors) toast.error(e.errors.errors);
      else if (typeof e?.message === "string") toast.error(e.message);

      setIsLoading?.(false);
    },
  });
  const {
    formState: { dirtyFields },
  } = form;
  async function onSubmit(values: CreateEmployeeFormValues) {
    console.log(values);
    const dirty = dirtyValues(dirtyFields, values);

    // On edit, avoid sending empty password fields
    if (
      edit &&
      !dirty.password?.trim() &&
      !dirty.password_confirmation?.trim()
    ) {
      delete (dirty as any).password;
      delete (dirty as any).password_confirmation;
    }

    const firstMediaUrl = dirty.media_files?.[0]?.url;
    if (firstMediaUrl) {
      dirty.media_files = [
        {
          collection_name: "profile",
          url: firstMediaUrl,
        },
      ];
    } else {
      delete (dirty as any).media_files;
    }
    mutation.mutate(dirty);
  }

  const onInvalid = (errors: Record<string, any>) => {
    const firstError = Object.values(errors)?.[0];
    const msg =
      firstError?.message ||
      firstError?.root?.message ||
      firstError?.["0"]?.message ||
      "يرجى التأكد من تعبئة الحقول المطلوبة";
    toast.error(msg);
  };
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordCon, setShowPasswordCon] = useState(false);
  const permissions = useQuery({
    queryKey: ["permissions"],
    queryFn: () => request<Permission[]>("/admin/permissions"),
  });
  return (
    <div>
      <h1 className="text-2xl font-bold  text-gray-800 dark:text-white  mb-3">
        {edit ? t("employees.edit") : t("employees.addTitle")}
      </h1>

      <FormProvider {...form}>
        <Form onSubmit={form.handleSubmit(onSubmit, onInvalid)}>
          <div className="space-y-4">
            <FormField
              name="media_files.0"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("images.image")}
                  </FormLabel>
                  <FormControl>
                    <FileUpload
                      modelName="User"
                      setValue={field.onChange}
                      collection="profile"
                      file={
                        field.value &&
                        typeof (field.value as any)?.url === "string" &&
                        (field.value as any).url
                          ? (field.value as any)
                          : undefined
                      }
                      onDelete={() => field.onChange({ id: null, url: "" })}
                      enableCrop={false}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="name"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("animal.name")}
                  </FormLabel>
                  <FormControl>
                    <input
                      className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="permission_ids"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <PermissionsSelect
                      permissions={permissions.data?.data || []}
                      selectedValues={field.value}
                      trigger={
                        <FormLabel className="block text-gray-800 dark:text-white mb-1 text-lg font-semibold">
                          {t("employees.perm")}
                        </FormLabel>
                      }
                      onChange={field.onChange}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="phone"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("owner.phone")}
                  </FormLabel>
                  <FormControl>
                    <PhoneInput {...field} international />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="email"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("recharge.email")}
                  </FormLabel>
                  <FormControl>
                    <input
                      className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="password"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("signinForm.pass")}
                  </FormLabel>
                  <div className="relative">
                    <FormControl>
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        className="w-full p-3 rounded-lg bg-gray-200 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                        {...field}
                      />
                    </FormControl>

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute top-1/2 end-3 -translate-y-1/2 text-gray-400 dark:text-white/80"
                    >
                      {showPassword ? (
                        <EyeIcon className="  dark:text-gray-800 size-5" />
                      ) : (
                        <EyeOff className=" dark:text-gray-800 size-5" />
                      )}
                    </button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="password_confirmation"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("userDropDown.confirm")}
                  </FormLabel>
                  <div className="relative">
                    <FormControl>
                      <input
                        type={showPasswordCon ? "text" : "password"}
                        placeholder="••••••••"
                        className="w-full p-3 rounded-lg bg-gray-200 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                        {...field}
                      />
                    </FormControl>

                    <button
                      type="button"
                      onClick={() => setShowPasswordCon(!showPasswordCon)}
                      className="absolute top-1/2 end-3 -translate-y-1/2 text-gray-400 dark:text-white/80"
                    >
                      {showPasswordCon ? (
                        <EyeIcon className="  dark:text-gray-800 size-5" />
                      ) : (
                        <EyeOff className=" dark:text-gray-800 size-5" />
                      )}
                    </button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="flex gap-3 mt-2">
            <Button
              className="px-4 py-2 rounded-xl bg-brand-500  hover:bg-brand-600 text-white text-sm"
              type="submit"
              isLoading={mutation.isPending}
            >
              {t("actions.save")}
            </Button>
            <Button
              className="px-4 py-2 rounded-xl bg-gray-100 text-sm"
              variant={"secondary"}
              type="button"
              onClick={onClose}
            >
              {t("actions.cancel")}
            </Button>
          </div>
        </Form>
      </FormProvider>
    </div>
  );
}
