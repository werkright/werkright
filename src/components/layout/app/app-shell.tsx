import type { ParentProps } from "solid-js";
import { MobileNav } from "@/components/layout/nav/mobile-nav";
import { Sidebar } from "@/components/layout/sidebar/sidebar";
import { AppHeader } from "./app-header";
import { SaveFailed } from "./save-failed";

/** Jobright's logged in shell, sidebar or icon rail, 64px header, then the page. */
export function AppShell(props: ParentProps) {
  return (
    <div class="flex min-h-screen">
      <Sidebar />
      <div class="flex min-w-0 flex-1 flex-col">
        <AppHeader />
        <main
          id="main"
          tabindex="-1"
          class="flex flex-1 scroll-mt-16 flex-col pb-16 outline-none md:pb-0"
        >
          {props.children}
        </main>
      </div>
      <MobileNav />
      <SaveFailed />
    </div>
  );
}
