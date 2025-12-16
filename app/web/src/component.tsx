import { createRoot } from "react-dom/client";
import { useState } from "react";
import { useToolOutput } from "./openai";

interface ToolOutput {
  message?: string;
  serverTime?: string;
}

function App() {
  const toolOutput = useToolOutput<ToolOutput>();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const message = toolOutput?.message ?? "No message received";
  const serverTime = toolOutput?.serverTime ?? "N/A";

  const handleRefresh = async () => {
    if (!window.openai?.callTool) {
      console.warn("window.openai.callTool is not available");
      return;
    }

    setIsRefreshing(true);
    try {
      const result = await window.openai.callTool("hello_widget", {});
      console.log("Tool call result:", result);
      // The UI will automatically update via useToolOutput when window.openai.toolOutput changes
    } catch (error) {
      console.error("Failed to call tool:", error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleClose = () => {
    if (window.openai?.requestClose) {
      window.openai.requestClose();
    }
  };

  return (
    <div
      style={{
        padding: "20px",
        fontFamily: "system-ui, -apple-system, sans-serif",
        maxWidth: "100%",
      }}
    >
      <h2 style={{ marginTop: 0, marginBottom: "16px" }}>Hello Widget</h2>
      <div style={{ marginBottom: "16px" }}>
        <p>
          <strong>Message:</strong> {message}
        </p>
        <p>
          <strong>Server Time:</strong> {serverTime}
        </p>
      </div>
      <div style={{ display: "flex", gap: "8px" }}>
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          style={{
            padding: "8px 16px",
            borderRadius: "6px",
            border: "none",
            backgroundColor: "#111bf5",
            color: "white",
            cursor: isRefreshing ? "not-allowed" : "pointer",
            opacity: isRefreshing ? 0.6 : 1,
          }}
        >
          {isRefreshing ? "Refreshing..." : "Refresh"}
        </button>
        {window.openai?.requestClose && (
          <button
            onClick={handleClose}
            style={{
              padding: "8px 16px",
              borderRadius: "6px",
              border: "1px solid #ccc",
              backgroundColor: "transparent",
              cursor: "pointer",
            }}
          >
            Close
          </button>
        )}
      </div>
    </div>
  );
}

const rootElement = document.getElementById("root");
if (rootElement) {
  createRoot(rootElement).render(<App />);
} else {
  console.error("Root element not found");
}

