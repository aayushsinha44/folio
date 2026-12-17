import { type Channel, type InstagramSettings, mediaUrl, type PostWithVideo, videoProblem, type YoutubeSettings } from "@cadence/shared";
import { Alert, Card, ChoiceField, CreatableField, SubmitButton, TextAreaField, TextField } from "@foundry/ui";
import { AlignLeft, Save, Sparkles, Tags, Type } from "lucide-react";
import { useRef, useState } from "react";
import { Form } from "react-router";
import { useFile } from "../../lib/use-file";
import { useLeaveWarning } from "../../lib/use-leave-warning";
import { InstagramFields } from "./instagram-fields";
import { ChannelSection } from "./channel-section";
import { ThumbnailField } from "./thumbnail-field";
import { type VideoFile, VideoField } from "./video-field";
import { WhenField } from "./when-field";
import { answerOf, yesNo } from "./yes-no";
import { YoutubeFields } from "./youtube-fields";

type Props = { post?: PostWithVideo; channels: Channel[]; error?: string; submitLabel: string };

/** Everything about a post: the video once, what is said about it, and each platform's settings. */
export function PostForm({ post, channels, error, submitLabel }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const video = useFile<VideoFile>(post?.video ? { ...post.video, url: mediaUrl(post.videoId) } : null);
  const thumbnail = useFile(post?.thumbnailId ? { id: post.thumbnailId, url: mediaUrl(post.thumbnailId) } : null);
  // A new post starts with no channel, so that each one is chosen on purpose. With only one, it is that one.
  const [chosen, setChosen] = useState(
    () => new Set(post ? post.targets.map(({ channelId }) => channelId) : channels.length === 1 ? [channels[0]!.id] : []),
  );
  const uploading = video.progress !== null || thumbnail.progress !== null;
  useLeaveWarning(uploading);

  const ready = video.file && video.progress === null ? video.file : null;
  const choose = (id: string, on: boolean) => {
    const next = new Set(chosen);
    if (on) next.add(id);
    else next.delete(id);
    setChosen(next);
  };
  const settingsOf = (id: string) => post?.targets.find(({ channelId }) => channelId === id)?.settings;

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
            hint="YouTube's tags, and hashtags on Instagram. Separate them with commas, up to 500 characters in all."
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
      <section className="space-y-3">
        <div>
          <h2 className="font-semibold">Where it goes</h2>
          <p className="text-sm text-muted">Choose one or more channels, then each one's settings.</p>
        </div>
        {channels.map((channel) => (
          <ChannelSection
            key={channel.id}
            channel={channel}
            chosen={chosen.has(channel.id)}
            onChoose={(on) => choose(channel.id, on)}
            problem={ready ? videoProblem(channel.platform, ready) : undefined}
          >
            {channel.platform === "youtube" ? (
              <YoutubeFields prefix={channel.id} settings={(settingsOf(channel.id) as YoutubeSettings) ?? null} video={ready} />
            ) : (
              <InstagramFields prefix={channel.id} settings={(settingsOf(channel.id) as InstagramSettings) ?? null} />
            )}
          </ChannelSection>
        ))}
      </section>
      <Card>
        <WhenField post={post} />
      </Card>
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
