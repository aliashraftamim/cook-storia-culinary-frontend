import { NextRequest, NextResponse } from "next/server";

/**
 * Creates a Stripe PaymentIntent for Premium membership.
 * Server-only secret key; when it is not configured we return an honest
 * 503 instead of crashing at module load / request time.
 */
export async function POST(req: NextRequest) {
  const secretKey =
    process.env.STRIPE_SECRET_KEY || process.env.NEXT_PUBLIC_STRIPE_SECRETE_KEY;

  if (!secretKey) {
    return NextResponse.json(
      { error: "Card payments are not configured yet. No charge has been made." },
      { status: 503 }
    );
  }

  try {
    const { amount } = await req.json();
    const amountInCents = Math.round(Number(amount));

    if (!Number.isFinite(amountInCents) || amountInCents <= 0) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }

    const stripe = require("stripe")(secretKey);
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInCents,
      currency: "usd",
      automatic_payment_methods: { enabled: true },
      metadata: { purpose: "savoria-premium" },
    });

    return NextResponse.json({ clientSecret: paymentIntent.client_secret });
  } catch (err: any) {
    console.error("create-payment-intent failed:", err?.message || err);
    return NextResponse.json(
      { error: "Couldn't start checkout. Please try again later." },
      { status: 500 }
    );
  }
}
