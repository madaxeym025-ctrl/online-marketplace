import { ButtonLink, Empty } from "@/components/ui";

export default function NotFound() {
  return <main className="pt-16"><Empty title="Page not found" action={<ButtonLink href="/">Go to Home</ButtonLink>}>Check the address, or start from the home page.</Empty></main>;
}
