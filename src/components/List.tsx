import { For } from "solid-js";
import type { JSX } from "@solidjs/web";

interface ListItem {
  title: JSX.Element;
  description?: string;
  url?: string;
}

interface Props {
  items: ListItem[];
  title: string;
}

const isExternal = (url: string) => /^https?:\/\//.test(url);

export default function List(props: Props) {
  return (
    <>
      <h3 class="t-h3 pr-8">{props.title}</h3>
      <ul class="mb-8 flex flex-col gap-4 text-lg leading-relaxed last-of-type:mb-0 md:col-start-2 md:mb-0 md:text-xl">
        <For each={props.items}>
          {(item) => (
            <li class="border-l-2 pl-4">
              {item.url ? (
                <a
                  href={item.url}
                  class="t-a"
                  target={isExternal(item.url) ? "_blank" : undefined}
                  rel={isExternal(item.url) ? "noopener noreferrer" : undefined}
                >
                  {item.title}
                </a>
              ) : (
                <span>{item.title}</span>
              )}
              {item.description && <p class="t-p">{item.description}</p>}
            </li>
          )}
        </For>
      </ul>
    </>
  );
}
