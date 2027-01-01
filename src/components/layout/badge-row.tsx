import { For, Show } from "solid-js";
import { BADGES } from "@/lib/config/badges";
import { badgeRel } from "@/lib/utils/badge";
import { useT } from "@/i18n";

/** The directories that list us, a quiet row passing by under the landing page. */
export function BadgeRow() {
  const t = useT();
  return (
    <Show when={BADGES.length > 0}>
      <section
        aria-label={t("FOOTER.LISTED_ON")}
        class="group mt-10 overflow-hidden border-t pt-6 motion-reduce:overflow-x-auto"
      >
        <div
          class="flex w-max animate-[marquee_var(--badge-time)_linear_infinite] gap-6 pl-4 group-focus-within:paused group-hover:paused motion-reduce:animate-none"
          style={{ "--badge-time": `${BADGES.length * 5}s` }}
        >
          <For each={[false, true]}>
            {(copy) => (
              <ul
                class="flex items-center gap-6"
                aria-hidden={copy ? "true" : undefined}
              >
                <For each={BADGES}>
                  {(badge) => (
                    <li>
                      <a
                        {...badge.data}
                        href={badge.href}
                        target="_blank"
                        rel={badgeRel(badge)}
                        tabindex={copy ? -1 : undefined}
                        class="block text-xs whitespace-nowrap opacity-60 grayscale transition hover:opacity-100 hover:grayscale-0 focus-visible:opacity-100"
                      >
                        <Show when={badge.src} fallback={badge.name}>
                          {(src) => (
                            <img
                              src={src()}
                              alt={copy ? "" : badge.name}
                              width={badge.width}
                              height="24"
                              loading="lazy"
                              decoding="async"
                              class="h-6 w-auto max-w-none"
                            />
                          )}
                        </Show>
                      </a>
                    </li>
                  )}
                </For>
              </ul>
            )}
          </For>
        </div>
      </section>
    </Show>
  );
}
