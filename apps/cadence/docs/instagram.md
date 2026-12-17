# Instagram

Cadence posts Reels with the Instagram API with Instagram Login. It needs a Meta app, but no App Review, because it only posts to your own account. The app stays in development mode, where it works for accounts added to it as testers.

It needs no Facebook Page. Meta renames these screens often, so a label may differ a little.

## 1. Switch Instagram to a professional account

The API cannot post from a personal account.

1. In the Instagram app, open **Settings and activity → Account type and tools → Switch to professional account**.
2. Choose **Creator**. It is free, and you can switch back.

## 2. Register as a Meta developer

1. Open [Meta for Developers](https://developers.facebook.com) and log in. It asks for a Facebook or Meta account. A new one works, with no Page.
2. Click **Get started** and confirm your email and phone number.

## 3. Create the app

1. Open [My Apps](https://developers.facebook.com/apps) and click **Create app**.
2. Name it `Cadence`, with your email.
3. Use case: **Manage messaging & content on Instagram**.
4. Skip connecting a business portfolio, and create the app.

## 4. Set up Instagram login

1. In the app's dashboard, open **Use cases → Instagram → API setup with Instagram login**.
2. Copy the **Instagram app ID** and **Instagram app secret** to your password manager. They are not the Meta app ID shown elsewhere.
3. Under **Set up Instagram business login**, open **Business login settings** and add this to **OAuth redirect URIs**:

   ```
   https://cadence.aayushsinha.me/api/channels/instagram/callback
   ```

   Meta only accepts `https` addresses, so connecting Instagram works on the live site, not on `localhost`.

4. Check that the permissions include `instagram_business_basic` and `instagram_business_content_publish`.

## 5. Add your account as a tester

1. Open **App roles → Roles**, click **Add people**, choose **Instagram Tester**, and enter your Instagram username.
2. In Instagram, open **Settings and activity → Website permissions → Apps and websites → Tester invites** and accept it.

Leave the app in **Development** mode. Going live needs App Review and business verification, which are only for posting to other people's accounts.

## 6. Add them to the secret store

In Cloudflare **Secrets Store**:

| Name | Value |
|---|---|
| `CADENCE_INSTAGRAM_APP_ID` | The Instagram app ID |
| `CADENCE_INSTAGRAM_APP_SECRET` | The Instagram app secret |

## Good to know

- Connecting gives a token that lasts 60 days. Cadence renews it by itself while it is used.
- Instagram downloads each video from a short-lived address that Cadence signs when it is posted, then takes a few minutes to process it.
- An account can publish 100 posts through the API in any 24 hours. Cadence shows the error if a post goes over it.
- Reels must be MP4 or MOV (H.264 or HEVC), from 3 seconds to 15 minutes, and 300 MB at most. Vertical (9:16) works best. Cadence turns Instagram off for a video outside these limits.
- The cover is the post's thumbnail, sent as a JPEG of 8 MB at most. Without one, Instagram uses the first frame.
- "Made or changed with AI" is sent as Instagram's AI label (`is_ai_generated`). Instagram has no setting for content made for kids.

## If something goes wrong

- **"Invalid redirect URI":** the address does not match step 4 exactly.
- **"Insufficient developer role" or the account cannot be connected:** the tester invite was not accepted, see step 5.
- **"The user is not an Instagram Business":** the account is still personal, see step 1.
