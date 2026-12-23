import { useCollections } from "@/components/provider/state/collections-provider";
import { useSigninHref } from "@/hooks/ui/use-signin-href";
import { useT } from "@/i18n";

/** The sign in link of an empty list, a visitor's entries may be in an account. */
export function useSignInLink() {
  const t = useT();
  const signinHref = useSigninHref();
  const collections = useCollections();
  return () =>
    collections.me()
      ? undefined
      : { href: signinHref(), label: t("COLLECTIONS.SIGN_IN") };
}
