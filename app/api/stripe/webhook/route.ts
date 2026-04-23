import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import type Stripe from "stripe";

const CREDIT_GRANTS: Record<string, number> = {
  [process.env.STRIPE_PRICE_PRO ?? ""]: 50,
  [process.env.STRIPE_PRICE_STUDIO_20 ?? ""]: 20,
  [process.env.STRIPE_PRICE_STUDIO_100 ?? ""]: 100,
  [process.env.STRIPE_PRICE_STUDIO_500 ?? ""]: 500,
};

export async function POST(request: Request) {
  const body = await request.text();
  const sig = request.headers.get("stripe-signature");
  if (!sig) return NextResponse.json({ error: "No signature" }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const admin = createAdminClient();

  if (event.type === "invoice.payment_succeeded") {
    const invoice = event.data.object as Stripe.Invoice;
    const customerId = invoice.customer as string;
    const priceId = (invoice.lines.data[0]?.price?.id) ?? "";
    const credits = CREDIT_GRANTS[priceId] ?? 0;
    if (credits > 0) {
      const { data: profile } = await admin.from("profiles").select("id").eq("stripe_customer_id", customerId).single();
      if (profile?.id) {
        await admin.from("profiles").update({ credits, plan: "pro" }).eq("id", profile.id);
      }
    }
  }

  if (event.type === "customer.subscription.deleted") {
    const sub = event.data.object as Stripe.Subscription;
    const customerId = sub.customer as string;
    const { data: profile } = await admin.from("profiles").select("id").eq("stripe_customer_id", customerId).single();
    if (profile?.id) {
      await admin.from("profiles").update({ plan: "free", stripe_subscription_id: null }).eq("id", profile.id);
    }
  }

  return NextResponse.json({ received: true });
}
