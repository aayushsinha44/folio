# Instagram

Cadence posts Reels with the Instagram API with **Facebook Login**: you sign in with Facebook, and Cadence posts to the Instagram professional account connected to your Facebook Page. It needs a Meta app, but no App Review and no business portfolio, because the app stays in development mode, where it works for the people who have a role on it. As the app's creator, you are its admin.

Meta renames these screens often, so a label may differ a little.

## 1. Make your Instagram account professional, on a Facebook Page

The API only posts to professional accounts connected to a Facebook Page.

1. In the Instagram app, open **Settings and activity → Account type and tools → Switch to professional account**, and choose **Creator** or **Business**. It is free, and you can switch back.
2. Connect it to a Facebook Page: in Instagram, **Edit profile → Page**, or in Facebook, the Page's **Settings → Linked accounts → Instagram**. A new Page with nothing on it is fine. Use a Facebook account that manages the Page.

## 2. Register as a Meta developer

1. Open [Meta for Developers](https://developers.facebook.com) and log in with that Facebook account.
2. Click **Get started** and confirm your email and phone number.

## 3. Create the app

1. Open [My Apps](https://developers.facebook.com/apps) and click **Create App**.
2. If it asks to connect a business portfolio, choose not to for now. One is only needed to make the app live for other people.
3. Use case: **Other**. App type: **Business**.
4. Name it `Cadence`, with your email, and create it.

## 4. Set up Facebook Login

1. Add the **Facebook Login** product (Meta may call it Facebook Login for Business), and open its **Settings**.
2. Under **Valid OAuth Redirect URIs**, add exactly:

   ```
   https://cadence.aayushsinha.me/api/channels/instagram/callback
   ```

   Facebook only accepts `https` addresses, so linking Instagram works on the live site, not on `localhost`. Do not confuse it with the **Deauthorize callback URL** under App settings: that one is not used.

3. Open **App settings → Basic** and copy the **App ID** and **App secret** to your password manager.

Cadence asks for `instagram_basic`, `instagram_content_publish`, `pages_show_list` and `pages_read_engagement`. In development mode the app's admin can allow them without App Review.

## 5. Add them to the secret store

In Cloudflare **Secrets Store**:

| Name | Value |
|---|---|
| `CADENCE_INSTAGRAM_APP_ID` | The App ID |
| `CADENCE_INSTAGRAM_APP_SECRET` | The App secret |

Leave the app in **Development** mode. Going live needs App Review and business verification, which are only for posting to other people's accounts.

## 6. Link it in Cadence

Open **Channels → Link Instagram**, sign in with Facebook, and allow the Page your Instagram account is connected to. Cadence links the Instagram account of every Page you allow.

## Good to know

- Cadence keeps the Page's token, which does not expire by time. It stops working if you change your Facebook password or lose your role on the Page: link again then.
- Instagram downloads each video from a short-lived address that Cadence signs when it is posted, then takes a few minutes to process it.
- An account can publish 100 posts through the API in any 24 hours. Cadence shows the error if a post goes over it.
- Reels must be MP4 or MOV (H.264 or HEVC), from 3 seconds to 15 minutes, and 300 MB at most. Vertical (9:16) works best. Cadence turns Instagram off for a video outside these limits.
- The cover is the post's thumbnail, sent as a JPEG of 8 MB at most. Without one, Instagram uses the first frame.
- "Made or changed with AI" is sent as Instagram's AI label (`is_ai_generated`). Instagram has no setting for content made for kids.

## If something goes wrong

- **"Invalid platform app":** the app was set up for Instagram Login, but Cadence uses Facebook Login. Use the App ID from **App settings → Basic**.
- **"URL blocked" or "Invalid redirect URI":** the address in step 4 is missing or different. Check there is no trailing `/`.
- **"None of the Facebook Pages you allowed has an Instagram professional account connected":** see step 1, then link again and allow that Page.
- **"Sorry, this page isn't available":** the App ID in the secret store is wrong, see step 5.
