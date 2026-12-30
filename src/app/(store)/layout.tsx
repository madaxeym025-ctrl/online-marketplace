import { AskWidget } from "@/components/ask-widget";
import { Toaster } from "@/components/controls";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <AskWidget />
      <Toaster />
    </div>
  );
}
