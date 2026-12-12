# Google login credentials

Do this once. It gives the app a client ID and a client secret for "Sign in with Google". It is free, and needs no approval from Google because the app only asks for name, email and profile picture.

## 1. Create a project

1. Open the [Google Cloud console](https://console.cloud.google.com) and sign in.
2. In the project picker at the top, choose **New project**. Name it `expense-management` and create it.
3. Make sure the new project is selected.

## 2. Set up the sign-in screen

1. Open [Google Auth Platform](https://console.cloud.google.com/auth/overview) and click **Get started**.
2. **App information:** enter `Expenses` as the app name and choose your support email. Users can see both.
3. **Audience:** choose **External**, so anyone with a Google account can sign in.
4. **Contact information:** enter your email.
5. Accept the policy and click **Create**.

Do not add a logo or extra scopes. They can trigger a review by Google.

## 3. Create the client

1. Open [Clients](https://console.cloud.google.com/auth/clients) and click **Create client**.
2. Application type: **Web application**. Name: `expense-web`.
3. Leave **Authorized JavaScript origins** empty.
4. Under **Authorized redirect URIs**, add both of these exactly:

   ```
   https://expense-web.aayushsinha44.workers.dev/api/auth/callback/google
   ```

   ```
   http://localhost:5173/api/auth/callback/google
   ```

5. Click **Create**.
6. Copy the **client ID** and **client secret** to your password manager now. Google shows the full secret only once.

## 4. Publish

Open [Audience](https://console.cloud.google.com/auth/audience) and click **Publish app**. This makes the app available to any Google account.

## 5. Add them to the secret store

In the Cloudflare dashboard, open **Secrets Store** and edit these secrets, which Terraform created with placeholder values:

| Name | Value |
|---|---|
| `EXPENSE_GOOGLE_CLIENT_ID` | The client ID |
| `EXPENSE_GOOGLE_CLIENT_SECRET` | The client secret |

Never commit them or paste them into a chat.

## If something goes wrong

- **`redirect_uri_mismatch`:** the redirect URI does not match exactly. Check for a missing path, a trailing slash, or `http` instead of `https`. Changes can take from five minutes to a few hours to apply.
- **Lost the client secret:** open the client and create a new secret, then update it in the secret store.
- **New domain:** add its `/api/auth/callback/google` address to the redirect URIs before switching.
