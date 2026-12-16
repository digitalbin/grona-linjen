import { createEffect, createSignal, onSettled, Show } from "solid-js";
import type { Beer } from "./beers";
import type { createViewer, Status } from "./threeUtils";
import styles from "./BeerViewer.module.css";

interface Props {
  beer: Beer;
  direction: number;
}

export default function Viewer(props: Props) {
  let canvas!: HTMLCanvasElement;
  const [viewer, setViewer] = createSignal<ReturnType<typeof createViewer>>();
  const [status, setStatus] = createSignal<Status>("loading");

  onSettled(() => {
    if (import.meta.env.SSR) return;
    let disposed = false;
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        try {
          const { createViewer } = await import("./threeUtils");
          if (!disposed) setViewer(createViewer(canvas, setStatus));
        } catch {
          if (!disposed) setStatus("unavailable");
        }
      },
      { rootMargin: "400px" },
    );
    observer.observe(canvas);
    return () => {
      disposed = true;
      observer.disconnect();
      viewer()?.dispose();
    };
  });

  function select() {
    viewer()?.select(props.beer, props.direction);
  }
  createEffect(
    () => [viewer(), props.beer, props.direction] as const,
    ([current, beer, direction]) => {
      current?.select(beer, direction);
    },
  );

  const ready = () => status() === "ready" || status() === "inspecting";
  return (
    <div
      class={styles.viewer}
      style={{ "--shadow-y": props.beer.volume === 44 ? "1%" : "6%" }}
    >
      <canvas
        ref={canvas}
        class={[styles.canvas, { invisible: !ready() }]}
        tabindex={ready() ? 0 : -1}
        role="application"
        aria-label={`${props.beer.name}. Rotera med piltangenterna. Återställ med Enter.`}
      />
      <Show when={!ready()}>
        <img
          class={styles.poster}
          style={{ transform: `rotate(${-props.beer.tilt}rad)` }}
          src={props.beer.poster}
          alt={props.beer.name}
          loading="lazy"
        />
      </Show>
      <div class={styles.hint} role="status">
        <Show when={status() === "ready"}>
          <svg
            width="26"
            height="20"
            viewBox="0 0 30 22"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            aria-hidden="true"
          >
            <path d="M10 17C-3 15 0 5 15 5S32 15 16 17m5-5-5 5 5 4" />
          </svg>
          <span>Dra för att snurra</span>
        </Show>
        <Show when={status() === "inspecting"}>
          <button
            type="button"
            class="-my-2 cursor-pointer py-2 underline underline-offset-4"
            onClick={() => viewer()?.reset()}
          >
            Visa framsidan
          </button>
        </Show>
        <Show when={status() === "loading"}>Laddar 3D…</Show>
        <Show when={status() === "error"}>
          <button
            type="button"
            class="cursor-pointer underline"
            onClick={select}
          >
            Försök ladda 3D igen
          </button>
        </Show>
        <Show when={status() === "unavailable"}>3D-visning saknas</Show>
      </div>
    </div>
  );
}
