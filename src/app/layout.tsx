import type { Metadata } from "next";
import { GeistSans, GeistMono } from "geist/font";
import "@fontsource-variable/unbounded";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import { StoreProvider } from "@/lib/store";

export const metadata: Metadata = {
  title: "Aviation ClearDeck – Rundflüge buchen",
  description: "Rundflüge bei Flugschulen in ganz Deutschland finden, buchen und verschenken. Klickbarer Dummy.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
