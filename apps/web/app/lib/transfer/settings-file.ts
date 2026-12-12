import { type BookSettings, bookSettingsSchema, check } from "@expense/shared";

/** Reads a settings file. Returns the settings, or what is wrong with the file. */
export async function readSettingsFile(file: File) {
  try {
    return check<BookSettings>(bookSettingsSchema, JSON.parse(await file.text()));
  } catch {
    return { data: undefined, error: "This is not a settings file from this app" };
  }
}
