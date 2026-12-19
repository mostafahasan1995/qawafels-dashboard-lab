import { zodResolver } from "@hookform/resolvers/zod";
import { useContext, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import z from "zod";
import { AuthContext } from "../../context/AuthContext";
import Form from "../form/Form";
import { FormField, FormItem } from "../ui/form";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "../ui/input-otp";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { request } from "../../CubeFetcher";
import {
  getOrRequestFcmToken,
  setStoredFcmToken,
  getStoredFcmToken,
} from "../../lib/firebase";

const CheckCodeForm = () => {
  const { t } = useTranslation();
  const [fcmToken, setFcmToken] = useState<string | null>(null);
  const [deviceType, setDeviceType] = useState<string | null>(null);

  const formSchema = z.object({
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

  const navigate = useNavigate();
  const user = useContext(AuthContext);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      phone: user?.user?.phone ?? "",
      code: "",
    },
  });

  // Request FCM token when component mounts - only if not already stored
  useEffect(() => {
    const requestToken = async () => {
      try {
        // First check if we already have a token in localStorage
        const stored = getStoredFcmToken();
        if (stored) {
          console.log("[CheckCodeForm] Using stored FCM token");
          setFcmToken(stored.token);
          setDeviceType(stored.deviceType);
          return;
        }

        console.log("[CheckCodeForm] Requesting new FCM token...");
        const { token, deviceType } = await getOrRequestFcmToken();
        if (token) {
          console.log("[CheckCodeForm] FCM token obtained successfully");
          console.log("[CheckCodeForm] Device type:", deviceType);
          setFcmToken(token);
          setDeviceType(deviceType);
        } else {
          console.log("[CheckCodeForm] FCM token not available");
        }
      } catch (error) {
        console.error("[CheckCodeForm] Error getting FCM token:", error);
      }
    };
    requestToken();
  }, []);

  const mutation = useMutation({
    mutationFn: async (values: z.infer<typeof formSchema>) => {
      // Backend expects form-data (same as Postman). Ensure we have a real device token.
      let tokenToSend = fcmToken;
      let deviceTypeToSend = deviceType;

      if (!tokenToSend) {
        const fresh = await getOrRequestFcmToken();
        tokenToSend = fresh.token;
        deviceTypeToSend = fresh.deviceType;
        if (tokenToSend) {
          setFcmToken(tokenToSend);
          setDeviceType(deviceTypeToSend);
        }
      }

      if (!tokenToSend) {
        console.error(
          "[CheckCodeForm] Missing FCM token. Check notification permission / service worker / VAPID key.",
        );
        throw new Error("FCM token missing");
      }

      const formData = new FormData();
      formData.append("phone", values.phone);
      formData.append("code", values.code);
      formData.append("fcm_token", tokenToSend);
      /*  if (deviceTypeToSend) {
        formData.append("device_type", deviceTypeToSend);
      } */

      console.log("[CheckCodeForm] Submitting payload:", {
        phone: values.phone,
        code: values.code,
        fcm_token: "PRESENT",
        device_type: deviceTypeToSend,
      });

      const res = await request("/admin/auth/check-code", {
        method: "POST",
        body: formData,
      });
      if (res.success) {
        // Save FCM token to localStorage on successful login
        if (tokenToSend) {
          setStoredFcmToken(tokenToSend);
          console.log("[CheckCodeForm] FCM token saved to localStorage");
        }
        user?.setUser(res.data?.user, res.data?.access_token);
        navigate("/");
      }
      return res;
    },
  });
  async function onSubmit(values: z.infer<typeof formSchema>) {
    mutation.mutate(values);
  }
  return (
    <>
      <div className={"flex min-h-screen relative"}>
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="relative w-full max-w-md bg-white dark:bg-white/10 backdrop-blur-md border border-gray-200 dark:border-white/20 rounded-2xl p-6 shadow-xl">
            <div className="mb-6">
              <h1 className="text-2xl font-bold  text-gray-800 dark:text-white">
                {t("signinForm.title")}
              </h1>
              <p className="mt-2 text-gray-400 dark:text-white/80">
                {t("signinForm.subtitle")}
              </p>
            </div>
            <FormProvider {...form}>
              <Form onSubmit={form.handleSubmit(onSubmit)}>
                <div className="space-y-4">
                  <p className="text-gray-800 dark:text-white">
                    {t("signinForm.sentTo")}{" "}
                    <b>{String(form.getValues("phone"))}</b>
                  </p>
                  <p className="text-gray-600 dark:text-white/60">
                    {t("signinForm.enterCode")}
                  </p>
                  <FormField
                    name="code"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <div
                          dir="ltr"
                          className="flex items-center justify-center gap-2 mt-2"
                        >
                          <InputOTP
                            onChange={(value) => {
                              field.onChange({ target: { value } });
                            }}
                            maxLength={4}
                          >
                            <InputOTPGroup
                              dir="ltr"
                              className=" text-center text-xl rounded-lg  bg-white/30 dark:bg-black/30 text-gray-800 dark:text-white border  border-white/20 focus:border-azure focus:ring-1 focus:ring-apache/50 outline-none"
                            >
                              <InputOTPSlot className="h-14 w-20" index={0} />
                              <InputOTPSlot className="h-14 w-20" index={1} />
                              <InputOTPSlot className="h-14 w-20" index={2} />
                              <InputOTPSlot className="h-14 w-20" index={3} />
                            </InputOTPGroup>
                          </InputOTP>
                        </div>
                      </FormItem>
                    )}
                  />

                  <button
                    onClick={() => {
                      console.log(form.getValues());
                    }}
                    className="w-full mt-3 p-3 bg-brand-500 hover:bg-brand-600 rounded-lg text-gray-800 dark:text-white font-bold"
                  >
                    {t("signinForm.verify")}
                  </button>

                  <button
                    onClick={() => {
                      navigate("/signin");
                    }}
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
          </div>
        </div>
      </div>
    </>
  );
};
export default CheckCodeForm;
