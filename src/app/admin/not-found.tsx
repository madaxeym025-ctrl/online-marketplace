import { ButtonLink, Empty } from "@/components/ui";

export default function NotFound() {
  return <Empty title="Not found" action={<ButtonLink href="/admin">Back to the dashboard</ButtonLink>}>It does not exist, or your account cannot open it.</Empty>;
}
