import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";
import { FinalCTA } from "@/components/home/FinalCTA";

export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <noscript>
        <style>{`.reveal,.fade-up,.letter-char,.hero-fade{opacity:1!important;transform:none!important}`}</style>
      </noscript>
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <FinalCTA />
      <Footer />
      <WhatsAppFloat />
    </>
  );
}
