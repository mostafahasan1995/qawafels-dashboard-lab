"use client";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { request } from "../../CubeFetcher";
import Form from "../form/Form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { Button } from "../ui/button";
import { toast } from "react-toastify";
import FileUpload from "../form/form-elements/FileInputExample";
import { UserProfile } from "./types";
import { PhoneInput } from "../common/PhoneInput";
import { useState } from "react";
import { EyeIcon, EyeOff } from "lucide-react";
import { t } from "i18next";
import { useUserStore } from "../header/userStore";

export function dirtyValues(dirtyFields: any, allValues: any): any {
  if (dirtyFields === true) return allValues;
  if (Array.isArray(dirtyFields)) {
    return dirtyFields.map((item, index) =>
      dirtyValues(item, allValues[index]),
    );
  }

  if (typeof dirtyFields !== "object" || dirtyFields === null) return {};

  return Object.fromEntries(
    Object.keys(dirtyFields).map((key) => [
      key,
      dirtyValues(dirtyFields[key], allValues[key]),
    ]),
  );
}
const formSchema = z
  .object({
    name: z.string(),
    phone: z.string(),
    email: z.string().email(),
    password: z.string(),
    password_confirmation: z.string(),
    media_files: z.array(
      z.object({
        id: z.string().nullable().optional(),
        url: z.string(),
      }),
    ),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: "تأكيد كلمة المرور لا تطابق كلمة المرور",
    path: ["password_confirmation"],
  });

export interface EditProfileFormProps {
  data?: UserProfile;
  onClose: () => void;
  onSuccess?: () => void;
  setIsLoading?: React.Dispatch<React.SetStateAction<boolean>>;
}
export default function EditProfileForm({
  data,
  onClose,
  onSuccess,
  setIsLoading,
}: EditProfileFormProps) {
  const { setProfile } = useUserStore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: data?.name || "",
      email: data?.email || "",
      phone: data?.phone || "",
      password: "",
      password_confirmation: "",
      media_files: data?.media_files?.profile?.url
        ? [
            {
              id: data.media_files.profile.id
                ? String(data.media_files.profile.id)
                : null,
              url: data.media_files.profile.url,
            },
          ]
        : [],
    },
  });
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (values: z.infer<typeof formSchema>) => {
      setIsLoading?.(true);

      const res = await request(`/admin/profile`, {
        method: "POST",
        body: values,
      });

      if (res.success) {
        setIsLoading?.(false);
        onSuccess?.();
        queryClient.invalidateQueries({ queryKey: ["profile"] });
        toast.success(t("actions.updated"));
        const profileRes = await request<UserProfile>("/admin/profile");
        if (profileRes?.data) setProfile(profileRes.data);

        onClose();
      }
      return res;
    },
    onError: (e: any) => {
      if (e.errors.errors) toast.error(e.errors.errors);
      setIsLoading?.(false);
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const dirty = dirtyValues(dirtyFields, values);
    if (dirty.media_files?.[0]?.url) {
      dirty.media_files = [
        {
          collection_name: "profile",
          url: dirty.media_files[0].url,
        },
      ];
    }
    mutation.mutate(dirty);
  }
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordCon, setShowPasswordCon] = useState(false);
  const {
    formState: { dirtyFields },
  } = form;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold  text-gray-800 dark:text-white  mb-3">
        {t("userDropDown.editProfile")}
      </h1>

      <FormProvider {...form}>
        <Form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-4">
            <div className="grid  gap-4 w-full">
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
                        file={field.value}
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
                        className="w-full  px-3 py-2  rounded-lg bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                        {...field}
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
                      <PhoneInput {...field} />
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
                        className="w-full  px-3 py-2  rounded-lg bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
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
                          className="w-full  px-3 py-2  rounded-lg bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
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
                          className="w-full  px-3 py-2  rounded-lg bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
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
                onClick={onClose}
              >
                {t("actions.cancel")}
              </Button>
            </div>
          </div>
        </Form>
      </FormProvider>
    </div>
  );
}
