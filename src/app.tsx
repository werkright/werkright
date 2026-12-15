import { useLocation } from "@solidjs/router";
import { Loading, type ParentProps } from "solid-js";
import Shell from "./components/shell";
import { I18nProvider, isLocale } from "./i18n";
import { Router } from "./router";
import "./app.css";

const spinner = () => (
  <div class="mx-auto my-24 size-8 animate-spin rounded-full border-2 border-border border-t-foreground" />
);

/** The locale is the first path segment, so server and browser always agree on it. */
function Localized(props: ParentProps) {
  const location = useLocation();
  const locale = () => {
    const first = location.pathname.split("/")[1];
    return isLocale(first) ? first : "en";
  };
  return <I18nProvider locale={locale()}>{props.children}</I18nProvider>;
}

export default function App() {
  return (
    <Router>
      {(props) => (
        <Loading fallback={spinner()}>
          <Localized>
            <Shell>
              <Loading fallback={spinner()}>{props.children}</Loading>
            </Shell>
          </Localized>
        </Loading>
      )}
    </Router>
  );
}
