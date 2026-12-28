import { Errored, Loading, Show, type ParentProps } from "solid-js";
import "./app.css";
import { Spinner } from "./components/elements/feedback/spinner";
import Shell from "./components/layout/shell";
import { LocalizedProvider } from "./components/provider/app/localized-provider";
import { ThemeProvider } from "./components/provider/app/theme-provider";
import { CollectionsProvider } from "./components/provider/state/collections-provider";
import { Router } from "./router";
import NotFound from "./routes/[...404]";
import { Unavailable } from "./components/elements/feedback/unavailable";
import { NOT_FOUND } from "./server/fetch";
import { TOO_MANY } from "./lib/config/constants";
import { useCurrentRoute } from "./hooks/ui/use-current-route";
import { LEGAL_NAV } from "./lib/config/constants";

const isNotFound = (error: unknown) =>
  error instanceof Error && error.message === NOT_FOUND;

const isTooMany = (error: unknown) =>
  error instanceof Error && error.message === TOO_MANY;

/** The legal texts need no API, they stay readable without the shell. */
function Outage(props: ParentProps) {
  const route = useCurrentRoute();
  return (
    <Show
      when={LEGAL_NAV.some((item) => item.path === route.current())}
      fallback={<Unavailable />}
    >
      <main>{props.children}</main>
    </Show>
  );
}

export default function App() {
  return (
    <Router>
      {(props) => (
        <Loading fallback={<Spinner />}>
          <LocalizedProvider>
            <ThemeProvider>
              {/* The account's own reads fail outside the shell, which needs them. */}
              <Errored fallback={() => <Outage>{props.children}</Outage>}>
                <CollectionsProvider>
                  <Shell>
                    {/* A failed API read shows the not found page for a missing job, else a retry, instead of halting the app. */}
                    <Errored
                      fallback={(error) =>
                        isNotFound(error()) ? (
                          <NotFound />
                        ) : (
                          <Unavailable tooMany={isTooMany(error())} />
                        )
                      }
                    >
                      <Loading fallback={<Spinner />}>{props.children}</Loading>
                    </Errored>
                  </Shell>
                </CollectionsProvider>
              </Errored>
            </ThemeProvider>
          </LocalizedProvider>
        </Loading>
      )}
    </Router>
  );
}
