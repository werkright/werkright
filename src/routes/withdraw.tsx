import { DeclarationForm } from "@/components/pages/legal/declaration-form";
import { DeclarationKind } from "@/openapi";

export default function Withdraw() {
  return <DeclarationForm kind={DeclarationKind.withdraw} />;
}
