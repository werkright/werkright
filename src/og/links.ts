import { ogLinks } from "ogwrap/links";
import type { og } from "./cards";

/** A new version makes the platforms fetch the images again after a new design. */
export const OG_LINKS = { path: "/api/og", version: 2 };

/** Links to the share images, without the code that draws them. */
export const ogUrl = ogLinks<typeof og>(OG_LINKS);
