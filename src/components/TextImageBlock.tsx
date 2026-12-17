import { omit, onSettled } from "solid-js";
import type { JSX } from "@solidjs/web";
import clsx from "clsx";
import doodle from "@/utils/doodle";
import ImageSlot, { ImageSlotProps } from "./ImageSlot";

interface Props extends JSX.HTMLAttributes<HTMLElement> {
  title: string;
  image: ImageSlotProps;
  imageLeft?: boolean;
  children: JSX.Element;
}

export default function TextImageBlock(props: Props) {
  const rest = omit(props, "title", "image", "imageLeft", "children");
  let figure!: HTMLElement;
  onSettled(() => doodle(figure));
  return (
    <section
      class="gutter grid w-full grid-cols-1 gap-16 bg-white md:grid-cols-2"
      {...rest}
    >
      <div
        class={clsx(
          "relative z-10 col-span-1",
          props.imageLeft && "md:order-1",
        )}
      >
        <h2 class="t-h2">{props.title}</h2>
        <p class="t-p">{props.children}</p>
      </div>
      <figure ref={figure} class="flex items-start justify-center">
        <ImageSlot {...props.image} />
      </figure>
    </section>
  );
}
