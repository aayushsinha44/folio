import { CloudflareEmailSender } from "@foundry/email";
import { createAuth } from "./adapters/auth/auth";
import { AesTokenCipher } from "./adapters/crypto/aes-token-cipher";
import { createDb } from "./adapters/db/db";
import { DrizzleChannelRepository } from "./adapters/db/drizzle-channel-repository";
import { DrizzleMediaRepository } from "./adapters/db/drizzle-media-repository";
import { DrizzlePostRepository } from "./adapters/db/drizzle-post-repository";
import { welcomeEmail } from "./adapters/email/welcome";
import { InstagramProvider } from "./adapters/platforms/instagram-provider";
import { YoutubeProvider } from "./adapters/platforms/youtube-provider";
import { R2MediaStore } from "./adapters/storage/r2-media-store";
import { DeleteMedia } from "./application/delete-media";
import { DeletePost } from "./application/delete-post";
import { FinishUpload } from "./application/finish-upload";
import { LinkChannel } from "./application/link-channel";
import { SavePost } from "./application/save-post";
import { StartUpload } from "./application/start-upload";
import { UploadPart } from "./application/upload-part";

/** Builds everything a request needs. `origin` is the address the user sees. */
export async function createContainer(env: Env, origin: string) {
  const [secret, clientId, clientSecret] = await Promise.all([
    env.BETTER_AUTH_SECRET.get(),
    env.GOOGLE_CLIENT_ID.get(),
    env.GOOGLE_CLIENT_SECRET.get(),
  ]);
  const emails = new CloudflareEmailSender(env.EMAIL, env.EMAIL_FROM, "Cadence");
  const db = createDb(env.DB);
  const media = new DrizzleMediaRepository(db);
  const posts = new DrizzlePostRepository(db);
  const store = new R2MediaStore(env.MEDIA);
  const deleteMedia = new DeleteMedia(media, store, posts);
  const channels = new DrizzleChannelRepository(db);
  // Read only when needed, so that most requests do not wait for these secrets.
  const providers = {
    youtube: new YoutubeProvider({ clientId: () => env.YOUTUBE_CLIENT_ID.get(), clientSecret: () => env.YOUTUBE_CLIENT_SECRET.get() }),
    instagram: new InstagramProvider({
      appId: () => env.INSTAGRAM_APP_ID.get(),
      appSecret: () => env.INSTAGRAM_APP_SECRET.get(),
      configId: env.INSTAGRAM_CONFIG_ID,
    }),
  };

  return {
    auth: createAuth({
      db,
      baseURL: origin,
      secret,
      google: { clientId, clientSecret },
      sessionDays: env.SESSION_DAYS,
      // Signing up must work even when the email does not.
      welcome: ({ name, email }, confirmUrl) =>
        welcomeEmail({ appUrl: origin, name, confirmUrl })
          .then((welcome) => emails.send(email, welcome))
          .catch(console.error),
    }),
    channels,
    providers,
    linkChannel: new LinkChannel(providers, channels, new AesTokenCipher(env.TOKEN_KEY.get())),
    media,
    posts,
    store,
    deleteMedia,
    deletePost: new DeletePost(posts, media, deleteMedia),
    finishUpload: new FinishUpload(media, store),
    savePost: new SavePost(posts, media, deleteMedia, channels),
    startUpload: new StartUpload(media, store),
    uploadPart: new UploadPart(media, store),
  };
}

export type Container = Awaited<ReturnType<typeof createContainer>>;
