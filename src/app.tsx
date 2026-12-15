import { useLocation } from "@solidjs/router";
import { Errored, Loading, createEffect, type ParentProps } from "solid-js";
import Shell from "./components/shell";
import { CollectionsProvider } from "./lib/collections";
import { ThemeProvider } from "./lib/theme";
import NotFound from "./routes/[...404]";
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
  // The document is rendered once on the server, client navigation updates lang.
  createEffect(locale, (lang) => {
    document.documentElement.lang = lang;
  });
  return <I18nProvider locale={locale()}>{props.children}</I18nProvider>;
}

export default function App() {
  return (
    <Router>
      {(props) => (
        <Loading fallback={spinner()}>
          <Localized>
            <ThemeProvider>
              <CollectionsProvider>
                <Shell>
                  {/* A failed API read (missing job, API down) shows the not found page instead of halting the app. */}
                  <Errored fallback={() => <NotFound />}>
                    <Loading fallback={spinner()}>{props.children}</Loading>
                  </Errored>
                </Shell>
              </CollectionsProvider>
            </ThemeProvider>
          </Localized>
        </Loading>
      )}
    </Router>
  );
}
