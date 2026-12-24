import type { ParentProps } from "solid-js";
import {
  Body,
  Container,
  Head,
  Html,
  Preview,
  Section,
  Text,
} from "@werkright/solid-email";
import type { Locale } from "@/i18n";

/** The page every mail is written on, the site's name on top. */
export function MailFrame(
  props: ParentProps<{ locale: Locale; app: string; preview: string }>,
) {
  return (
    <Html lang={props.locale}>
      <Head />
      <Body class="bg-zinc-100 py-10 font-sans text-zinc-900">
        <Preview>{props.preview}</Preview>
        <Container class="max-w-140 rounded-lg bg-white">
          <Section class="border-b-4 border-brand px-10 pt-8 pb-6">
            <Text class="m-0 text-xl font-bold">{props.app}</Text>
          </Section>
          <Section class="px-10 py-8">{props.children}</Section>
        </Container>
      </Body>
    </Html>
  );
}
