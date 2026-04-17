import express from "express";
import Stripe from "stripe";
import dotenv from "dotenv";

// Em Vercel, o pathing de imports deve ter em atenção o root directory
import { generateWorkoutPlan } from "../src/lib/gemini.js";

dotenv.config();

const app = express();
app.use(express.json());

// Stripe initialization
const stripe = process.env.STRIPE_SECRET_KEY 
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null;

// Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", environment: "vercel" });
});

// IA Workout Generation API
app.post("/api/generate-workout", async (req, res) => {
  try {
    const { weight, height, goal } = req.body;
    const plan = await generateWorkoutPlan({ weight, height, goal });
    res.json({ plan });
  } catch (error) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: "Falha ao gerar o plano de treino. Verifique a chave da API Gemini." });
  }
});

// Stripe Checkout Session
app.post("/api/create-checkout-session", async (req, res) => {
  if (!stripe) {
    return res.status(500).json({ error: "Stripe not configured" });
  }

  const { priceId, userId } = req.body;

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${process.env.APP_URL || 'http://localhost:3000'}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.APP_URL || 'http://localhost:3000'}/plans`,
      metadata: { userId },
    });

    res.json({ id: session.id });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Export specifically for Vercel
export default app;
