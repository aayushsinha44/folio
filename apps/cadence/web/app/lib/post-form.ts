import { postSchema } from "@cadence/shared";
import { check } from "@foundry/validation";

const yesNo = (value: FormDataEntryValue | null) => (value === "yes" ? true : value === "no" ? false : undefined);

/** The post a form describes. Each chosen channel sends its id, its platform, and its settings named after it. */
export async function readPost(request: Request) {
  const form = await request.formData();
  const text = (name: string) => String(form.get(name) ?? "");

  const targets = form.getAll("targets").map(String).map((channelId) => {
    const field = (name: string) => `${channelId}.${name}`;
    const platform = text(field("platform"));
    const settings =
      platform === "youtube"
        ? {
            privacy: text(field("privacy")),
            categoryId: text(field("categoryId")),
            madeForKids: yesNo(form.get(field("madeForKids"))),
            notifySubscribers: form.has(field("notifySubscribers")),
          }
        : { caption: text(field("caption")), shareToFeed: form.has(field("shareToFeed")) };
    return { channelId, platform, settings };
  });

  return check(postSchema, {
    videoId: text("videoId"),
    thumbnailId: text("thumbnailId") || null,
    title: text("title"),
    description: text("description"),
    tags: form.getAll("tags"),
    madeWithAi: yesNo(form.get("madeWithAi")),
    targets,
  });
}
