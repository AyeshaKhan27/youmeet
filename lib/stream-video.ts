import "server-only";

import { StreamClient } from "@stream-io/node-sdk";

export function getStreamVideoClient() {
  const apiKey = process.env.NEXT_PUBLIC_STREAM_VIDEO_API_KEY;
  const secretKey = process.env.STREAM_VIDEO_SECRET_KEY;

  if (!apiKey || !secretKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_STREAM_VIDEO_API_KEY or STREAM_VIDEO_SECRET_KEY in environment variables.",
    );
  }

  return new StreamClient(apiKey, secretKey);
}
