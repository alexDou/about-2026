import { nearLimit } from "@/utils/near-limit";
import { CONTACT_LIMITS, contactRequestSchema } from "../../../../services/api";
import { FIELD_ERROR } from "./config";
import type { TContactFieldName, TFieldError } from "./types";

/** What is wrong with a field's value, by the same rules the request is checked by. */
export function fieldError(field: TContactFieldName, value: string): TFieldError | undefined {
  const result = contactRequestSchema.shape[field].safeParse(value);
  if (result.success) return undefined;
  return result.error.issues[0]?.code === "too_big" ? FIELD_ERROR.tooLong : FIELD_ERROR.required;
}

/** The characters a Visitor sees in a value: code points, spaces around it not counted. */
export function characterCount(value: string): number {
  return Array.from(value.trim()).length;
}

/** Whether a field's counter shows: once the value is near its limit. */
export function showsCounter(field: TContactFieldName, value: string): boolean {
  return nearLimit(characterCount(value), CONTACT_LIMITS[field]);
}
