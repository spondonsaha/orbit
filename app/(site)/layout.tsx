import { ConsentManager } from "@/components/seo/ConsentManager";
import { ChatButtons } from "@/components/sections/ChatButtons";
import { Footer } from "@/components/sections/Footer";
import { Navbar } from "@/components/sections/Navbar";

export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <Navbar />
      <main id="main-content">{children}</main>
      <Footer />
      <ChatButtons />
      <ConsentManager />
    </>
  );
}
