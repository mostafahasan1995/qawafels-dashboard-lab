import { ApiErrorType, ApiResponseError, ApiResult } from "./types";

export const request = async <TResponse = any>(
  url: string,
  options?: Omit<RequestInit, "body"> & {
    body?: any;
    params?: any;
  },
): Promise<ApiResult<TResponse>> => {
  const baseURL =
    import.meta.env.VITE_API_BASE_URL || "https://api-staging.qawafels.com/api";
  const token = localStorage.getItem("access_token");
  const lan = localStorage.getItem("language");
  try {
    const method = (options?.method ?? "GET").toUpperCase();
    const res = await fetch(baseURL + url, {
      ...options,
      body:
        options?.body instanceof FormData
          ? options?.body
          : JSON.stringify(options?.body),
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
        lang: lan || "en",
        ...(options?.body instanceof FormData
          ? {}
          : {
            "Content-Type": "application/json",
          }),
        ...options?.headers,
      },
    });
    const rawText = await res.text();
    let jsonResult: any;
    if (!rawText.trim()) {
      jsonResult = {};
      // Some environments return 200/204 with an empty body on writes; `res.json()` would throw.
      if (
        res.ok &&
        ["POST", "PUT", "PATCH", "DELETE"].includes(method)
      ) {
        jsonResult = { success: true };
      }
    } else {
      try {
        jsonResult = JSON.parse(rawText);
      } catch {
        throw {
          errorType: ApiErrorType.UNKNOWN_ERROR,
          message: "Invalid response from server",
        } as ApiResponseError;
      }
    }
    if (!res.ok) {
      const apiMessage =
        typeof jsonResult?.message === "string" ? jsonResult.message : undefined;
      switch (res.status) {
        case 500:
          throw {
            errorType: ApiErrorType.UNKNOWN_ERROR,
            message: apiMessage ?? "Server error",
            errors: jsonResult,
          } as ApiResponseError;
        case 404: {
          throw {
            errorType: ApiErrorType.NOT_FOUND,
            message: apiMessage,
            errors: jsonResult,
          } as ApiResponseError;
        }
        case 422: {
          throw {
            errorType: ApiErrorType.UNPROCESSABLE_CONTENT,
            message: apiMessage ?? "Validation failed",
            errors: jsonResult ?? "",
          } as ApiResponseError;
        }
        case 400:
          throw {
            errorType: ApiErrorType.BAD_REQUEST,
            message: apiMessage ?? "Bad request",
            errors: jsonResult,
          } as ApiResponseError;
        case 405:
          throw {
            errorType: ApiErrorType.BAD_REQUEST,
            message: apiMessage ?? "Method not allowed",
            errors: jsonResult,
          } as ApiResponseError;
        case 403:
          throw { errorType: ApiErrorType.UNAUTHORIZED } as ApiResponseError;
        case 401:
          localStorage.removeItem("access_token");
          localStorage.removeItem("user");
          localStorage.removeItem("permissions");
          localStorage.removeItem("user-profile");
          window.location.href = "/signin";
          throw { errorType: ApiErrorType.UNAUTHORIZED } as ApiResponseError;
        default:
          throw {
            errorType: ApiErrorType.UNKNOWN_ERROR,
            message:
              typeof jsonResult?.message === "string"
                ? jsonResult.message
                : `Request failed (${res.status})`,
            errors: jsonResult,
          } as ApiResponseError;
      }
    }
    return jsonResult;
  } catch (error: any) {
    console.log(error);
    throw error;
  }
};
