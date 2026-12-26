import type { TMessageId } from "../../../../i18n";
import type {
  CONTACT_FIELD,
  FIELD_ERROR,
  FORM_NOTICE,
  FORM_STATUS,
  HUMAN_CHECK_STATE,
  WIDGET_LOAD,
} from "./config";

export type TContactFieldName = (typeof CONTACT_FIELD)[keyof typeof CONTACT_FIELD];

export type TFormStatus = (typeof FORM_STATUS)[keyof typeof FORM_STATUS];

export type TFieldError = (typeof FIELD_ERROR)[keyof typeof FIELD_ERROR];

export type TWidgetLoad = (typeof WIDGET_LOAD)[keyof typeof WIDGET_LOAD];

export type TFormNotice = (typeof FORM_NOTICE)[keyof typeof FORM_NOTICE];

/** The fields found wrong, each with what is wrong. */
export type TContactFieldErrors = Partial<Record<TContactFieldName, TFieldError>>;

/** What the Visitor has typed, as typed. */
export type TContactFormValues = Record<TContactFieldName, string>;

/** A field's label, and the hint under it when it has one, as message ids. */
export type TContactFieldContent = {
  label: TMessageId;
  hint?: TMessageId;
  /** What a required field says when it is empty. */
  requiredError?: TMessageId;
};

/** What the form says, as message ids. */
export type TContactFormContent = {
  fields: Record<TContactFieldName, TContactFieldContent>;
  /** Takes the `{max}`. */
  tooLong: TMessageId;
  /** Takes the `{count}` and the `{max}`. */
  counter: TMessageId;
  /** The notice for a refusal that names no field of the form. */
  invalid: TMessageId;
  /** The notice for a request that was not sent. Read out when it shows. */
  failed: TMessageId;
  /** The notice for a request over a rate limit. */
  limitReached: TMessageId;
  /** The ALTCHA widget could not load: the Visitor is pointed to the social links. */
  widgetFailed: TMessageId;
  /** Under it while Send is locked. Takes the `{seconds}` left. Not read out as they change. */
  retryIn: TMessageId;
  /** Under it once Send is free again. */
  retryNow: TMessageId;
  send: TMessageId;
  sending: TMessageId;
  /** Takes the `{name}`. */
  thanks: TMessageId;
};

export type TContactFormProps = {
  content: TContactFormContent;
};

export type THumanCheckState = (typeof HUMAN_CHECK_STATE)[keyof typeof HUMAN_CHECK_STATE];

/** Where the human check stands: the widget's state and its solved payload. */
export type THumanCheck = {
  state: THumanCheckState;
  /** Empty until the widget has solved the challenge. */
  payload: string;
};

/** The widget's `statechange` event: `payload` is null until it is solved. */
export type THumanCheckChange = CustomEvent<{ state: THumanCheckState; payload: string | null }>;
