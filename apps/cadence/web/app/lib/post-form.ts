import { postSchema } from "@cadence/shared";
import { check } from "@foundry/validation";

const yesNo = (value: FormDataEntryValue | null) => (value === "yes" ? true : value === "no" ? false : undefined);

/** The post a form describes. A platform's fields are only sent when it is chosen. */
export async function readPost(request: Request) {
  const form = await request.formData();
  const text = (name: string) => String(form.get(name) ?? "");

  return check(postSchema, {
    videoId: text("videoId"),
    thumbnailId: text("thumbnailId") || null,
    title: text("title"),
    description: text("description"),
    tags: form.getAll("tags"),
    madeWithAi: yesNo(form.get("madeWithAi")),
    youtube: form.has("youtube")
      ? {
          privacy: text("youtube.privacy"),
          categoryId: text("youtube.categoryId"),
          madeForKids: yesNo(form.get("youtube.madeForKids")),
          notifySubscribers: form.has("youtube.notifySubscribers"),
        }
      : null,
    instagram: form.has("instagram")
      ? { caption: text("instagram.caption"), shareToFeed: form.has("instagram.shareToFeed") }
      : null,
  });
}
