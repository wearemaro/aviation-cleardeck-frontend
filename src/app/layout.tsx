import type { Metadata } from "next";
import { GeistSans, GeistMono } from "geist/font";
import "@fontsource-variable/unbounded";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { Shell } from "@/components/Shell";

export const metadata: Metadata = {
  title: "Aviation ClearDeck",
  description: "Klickbarer Dummy der Flugschulverwaltung Aviation ClearDeck",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>
        <StoreProvider>
          <Shell>{children}</Shell>
        </StoreProvider>
      </body>
    </html>
  );
}
