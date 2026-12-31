import { Button } from "@nextui-org/button";
import Link from "next/link";

const AboutUs = () => {
  return (
    <div className="min-h-screen py-12 lg:py-16">
      <div className="mx-auto max-w-4xl px-5 text-center">
        <h1 className="text-4xl lg:text-6xl font-extrabold mb-6">
          Welcome to Savoria
        </h1>
        <p className="text-default-600 max-w-3xl mx-auto mb-12">
          Savoria is the food social network. Share your recipes, post your
          plate, follow home chefs, join cooking societies, and order food
          from the marketplace — cook, share, savor together.
        </p>

        <h2 className="text-3xl font-extrabold mb-4">Our mission</h2>
        <p className="text-default-600 max-w-3xl mx-auto mb-12">
          We want cooking to be accessible, enjoyable, and shared. Whether
          you&apos;re a home cook or a professional chef, Savoria is where
          your passion for food comes alive — from everyday meals to premium
          recipes.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-left">
          <div className="rounded-2xl border border-default-200 bg-content1 p-8 shadow-sm">
            <h2 className="text-2xl font-extrabold mb-4">What you can do</h2>
            <ul className="text-default-600 space-y-3">
              <li>🍽️ Post and explore recipes from chefs everywhere.</li>
              <li>💬 Comment on, rate, upvote, and downvote recipes.</li>
              <li>👥 Follow your favorite chefs and build your feed.</li>
              <li>🏘️ Join societies to cook and chat with your community.</li>
              <li>🛍️ Order food in the marketplace and track your delivery.</li>
              <li>💬 Message other food lovers directly.</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-default-200 bg-content1 p-8 shadow-sm">
            <h2 className="text-2xl font-extrabold mb-4">Savoria Premium</h2>
            <p className="text-default-600 mb-4">
              Premium unlocks the recipes chefs mark as premium-only, and
              shows a Premium badge on your profile.
            </p>
            <Button
              as={Link}
              className="rounded-full bg-sky-500 font-bold text-white"
              href="/user/membership"
            >
              See Premium
            </Button>
          </div>
        </div>

        <div className="mt-14">
          <h2 className="text-3xl font-extrabold mb-4">Join the table</h2>
          <p className="text-default-600 max-w-2xl mx-auto mb-6">
            Create a free account, share your first recipe, and follow chefs
            whose food you love.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button
              as={Link}
              className="rounded-full bg-sky-500 px-6 font-bold text-white"
              href="/register"
            >
              Join our community
            </Button>
            <Button as={Link} className="rounded-full px-6 font-bold" href="/" variant="bordered">
              Explore Savoria
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutUs;
