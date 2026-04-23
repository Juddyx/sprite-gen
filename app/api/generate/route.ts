import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { replicate } from "@/lib/replicate";
import { hourlyLimit } from "@/lib/ratelimit";
import { captureEvent } from "@/lib/posthog";
import type { Generation } from "@/types/database";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json().catch(() => ({}));
    const prompt: string = (body?.prompt ?? "").trim();
    if (!prompt) return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    if (prompt.length > 300) return NextResponse.json({ error: "Prompt must be 300 characters or fewer" }, { status: 400 });

    const style: string = body?.style ?? "rpg";
    const size: string = body?.size ?? "64";
    const type: string = body?.type ?? "character";

    const styleMap: Record<string, string> = {
      rpg: "RPG game sprite, fantasy pixel art style",
      platformer: "platformer game sprite, side-scrolling pixel art",
      "top-down": "top-down game sprite, isometric-style pixel art",
      "sci-fi": "sci-fi game sprite, futuristic pixel art",
      horror: "horror game sprite, dark pixel art style",
      cute: "cute chibi pixel art, kawaii style",
    };
    const typeMap: Record<string, string> = {
      character: "character sprite, full body, standing pose",
      enemy: "enemy creature sprite, full body",
      item: "item icon sprite, single object",
      weapon: "weapon sprite, single item",
      tile: "tileset tile, seamless texture",
      icon: "UI icon, small symbol",
      building: "building structure sprite",
    };

    const enrichedPrompt = [
      `pixel art, ${typeMap[type] ?? type}`,
      styleMap[style] ?? style,
      `${size}x${size} pixel resolution, clean crisp pixels`,
      `${prompt}`,
      "transparent background, centered, no anti-aliasing, limited color palette, game asset",
    ].join(", ");

    const admin = createAdminClient();

    if (hourlyLimit) {
      const { success } = await hourlyLimit.limit(user.id);
      if (!success) return NextResponse.json({ error: "Hourly limit reached. Try again later." }, { status: 429 });
    }

    const { count: activeCount } = await admin
      .from("generations")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .in("status", ["pending", "processing"]);
    if ((activeCount ?? 0) >= 3) {
      return NextResponse.json({ error: "You have 3 active generations. Wait for one to finish." }, { status: 429 });
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: credited, error: creditErr } = await (admin as any).rpc("use_credit", { uid: user.id });
    if (creditErr || !credited) {
      return NextResponse.json({ error: "Insufficient credits. Upgrade your plan." }, { status: 402 });
    }

    const { data: genRaw, error: genErr } = await admin
      .from("generations")
      .insert({ user_id: user.id, prompt, status: "pending", sprite_size: size, sprite_style: style, sprite_type: type })
      .select()
      .single();

    if (genErr || !genRaw) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (admin as any).rpc("refund_credit", { uid: user.id });
      return NextResponse.json({ error: "Failed to create generation record" }, { status: 500 });
    }

    const generation = genRaw as Generation;

    const refundAndFail = async (msg: string) => {
      await admin.from("generations").update({ status: "failed" }).eq("id", generation.id);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (admin as any).rpc("refund_credit", { uid: user.id });
      console.error("[POST /api/generate]", msg);
    };

    const appUrl = process.env.NEXT_PUBLIC_APP_URL;
    const webhookBase = appUrl?.startsWith("https://")
      ? `${appUrl}/api/replicate/webhook?generationId=${generation.id}`
      : undefined;

    let prediction;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        prediction = await replicate.predictions.create({
          model: "black-forest-labs/flux-schnell",
          input: {
            prompt: enrichedPrompt,
            aspect_ratio: "1:1",
            output_format: "png",
            num_inference_steps: 4,
          },
          ...(webhookBase ? { webhook: webhookBase, webhook_events_filter: ["completed"] } : {}),
        });
        break;
      } catch (err: unknown) {
        const is429 = err instanceof Error && err.message.includes("429");
        if (is429 && attempt < 2) {
          await new Promise((r) => setTimeout(r, 8000));
          continue;
        }
        await refundAndFail(`Sprite generation failed: ${err}`);
        return NextResponse.json({ error: "Failed to start generation. Please try again." }, { status: 500 });
      }
    }

    if (!prediction) {
      await refundAndFail("No prediction created");
      return NextResponse.json({ error: "Failed to start generation." }, { status: 500 });
    }

    await admin
      .from("generations")
      .update({ status: "processing", replicate_id: prediction.id })
      .eq("id", generation.id);

    captureEvent(user.id, "sprite_generation_started", { generation_id: generation.id });

    return NextResponse.json({ id: generation.id, status: "processing", replicate_id: prediction.id });
  } catch (err) {
    console.error("[POST /api/generate]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
