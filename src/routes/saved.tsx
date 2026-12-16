import ActivityCard from "@/components/elements/collections/activity-card";
import { UserRow } from "@/components/elements/account/user-row";
import { AppPage } from "@/components/layout/app/app-page";
import { useCollections } from "@/components/provider/state/collections-provider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useT } from "@/i18n";
import { SavedList } from "@/components/pages/saved/saved-list";

/** Jobright's Liked page, text tabs, then the saved cards or the empty card. */
export default function Saved() {
  const t = useT();
  const collections = useCollections();
  const saved = () =>
    Object.values(collections.store.saved).toSorted((a, b) =>
      b.saved_at.localeCompare(a.saved_at),
    );
  const open = () => saved().filter((s) => !collections.isApplied(s.job.id));
  return (
    <AppPage
      aside={
        <>
          <UserRow />
          <ActivityCard />
        </>
      }
    >
      <Tabs defaultValue="all" class="flex-1 gap-4">
        <TabsList variant="line" size="text">
          <TabsTrigger value="all">
            {t("SAVED.TAB_ALL", { n: saved().length })}
          </TabsTrigger>
          <TabsTrigger value="open">
            {t("SAVED.TAB_OPEN", { n: open().length })}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="all" class="flex flex-col">
          <SavedList jobs={saved()} />
        </TabsContent>
        <TabsContent value="open" class="flex flex-col">
          <SavedList jobs={open()} />
        </TabsContent>
      </Tabs>
    </AppPage>
  );
}
