import { ButtonLink, Empty } from "@/components/ui";

export default function NotFound() {
  return <Empty title="This product is not for sale" action={<ButtonLink href="/products">Browse products</ButtonLink>}>It was removed, or its branch is not active.</Empty>;
}
