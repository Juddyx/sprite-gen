import Replicate from "replicate";

export const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN!,
});

export const SPRITE_MODEL = "black-forest-labs/flux-schnell" as const;
