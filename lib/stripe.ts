import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-06-20",
});

export const PLANS = {
  pro: { name: "Pro", credits: 50, price: process.env.STRIPE_PRICE_PRO! },
  studio_20: { name: "Studio 20", credits: 20, price: process.env.STRIPE_PRICE_STUDIO_20! },
  studio_100: { name: "Studio 100", credits: 100, price: process.env.STRIPE_PRICE_STUDIO_100! },
  studio_500: { name: "Studio 500", credits: 500, price: process.env.STRIPE_PRICE_STUDIO_500! },
};
