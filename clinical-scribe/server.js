const express = require("express");
const path = require("path");
const { createServer } = require("http");
const { WebSocketServer, WebSocket } = require("ws");

const app = express();
const PORT = process.env.PORT || 3001;
const API_BASE = process.env.FOWND_API_URL || "https://api.staging-notation.fownd.care";
const API_KEY = process.env.FOWND_API_KEY;

if (!API_KEY) {
  console.error("ERROR: FOWND_API_KEY environment variable is required.");
  console.error("Usage: FOWND_API_KEY=your_key npm start");
  process.exit(1);
}

app.use(express.json({ limit: "10mb" }));
app.use(express.static(path.join(__dirname, "public")));

// Proxy: Create summary job (returns immediately with summary_id)
app.post("/api/summaries", async (req, res) => {
  try {
    const body = { ...req.body, document_type: req.body.document_type || "initial_evaluation" };
    const createRes = await fetch(`${API_BASE}/partner/v1/summaries`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": API_KEY,
      },
      body: JSON.stringify(body),
    });

    if (!createRes.ok) {
      const errData = await createRes.text();
      return res.status(createRes.status).send(errData);
    }

    const job = await createRes.json();
    res.json(job);
  } catch (err) {
    console.error("Summaries create error:", err);
    res.status(502).json({ error: "Failed to reach Fownd API", details: err.message });
  }
});

// Proxy: Get summary status (client polls this endpoint)
app.get("/api/summaries/:id", async (req, res) => {
  try {
    const pollRes = await fetch(`${API_BASE}/partner/v1/summaries/${req.params.id}`, {
      headers: { "X-API-Key": API_KEY },
    });

    if (!pollRes.ok) {
      const errData = await pollRes.text();
      return res.status(pollRes.status).send(errData);
    }

    const data = await pollRes.json();
    res.json(data);
  } catch (err) {
    console.error("Summaries status error:", err);
    res.status(502).json({ error: "Failed to reach Fownd API", details: err.message });
  }
});

// Proxy: Run assessment
app.post("/api/assessments", async (req, res) => {
  try {
    const body = {
      ...req.body,
      document_type: req.body.document_type || "initial_evaluation",
      body_part: req.body.body_part || "knee",
    };
    const response = await fetch(`${API_BASE}/partner/v1/assessments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": API_KEY,
      },
      body: JSON.stringify(body),
    });

    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const data = await response.json();
      res.status(response.status).json(data);
    } else {
      const text = await response.text();
      res.status(response.status).send(text);
    }
  } catch (err) {
    console.error("Assessments proxy error:", err);
    res.status(502).json({ error: "Failed to reach Fownd API", details: err.message });
  }
});

const server = createServer(app);

// WebSocket proxy — client connects to our server, we forward to Fownd API
const wss = new WebSocketServer({ server, path: "/ws/transcribe" });

wss.on("connection", (clientWs) => {
  const wsUrl = API_BASE.replace(/^http/, "ws") + `/partner/v1/transcribe/ws?api_key=${encodeURIComponent(API_KEY)}`;
  const upstream = new WebSocket(wsUrl);

  upstream.on("open", () => {
    clientWs.send(JSON.stringify({ status: "connected" }));
  });

  upstream.on("message", (data, isBinary) => {
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(data, { binary: isBinary });
    }
  });

  upstream.on("error", (err) => {
    console.error("Upstream WS error:", err.message);
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify({ error: "Upstream connection failed" }));
    }
  });

  upstream.on("close", () => {
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.close();
    }
  });

  // Forward audio from client to upstream (preserve text vs binary frame type)
  clientWs.on("message", (data, isBinary) => {
    if (upstream.readyState === WebSocket.OPEN) {
      upstream.send(data, { binary: isBinary });
    }
  });

  clientWs.on("close", () => {
    if (upstream.readyState === WebSocket.OPEN) {
      upstream.close();
    }
  });
});

server.listen(PORT, () => {
  console.log(`Clinical Scribe running at http://localhost:${PORT}`);
});
