import express from "express";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";
import { getWidgetTemplate } from "./widget-template.js";

const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 8787;

const server = new McpServer({
  name: "hello-widget-server",
  version: "0.1.0",
});

// Register the widget HTML template as a resource
server.registerResource(
  "hello-widget",
  "ui://widget/hello.html",
  {
    title: "Hello Widget Template",
    description: "HTML template for the hello widget",
    mimeType: "text/html+skybridge",
  },
  async () => {
    const html = getWidgetTemplate();
    return {
      contents: [
        {
          uri: "ui://widget/hello.html",
          mimeType: "text/html+skybridge",
          text: html,
        },
      ],
    };
  }
);

// Register the hello_widget tool
server.registerTool(
  "hello_widget",
  {
    title: "Hello Widget",
    description: "Displays a simple hello widget with a message and server time",
    inputSchema: {
      name: z.string().optional().describe("Optional name to greet"),
    },
    outputSchema: {
      message: z.string(),
      serverTime: z.string(),
    },
    _meta: {
      "openai/outputTemplate": "ui://widget/hello.html",
      "openai/widgetAccessible": true,
      "openai/toolInvocation/invoking": "Loading…",
      "openai/toolInvocation/invoked": "Ready",
    },
  },
  async ({ name }) => {
    const message = name ? `Hello, ${name}!` : "Hello!";
    const serverTime = new Date().toISOString();

    return {
      structuredContent: {
        message,
        serverTime,
      },
      content: [
        {
          type: "text",
          text: `Rendered hello widget${name ? ` for ${name}` : ""}`,
        },
      ],
      _meta: {},
    };
  }
);

// Setup Express server
const app = express();
app.use(express.json());

app.post("/mcp", async (req, res) => {
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });

  res.on("close", () => transport.close());

  try {
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (error) {
    console.error("Error handling MCP request:", error);
    if (!res.headersSent) {
      res.status(500).json({ error: "Internal server error" });
    }
  }
});

app.listen(PORT, () => {
  console.log(`MCP Server running on http://localhost:${PORT}/mcp`);
});

