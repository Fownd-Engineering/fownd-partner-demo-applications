# Fownd Partner API Demo Applications

Demo applications that show how to integrate with the Fownd Partner API using a server-side API key proxy.

## Included Applications

### Clinical Scribe

A browser-based consultation note-taking demo.

- Records microphone audio and streams it to `/partner/v1/transcribe/ws`
- Sends completed transcripts to `/partner/v1/summaries`
- Sends completed transcripts to `/partner/v1/assessments`
- Runs on http://localhost:3001

### Audio File Streamer

A browser-based audio upload and transcription demo.

- Uploads MP3, WAV, OGG, FLAC, WebM, or M4A files
- Decodes and resamples audio to 16 kHz mono PCM in the browser
- Streams audio chunks to `/partner/v1/transcribe/ws`
- Includes optional word error rate comparison against a reference transcript
- Runs on http://localhost:3003

## Prerequisites

- Docker and Docker Compose
- A Fownd Partner API key
- The Fownd Partner API base URL for your environment

## Getting Started

1. Copy the example environment file:

   ```bash
   cp .env.example .env
   ```

2. Add your API configuration to `.env`:

   ```bash
   FOWND_API_KEY=your_partner_api_key_here
   FOWND_API_URL=https://api.staging-notation.fownd.care
   ```

3. Build and start the applications:

   ```bash
   docker compose up --build
   ```

4. Open the demos:

   - Clinical Scribe: http://localhost:3001
   - Audio File Streamer: http://localhost:3003

## Local Development

Each app can also run independently with Node.js:

```bash
cd clinical-scribe
npm install
FOWND_API_KEY=your_partner_api_key_here FOWND_API_URL=https://api.staging-notation.fownd.care npm start
```

```bash
cd audio-file-streamer
npm install
FOWND_API_KEY=your_partner_api_key_here FOWND_API_URL=https://api.staging-notation.fownd.care npm start
```

## Security Notes

- Do not commit `.env` or any real API keys.
- API keys are used only by the Node.js server process.
- Browser clients connect to the local app server, which proxies requests to the Fownd Partner API.
