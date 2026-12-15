import { Errored, Loading } from "solid-js";
import "./app.css";
import { Spinner } from "./components/elements/feedback/spinner";
import Shell from "./components/layout/shell";
import { LocalizedProvider } from "./components/provider/app/localized-provider";
import { ThemeProvider } from "./components/provider/app/theme-provider";
import { CollectionsProvider } from "./components/provider/state/collections-provider";
import { Router } from "./router";
import NotFound from "./routes/[...404]";

export default function App() {
  return (
    <Router>
      {(props) => (
        <Loading fallback={<Spinner />}>
          <LocalizedProvider>
            <ThemeProvider>
              <CollectionsProvider>
                <Shell>
                  {/* A failed API read (missing job, API down) shows the not found page instead of halting the app. */}
                  <Errored fallback={() => <NotFound />}>
                    <Loading fallback={<Spinner />}>{props.children}</Loading>
                  </Errored>
                </Shell>
              </CollectionsProvider>
            </ThemeProvider>
          </LocalizedProvider>
        </Loading>
      )}
    </Router>
  );
}
