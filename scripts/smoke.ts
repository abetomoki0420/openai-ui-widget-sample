import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const SERVER_URL = process.env.SERVER_URL || "http://localhost:8787/mcp";

async function smokeTest() {
  console.log(`Connecting to MCP server at ${SERVER_URL}...`);

  const client = new Client({
    name: "smoke-test-client",
    version: "0.1.0",
  });

  const transport = new StreamableHTTPClientTransport(new URL(SERVER_URL));

  try {
    await client.connect(transport);
    console.log("✓ Connected to MCP server\n");

    // Test 1: List tools
    console.log("Test 1: Listing tools...");
    const toolsList = await client.listTools();
    console.log(`✓ Found ${toolsList.tools.length} tool(s):`);
    toolsList.tools.forEach((tool) => {
      console.log(`  - ${tool.name}: ${tool.description}`);
    });
    console.log();

    // Verify hello_widget exists
    const helloWidget = toolsList.tools.find((t) => t.name === "hello_widget");
    if (!helloWidget) {
      throw new Error("hello_widget tool not found");
    }
    console.log("✓ hello_widget tool found\n");

    // Test 2: Call hello_widget tool
    console.log("Test 2: Calling hello_widget tool...");
    const toolResult = await client.callTool({
      name: "hello_widget",
      arguments: { name: "Smoke Test" },
    });

    console.log("✓ Tool call successful");
    console.log("  Content:", toolResult.content[0]?.text);
    console.log("  Structured content:", JSON.stringify(toolResult.structuredContent, null, 2));
    console.log();

    // Test 3: List resources
    console.log("Test 3: Listing resources...");
    const resourcesList = await client.listResources();
    console.log(`✓ Found ${resourcesList.resources.length} resource(s):`);
    resourcesList.resources.forEach((resource) => {
      console.log(`  - ${resource.uri} (${resource.mimeType})`);
    });
    console.log();

    // Test 4: Read widget resource
    console.log("Test 4: Reading widget resource...");
    const resourceResult = await client.readResource({
      uri: "ui://widget/hello.html",
    });

    console.log("✓ Resource read successful");
    console.log(`  MIME type: ${resourceResult.contents[0]?.mimeType}`);
    console.log(`  Content length: ${resourceResult.contents[0]?.text?.length || 0} characters`);
    console.log(`  Contains '<div id=\"root\">': ${resourceResult.contents[0]?.text?.includes('<div id="root">') || false}`);
    console.log();

    console.log("✅ All smoke tests passed!");
  } catch (error) {
    console.error("❌ Smoke test failed:", error);
    process.exit(1);
  } finally {
    await client.close();
  }
}

smokeTest().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});

