import { useState, useContext } from "react";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { request } from "../../CubeFetcher";
import Form from "../form/Form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { AuthContext } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { EyeIcon, EyeOff } from "lucide-react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "../ui/input-otp";
import { Button } from "../ui/button";
import { toast } from "react-toastify";
import { PhoneInput } from "../common/PhoneInput";
import { getOrRequestFcmToken, getStoredFcmToken } from "../../lib/firebase";

export default function QawafelSignIn() {
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState(false);
  const { t } = useTranslation();
  const [step, setStep] = useState<1 | 2>(1);
  const user = useContext(AuthContext);

  const verificationMethods = ["sms", "whatsapp"] as const;

  const formSchema = z.object({
    phone: z
      .string()
      .trim()
      .min(8, { message: t("validation.phoneInvalid") })
      .max(15, { message: t("validation.phoneInvalid") })
      .refine((v: string) => /^\+\d{8,15}$/.test(v), {
        message: t("validation.phoneInvalid"),
      }),
    password: z.string().min(1, { message: t("validation.passwordRequired") }),
    type_message: z
      .enum(verificationMethods)
      .optional()
      .refine((v) => v !== undefined, {
        message: t("validation.methodRequired"),
      }),
  });

  const checkCodeFormSchema = z.object({
    phone: z
      .string()
      .trim()
      .min(1, { message: t("validation.phoneRequired") }),
    code: z
      .string()
      .trim()
      .min(1, { message: t("validation.otpRequired") })
      .length(4, { message: t("validation.otpInvalid") })
      .refine((v: string) => /^\d{4}$/.test(v), {
        message: t("validation.otpInvalid"),
      }),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      phone: "",
      password: "",
      type_message: undefined,
    },
  });
  const navigate = useNavigate();

  // login
  const mutation = useMutation({
    mutationFn: async (values: z.infer<typeof formSchema>) => {
      const res = await request("/admin/auth/login", {
        method: "POST",
        body: values,
      });
      if (res.success) {
        checkCodeForm.setValue("phone", values.phone);
        toast.success(`${t("signinForm.sentTo")} ${form.getValues("phone")}`);
        setAuthError(false);
        setStep(2);
      }
      return res;
    },
    onError: (e: any) => {
      setAuthError(true);
      if (e.errors.errors) toast.error(e.errors.errors);
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    mutation.mutate(values);
  }
  // checkCode
  const checkCodeForm = useForm<z.infer<typeof checkCodeFormSchema>>({
    resolver: zodResolver(checkCodeFormSchema),
    defaultValues: {
      phone: "",
      code: "",
    },
  });

  const codeMutation = useMutation({
    mutationFn: async (values: z.infer<typeof checkCodeFormSchema>) => {
      const stored = getStoredFcmToken();
      let tokenToSend = stored?.token ?? null;
      let deviceTypeToSend = stored?.deviceType ?? null;

      if (!tokenToSend) {
        const fresh = await getOrRequestFcmToken();
        tokenToSend = fresh.token;
        deviceTypeToSend = fresh.deviceType;
        console.log("🚀 ~ QawafelSignIn ~ deviceTypeToSend:", deviceTypeToSend);
      }

      const formData = new FormData();
      formData.append("phone", values.phone);
      formData.append("code", values.code);
      if (tokenToSend) {
        formData.append("fcm_token", tokenToSend);
      }
      /*  if (deviceTypeToSend) {
        formData.append("device_type", deviceTypeToSend);
      } */

      const res = await request("/admin/auth/check-code", {
        method: "POST",
        body: formData,
      });
      if (res.success) {
        user?.setUser(res.data?.user, res.data?.access_token);
        navigate("/", { replace: true });
      }
      return res;
    },
    onError: (e: any) => {
      if (e.errors.errors) toast.error(e.errors.errors);
    },
  });
  async function checkCodeOnSubmit(
    values: z.infer<typeof checkCodeFormSchema>,
  ) {
    codeMutation.mutate(values);
  }
  return (
    <div className=" my-6  lg:max-w-md bg-white dark:bg-white/10 border-gray-200 dark:border-white/20 rounded-2xl p-6 shadow-xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold  text-gray-800 dark:text-white">
          {t("signinForm.title")}
        </h1>
        <p className="mt-2 text-gray-400 dark:text-white/80">
          {t("signinForm.subtitle")}
        </p>
        {step === 1 ? (
          <FormProvider {...form}>
            <Form onSubmit={form.handleSubmit(onSubmit)}>
              <div className="space-y-4">
                <FormField
                  name="phone"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="block text-gray-800 dark:text-white mb-1">
                        {t("signinForm.phone")}
                      </FormLabel>
                      <FormControl>
                        <PhoneInput
                          // placeholder="ادخل رقم الهاتف"
                          {...field}
                          international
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
                            className="w-full p-3 rounded-lg bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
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
                      <p className="text-sm text-gray-500 dark:text-white/70 mt-1">
                        {t("signinForm.passHelp")}
                      </p>
                    </FormItem>
                  )}
                />

                <p className="text-gray-400 dark:text-white/80 mt-3">
                  {t("signinForm.choose")}
                </p>
                <div className="flex gap-3 mt-2">
                  <Button
                    onClick={() => {
                      form.setValue("type_message", "whatsapp");
                    }}
                    className="flex-1 p-6 rounded-lg  text-md bg-brand-500 hover:bg-brand-600 disabled:bg-brand-500 text-white/90 font-bold"
                    type="submit"
                    isLoading={
                      mutation.isPending &&
                      form.getValues("type_message") == "whatsapp"
                    }
                    disabled={
                      mutation.isPending &&
                      form.getValues("type_message") == "sms"
                    }
                  >
                    {t("signinForm.whatsapp")}
                  </Button>
                  {form.watch("phone")?.startsWith("+966") ? (
                    <Button
                      onClick={() => form.setValue("type_message", "sms")}
                      className="flex-1 p-6    rounded-lg bg-yellow-600 hover:bg-yellow-700 disabled:bg-yellow-600 text-white/90 font-bold"
                      type="submit"
                      isLoading={
                        mutation.isPending &&
                        form.getValues("type_message") == "sms"
                      }
                      disabled={
                        mutation.isPending &&
                        form.getValues("type_message") == "whatsapp"
                      }
                    >
                      {t("signinForm.sms")}
                    </Button>
                  ) : (
                    <></>
                  )}
                </div>
                {authError && (
                  <p className="text-red-500 mt-2">
                    {t("signinForm.authError")}
                  </p>
                )}
                <p className="text-sm text-gray-600 dark:text-white/60 mt-3">
                  {t("signinForm.step1Foot")}
                </p>
              </div>
            </Form>
          </FormProvider>
        ) : (
          <>
            <FormProvider {...checkCodeForm}>
              <Form onSubmit={checkCodeForm.handleSubmit(checkCodeOnSubmit)}>
                <div className="space-y-4">
                  <p className="text-gray-800 dark:text-white">
                    {t("signinForm.sentTo")}{" "}
                    <b dir="ltr">{String(checkCodeForm.getValues("phone"))}</b>
                  </p>
                  <p className="text-gray-600 dark:text-white/60">
                    {t("signinForm.enterCode")}
                  </p>
                  <FormField
                    name="code"
                    control={checkCodeForm.control}
                    render={({ field }) => (
                      <FormItem>
                        <div
                          dir="ltr"
                          className="flex items-center justify-center gap-2 mt-2"
                        >
                          <InputOTP
                            onChange={(value) => {
                              field.onChange({ target: { value } });
                              if (value.length === 4) {
                                checkCodeForm.handleSubmit(checkCodeOnSubmit)();
                              }
                            }}
                            maxLength={4}
                          >
                            <InputOTPGroup
                              dir="ltr"
                              className="text-center space-x-3 text-xl rounded-lg  bg-white/30 dark:bg-black/30 text-gray-800 dark:text-white border  border-white/20 focus:border-azure focus:ring-1 focus:ring-apache/50 outline-none"
                            >
                              <InputOTPSlot
                                className="h-14 w-17 lg:w-20 border rounded-md"
                                index={0}
                              />
                              <InputOTPSlot
                                className="h-14 w-17 lg:w-20 border rounded-md"
                                index={1}
                              />
                              <InputOTPSlot
                                className="h-14 w-17 lg:w-20 border rounded-md"
                                index={2}
                              />
                              <InputOTPSlot
                                className="h-14 w-17 lg:w-20 border rounded-md"
                                index={3}
                              />
                            </InputOTPGroup>
                          </InputOTP>
                        </div>
                      </FormItem>
                    )}
                  />

                  <Button
                    isLoading={codeMutation.isPending}
                    type="submit"
                    className="w-full mt-3 p-3 bg-brand-500 hover:bg-brand-600 rounded-lg text-white/90 font-bold text-md"
                  >
                    {t("signinForm.verify")}
                  </Button>

                  <button
                    onClick={() => {
                      checkCodeForm.reset();
                      setStep(1);
                    }}
                    disabled={codeMutation.isPending}
                    className="w-full mt-1 p-2 border dark:border-white/20  border-gray-200 rounded-lg text-gray-500 dark:text-white/70 hover:bg-gray-200 dark:hover:bg-white/30"
                  >
                    {t("signinForm.change")}
                  </button>

                  <p className="text-sm text-gray-500 dark:text-white/60 mt-2">
                    {t("signinForm.step2Foot")}
                  </p>
                </div>
              </Form>
            </FormProvider>
          </>
        )}
      </div>
    </div>
  );
}
