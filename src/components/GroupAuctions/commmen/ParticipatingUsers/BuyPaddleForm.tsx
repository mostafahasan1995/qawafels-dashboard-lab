import { FormProvider, useForm } from "react-hook-form";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import Form from "@/components/form/Form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import UsersSelect from "./usersSelect";
import { useMemo, useState, useEffect } from "react";
import { request } from "@/CubeFetcher";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { t } from "i18next";
import { Label } from "@/components/ui/label";
import SelectWithSearch from "@/components/common/SelectWithSearch";
import { useConfig } from "@/components/Config/configRequest";
import { PhoneInput } from "@/components/common/PhoneInput";
import { parseMoneyValue } from "@/utils/money";
import FileUpload from "@/components/form/form-elements/FileInputExample";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SaudiRiyalIcon } from "@/components/icons/SaudiRiyalIcon";
import { cn } from "@/lib/utils";
import {
  formatPaddleLabelForDisplay,
  getPaddleLabel,
  getUserDisplayName,
} from "./paddleUtils";

const formSchema = z
  .object({
    user_id: z.string().optional(),
    paddle_type: z.enum(["normal", "premium", "gold"]),
    paddle_price: z.number().optional(),
    // Backend expects paddle_number as string, keep as optional text
    paddle_number: z.string().optional().nullable(),
    action_type: z.string().optional(),
    recharge_amount: z.string().optional().nullable(),
    payment_method: z
      .enum(["cash", "network", "bank_transfer"])
      .optional()
      .nullable(),
    files: z.array(
      z.object({
        id: z.string().nullable().optional(),
        url: z.string(),
      }),
    ),
  })
  .superRefine((data, ctx) => {
    // action_type is required only for non-VIP paddles (normal/premium)
    if (data.paddle_type !== "gold" && !data.action_type) {
      ctx.addIssue({
        path: ["action_type"],
        message: "الحقل مطلوب",
        code: z.ZodIssueCode.custom,
      });
    }

    if (data.action_type === "recharge_and_buy") {
      // recharge_amount required
      if (!data.recharge_amount) {
        ctx.addIssue({
          path: ["recharge_amount"],
          message: "الحقل مطلوب",
          code: z.ZodIssueCode.custom,
        });
      }

      if (!data.payment_method) {
        ctx.addIssue({
          path: ["payment_method"],
          message: "الحقل مطلوب",
          code: z.ZodIssueCode.custom,
        });
      }

      // Files required for bank_transfer
      if (data.payment_method === "bank_transfer") {
        if (!data.files || data.files.length === 0 || !data.files[0]?.url) {
          ctx.addIssue({
            path: ["files"],
            message: "صورة الوصل مطلوبة للتحويل البنكي",
            code: z.ZodIssueCode.custom,
          });
        }
      }
    }
  });

const userFormschema = z.object({
  first_name: z.string().nonempty("الحقل مطلوب"),
  last_name: z.string().nonempty("الحقل مطلوب"),
  country_id: z.string().nonempty("الحقل مطلوب"),
  phone: z.string().nonempty("الحقل مطلوب"),
  gender: z.string().nonempty("الحقل مطلوب"),
});

