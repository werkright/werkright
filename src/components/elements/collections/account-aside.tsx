import { UserRow } from "@/components/elements/account/user-row";
import ActivityCard from "@/components/elements/collections/activity-card";
import { UsageCard } from "./usage-card";

/** The right column of a signed in user, guests have none. */
export function AccountAside() {
  return (
    <>
      <UserRow />
      <ActivityCard />
      <UsageCard />
    </>
  );
}
