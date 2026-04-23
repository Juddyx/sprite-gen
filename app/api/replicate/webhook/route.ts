import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { uploadToR2 } from "@/lib/r2";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const generationId = searchParams.get("generationId");
    if (!generationId) return NextResponse.json({ error: "Missing generationId" }, { status: 400 });

    const body = await request.json();
    const { status, output } = body;

    const admin = createAdminClient();

    if (status === "failed" || status === "canceled") {
      const { data: gen } = await admin.from("generations").select("user_id").eq("id", generationId).single();
      await admin.from("generations").update({ status: "failed" }).eq("id", generationId);
      if (gen?.user_id) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await (admin as any).rpc("refund_credit", { uid: gen.user_id });
      }
      return NextResponse.json({ ok: true });
    }

    if (status !== "succeeded" || !output) {
      return NextResponse.json({ ok: true });
    }

    // flux-schnell returns an array of FileOutput
    const raw = Array.isArray(output) ? output[0] : output;
    let imageUrl: string = typeof raw === "string" ? raw : String(raw);

    // Download from Replicate and re-upload to R2 for permanence
    try {
      const { data: gen } = await admin.from("generations").select("user_id").eq("id", generationId).single();
      if (imageUrl.startsWith("http")) {
        const imgRes = await fetch(imageUrl);
        if (imgRes.ok) {
          const buffer = Buffer.from(await imgRes.arrayBuffer());
          const key = `sprites/${gen?.user_id ?? "unknown"}/${generationId}.png`;
          imageUrl = await uploadToR2(key, buffer, "image/png");
        }
      }
    } catch (err) {
      console.error("[webhook] R2 upload failed, using Replicate URL:", err);
    }

    await admin
      .from("generations")
      .update({ status: "completed", image_url: imageUrl })
      .eq("id", generationId);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[POST /api/replicate/webhook]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
