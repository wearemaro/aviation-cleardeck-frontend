import { PublicFooter, PublicHeader, PublicToast } from "@/components/public/PublicChrome";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-paper">
      <PublicHeader />
      {children}
      <PublicFooter />
      <PublicToast />
    </div>
  );
}
