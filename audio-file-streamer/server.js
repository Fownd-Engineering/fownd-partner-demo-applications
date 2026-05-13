const express = require("express");
const path = require("path");
const { createServer } = require("http");
const { WebSocketServer, WebSocket } = require("ws");

const app = express();
const PORT = process.env.PORT || 3003;
const API_BASE = process.env.FOWND_API_URL || "https://api.staging-notation.fownd.care";
const API_KEY = process.env.FOWND_API_KEY;

if (!API_KEY) {
  console.error("ERROR: FOWND_API_KEY environment variable is required.");
  console.error("Usage: FOWND_API_KEY=your_key npm start");
  process.exit(1);
}

app.use(express.static(path.join(__dirname, "public")));

const server = createServer(app);

// WebSocket proxy -- client connects to our server, we forward to Fownd API
const wss = new WebSocketServer({ server, path: "/ws/transcribe" });

wss.on("connection", (clientWs) => {
  const wsUrl = API_BASE.replace(/^http/, "ws") + `/partner/v1/transcribe/ws?api_key=${encodeURIComponent(API_KEY)}`;
  console.log("Client connected, opening upstream WS to:", wsUrl.replace(/api_key=[^&]+/, "api_key=***"));

  const upstream = new WebSocket(wsUrl);

  upstream.on("open", () => {
    console.log("Upstream WS connected");
    clientWs.send(JSON.stringify({ status: "connected" }));
  });

  upstream.on("message", (data, isBinary) => {
    if (!isBinary) {
      console.log("Upstream message:", data.toString().substring(0, 200));
    }
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(data, { binary: isBinary });
    }
  });

  upstream.on("error", (err) => {
    console.error("Upstream WS error:", err.message);
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify({ error: "Upstream connection failed: " + err.message }));
    }
  });

  upstream.on("close", (code, reason) => {
    console.log(`Upstream WS closed: code=${code}, reason=${reason.toString()}`);
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.close();
    }
  });

  let msgCount = 0;
  let startForwarded = false;
  const queuedAudio = [];

  function forwardToUpstream(data, isBinary, callback) {
    if (upstream.readyState !== WebSocket.OPEN) {
      return false;
    }

    // Browser text frames arrive as Buffers in `ws`; send them upstream as text.
    const payload = isBinary ? data : data.toString();
    upstream.send(payload, { binary: isBinary }, callback);
    return true;
  }

  function drainQueuedAudio() {
    while (startForwarded && queuedAudio.length > 0 && upstream.readyState === WebSocket.OPEN) {
      forwardToUpstream(queuedAudio.shift(), true);
    }
  }

  clientWs.on("message", (data, isBinary) => {
    msgCount++;
    if (msgCount <= 3 || msgCount % 100 === 0) {
      console.log(`Client msg #${msgCount}: binary=${isBinary}, size=${data.length}`);
    }

    if (isBinary && !startForwarded) {
      queuedAudio.push(data);
      return;
    }

    if (!isBinary) {
      const forwarded = forwardToUpstream(data, false, (err) => {
        if (err) {
          console.error("Failed to forward start message:", err.message);
          return;
        }
        startForwarded = true;
        drainQueuedAudio();
      });
      if (!forwarded && msgCount <= 3) {
        console.warn(`Upstream not open (state=${upstream.readyState}), dropping client msg #${msgCount}`);
      }
      return;
    }

    if (!forwardToUpstream(data, true) && msgCount <= 3) {
      console.warn(`Upstream not open (state=${upstream.readyState}), dropping client msg #${msgCount}`);
    }
  });

  clientWs.on("close", (code, reason) => {
    console.log(`Client WS closed: code=${code}, reason=${reason.toString()}, total msgs=${msgCount}`);
    if (upstream.readyState === WebSocket.OPEN) {
      upstream.close();
    }
  });
});

server.listen(PORT, () => {
  console.log(`Audio File Streamer running at http://localhost:${PORT}`);
});
