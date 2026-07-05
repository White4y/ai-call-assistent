# AI Call Assistant — Deploy Guide (Bangla)

## Ja lagbe
1. Twilio Account SID + Auth Token (already ache)
2. Twilio phone number (already kena hoyeche)
3. **Anthropic API key** (Claude API) — https://console.anthropic.com theke banate hobe
4. GitHub account (free)
5. Railway account (free) — https://railway.app

---

## Step 1: Anthropic API Key banano
1. https://console.anthropic.com e giye account banan
2. Left menu theke "API Keys" e jan
3. "Create Key" click korun, key copy kore rakhun (eta abar dekha jabe na, tai save kore rakhben)
4. Billing e kisu credit add korte hote pare ($5 diye onek din cholbe)

## Step 2: GitHub e code upload
1. https://github.com e account banan (na thakle)
2. Notun repository banan (e.g. "ai-call-assistant")
3. Ei folder er shob file (server.js, package.json, .env.example) upload korun
   - GitHub website theke "uploading an existing file" diye direct upload kora jay, terminal lagbe na

## Step 3: Railway te deploy
1. https://railway.app e giye GitHub diye login korun
2. "New Project" → "Deploy from GitHub repo" select korun
3. Apnar "ai-call-assistant" repo select korun
4. Deploy hote shuru korbe automatically

## Step 4: Environment Variables set kora
1. Railway project e "Variables" tab e jan
2. Notun variable add korun:
   - Key: `ANTHROPIC_API_KEY`
   - Value: (apnar Claude API key)
3. Save korun — service automatically restart hobe

## Step 5: Public URL collect kora
1. Railway project settings e "Networking" e jan
2. "Generate Domain" click korun
3. Ekta URL pabo jemon: `https://ai-call-assistant-production.up.railway.app`

## Step 6: Twilio te URL boshano
1. Twilio Console e phone number er "Configure" tab e jan
2. "A call comes in" section e:
   - URL: `https://your-railway-url.up.railway.app/voice`
   - HTTP method: POST
3. Save korun

## Test korun
Apnar Twilio number e call diye dekhun — AI receive kore kotha bolbe!

---

## Customization
- `server.js` file e `SYSTEM_PROMPT` change kore AI er personality/style change korte parben
- `language: 'bn-BD'` diye Bangla speech recognition set kora ache, English chaile `'en-US'` korte parben
