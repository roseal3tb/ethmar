import { createFileRoute } from "@tanstack/react-router";

// The month page itself lives in the parent route (featured.$period.tsx); no certificate is open.
export const Route = createFileRoute("/featured/$period/")({
  component: () => null,
});
