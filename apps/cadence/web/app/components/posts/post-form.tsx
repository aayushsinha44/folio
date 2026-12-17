import { mediaUrl, type PlatformId, type PostWithVideo, videoProblem } from "@cadence/shared";
import { Alert, Card, ChoiceField, CreatableField, SubmitButton, TextAreaField, TextField } from "@foundry/ui";
import { AlignLeft, Save, Sparkles, Tags, Type } from "lucide-react";
import { useRef, useState } from "react";
import { Form } from "react-router";
import { useFile } from "../../lib/use-file";
import { useLeaveWarning } from "../../lib/use-leave-warning";
import { InstagramFields } from "./instagram-fields";
import { PlatformSection } from "./platform-section";
import { ThumbnailField } from "./thumbnail-field";
import { type VideoFile, VideoField } from "./video-field";
import { answerOf, yesNo } from "./yes-no";
import { YoutubeFields } from "./youtube-fields";

type Props = { post?: PostWithVideo; error?: string; submitLabel: string };

/** Everything about a post: the video once, what is said about it, and each platform's settings. */
export function PostForm({ post, error, submitLabel }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const video = useFile<VideoFile>(post ? { ...post.video, url: mediaUrl(post.videoId) } : null);
  const thumbnail = useFile(post?.thumbnailId ? { id: post.thumbnailId, url: mediaUrl(post.thumbnailId) } : null);
  const [chosen, setChosen] = useState<Record<PlatformId, boolean>>({
    youtube: post ? post.youtube !== null : true,
    instagram: post ? post.instagram !== null : true,
  });
  const uploading = video.progress !== null || thumbnail.progress !== null;
  useLeaveWarning(uploading);

  const ready = video.file && video.progress === null ? video.file : null;
  const section = (platform: PlatformId) => ({
    platform,
    chosen: chosen[platform],
    onChoose: (on: boolean) => setChosen({ ...chosen, [platform]: on }),
    problem: ready ? videoProblem(platform, ready) : undefined,
  });

  return (
    <Form method="post" className="space-y-6">
      <Card>
        <div className="space-y-6">
          <VideoField video={video} videoRef={videoRef} />
          <ThumbnailField thumbnail={thumbnail} videoRef={videoRef} hasVideo={ready !== null} />
        </div>
      </Card>
      <Card>
        <div className="space-y-5">
          <TextField
            label="Title"
            icon={<Type />}
            hint="YouTube's title, up to 100 characters. Instagram has no title."
            name="title"
            maxLength={100}
            defaultValue={post?.title}
            required
          />
          <TextAreaField
            label="Description"
            icon={<AlignLeft />}
            hint="YouTube's description, and Instagram's caption unless you write one below."
            name="description"
            maxLength={5000}
            defaultValue={post?.description}
          />
          <CreatableField
            label="Tags"
            icon={<Tags />}
            hint="YouTube's tags, and hashtags on Instagram. Up to 500 characters in all."
            name="tags"
            options={[]}
            defaultValue={post?.tags}
            multiple
          />
          <ChoiceField
            label="Made or changed with AI?"
            icon={<Sparkles />}
            hint="Say yes if it shows realistic people, places or events that AI made or changed. YouTube and Instagram then label it."
            name="madeWithAi"
            options={yesNo}
            defaultValue={answerOf(post?.madeWithAi)}
            required
          />
        </div>
      </Card>
      <PlatformSection {...section("youtube")}>
        <YoutubeFields settings={post?.youtube ?? null} video={ready} />
      </PlatformSection>
      <PlatformSection {...section("instagram")}>
        <InstagramFields settings={post?.instagram ?? null} />
      </PlatformSection>
      <Alert>{error}</Alert>
      <div className="flex items-center justify-end gap-3">
        {uploading && <p className="text-sm text-muted">Saving waits for the upload to finish.</p>}
        <SubmitButton icon={<Save className="size-4" />} disabled={uploading}>
          {submitLabel}
        </SubmitButton>
      </div>
    </Form>
  );
}
