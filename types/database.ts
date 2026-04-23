export type Generation = {
  id: string;
  user_id: string;
  prompt: string;
  status: "pending" | "processing" | "completed" | "failed";
  image_url: string | null;
  replicate_id: string | null;
  sprite_size: string | null;
  sprite_style: string | null;
  sprite_type: string | null;
  created_at: string;
  updated_at: string;
};

export type Profile = {
  id: string;
  credits: number;
  plan: "free" | "pro" | "studio";
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  created_at: string;
};
