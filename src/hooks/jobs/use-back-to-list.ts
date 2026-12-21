import { createSignal } from "solid-js";

// Set in the browser only (from an effect), the server renders the plain list link.
const [lastList, setLastList] = createSignal("");

/** The list a job was opened from, path and query, so closing the job returns to it with its filters. */
export { lastList, setLastList };
