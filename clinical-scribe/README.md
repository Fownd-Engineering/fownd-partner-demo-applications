# Clinical Scribe - Fownd API Demo

A doctor consultation note-taker that exercises all three Fownd partner APIs:

- **Real-time transcription** via WebSocket (`/partner/v1/transcribe/ws`)
- **Medical summary generation** via REST (`/partner/v1/summaries`)
- **Clinical assessment** via REST (`/partner/v1/assessments`)

## Setup

```bash
cd clinical-scribe
npm install
```

## Run

```bash
FOWND_API_KEY=your_partner_api_key_here FOWND_API_URL=https://api.staging-notation.fownd.care npm start
```

The app starts on [http://localhost:3001](http://localhost:3001) by default.

Override the port with `PORT=3005 FOWND_API_KEY=xxx FOWND_API_URL=https://api.staging-notation.fownd.care npm start`.

## Usage

1. Click **Start Recording** and grant microphone access.
2. Speak into your microphone -- the live transcript appears in the text area.
3. Click **Stop Recording** when done (or type/paste a transcript manually).
4. Click **Generate Summary** to get a medical summary of the consultation.
5. Click **Run Assessment** to get a clinical assessment/diagnosis.

## Architecture

- `server.js` -- Express server that serves static files and proxies REST and WebSocket traffic to the Fownd Partner API.
- `public/index.html` -- Single-page vanilla HTML/CSS/JS frontend using Tailwind CSS via CDN.
