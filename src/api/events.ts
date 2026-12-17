import { query } from "@solidjs/router";

const events: Record<string, { url: string; description: string }> = {};

export const getEvents = query(async () => {
  "use server";
  return Object.keys(events).length ? events : null;
}, "events");
