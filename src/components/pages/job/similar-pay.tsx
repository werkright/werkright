import { Show, createMemo } from "solid-js";
import { useLocale, useT } from "../../../i18n";
import { getSalaries } from "../../../lib/api/queries";
import { money } from "../../../lib/utils/format";
import type { JobDetail } from "../../../openapi/model";

const card = "rounded-2xl bg-card ring-1 ring-foreground/10";

export function SimilarPay(props: { job: JobDetail }) {
  const t = useT();
  const locale = useLocale();
  const words = () =>
    props.job.title
      .toLowerCase()
      .split(/[^\p{L}\p{N}]+/u)
      .filter((word) => word.length > 2)
      .slice(0, 2)
      .join(" ");
  const salaries = createMemo(() =>
    getSalaries(
      words(),
      props.job.countries[0] ?? "",
      props.job.pay?.currency ?? "EUR",
    ),
  );
  return (
    <Show when={salaries().count >= 5 && salaries().median}>
      {(median) => (
        <section class={[card, "flex flex-col gap-1 p-4 text-sm"]}>
          <h2 class="font-semibold">{t("SALARIES.SIMILAR")}</h2>
          <p class="text-2xl font-bold">
            {money(median(), salaries().currency, locale())}
            <span class="ml-1 text-sm font-normal text-muted-foreground">
              {t("SALARIES.PER_YEAR")}
            </span>
          </p>
          <p class="text-xs text-muted-foreground">
            {t("SALARIES.SIMILAR_TEXT", { n: salaries().count })}
          </p>
        </section>
      )}
    </Show>
  );
}
