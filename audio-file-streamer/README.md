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

## Architecture

- `server.js` -- Express server that serves static files and proxies WebSocket traffic to the Fownd Partner API.
- `public/index.html` -- Single-page vanilla HTML/CSS/JS frontend using Tailwind CSS via CDN.
- `public/sample-reference.txt` -- Example reference transcript for WER comparison.
