import { Hono } from "hono";
import { createRequestHandler } from "react-router";
import { cors } from "hono/cors";

const app = new Hono();

// Enable CORS
app.use(cors());

// In-memory cache for emojis
interface CacheData {
  emojis: any[];
  lastFetch: number;
}
let cache: CacheData = { emojis: [], lastFetch: 0 };
const CACHE_TTL = 3600000; // 1 hour

// Verify Slack request signature
// https://docs.slack.dev/authentication/verifying-requests-from-slack
async function verifySlackSignature(
  body: string,
  timestamp: string,
  signature: string,
  signingSecret: string
): Promise<boolean> {
  // Check if timestamp is within 5 minutes (prevent replay attacks)
  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - parseInt(timestamp)) > 300) {
    return false;
  }

  // Create basestring
  const basestring = `v0:${timestamp}:${body}`;

  // Create signature using HMAC-SHA256
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(signingSecret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const hmac = await crypto.subtle.sign("HMAC", key, encoder.encode(basestring));
  const hexHmac = Array.from(new Uint8Array(hmac))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  const computedSignature = `v0=${hexHmac}`;

  // Compare signatures
  return computedSignature === signature;
}

// Helper to fetch from Slack API
async function fetchEmojisFromSlack(token: string) {
  if (!token) {
    return [];
  }

  try {
    const response = await fetch("https://slack.com/api/admin.emoji.list", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });

    const data = await response.json() as any;
    if (data.ok && data.emoji) {
      const formatted = Object.entries(data.emoji).map(([name, url]) => ({
        name,
        url: typeof url === "string" ? url : "",
        created_at: new Date().toISOString(),
      }));
      return formatted.sort((a, b) => 
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    }
  } catch (error) {
    console.error("Failed to fetch emojis from Slack:", error);
  }

  return [];
}

// API Routes
app.get("/api/emojis", async (c) => {
  const token = c.env?.SLACK_WORKSPACE_TOKEN || "";
  const now = Date.now();

  // Check cache
  if (cache.emojis.length > 0 && now - cache.lastFetch < CACHE_TTL) {
    return c.json({
      success: true,
      emojis: cache.emojis,
      count: cache.emojis.length,
      cached: true,
    });
  }

  // Fetch fresh data
  const emojis = await fetchEmojisFromSlack(token);
  cache.emojis = emojis;
  cache.lastFetch = now;

  return c.json({
    success: true,
    emojis,
    count: emojis.length,
    cached: false,
  });
});

app.get("/api/emojis/recent", async (c) => {
  const token = c.env?.SLACK_WORKSPACE_TOKEN || "";
  const limit = parseInt(c.query("limit") || "12");

  // Check cache first
  if (cache.emojis.length === 0) {
    const emojis = await fetchEmojisFromSlack(token);
    cache.emojis = emojis;
    cache.lastFetch = Date.now();
  }

  const recent = cache.emojis.slice(0, limit);

  return c.json({
    success: true,
    emojis: recent,
    count: recent.length,
  });
});

app.post("/api/emojis/refresh", async (c) => {
  const token = c.env?.SLACK_WORKSPACE_TOKEN || "";

  const emojis = await fetchEmojisFromSlack(token);
  cache.emojis = emojis;
  cache.lastFetch = Date.now();

  return c.json({
    success: true,
    message: "Cache refreshed",
    count: emojis.length,
  });
});

// Slack Events API webhook
app.post("/api/slack/events", async (c) => {
  // Get request headers for signature verification
  const timestamp = c.req.header("x-slack-request-timestamp");
  const signature = c.req.header("x-slack-signature");
  const body = await c.req.text();

  // Verify request authenticity
  if (!timestamp || !signature) {
    return c.json({ error: "Missing signature headers" }, 401);
  }

  const signingSecret = c.env?.SLACK_SIGNING_SECRET;
  if (!signingSecret) {
    console.warn("SLACK_SIGNING_SECRET not configured");
    return c.json({ error: "Webhook not configured" }, 500);
  }

  const isValid = await verifySlackSignature(body, timestamp, signature, signingSecret);
  if (!isValid) {
    return c.json({ error: "Invalid signature" }, 401);
  }

  // Parse request body
  const data = JSON.parse(body) as any;

  // Handle URL verification challenge
  if (data.type === "url_verification") {
    return c.json({ challenge: data.challenge });
  }

  // Handle emoji_changed event
  if (data.type === "event_callback" && data.event?.type === "emoji_changed") {
    const channel = c.env?.SLACK_NOTIFICATION_CHANNEL || "";
    const token = c.env?.SLACK_WORKSPACE_TOKEN || "";
    const event = data.event;

    // Handle different subtypes
    if (event.subtype === "add") {
      const emojiName = event.name;
      if (channel && token) {
        try {
          await fetch("https://slack.com/api/chat.postMessage", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              channel,
              blocks: [
                {
                  type: "section",
                  text: {
                    type: "mrkdwn",
                    text: `🎉 *New Emoji Added!*\n\`${emojiName}\` has been added to your workspace!`,
                  },
                },
              ],
            }),
          });
        } catch (error) {
          console.error("Failed to post notification:", error);
        }
      }
    } else if (event.subtype === "remove") {
      const emojiNames = event.names?.join(", ") || "emoji";
      if (channel && token) {
        try {
          await fetch("https://slack.com/api/chat.postMessage", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              channel,
              blocks: [
                {
                  type: "section",
                  text: {
                    type: "mrkdwn",
                    text: `🗑️ *Emoji Removed*\n\`${emojiNames}\` ${event.names?.length === 1 ? "has" : "have"} been removed from your workspace.`,
                  },
                },
              ],
            }),
          });
        } catch (error) {
          console.error("Failed to post notification:", error);
        }
      }
    } else if (event.subtype === "rename") {
      const oldName = event.old_name;
      const newName = event.new_name;
      if (channel && token) {
        try {
          await fetch("https://slack.com/api/chat.postMessage", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              channel,
              blocks: [
                {
                  type: "section",
                  text: {
                    type: "mrkdwn",
                    text: `✏️ *Emoji Renamed*\n\`${oldName}\` has been renamed to \`${newName}\`.`,
                  },
                },
              ],
            }),
          });
        } catch (error) {
          console.error("Failed to post notification:", error);
        }
      }
    }

    // Refresh cache for any emoji_changed event (handles unknown subtypes too)
    if (token) {
      try {
        const emojis = await fetchEmojisFromSlack(token);
        cache.emojis = emojis;
        cache.lastFetch = Date.now();
      } catch (error) {
        console.error("Failed to refresh emoji cache:", error);
      }
    }
  }

  return c.json({ ok: true });
});

app.get("/health", (c) => {
  return c.json({ status: "ok" });
});

// React Router handler (must be last)
app.get("*", (c) => {
  const requestHandler = createRequestHandler(
    () => import("virtual:react-router/server-build"),
    import.meta.env.MODE,
  );

  return requestHandler(c.req.raw, {
    cloudflare: { env: c.env, ctx: c.executionCtx },
  });
});

export default app;
