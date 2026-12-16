import { createEffect, createSignal, onSettled } from "solid-js";
import { Show, For } from "solid-js";
import Item from "./Item";
import clsx from "clsx";
import Bubbles from "./Bubbles";
import Waves from "./Waves";

interface MenuProps {
  isOpen: boolean;
  toggleOpen: () => void;
}

export default function Menu(props: MenuProps) {
  const [localIsOpen, setLocalIsOpen] = createSignal(false);
  const [offset, setOffset] = createSignal(0);
  const [menuItems, setMenuItems] = createSignal<HTMLElement[]>([]);

  onSettled(() => {
    const header = document.querySelector("header")?.clientHeight || 0;
    setOffset(-(header + 32));
  });

  // Re-collect the sections each time the drawer opens so the menu reflects
  // whichever page is currently rendered.
  createEffect(
    () => props.isOpen,
    (isOpen) => {
      if (!isOpen) return;
      setMenuItems([
        ...document.querySelectorAll("[data-menu-item]"),
      ] as HTMLElement[]);
    },
  );

  const handleNavigation = (e: MouseEvent) => {
    e.preventDefault();
    const targetElement = menuItems().find((item) => {
      return (
        item.dataset.menuItem === (e.currentTarget as HTMLElement).innerText
      );
    });

    if (!targetElement) return;

    window.scrollTo({
      top: targetElement.offsetTop + offset(),
      behavior: "smooth",
    });
    props.toggleOpen();
  };

  return (
    <nav
      class={clsx(
        "text-glb-black fixed inset-0 left-auto z-40 flex h-screen justify-around text-4xl font-bold transition-transform duration-300 will-change-transform",
        props.isOpen ? "translate-x-0" : `translate-x-full`,
      )}
      onTransitionEnd={() => setLocalIsOpen(props.isOpen)}
      onTransitionStart={() => {
        if (props.isOpen) setLocalIsOpen(true);
      }}
    >
      <Show when={localIsOpen()}>
        <Waves />
        <div class="bg-glb-green relative z-40">
          <Bubbles />

          <ul class="flex flex-col gap-6 p-8 pt-32">
            <For each={menuItems()}>
              {(node) => (
                <Item
                  label={node.dataset.menuItem}
                  onClick={handleNavigation}
                />
              )}
            </For>
          </ul>
        </div>
      </Show>
    </nav>
  );
}
