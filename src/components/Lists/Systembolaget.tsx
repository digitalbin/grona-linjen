import List from "../List";
import { getSBAvailability } from "@/api/sb";
import { createMemo, Show } from "solid-js";

export function Systembolaget() {
  const sbAvailability = createMemo(() => getSBAvailability());
  return (
    <Show when={sbAvailability()}>
      {(items) => (
        <List
          title="Systembolaget"
          items={items().map((store) => ({ title: store }))}
        />
      )}
    </Show>
  );
}
