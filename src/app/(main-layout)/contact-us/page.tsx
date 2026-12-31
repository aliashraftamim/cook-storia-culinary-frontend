"use client";

import { Button } from "@nextui-org/button";
import { Input, Textarea } from "@nextui-org/input";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { IoChatbubbleOutline, IoCopyOutline, IoMailOutline, IoPeopleOutline } from "react-icons/io5";
import { toast } from "sonner";

/**
 * Honest contact page: Savoria has no published support email/phone yet,
 * so we don't invent any. The form opens the visitor's own email app
 * with a prefilled draft (they choose the recipient), or copies the
 * message — it never fakes a "message sent" success.
 */
const ContactUs = () => {
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const composed = () =>
    `Name: ${formData.name}\nEmail: ${formData.email}\n\n${formData.message}`;

  const isValid = () =>
    formData.name.trim() &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim()) &&
    formData.message.trim();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isValid()) {
      toast.error("Please add your name, a valid email, and a message.");
      return;
    }
    const subject = encodeURIComponent("Message for the Savoria team");
    const body = encodeURIComponent(composed());
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
    toast.info(
      "Your email app should open with a draft — add the recipient and send it from there."
    );
  };

  const copyMessage = async () => {
    if (!isValid()) {
      toast.error("Please add your name, a valid email, and a message.");
      return;
    }
    try {
      await navigator.clipboard.writeText(composed());
      toast.success("Message copied — paste it wherever you reach us.");
    } catch {
      toast.error("Couldn't copy. Please select and copy your message manually.");
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 lg:py-12">
      <h1 className="text-3xl lg:text-4xl font-extrabold">Contact us</h1>
      <p className="mt-2 text-default-500">
        Questions, feedback, or a problem with your account? The fastest way
        to reach people on Savoria is right inside the app.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link
          href="/discus"
          className="flex items-start gap-3 rounded-2xl border border-default-200 bg-content1 p-5 hover:bg-default-50 transition"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-500/10 text-sky-500">
            <IoChatbubbleOutline size={20} />
          </span>
          <span>
            <span className="block font-bold">Messages</span>
            <span className="block text-sm text-default-500">
              Chat with chefs and other food lovers.
            </span>
          </span>
        </Link>
        <Link
          href="/society"
          className="flex items-start gap-3 rounded-2xl border border-default-200 bg-content1 p-5 hover:bg-default-50 transition"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-500/10 text-sky-500">
            <IoPeopleOutline size={20} />
          </span>
          <span>
            <span className="block font-bold">Societies</span>
            <span className="block text-sm text-default-500">
              Ask the community in a cooking society.
            </span>
          </span>
        </Link>
      </div>

      <form
        className="mt-6 rounded-2xl border border-default-200 bg-content1 p-6 sm:p-8"
        onSubmit={handleSubmit}
      >
        <h2 className="flex items-center gap-2 text-xl font-extrabold">
          <IoMailOutline className="text-sky-500" /> Write to us
        </h2>
        <p className="mt-1 text-sm text-default-500">
          We don&apos;t publish a support inbox yet, so this form opens your
          own email app with your message prefilled — nothing is sent until
          you send it.
        </p>

        <div className="mt-5 space-y-4">
          <Input
            isRequired
            label="Name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
          />
          <Input
            isRequired
            label="Your email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
          />
          <Textarea
            isRequired
            label="Message"
            minRows={5}
            name="message"
            value={formData.message}
            onChange={handleChange}
          />
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button className="flex-1 bg-sky-500 font-bold text-white" type="submit">
              Open email draft
            </Button>
            <Button
              className="flex-1 font-bold"
              startContent={<IoCopyOutline />}
              type="button"
              variant="bordered"
              onClick={copyMessage}
            >
              Copy message
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ContactUs;
