import { DeclarationForm } from "@/components/pages/legal/declaration-form";
import { DeclarationKind } from "@/openapi";

export default function Cancel() {
  return <DeclarationForm kind={DeclarationKind.cancel} />;
}
