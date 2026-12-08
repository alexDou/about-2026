import type {
  TContactFieldErrors,
  TContactFieldName,
  TContactFormValues,
  TFormNotice,
  TFormStatus,
  THumanCheckChange,
} from "../../types";

/** The field to focus after the backend refused a field. A new object each time. */
export type TFocusRequest = { field: TContactFieldName };

export type TContactFormState = {
  values: TContactFormValues;
  status: TFormStatus;
  errors: TContactFieldErrors;
  notice: TFormNotice | undefined;
  /** A request may go out: the form is being edited, not locked after a failure, every field passes
   * its rules, the backend has no complaint left and the ALTCHA widget has loaded. */
  canSend: boolean;
  /** The ALTCHA widget could not load: only a reload helps. */
  widgetFailed: boolean;
  /** Send is locked after a failed attempt, until the countdown ends. */
  retryLocked: boolean;
  /** The countdown ended. */
  endRetryLock: () => void;
  focusRequest: TFocusRequest | undefined;
  /** The name the Visitor gave, once the request is sent. */
  sentName: string;
  /** What a bot put in the hidden honeypot field; a Visitor never reaches it. */
  website: string;
  /** Changes with each new human check: a widget that has been used is replaced, not reused. */
  humanCheckRound: number;
  setValue: (field: TContactFieldName, value: string) => void;
  setWebsite: (value: string) => void;
  /** The widget's state changed. */
  changeHumanCheck: (event: THumanCheckChange) => void;
  /** A field lost focus: from now on it shows what is wrong with it. */
  leaveField: (field: TContactFieldName) => void;
  submit: (event: Event) => Promise<void>;
};
