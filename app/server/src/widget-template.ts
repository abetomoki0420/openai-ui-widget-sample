import { readFileSync } from "fs";
import { join } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = fileURLToPath(new URL(".", import.meta.url));

export function getWidgetTemplate(): string {
  const componentJsPath = join(
    __dirname,
    "../../web/dist/component.js"
  );

  let componentJs: string;
  try {
    componentJs = readFileSync(componentJsPath, "utf-8");
  } catch (error) {
    throw new Error(
      `Failed to read component.js. Make sure to run 'npm run build:web' first. ${error}`
    );
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Hello Widget</title>
</head>
<body>
  <div id="root"></div>
  <script type="module">
${componentJs}
  </script>
</body>
</html>`;
}

