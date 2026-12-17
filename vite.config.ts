import { defineConfig, type Plugin } from "vite";
import { nitro } from "nitro/vite";
import solid from "@solidjs/vite-plugin";
import { routePathFromFile } from "filesystem-routing";
import { fileRoutes } from "filesystem-routing/vite";
import tailwindcss from "@tailwindcss/vite";
import { DEV_STORES, fetchSBStores } from "./src/api/sb";

const shop = process.env.SHOP === "1";

function sbStores(): Plugin {
  const id = "virtual:sb-stores";
  let command: "build" | "serve";
  let stores: Promise<string[]> | undefined;
  return {
    name: "sb-stores",
    configResolved(config) {
      command = config.command;
    },
    resolveId(source) {
      if (source === id) return `\0${id}`;
    },
    async load(resolved) {
      if (resolved !== `\0${id}`) return;
      stores ??=
        command === "build" ? fetchSBStores() : Promise.resolve(DEV_STORES);
      return `export default ${JSON.stringify(await stores)};`;
    },
  };
}

export default defineConfig({
  resolve: {
    alias: {
      "@": "/src",
    },
  },
  plugins: [
    tailwindcss(),
    solid({
      start: true,
      ssr: true,
      serverFunctions: shop,
      extensions: [".jsx", ".tsx"],
    }),
    fileRoutes({
      toPath: (file) =>
        !shop && file.startsWith("/products")
          ? undefined
          : routePathFromFile(file),
    }),
    sbStores(),
    nitro(),
  ],
  nitro: {
    preset: shop ? undefined : "static",
    static: !shop,
    prerender: {
      routes: ["/", "/404.html"],
    },
  },
});
