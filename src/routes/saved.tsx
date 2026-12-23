import { useNavigate } from "@solidjs/router";
import ActivityCard from "@/components/elements/collections/activity-card";
import { UserRow } from "@/components/elements/account/user-row";
import { AppPage } from "@/components/layout/app/app-page";
import { useCollections } from "@/components/provider/state/collections-provider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useT } from "@/i18n";
import { searches, useHref, useRouteSearch } from "@/i18n/routing";
import { SAVED_TAB_VALUES } from "@/lib/config/constants";
import { SavedList } from "@/components/pages/saved/saved-list";
import { SavedSearches } from "@/components/pages/saved/saved-searches";

/** Jobright's Liked page, text tabs, then the saved cards or the empty card. */
export default function Saved() {
  const t = useT();
  const href = useHref();
  const navigate = useNavigate();
  const search = useRouteSearch(searches["/saved"]);
  const collections = useCollections();
  const saved = () =>
    Object.values(collections.store.saved).toSorted((a, b) =>
      b.saved_at.localeCompare(a.saved_at),
    );
  const open = () => saved().filter((s) => !collections.isApplied(s.job));
  const savedSearches = () =>
    Object.values(collections.store.searches).toSorted((a, b) =>
      b.created_at.localeCompare(a.created_at),
    );
  return (
    <AppPage
      aside={
        <>
          <UserRow />
          <ActivityCard />
        </>
      }
    >
      <Tabs
        value={search().tab}
        onValueChange={(value) =>
          navigate(
            href("/saved", undefined, {
              tab: SAVED_TAB_VALUES.find((tab) => tab === value),
            }),
            { replace: true, scroll: false },
          )
        }
        class="flex-1 gap-4"
      >
        <TabsList variant="line" size="text">
          <TabsTrigger value="all">
            {t("SAVED.TAB_ALL", { n: saved().length })}
          </TabsTrigger>
          <TabsTrigger value="open">
            {t("SAVED.TAB_OPEN", { n: open().length })}
          </TabsTrigger>
          <TabsTrigger value="searches">
            {t("SAVED.TAB_SEARCHES", { n: savedSearches().length })}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="all" class="flex flex-col">
          <SavedList jobs={saved()} />
        </TabsContent>
        <TabsContent value="open" class="flex flex-col">
          <SavedList jobs={open()} applied={saved().length > 0} />
        </TabsContent>
        <TabsContent value="searches" class="flex flex-col">
          <SavedSearches searches={savedSearches()} />
        </TabsContent>
      </Tabs>
    </AppPage>
  );
}
