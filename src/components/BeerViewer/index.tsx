import { createSignal, For, Show } from "solid-js";
import Viewer from "./Viewer";
import { beers } from "./beers";
import styles from "./BeerViewer.module.css";

function Arrow(props: { previous?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      class={styles.arrow}
      aria-label={props.previous ? "Föregående öl" : "Nästa öl"}
      onClick={props.onClick}
    >
      <svg
        viewBox="0 0 32 32"
        width="32"
        fill="none"
        stroke="currentColor"
        stroke-width="3"
        class={{ "rotate-180": props.previous }}
        aria-hidden="true"
      >
        <path d="M3 16h25M17 5l11 11-11 11" />
      </svg>
    </button>
  );
}

export default function BeerViewer() {
  const [selection, setSelection] = createSignal({ index: 0, direction: 1 });
  const selected = () => selection().index;
  const beer = () => beers[selected()];
  const step = (direction: number) => {
    const index = (selected() + direction + beers.length) % beers.length;
    setSelection({ index, direction: Math.sign(direction) });
    return index;
  };

  function navigate(e: KeyboardEvent) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const index = step(e.key === "ArrowLeft" ? -1 : 1);
    const roster = (e.target as HTMLElement).closest('[role="group"]');
    roster?.querySelectorAll("button")[index].focus({ preventScroll: true });
  }

  return (
    <section
      class={styles.section}
      data-menu-item="Vår öl"
      aria-label="Vår öl"
      style={{ "--beer-color": beer().color }}
      onKeyDown={navigate}
    >
      <div class={`gutter ${styles.layout}`}>
        <div class={styles.info}>
          <h2 class={styles.heading}>Vår öl</h2>
          <div aria-live="polite" aria-atomic="true">
            <Show when={beer()} keyed>
              {(item) => (
                <div class={styles.details}>
                  <h3 class={styles.name}>{item.name}</h3>
                  <p class={styles.facts}>
                    {item.abv.toLocaleString("sv-SE")} %{" "}
                    <span aria-hidden="true">·</span> {item.volume} cl
                  </p>
                  <p class={styles.description}>{item.description}</p>
                </div>
              )}
            </Show>
          </div>
        </div>

        <div class={styles.stage}>
          <svg
            class="pointer-events-none absolute w-full overflow-visible"
            aria-hidden="true"
            viewBox="0 0 640 640"
            fill="none"
          >
            <path
              d="M2600 86H448Q420 86 400 106L154 352a72 72 0 0 0 51 123H2600"
              stroke="currentColor"
              stroke-width="22"
            />
            <g stroke="currentColor" stroke-width="10" fill="white">
              <circle cx="542" cy="86" r="20" />
              <circle cx="519" cy="475" r="20" />
            </g>
          </svg>
          <Viewer beer={beer()} direction={selection().direction} />
          <Arrow previous onClick={() => step(-1)} />
          <Arrow onClick={() => step(1)} />
        </div>

        <div class={styles.roster} role="group" aria-label="Välj öl">
          <For each={beers}>
            {(item, index) => (
              <button
                type="button"
                class={styles.portrait}
                title={item.name}
                aria-label={item.name}
                aria-pressed={selected() === index() ? "true" : "false"}
                onClick={() => step(index() - selected())}
              >
                <img
                  src={item.poster}
                  loading="lazy"
                  draggable="false"
                  alt=""
                  style={{
                    "--tilt": `${-item.tilt}rad`,
                    top: item.volume === 44 ? "8%" : "-4%",
                  }}
                />
              </button>
            )}
          </For>
        </div>
      </div>
    </section>
  );
}
