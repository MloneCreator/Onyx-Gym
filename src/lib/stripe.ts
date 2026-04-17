import { loadStripe } from "@stripe/stripe-js";

const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;

export const getStripe = () => {
  if (!publishableKey) {
    console.warn("Stripe publishable key not found");
    return null;
  }
  return loadStripe(publishableKey);
};
