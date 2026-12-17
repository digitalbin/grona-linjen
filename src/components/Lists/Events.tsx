import { getEvents } from "@/api/events";
import List from "../List";
import { createMemo, Show } from "solid-js";

export function Events() {
  const events = createMemo(() => getEvents());
  return (
    <Show when={events()}>
      {(items) => (
        <List
          title="Evenemang"
          items={Object.entries(items()).map(
            ([title, { url, description }]) => ({
              title: <strong>{title}</strong>,
              url,
              description,
            }),
          )}
        />
      )}
    </Show>
  );
}
