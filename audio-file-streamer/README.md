# Audio File Streamer - Fownd API Demo

Upload an audio file, decode it in the browser, and stream 16 kHz mono PCM audio to the Fownd transcription WebSocket.

## Setup

```bash
cd audio-file-streamer
npm install
```

## Run

```bash
FOWND_API_KEY=your_partner_api_key_here FOWND_API_URL=https://api.staging-notation.fownd.care npm start
```

The app starts on [http://localhost:3003](http://localhost:3003) by default.

## Usage

1. Open the app in your browser.
2. Upload an audio file.
3. Optionally paste or upload a reference transcript for word error rate comparison.
4. Click **Stream to API**.
5. Review live partial and final transcription output.

## Sample files

A ready-to-use sample lives in the repo's top-level `samples/` directory:

- `samples/LowBackConversation.wav` — ~2 min PT/patient conversation, 16 kHz mono PCM.
- `samples/LowBackConversation.txt` — matching reference transcript.

To try them:

1. Open [http://localhost:3003](http://localhost:3003).
2. Click the upload zone and pick `samples/LowBackConversation.wav`.
3. Under **Live Accuracy Comparison**, click **Load from file** and pick `samples/LowBackConversation.txt` (or paste its contents).
4. Click **Stream to API** — partial transcripts appear as chunks are sent, and WER / accuracy populate once the final transcript arrives.

The browser only accepts formats it can decode via `AudioContext.decodeAudioData` (MP3, WAV, OGG, FLAC, WebM, M4A). For other sources (e.g. `.aifc`), convert first:

```bash
afconvert -f WAVE -d LEI16@16000 -c 1 input.aifc output.wav
# or
ffmpeg -i input.aifc -ac 1 -ar 16000 -c:a pcm_s16le output.wav
```

## Architecture

- `server.js` -- Express server that serves static files and proxies WebSocket traffic to the Fownd Partner API.
- `public/index.html` -- Single-page vanilla HTML/CSS/JS frontend using Tailwind CSS via CDN.
- `public/sample-reference.txt` -- Example reference transcript for WER comparison.
