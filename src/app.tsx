import { Errored, Loading } from "solid-js";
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

const isNotFound = (error: unknown) =>
  error instanceof Error && error.message === NOT_FOUND;

export default function App() {
  return (
    <Router>
      {(props) => (
        <Loading fallback={<Spinner />}>
          <LocalizedProvider>
            <ThemeProvider>
              {/* The account's own reads fail outside the shell, which needs them. */}
              <Errored fallback={() => <Unavailable />}>
                <CollectionsProvider>
                  <Shell>
                    {/* A failed API read shows the not found page for a missing job, else a retry, instead of halting the app. */}
                    <Errored
                      fallback={(error) =>
                        isNotFound(error()) ? <NotFound /> : <Unavailable />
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
