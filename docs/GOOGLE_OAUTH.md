# Google OAuth Setup Guide (Beginner Step-by-Step)

This guide walks you through creating Google OAuth credentials so **only your Google account** can log into the portfolio admin panel.

## Why This Matters
Instead of storing passwords (which can be leaked or brute-forced), your admin panel delegates sign-in to Google and verifies on the server that the signed-in Gmail address matches `ADMIN_EMAILS` in `.env`.

---

## Step 1: Create a Google Cloud Project
1. Go to [https://console.cloud.google.com/](https://console.cloud.google.com/) and sign in with your Google account.
2. In the top bar, click the **Project selector** dropdown -> click **New Project**.
3. Name it `rishesh-portfolio-auth` and click **Create**.
4. Make sure the new project is selected in the top bar.

*Why:* Every OAuth client belongs to a Google Cloud project so you can manage keys and consent settings in one place.

---

## Step 2: Configure the OAuth Consent Screen
1. In the left menu, go to **APIs & Services -> OAuth consent screen** (or **Google Auth Platform -> Branding / Audience**).
2. Choose **External** (unless you have a Google Workspace org) and click **Create**.
3. Fill in:
   - **App name:** `Rishesh Portfolio Admin`
   - **User support email:** your email (e.g. `risheshshukla12@gmail.com`)
   - **Developer contact email:** your email
4. Click **Save and Continue** through **Scopes** (leave defaults; Google provides `openid`, `email`, `profile`).
5. On **Test users**, click **+ Add Users**, type `risheshshukla12@gmail.com` (and any other email you put in `ADMIN_EMAILS`), and click **Save**.
   > **Important:** While the app is in **Testing** mode, *only* accounts listed under **Test users** can sign in. You do NOT need to submit your personal admin login for public Google verification!

*Why:* Leaving the app in Testing mode with only your email as a Test User adds an extra layer of protection from Google itself.

---

## Step 3: Create OAuth 2.0 Web Client Credentials
1. Go to **APIs & Services -> Credentials**.
2. Click **+ Create Credentials -> OAuth client ID**.
3. For **Application type**, select **Web application**.
4. Name it `Portfolio Web Client`.
5. Under **Authorized JavaScript origins**, click **+ Add URI** and add:
   - `http://localhost:3000` (for local testing)
   - `https://YOUR_DOMAIN` (when deployed — e.g. `https://rishesh.dev` or `https://123.45.67.89.sslip.io`)
6. Under **Authorized redirect URIs**, click **+ Add URI** and add **exact** callback paths:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://YOUR_DOMAIN/api/auth/callback/google`
7. Click **Create**.

*Why:* Better Auth mounts its Google OAuth callback at `/api/auth/callback/google`. Google rejects any redirect URI that does not match character-for-character.

---

## Step 4: Paste Keys into `.env`
1. Copy the **Client ID** and **Client Secret** from the popup.
2. Open your `.env` file and paste them:
   ```env
   GOOGLE_CLIENT_ID=1234567890-abcdefg.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=GOCSPX-your-secret-here
   ADMIN_EMAILS=risheshshukla12@gmail.com
   ```
3. Restart your dev server (`npm run dev`) or production containers (`docker compose up -d`).

---

## Troubleshooting
- **`redirect_uri_mismatch`**: Check that `APP_URL` and `BETTER_AUTH_URL` in `.env` match the exact protocol (`http` vs `https`) and domain in Google Cloud Console, with **no trailing slash**.
- **`Access blocked: app has not completed Google verification`**: Add your Google account under **OAuth consent screen -> Audience / Test users**.
- **`This Google account is not allowlisted`**: Confirm the email you signed in with matches `ADMIN_EMAILS` in `.env` (comma-separated, no spaces needed).
