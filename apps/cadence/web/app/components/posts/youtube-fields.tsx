import { isShort, type YoutubeSettings, youtubeCategories, youtubePrivacy } from "@cadence/shared";
import { CheckField, ChoiceField, SelectField } from "@foundry/ui";
import { Baby, BellRing, Eye, Shapes } from "lucide-react";
import { answerOf, yesNo } from "./yes-no";
import type { VideoFile } from "./video-field";

type Props = { settings: YoutubeSettings | null; video: VideoFile | null };

export function YoutubeFields({ settings, video }: Props) {
  return (
    <div className="space-y-5">
      {video && (
        <p className="text-sm text-muted">
          {isShort(video)
            ? "YouTube will show it as a Short, as it is upright and up to 3 minutes long."
            : "YouTube will show it as a regular video, as it is longer than 3 minutes or not upright."}
        </p>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          label="Visibility"
          icon={<Eye />}
          hint="Unlisted videos are only seen by people with the link."
          name="youtube.privacy"
          options={youtubePrivacy}
          defaultValue={settings?.privacy ?? "public"}
        />
        <SelectField
          label="Category"
          icon={<Shapes />}
          hint="Helps YouTube suggest the video to the right people."
          name="youtube.categoryId"
          options={youtubeCategories}
          defaultValue={settings?.categoryId ?? "22"}
        />
      </div>
      <ChoiceField
        label="Made for kids?"
        icon={<Baby />}
        hint="YouTube asks every video, for children's privacy law. Made for kids turns off comments and personalised ads."
        name="youtube.madeForKids"
        options={yesNo}
        defaultValue={answerOf(settings?.madeForKids)}
        required
      />
      <CheckField
        label="Tell subscribers"
        icon={<BellRing />}
        hint="Sends your subscribers a notification when it is posted."
        name="youtube.notifySubscribers"
        defaultChecked={settings?.notifySubscribers ?? true}
      />
    </div>
  );
}