export default function BuyPaddleForm({
  groupId,
  isModalOpen,
  paddlePrice,
  premiumPaddlePrice,
  premiumUseTimes,
  onClose,
  onSuccess,
}: {
  groupId: string;
  isModalOpen?: boolean;
  paddlePrice: number;
  premiumPaddlePrice?: number | string;
  premiumUseTimes?: number | string;
  onClose: () => void;
  onSuccess?: (data: { paddleNumber: string; userName: string }) => void;
}) {
  const queryClient = useQueryClient();

  // Refetch المشارك dropdown options every time modal opens (users may have consumed paddle and need new one)
  useEffect(() => {
    if (!groupId || !isModalOpen) return;
    queryClient.refetchQueries({
      queryKey: ["paddle", "users", "eligible-for-purchase", groupId],
    });
  }, [groupId, isModalOpen, queryClient]);

  // Parse premium price (Laravel may return formatted strings)
  const parsedPremiumPrice = useMemo(() => {
    if (premiumPaddlePrice === undefined || premiumPaddlePrice === null)
      return paddlePrice;
    const parsed = parseMoneyValue(premiumPaddlePrice);
    return parsed !== undefined ? parsed : paddlePrice;
  }, [premiumPaddlePrice, paddlePrice]);

  const paddlePriceNormal = paddlePrice;

  const [isPayOpen, setIsPayOpen] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      files: [{ id: undefined, url: "" }],
      action_type: "",
      paddle_type: "normal",
      paddle_number: undefined,
    },
  });

  const paddleType = form.watch("paddle_type");

  const computedPaddlePrice = useMemo(() => {
    if (paddleType === "gold") return 0;
    return paddleType === "normal" ? paddlePriceNormal : parsedPremiumPrice;
  }, [paddleType, paddlePriceNormal, parsedPremiumPrice]);

  // Clear action_type when VIP (gold) is selected since it's not needed
  useEffect(() => {
    if (paddleType === "gold") {
      form.setValue("action_type", "");
      form.clearErrors("action_type");
    }
  }, [paddleType, form]);

  // Auto-fill recharge_amount with paddle price when action_type is "recharge_and_buy"
  const actionType = form.watch("action_type");
  useEffect(() => {
    if (actionType === "recharge_and_buy" && paddleType !== "gold") {
      form.setValue("recharge_amount", String(computedPaddlePrice));
    }
  }, [paddleType, actionType, computedPaddlePrice, form]);

  const userForm = useForm<z.infer<typeof userFormschema>>({
    resolver: zodResolver(userFormschema),
    defaultValues: {
      first_name: "",
      last_name: "",
      gender: "",
      phone: "",
      country_id: "",
    },
  });
  const lan = localStorage.getItem("language");
  const [balance, setBalance] = useState<number>();

  const userMutation = useMutation({
    mutationFn: async (values: z.infer<typeof userFormschema>) => {
      console.log(values);
      const res = await request(`/admin/users`, {
        method: "POST",
        body: values,
      });

      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ["users"] });
        form.setValue("user_id", res.data?.user_id);
      }
      return res;
    },
    onError: (e: any) => {
      console.log(e);
      if (e.errors.errors) toast.error(e.errors.errors);
    },
  });

  // Mutation for buying normal/premium paddle
  const mutation = useMutation({
    retry: 1,
    retryDelay: 800,
    mutationFn: async (values: z.infer<typeof formSchema>) => {
      const payload: any = {
        user_id: values.user_id,
        action_type: values.action_type,
        // Explicitly send paddle type & price so backend can create normal vs premium correctly
        paddle_type: values.paddle_type,
        paddle_price: values.paddle_price,
      };

      // Include paddle_number if provided by admin (send as string as backend expects)
      if (
        values.paddle_number !== undefined &&
        values.paddle_number !== null &&
        values.paddle_number !== ""
      ) {
        payload.paddle_number = values.paddle_number;
      }

      if (values.action_type === "recharge_and_buy") {
        const recharged = parseMoneyValue(values.recharge_amount);
        if (recharged === undefined || recharged <= 0) {
          toast.error(t("create.required"));
          throw new Error("Invalid recharge amount");
        }
        payload.recharge_amount = recharged;
        payload.payment_method = values.payment_method;

        // Handle bank transfer files - send URL like other FinancialTransaction flows
        if (
          values.payment_method === "bank_transfer" &&
          values.files?.[0]?.url
        ) {
          payload.files = [
            {
              collection_name: "payment_proof",
              url: values.files[0].url,
            },
          ];
        }
      }

      const res = await request(`/admin/group-auctions/${groupId}/paddles`, {
        method: "POST",
        body: payload,
      });

      if (res.success) {
        // Fetch user info and paddle info
        try {
          const [userRes, paddleRes] = await Promise.all([
            request(`/admin/users/${values.user_id}`),
            request(
              `/admin/group-auctions/${groupId}/paddles/with-active?per_page=100`,
            ),
          ]);

          const user = userRes.data;
          // Resilient paddle lookup: try by id, then user_id, then subscription.user_id
          let userPaddle = paddleRes.data?.data?.find(
            (p: any) => p.id === values.user_id,
          );
          if (!userPaddle) {
            userPaddle = paddleRes.data?.data?.find(
              (p: any) => p.user_id === values.user_id,
            );
          }
          if (!userPaddle) {
            userPaddle = paddleRes.data?.data?.find(
              (p: any) => p.subscription?.user_id === values.user_id,
            );
          }

          // Prefer paddle info from the immediate API response if available,
          // then fall back to the paddle list lookup, then to "—".
          let paddleLabel: string | null = null;
          const createdPaddle: any = (res as any).data;

          if (createdPaddle) {
            if (
              createdPaddle.paddle_number !== undefined &&
              createdPaddle.paddle_number !== null &&
              createdPaddle.paddle_number !== ""
            ) {
              paddleLabel = formatPaddleLabelForDisplay(
                createdPaddle.paddle_number,
                "A-"
              );
            } else if (
              createdPaddle.paddle_unique_id ||
              createdPaddle.unique_id
            ) {
              paddleLabel =
                createdPaddle.paddle_unique_id || createdPaddle.unique_id;
            }
          }

          if (!paddleLabel && userPaddle) {
            paddleLabel = getPaddleLabel(userPaddle) || null;
          }

          if (!paddleLabel) {
            paddleLabel = "—";
          }

          // Call onSuccess callback with success data using helper
          if (onSuccess) {
            onSuccess({
              paddleNumber: paddleLabel,
              userName: getUserDisplayName(user) || "—",
            });
          }
        } catch (error) {
          // If fetching fails, still show success but with limited info
          console.warn("[BuyPaddle] Failed to fetch paddle/user info:", error);
          const data = (res as any)?.data;
          const paddleNumber = data?.paddle_number != null
            ? formatPaddleLabelForDisplay(data.paddle_number, "A-")
            : data?.paddle_unique_id ?? data?.unique_id ?? "—";
          if (onSuccess) {
            onSuccess({
              paddleNumber,
              userName: "—",
            });
          }
        }

        // Invalidate table query (ParticipatingUsersTable)
        queryClient.invalidateQueries({
          queryKey: ["auctions", "single", groupId, "participants"],
        });
        // Invalidate dropdown queries
        queryClient.invalidateQueries({
          queryKey: ["paddle", "users", groupId],
        });
        queryClient.invalidateQueries({
          queryKey: ["paddle", "users", "admin-bid", groupId],
        });
        // Invalidate eligible-for-purchase dropdown (المشارك in Buy Paddle modal)
        queryClient.invalidateQueries({
          queryKey: ["paddle", "users", "eligible-for-purchase", groupId],
        });
        // Invalidate paddle status queries
        queryClient.invalidateQueries({
          queryKey: ["paddles", "active-status"],
        });
      }
      return res;
    },
    onError: (e: any) => {
      console.log(e);
      if (e.errors?.errors) {
        const errorMessages = Object.values(e.errors.errors).flat();
        toast.error(errorMessages.join(", ") || t("actions.error"));
      } else {
        toast.error(e.message || t("actions.error"));
      }
    },
  });

  // Mutation for granting VIP paddle
  const vipMutation = useMutation({
    retry: 1,
    retryDelay: 800,
    mutationFn: async (values: z.infer<typeof formSchema>) => {
      // For VIP paddle, use the grant endpoint with usage_limit and group_auction_id
      // Default to 10 uses if not specified
      const usageLimit = values.paddle_type === "gold" ? 10 : 1;

      const vipPayload: any = {
        user_id: values.user_id,
        group_auction_id: groupId, // Required - scopes VIP paddle to group auction
        usage_limit: usageLimit,
      };

      // Include paddle_number if provided by admin (send as string as backend expects)
      if (
        values.paddle_number !== undefined &&
        values.paddle_number !== null &&
        values.paddle_number !== ""
      ) {
        vipPayload.paddle_number = values.paddle_number;
      }

      const res = await request(`/admin/vip-paddles/grant`, {
        method: "POST",
        body: vipPayload,
      });

      if (res.success && res.data) {
        try {
          const userRes = await request(`/admin/users/${values.user_id}`);
          const user = userRes.data;

          // Build paddle label: prefer paddle_number with prefix, fallback to unique_id
          const paddleLabel = res.data?.paddle_number
            ? formatPaddleLabelForDisplay(res.data.paddle_number, "A-")
            : res.data.paddle_unique_id || res.data.unique_id || "—";

          // Call onSuccess callback with success data
          if (onSuccess) {
            onSuccess({
              paddleNumber: paddleLabel,
              userName: getUserDisplayName(user) || "—",
            });
          }
        } catch (error) {
          // If fetching user fails, use paddle info from response
          console.warn("[BuyPaddle] Failed to fetch user info:", error);
          const paddleLabel = res.data?.paddle_number
            ? formatPaddleLabelForDisplay(res.data.paddle_number, "A-")
            : res.data.paddle_unique_id || res.data.unique_id || "—";
          if (onSuccess) {
            onSuccess({
              paddleNumber: paddleLabel,
              userName: "—",
            });
          }
        }

        // Invalidate table query (ParticipatingUsersTable)
        queryClient.invalidateQueries({
          queryKey: ["auctions", "single", groupId, "participants"],
        });
        // Invalidate dropdown queries
        queryClient.invalidateQueries({
          queryKey: ["paddle", "users", groupId],
        });
        queryClient.invalidateQueries({
          queryKey: ["paddle", "users", "admin-bid", groupId],
        });
        // Invalidate eligible-for-purchase dropdown (المشارك in Buy Paddle modal)
        queryClient.invalidateQueries({
          queryKey: ["paddle", "users", "eligible-for-purchase", groupId],
        });
        // Invalidate paddle status queries
        queryClient.invalidateQueries({
          queryKey: ["paddles", "active-status"],
        });
      }
      return res;
    },
    onError: (e: any) => {
      if (e.errors?.errors) {
        const errorMessages = Object.values(e.errors.errors).flat();
        toast.error(errorMessages.join(", ") || t("actions.error"));
      } else {
        toast.error(e.message || t("actions.error"));
      }
    },
  });
  async function onSubmit() {
    console.log("[BuyPaddle] onSubmit triggered");
    if (showCreateUser && !form.getValues("user_id")) {
      const isUserFormValid = await userForm.trigger();

      if (!isUserFormValid) {
        return;
      }

      const userRes = await userMutation.mutateAsync(userForm.getValues());

      if (userRes?.data) {
        form.setValue("user_id", userRes.data);
      }
    }
    const values = form.getValues();
    console.log("[BuyPaddle] form values before submit:", values);
    if (!values.user_id) {
      form.setError("user_id", {
        type: "manual",
        message: t("الحقل مطلوب"),
      });
      return;
    }

    form.setValue("paddle_type", paddleType);
    form.setValue("paddle_price", computedPaddlePrice);

    // Ensure paddle_type and paddle_price are in values (setValue may not be reflected in stale values)
    const valuesToSend = {
      ...form.getValues(),
      paddle_type: paddleType,
      paddle_price: computedPaddlePrice,
    };

    // Handle VIP paddle (gold) - use VIP grant endpoint
    if (paddleType === "gold") {
      vipMutation.mutate(valuesToSend);
      return;
    }

    if (values.action_type === "buy_paddle") {
      // wallet payment confirmation popup
      setIsPayOpen(true);
      return;
    }

    // For normal/premium paddles with recharge_and_buy, send full form values;
    // mutation will build the correct payload for the Laravel API.
    mutation.mutate(valuesToSend);
  }

  const confirmWalletPay = () => {
    const values = form.getValues();

    // Ensure paddle_type and paddle_price are included (backend requires them)
    const valuesToSend = {
      ...values,
      paddle_type: paddleType,
      paddle_price: computedPaddlePrice,
    };

    // Handle VIP paddle
    if (paddleType === "gold") {
      vipMutation.mutate(valuesToSend);
      setIsPayOpen(false);
      return;
    }

    // For normal/premium paddles (wallet payment)
    // Remove files only; keep paddle_type & paddle_price so backend can distinguish normal vs premium
    const { files, ...rest } = valuesToSend;
    const payload: any = { ...rest };
    // Remove files for wallet payment
    delete payload.files;

    mutation.mutate(payload);
    setIsPayOpen(false);
  };

  const [showCreateUser, setShowCreateUser] = useState(false);
  const countries = useConfig({ countries: true });

  useEffect(() => {
    form.setValue("user_id", undefined);
  }, [showCreateUser]);
  return (
    <>
      <div className="flex items-center justify-start gap-3 py-2">
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            className="sr-only peer"
            checked={!showCreateUser}
            onChange={(e) => {
              setShowCreateUser(!e.target.checked);
            }}
          />
          <div className="w-10 h-5 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:bg-brand-500 transition-all"></div>
          <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow transform peer-checked:translate-x-5 transition-all"></div>
        </label>
        <Label className="cursor-pointer select-none">
          {t("paddleBuy.hasAccount")}
        </Label>
      </div>
      {showCreateUser && (
        <FormProvider {...userForm}>
          <Form onSubmit={userForm.handleSubmit(onSubmit)}>
            <div className="gap-3 grid sm:grid-cols-2 ">
              <FormField
                name="first_name"
                control={userForm.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mb-1">
                      {t("userProfile.fName")}
                    </FormLabel>
                    <FormControl>
                      <input
                        className="w-full  px-3 py-3  rounded-lg bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                name="last_name"
                control={userForm.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mb-1">
                      {t("userProfile.lName")}
                    </FormLabel>
                    <FormControl>
                      <input
                        className="w-full  px-3 py-3  rounded-lg bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                name="phone"
                control={userForm.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mb-1">
                      {t("owner.phone")}
                    </FormLabel>
                    <FormControl>
                      <PhoneInput
                        {...field}
                        international
                        defaultCountry="SA"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                name="country_id"
                control={userForm.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel> {t("commen.country")}</FormLabel>
                    <FormControl>
                      <SelectWithSearch
                        placeholder={t("commen.selectCountry")}
                        buttonClass="w-full bg-gray-100 border-none py-5 rounded-xl"
                        value={field.value || ""}
                        setValue={field.onChange}
                        items={countries.data?.data?.countries || []}
                        isLoading={countries.isPending}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="gender"
                control={userForm.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mb-1">
                      {t("animal.gender")}
                    </FormLabel>

                    <FormControl>
                      <div className="flex gap-6 items-center ms-3">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            checked={field.value === "female"}
                            onChange={() => field.onChange("female")}
                          />
                          <span>{t("gender.female")}</span>
                        </label>

                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            checked={field.value === "male"}
                            onChange={() => field.onChange("male")}
                          />
                          <span>{t("gender.male")}</span>
                        </label>
                      </div>
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </Form>
        </FormProvider>
      )}
      <FormProvider {...form}>
        <Form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-4 mt-3">
            <FormField
              name="paddle_type"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("paddleBuy.select")}
                  </FormLabel>
                  <FormControl>
                    <div className="grid sm:grid-cols-3 grid-cols-2 gap-3">
                      <Button
                        variant={"ghost"}
                        onClick={() => field.onChange("normal")}
                        className={cn(
                          "bg-white shadow-xl p-5 text-black h-full w-full hover:bg-brand-50",
                          field.value === "normal" && "bg-brand-50",
                        )}
                      >
                        <div className="flex flex-col gap-2">
                          <span className="sm:text-xl text-lg font-bold">
                            {t("paddleBuy.normal")}
                          </span>
                          <p className="text-gray-400">
                            {t(`paddleBuy.useTimer`, { value: "1" })}
                          </p>
                          <strong className="sm:text-2xl text-xl font-bold flex gap-1 items-center justify-center">
                            {paddlePrice}
                            <SaudiRiyalIcon className="size-5 text-brand-500" />
                          </strong>
                        </div>
                      </Button>
                      <Button
                        variant={"ghost"}
                        onClick={() => field.onChange("premium")}
                        className={cn(
                          "bg-white shadow-xl p-5 text-black h-full w-full hover:bg-brand-50",
                          field.value === "premium" && "bg-brand-50",
                        )}
                      >
                        <div className="flex flex-col gap-2">
                          <span className="sm:text-xl text-lg font-bold">
                            {t("paddleBuy.prem")}
                          </span>
                          <p className="text-gray-400">
                            {t("paddleBuy.useTimer", {
                              value: String(premiumUseTimes ?? 1),
                            })}
                          </p>
                          <strong className="sm:text-2xl text-xl font-bold flex gap-1 items-center justify-center">
                            {premiumPaddlePrice}
                            <SaudiRiyalIcon className="size-5 text-brand-500" />
                          </strong>
                        </div>
                      </Button>
                      <Button
                        variant={"ghost"}
                        onClick={() => field.onChange("gold")}
                        className={cn(
                          "bg-white shadow-xl p-5 text-black h-full w-full hover:bg-brand-50 ",
                          field.value === "gold" && "bg-brand-50",
                        )}
                      >
                        <div className="flex flex-col gap-2">
                          <span className="sm:text-xl text-lg font-bold">
                            {t("paddleBuy.vip")}
                          </span>
                          <p className="text-gray-400">
                            {t(`paddleBuy.useTimer`, {
                              value: lan === "ar" ? "غير محدد" : "infinite",
                            })}
                          </p>
                          <strong className="sm:text-2xl text-xl font-bold flex gap-1 items-center justify-center">
                            {t("paddleBuy.free")}
                          </strong>
                        </div>
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Paddle Number Input - Admin can specify paddle number */}
            <FormField
              name="paddle_number"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    رقم المضرب (اختياري)
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="اتركه فارغاً للتعيين التلقائي"
                      className="w-full px-3 py-2 rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      {...field}
                      value={field.value ?? ""}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        const value = e.target.value;
                        // Keep sending a string to match Laravel's "paddle_number must be string" validation,
                        // but restrict input to digits via number input.
                        field.onChange(
                          value === "" ? undefined : String(value),
                        );
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="gap-3 grid sm:grid-cols-2 items-start">
              {!showCreateUser && (
                <FormField
                  name="user_id"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="block text-gray-800 dark:text-white mb-1">
                        {t("paddle.participant")}
                      </FormLabel>
                      <FormControl>
                        <UsersSelect
                          trigger={
                            <SelectTrigger
                              className="w-full  p-3  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                              {...field}
                            >
                              <SelectValue placeholder="" />
                            </SelectTrigger>
                          }
                          value={field.value}
                          setValue={field.onChange}
                          groupId={groupId}
                          className="max-h-60"
                          setBalance={setBalance}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              {/* Hide action_type field for VIP (gold) paddles since they are free */}
              {paddleType !== "gold" && (
                <FormField
                  name="action_type"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem className="min-h-0">
                      <FormLabel className="block text-gray-800 dark:text-white mb-1">
                        {t("paddle.actionType")}
                      </FormLabel>
                      <FormControl>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger className="w-full border-none bg-gray-100 rounded-xl rtl:justify-end px-3 py-2">
                            <SelectValue placeholder={t("paddle.selectType")} />
                          </SelectTrigger>
                          <SelectContent
                            className="rtl:justify-end rounded-xl  text-gray-600 "
                            dir={lan == "ar" ? "rtl" : "ltr"}
                          >
                            <SelectItem value="recharge_and_buy">
                              {t("paddle.recharge_and_buy")}
                            </SelectItem>
                            <SelectItem
                              value="buy_paddle"
                              disabled={
                                computedPaddlePrice > 0 &&
                                (!balance || balance < computedPaddlePrice)
                              }
                              className={
                                computedPaddlePrice > 0 &&
                                (!balance || balance < computedPaddlePrice)
                                  ? "text-muted-foreground cursor-not-allowed"
                                  : ""
                              }
                            >
                              {t("paddle.buy_paddle")}
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              {/* Balance text in separate row so it doesn't shift نوع العملية alignment */}
              {paddleType !== "gold" && (
                <div className="sm:col-span-2 space-y-1">
                  {balance !== undefined && (
                    <p className="text-gray-500 text-sm">
                      الرصيد المتاح هو : {balance}
                    </p>
                  )}
                  {balance !== undefined &&
                    computedPaddlePrice > 0 &&
                    balance < computedPaddlePrice && (
                      <p className="text-red-500 text-sm">
                        {t("paddle.notEnough")}
                      </p>
                    )}
                </div>
              )}
              {form.watch("action_type") === "recharge_and_buy" && (
                <>
                  <FormField
                    name="recharge_amount"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="block text-gray-800 dark:text-white mb-1">
                          {t("recharge.amount")}
                        </FormLabel>
                        <FormControl>
                          <input
                            className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none cursor-not-allowed"
                            {...field}
                            value={field.value || undefined}
                            readOnly
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    name="payment_method"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="block text-gray-800 dark:text-white mb-1">
                          {t("recharge.paymethod")}
                        </FormLabel>

                        <FormControl>
                          <div className="flex gap-6 items-center ms-3">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="radio"
                                checked={field.value === "cash"}
                                onChange={() => field.onChange("cash")}
                                className="w-4 h-4 text-brand-500 border-gray-300 focus:ring-camel"
                              />
                              <span className="text-gray-800 dark:text-white">
                                {t("recharge.cash")}
                              </span>
                            </label>

                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="radio"
                                checked={field.value === "network"}
                                onChange={() => field.onChange("network")}
                                className="w-4 h-4 text-brand-500 border-gray-300 focus:ring-camel"
                              />
                              <span className="text-gray-800 dark:text-white">
                                {t("recharge.network")}
                              </span>
                            </label>

                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="radio"
                                checked={field.value === "bank_transfer"}
                                onChange={() => field.onChange("bank_transfer")}
                                className="w-4 h-4 text-brand-500 border-gray-300 focus:ring-camel"
                              />
                              <span className="text-gray-800 dark:text-white">
                                {t("recharge.bank_transfer") || "تحويل بنكي"}
                              </span>
                            </label>
                          </div>
                        </FormControl>

                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}
            </div>
            {form.watch("action_type") === "recharge_and_buy" &&
              form.watch("payment_method") === "bank_transfer" && (
                <FormField
                  name="files.0"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="block text-gray-800 dark:text-white mb-1">
                        صورة الوصل (مطلوب للتحويل البنكي)
                      </FormLabel>
                      <FormControl>
                        <FileUpload
                          modelName="FinancialTransaction"
                          setValue={field.onChange}
                          collection="payment_proof"
                          file={field.value}
                        />
                      </FormControl>

                      <p className="text-red-500 text-sm mt-1">
                        {form.formState.errors.files?.[0]?.url?.message ||
                          form.formState.errors.files?.message}
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

            <div className="flex gap-3 mt-2">
              <Button
                className="px-4 py-2 rounded-xl bg-brand-500  hover:bg-brand-600 text-white text-sm"
                type="submit"
                disabled={
                  mutation.isPending ||
                  vipMutation.isPending ||
                  userMutation.isPending
                }
                isLoading={
                  mutation.isPending ||
                  vipMutation.isPending ||
                  userMutation.isPending
                }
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

      <Dialog open={isPayOpen} onOpenChange={setIsPayOpen}>
        <DialogContent>
          <DialogHeader className="flex justify-start items-start">
            <DialogTitle className="text-xl">تأكيد الدفع</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 text-gray-700">
            <div>سيتم شراء المضرب مباشرة من محفظة العميل.</div>
            <div>
              <span className="font-semibold">الرصيد المتاح:</span>{" "}
              {balance ?? 0}
            </div>
            <div>
              <span className="font-semibold">المطلوب:</span>{" "}
              {computedPaddlePrice}
            </div>
            {balance !== undefined && balance < computedPaddlePrice && (
              <div className="text-red-600">
                الرصيد غير كافٍ لإتمام عملية الشراء.
              </div>
            )}
            {computedPaddlePrice === 0 && (
              <div className="text-success-700">
                المضرب الذهبي مجاني — سيتم التفعيل مباشرة.
              </div>
            )}
          </div>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setIsPayOpen(false)}>
              {t("actions.cancel")}
            </Button>
            <Button
              onClick={confirmWalletPay}
              disabled={
                (balance !== undefined &&
                  computedPaddlePrice > 0 &&
                  balance < computedPaddlePrice) ||
                mutation.isPending ||
                vipMutation.isPending
              }
              isLoading={mutation.isPending || vipMutation.isPending}
            >
              دفع من المحفظة
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
