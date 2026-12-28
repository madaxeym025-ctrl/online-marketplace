import { ChevronDown } from "lucide-react";
import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { cx, panel, wrap } from "@/components/ui";

export const metadata: Metadata = { title: "Contact" };

const FAQ = [
  ["Do I have to choose between retail and wholesale?", "No. The quantity decides the price. Order below the minimum and you pay retail, and reach the minimum and the wholesale tier applies. The switch in the header only changes which price you see first."],
  ["Can I mix products to reach a minimum order?", "No. Each product has its own minimum order quantity, or MOQ, because each branch packs and prices it separately."],
  ["Can one order hold retail and wholesale items?", "Yes. You pay once. Retail items ship as a parcel and wholesale items ship by freight."],
  ["What if I need more than is in stock?", "Request a quote from the product page with your quantity and target price."],
];

export default function ContactPage() {
  return (
    <div className={cx(wrap, "grid items-start gap-12 py-8 min-[640px]:py-12 min-[900px]:grid-cols-2")}>
      <section className="flex min-w-0 flex-col gap-6">
        <div><h1 className="text-display-h1">Contact</h1><p className="mt-2 text-text-secondary">Send a message and we will pass it to the right team.</p></div>
        <ContactForm />
      </section>
      <section className="flex min-w-0 flex-col gap-4 min-[900px]:pt-2">
        <h2 className="text-section-h2">Common questions</h2>
        <div className={cx(panel, "divide-y divide-border")}>
          {FAQ.map(([question, answer], i) => (
            <details key={question} open={i === 0} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-card-title-h3 focus-visible:-outline-offset-2">{question}<ChevronDown size={16} className="shrink-0 group-open:rotate-180" aria-hidden /></summary>
              <p className="px-6 pb-6 text-text-secondary">{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
