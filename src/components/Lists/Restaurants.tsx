import List from "../List";
import { createMemo, Show } from "solid-js";
import { getRestaurants } from "@/api/restaurants";

export function Restaurants() {
  const events = createMemo(() => getRestaurants());
  return (
    <Show when={events()}>
      {(items) => (
        <List
          title="Krogar"
          items={Object.entries(items()).map(([title, url]) => ({
            title,
            url,
          }))}
        />
      )}
    </Show>
  );
}
