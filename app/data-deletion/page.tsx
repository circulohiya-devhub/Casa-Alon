import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Delete your data — Casa Alon",
  description: "How to delete the information Casa Alon's chat assistant holds about you.",
};

// Data deletion instructions, required by Meta for the Messenger app (App
// settings > Basic > Data deletion instructions URL). It matches what the
// system keeps: see api/_memory.py for how long conversations are stored.
const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "What we keep, and for how long",
    body: [
      "If you chat with Ask Alon on our website, email us, or message our Facebook Page, the assistant keeps the conversation for a short time so it can follow what you've said: 24 hours for the website chat, and 7 days for email and Messenger. After that it's deleted automatically, with nothing you need to do.",
      "For Messenger, we also keep your Messenger name for up to 7 days, so the assistant can greet you.",
      "If you made a reservation, your name, email address, mobile number and booking details are kept in our reservation system as part of your booking record.",
    ],
  },
  {
    title: "How to ask us to delete your data",
    body: [
      "Email management@casaalonhotel.ph with the subject \"Delete my data\", or call our front desk at +63 917 000 0000. Tell us how you contacted us (website chat, email or Messenger) and the name, email address or Messenger name you used.",
      "We'll delete your conversation and personal details within 30 days and confirm by reply. If you have an upcoming or recent stay, we may need to keep booking and payment records the law requires, and we'll tell you which.",
    ],
  },
  {
    title: "Messenger messages",
    body: [
      "Deleting your data with us doesn't remove the conversation from Messenger itself, which Meta runs. To remove it from your own Messenger, delete the conversation in the Messenger app.",
    ],
  },
];

export default function DataDeletionPage() {
  return (
    <main className="min-h-screen bg-foam px-4 py-16 md:px-8">
      <div className="mx-auto max-w-measure">
        <a href="/" className="text-sm text-tide underline underline-offset-4">
          Back to Casa Alon
        </a>
        <h1 className="wide mt-8 text-balance text-[1.9rem] font-semibold leading-tight tracking-tight text-ink md:text-5xl">Delete your data</h1>
        <p className="mt-4 text-[15px] text-ink/75 md:text-base">
          How to remove what our AI chat assistant holds about you. See also our{" "}
          <a href="/privacy" className="underline underline-offset-4">privacy notice</a>.
        </p>

        <div className="mt-12 space-y-10">
          {SECTIONS.map((section) => (
            <section key={section.title}>
              <h2 className="wide text-xl font-semibold tracking-tight text-ink md:text-2xl">{section.title}</h2>
              <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-ink/85 md:text-base">
                {section.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
