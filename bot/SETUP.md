# AAZHI bot setup (one time, about 45 minutes)

Every key goes in ONE place: GitHub → aazhi066-studio/aazhi-studio → **Settings → Secrets and variables → Actions →
New repository secret**. Never paste a key into a chat, a file, or the sheet. GitHub hides secrets, even in a public repo.


## How to add ONE key (do this for every key below)
1. Copy the key from the site (there is usually a copy button).
2. Open https://github.com/aazhi066-studio/aazhi-studio/settings/secrets/actions (signed in to GitHub).
3. Click the green **New repository secret**.
4. **Name**: type the exact name from the table (e.g. `XAI_API_KEY`). **Secret**: paste the key. Click **Add secret**.
5. Done. GitHub shows only the name from now on; nobody (not even Claude) can read the value back.
You never send keys to Claude. When all are added, just tell Claude "keys are in".

| Secret name | What it is | Needed for |
|---|---|---|
| `XAI_API_KEY` | Grok key | writing scripts (main writer) |
| `MISTRAL_API_KEY` | Mistral key (free) | checking scripts (second model) |
| `GROQ_API_KEY` | Groq key (free) | backup writer + helper |
| `CEREBRAS_API_KEY` | Cerebras key (free, optional) | extra backup |
| `WHATSAPP_PHONE`, `GREENAPI_ID`, `GREENAPI_TOKEN`, `GREENAPI_URL` (or `CALLMEBOT_APIKEY`) | WhatsApp route | WhatsApp messages to you |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | Google service account key (whole JSON) | the Approvals sheet |
| `META_PAGE_TOKEN`, `META_PAGE_ID`, `META_IG_USER_ID` | Meta Page token + ids | Instagram + Facebook posting |
| `MAKE_YT_WEBHOOK` | Make.com webhook URL | YouTube upload + make public |

## 1. AI keys (10 min)
- **Grok**: console.x.ai → API Keys → Create → copy → secret `XAI_API_KEY`.
- **Mistral**: console.mistral.ai → choose the free "Experiment" plan → API Keys → Create → `MISTRAL_API_KEY`.
- **Groq**: console.groq.com → API Keys → Create → `GROQ_API_KEY`.
- **Cerebras** (optional): cloud.cerebras.ai → API Keys → `CEREBRAS_API_KEY`.

## 2. WhatsApp messages (free)
Option A, Green-API (works now):
1. green-api.com → sign up → Console → create an instance on the free **Developer** plan.
2. Open the instance → scan the QR code with WhatsApp (Linked devices), like WhatsApp Web. Best with a spare WhatsApp
   number; with your own number the messages arrive in your "message yourself" chat.
3. Copy **idInstance** → secret `GREENAPI_ID`, **apiTokenInstance** → secret `GREENAPI_TOKEN`, **apiUrl** → secret `GREENAPI_URL`.
4. Secret `WHATSAPP_PHONE` = the number that should receive the messages, with country code, e.g. `+919876543210`.
Option B, CallMeBot (only when it is not "full"): save its number from callmebot.com, send it
`I allow callmebot to send me messages`, put the APIKEY it replies with in secret `CALLMEBOT_APIKEY`.

## 3. Google Sheet access (10 min)
1. console.cloud.google.com (sign in with aazhi066@gmail.com) → create a project "aazhi-bot".
2. APIs & Services → Library → **Google Sheets API** → Enable.
3. IAM & Admin → Service Accounts → Create service account "aazhi-bot" → Done.
4. Open it → Keys → Add key → Create new key → JSON → a file downloads. Open it in Notepad, copy EVERYTHING →
   secret `GOOGLE_SERVICE_ACCOUNT_JSON`. Then delete the downloaded file.
5. Copy the service account e-mail (looks like `aazhi-bot@aazhi-bot.iam.gserviceaccount.com`), open the **AAZHI Approvals**
   sheet → Share → paste that e-mail → **Editor** → Share.
(The bot adds column H "Checked by": Claude or Bot only.)

## 4. Instagram + Facebook (15 min)
1. developers.facebook.com → My Apps → Create app → use case **"Other"** → type **Business** → name "AAZHI bot".
2. In the app add the products **Instagram** (Instagram API with Facebook Login) and **Facebook Login for Business**.
3. Tools → **Graph API Explorer**: pick your app → User Token → add permissions `pages_show_list`, `pages_read_engagement`,
   `pages_manage_posts`, `instagram_basic`, `instagram_content_publish`, `business_management` → Generate Access Token → allow
   the Aazhi06 Page and @aazhi06.
4. Tools → **Access Token Debugger** → paste that token → **Extend Access Token** → copy the long-lived token.
5. Back in Graph API Explorer, paste the long-lived token, run `GET me/accounts`. For Aazhi06 copy:
   `access_token` → secret `META_PAGE_TOKEN` (this Page token does not expire) and `id` → secret `META_PAGE_ID`.
6. Run `GET <page id>?fields=instagram_business_account` → the id shown → secret `META_IG_USER_ID`
   (it should be 17841414857582076).
The app can stay in Development mode: it only posts to your own Page and Instagram, where you are the admin.

## 5. Make.com for YouTube (10 min, free plan)
1. make.com → sign up free → Create a new scenario.
2. First module: **Webhooks → Custom webhook** → Add → name "aazhi-youtube" → copy the URL → secret `MAKE_YT_WEBHOOK`.
   Click "Redetermine data structure" later when the bot sends its first call (or send this test body with any tool):
   `{"action":"upload","video_url":"","title":"","description":"","tags":"","privacy":"unlisted","video_id":""}`
3. Add a **Router** after the webhook with two routes:
   - Route 1, filter `action` = `upload`: **HTTP → Get a file** (URL = `video_url`) → **YouTube → Upload a Video**
     (connect the AAZHI channel; file = from HTTP; Title = `title`; Description = `description`; Tags = `tags`;
     Privacy = `privacy`; Category = Education; Made for kids = No) → **Webhooks → Webhook response**
     (Status 200, Body `{"id":"<Video ID from the YouTube module>"}`).
   - Route 2, filter `action` = `set_public`: **YouTube → Update a Video** (Video ID = `video_id`, Privacy status = Public;
     keep the other fields empty) → **Webhooks → Webhook response** (Status 200, Body `{"id":"<video_id>"}`).
4. Save, switch the scenario **ON**, scheduling "Immediately as data arrives".
Free plan = 1,000 credits a month; one upload uses about 4 and one publish about 3, so ~60 videos a month fit.

## 6. Test
GitHub → **Actions → aazhi-check-keys → Run workflow**. Open the run: every line should say OK, and you get a WhatsApp
message. Then tell Claude "keys are in": Claude switches off the old hourly autopilot and turns the bot on
(`"enabled": true` in bot/state.json), so nothing uploads twice.

## How it runs afterwards
- Every 2 hours (aazhi-bot workflow): publish (at 21:36 IST) → upload 1 video a day → render → write the next script.
- Claude checks everything once a day (bot/REVIEW_PROMPT.md) while your Claude plan lasts. If Claude has not checked a
  video within 24 hours, the bot goes on alone and the sheet says "Bot only" / "NOT CHECKED BY CLAUDE".
- Nothing goes public until you set Status = Approve in the sheet.
- To pause everything: set `"enabled": false` in bot/state.json (edit it on GitHub).
