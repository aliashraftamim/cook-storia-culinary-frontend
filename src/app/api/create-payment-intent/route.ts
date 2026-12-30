// "use server";

import { error } from "console";

import { NextRequest, NextResponse } from "next/server";

// Server-only secret key. The NEXT_PUBLIC_ fallback exists only until the
// variable is renamed to STRIPE_SECRET_KEY in Vercel; NEXT_PUBLIC_ values
// can be exposed to the browser, so never add new secrets with that prefix.
const stripe = require("stripe")(
  process.env.STRIPE_SECRET_KEY || process.env.NEXT_PUBLIC_STRIPE_SECRETE_KEY
);

export async function POST(req: NextRequest) {
  try {
    const { amount } = await req.json();

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount,
      currency: "usd",
      automatic_payment_methods: {
        enabled: true,
      },
    });

    const res = NextResponse.json({
      clientSecret: paymentIntent.client_secret,
    });

    return res;
  } catch (err: any) {
    return NextResponse.json(
      { error: `Internal Server Error ${error}` },
      { status: 500 },
    );
  }
}
