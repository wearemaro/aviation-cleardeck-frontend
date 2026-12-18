import Link from "next/link";

export function NotFound({ text }: { text: string }) {
  return (
    <main className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="font-display text-2xl font-medium text-ink">Nicht gefunden</h1>
      <p className="mt-2 text-mute">{text}</p>
      <Link href="/" className="mt-6 inline-block text-sm font-medium text-accent">Zu allen Rundflügen</Link>
    </main>
  );
}
