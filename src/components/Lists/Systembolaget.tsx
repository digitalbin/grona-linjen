import List from "../List";
import stores from "virtual:sb-stores";
import { Show } from "solid-js";

export function Systembolaget() {
  return (
    <Show when={stores.length}>
      <List
        title="Systembolaget"
        items={stores.map((store) => ({ title: store }))}
      />
    </Show>
  );
}
