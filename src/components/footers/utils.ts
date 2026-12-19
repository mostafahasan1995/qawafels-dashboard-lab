import {
  FooterGroup,
  ImageValue,
  TranslatableValue,
  TextValue,
  EmailValue,
  SocialValue,
} from "./types";

export function isImageValue(item?: FooterGroup): item is ImageValue {
  return !!item && item.type === "image";
}

export function isTranslatableText(
  item?: FooterGroup
): item is TranslatableValue {
  return !!item && item.type === "text" && item.is_translatable === true;
}

export function isTextValue(item?: FooterGroup): item is TextValue {
  return !!item && item.type === "url" && item.is_translatable === false;
}
export function isEmailValue(item?: FooterGroup): item is EmailValue {
  return !!item && item.type === "email";
}

export function isSocialValue(item?: FooterGroup): item is SocialValue {
  return !!item && item.type === "social" && item.is_translatable === false;
}
export function findKey(data: FooterGroup[], key: string) {
  return data?.find((item) => item.key === key);
}
