import { PostHog } from "posthog-node";

let _client: PostHog | null = null;
function getClient() {
  if (!_client && process.env.NEXT_PUBLIC_POSTHOG_KEY) {
    _client = new PostHog(process.env.NEXT_PUBLIC_POSTHOG_KEY, {
      host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
      flushAt: 1,
      flushInterval: 0,
    });
  }
  return _client;
}

export function captureEvent(userId: string, event: string, properties?: Record<string, unknown>) {
  const client = getClient();
  if (!client) return;
  client.capture({ distinctId: userId, event, properties });
}
