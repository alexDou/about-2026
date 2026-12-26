import type { TMessageId } from "../../../i18n";
import type { CONTACT_PROFILE_URLS } from "./config";

export type TContactProfileKind = keyof typeof CONTACT_PROFILE_URLS;

/** A profile elsewhere: the name its link is read by, and its address. */
export type TContactProfile = {
  kind: TContactProfileKind;
  label: TMessageId;
  url: string;
};

export type TContactFormFieldKind = "name" | "company" | "position" | "contact";

/** A form field's label, and its hint when it has one. */
export type TContactFormField = {
  label: TMessageId;
  hint?: TMessageId;
  requiredError?: TMessageId;
};

/** What the form says: the labels of its fields and its buttons' texts. */
export type TContactFormMessages = {
  fields: Record<TContactFormFieldKind, TContactFormField>;
  tooLong: TMessageId;
  counter: TMessageId;
  invalid: TMessageId;
  failed: TMessageId;
  limitReached: TMessageId;
  widgetFailed: TMessageId;
  retryIn: TMessageId;
  retryNow: TMessageId;
  send: TMessageId;
  sending: TMessageId;
  thanks: TMessageId;
};

/** What the Contact page says: which message each piece of it reads. */
export type TContactContent = {
  title: TMessageId;
  subtitle: TMessageId;
  remote: TMessageId;
  profiles: readonly TContactProfile[];
  notice: TMessageId;
  /** The line that explains the form's asterisk. */
  required: TMessageId;
  form: TContactFormMessages;
};
