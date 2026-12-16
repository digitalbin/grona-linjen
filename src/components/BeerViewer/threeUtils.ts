import {
  DirectionalLight,
  EquirectangularReflectionMapping,
  HemisphereLight,
  Mesh,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  WebGLRenderer,
  type Group,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { beers, type Beer } from "./beers";

function disposeModel(model: Group) {
  const textures = new Set<Texture>();
  model.traverse((mesh) => {
    if (!(mesh instanceof Mesh)) return;
    mesh.geometry.dispose();
    for (const material of [mesh.material].flat()) {
      for (const value of Object.values(material)) {
        if (value instanceof Texture) textures.add(value);
      }
      material.dispose();
    }
  });
  for (const texture of textures) {
    texture.dispose();
    if (
      typeof ImageBitmap !== "undefined" &&
      texture.image instanceof ImageBitmap
    )
      texture.image.close();
  }
}

function createStage(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new Scene();
  // Frame a 165 mm swept diameter (150 mm tall, 66 mm wide) in metres.
  // Keep the same focal distance for every can, even on narrow screens.
  const camera = new PerspectiveCamera(25, 1, 0.2, 0.6);
  const key = new DirectionalLight(0xfffaf2, 1.4);
  key.position.set(-4, 5, 4);
  const rim = new DirectionalLight(0xe4f0ff, 2.4);
  rim.position.set(3, 2, -3);
  scene.add(key, rim, new HemisphereLight(0xffffff, 0xe9f2ff, 0.78));
  scene.environmentIntensity = 1.4;

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const models = new Map<Beer, Promise<Group>>();
  const loaded = new Set<Beer>();
  let disposed = false;

  function load(beer: Beer) {
    const cached = models.get(beer);
    if (cached) return cached;
    const pending = loader.loadAsync(beer.model).then(({ scene }) => scene);
    models.set(beer, pending);
    pending.then(
      () => loaded.add(beer),
      () => models.delete(beer),
    );
    return pending;
  }

  const environment = new TextureLoader()
    .loadAsync("/3d/studio.webp")
    .then((map) => {
      if (disposed) return map.dispose();
      map.mapping = EquirectangularReflectionMapping;
      map.colorSpace = SRGBColorSpace;
      scene.environment = map;
    })
    .catch(() => {
      // The directional lights still illuminate the ink if the map is offline.
      if (!disposed) scene.add(new HemisphereLight(0xffffff, 0xffffff, 1));
    });

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.position.z = 0.39 / Math.min(1, camera.aspect);
    camera.far = camera.position.z + 0.15;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);
  }

  function dispose() {
    disposed = true;
    for (const pending of models.values()) pending.then(disposeModel, () => {});
    models.clear();
    // Three releases its cached PMREM when the equirectangular map is disposed.
    scene.environment?.dispose();
    scene.clear();
    renderer.dispose();
    renderer.forceContextLoss();
  }

  return {
    scene,
    camera,
    renderer,
    load,
    loaded,
    environment,
    resize,
    dispose,
  };
}

export type Status =
  "inspecting" | "loading" | "ready" | "error" | "unavailable";

export function createViewer(
  canvas: HTMLCanvasElement,
  setStatus: (status: Status) => void,
) {
  const stage = createStage(canvas);
  const { scene, renderer, camera } = stage;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const events = new AbortController();
  const { signal } = events;
  let visible = false;
  let lost = false;
  let frame = 0;
  let lastTime = 0;
  let request = 0;
  let current: { beer: Beer; model: Group } | undefined;
  let next: typeof current;
  let direction = 1;
  let elapsed = 0;
  let idle = 0;
  let inspecting = false;
  let drag:
    { id: number; x: number; y: number; pendingTouch: boolean } | undefined;

  function schedule() {
    if (!frame && visible && !document.hidden && !lost && !signal.aborted) {
      frame = requestAnimationFrame(draw);
    }
  }

  function reset() {
    if (!current || lost) return;
    const { model, beer } = current;
    model.rotation.set(0.235, beer.yaw, beer.tilt, "ZXY");
    model.position.set(0, 0, 0);
    model.scale.setScalar(1);
    elapsed = 1;
    idle = 0;
    inspecting = false;
    setStatus("ready");
    drag = undefined;
    schedule();
  }

  function draw(now: number) {
    frame = 0;
    // Idle movement is slow enough for 30 fps. Keep direct manipulation and transitions at native refresh.
    if (!inspecting && !next && elapsed >= 0.55 && now - lastTime < 32) {
      schedule();
      return;
    }
    const dt = lastTime ? (now - lastTime) / 1000 : 0;
    lastTime = now;
    elapsed += dt;

    if (next && current && !motion.matches && elapsed < 0.17) {
      const t = (elapsed / 0.17) ** 2;
      const { model, beer } = current;
      model.position.x = -direction * t * 0.065;
      model.scale.setScalar(1 - t);
      model.rotation.y += direction * beer.spin * dt * 5;
      model.rotation.z += beer.tilt * dt * 8;
    } else {
      if (next) {
        const initial = !current;
        current?.model.removeFromParent();
        current = next;
        next = undefined;
        scene.add(current.model);
        reset();
        elapsed = initial ? 0.3 : 0;
      }
      if (!current) return;
      const { model, beer } = current;
      if (!inspecting && !drag) {
        const t = motion.matches ? 1 : Math.min(1, elapsed / 0.55);
        // A quick slide and spin, with a small overshoot as the can lands.
        const slide = (1 - t) ** 4;
        const bob = Math.sin(idle * 1.65);
        model.scale.setScalar(
          1 - slide + Math.sin(t * Math.PI) * (1 - t) * 0.14,
        );
        model.position.set(direction * 0.065 * slide, bob * 0.0016, 0);
        model.rotation.set(
          0.235 + bob * 0.038,
          beer.yaw -
            direction * beer.spin * (1 - t) ** 3 +
            Math.sin(idle * 0.94) * 0.13,
          beer.tilt * (1 + 3 * slide) + bob * 0.02,
          "ZXY",
        );
        if (t === 1 && !motion.matches) idle += dt;
      }
    }
    renderer.render(scene, camera);
    if (!motion.matches && ((!inspecting && !drag) || next)) schedule();
    else lastTime = 0;
  }

  let preloaded = false;
  async function select(beer: Beer, sign: number) {
    const id = ++request;
    if (beer === current?.beer && !next) {
      reset();
      return;
    }
    const waiting = !stage.loaded.has(beer);
    if (waiting) {
      next = undefined;
      if (!lost) setStatus("loading");
    }
    try {
      const [model] = await Promise.all([stage.load(beer), stage.environment]);
      if (signal.aborted || id !== request) return;
      if (waiting) {
        current?.model.removeFromParent();
        current = undefined;
      }
      // Repeated selections during an exit only replace the incoming can.
      if (!next) {
        direction = sign || 1;
        elapsed = 0;
      }
      next = { beer, model };
      schedule();
      if (
        !preloaded &&
        !(navigator as Navigator & { connection?: { saveData?: boolean } })
          .connection?.saveData
      ) {
        preloaded = true;
        for (const other of beers) {
          if (other !== beer) stage.load(other).catch(() => {});
        }
      }
    } catch {
      if (signal.aborted || id !== request) return;
      next = undefined;
      setStatus("error");
    }
  }

  function rotate(dx: number, dy: number) {
    if (!current || next || lost) return;
    const { model } = current;
    if (!inspecting) setStatus("inspecting");
    inspecting = true;
    model.scale.setScalar(1);
    model.position.set(0, 0, 0);
    model.rotation.y += dx;
    model.rotation.x += dy;
    schedule();
  }

  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (!e.isPrimary || e.button !== 0 || !current || next) return;
      canvas.setPointerCapture(e.pointerId);
      drag = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        pendingTouch: e.pointerType === "touch",
      };
    },
    { signal },
  );
  canvas.addEventListener(
    "pointermove",
    (e) => {
      if (drag?.id !== e.pointerId) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      // Start horizontally to inspect. The browser owns vertical page swipes.
      if (drag.pendingTouch && Math.abs(dx) < Math.max(5, Math.abs(dy))) return;
      drag.pendingTouch = false;
      const unit = 5 / canvas.clientHeight;
      rotate(dx * unit, dy * unit);
      drag.x = e.clientX;
      drag.y = e.clientY;
    },
    { signal },
  );
  canvas.addEventListener(
    "lostpointercapture",
    () => {
      drag = undefined;
      if (!inspecting) schedule();
    },
    { signal },
  );
  canvas.addEventListener(
    "keydown",
    (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const step = Math.PI / 12;
      switch (e.key) {
        case "ArrowLeft":
          rotate(-step, 0);
          break;
        case "ArrowRight":
          rotate(step, 0);
          break;
        case "ArrowUp":
          rotate(0, -step);
          break;
        case "ArrowDown":
          rotate(0, step);
          break;
        case "Enter":
          reset();
          break;
        default:
          return;
      }
      e.preventDefault();
      e.stopPropagation();
    },
    { signal },
  );

  function update() {
    cancelAnimationFrame(frame);
    frame = lastTime = 0;
    schedule();
  }
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  });
  visibility.observe(canvas);
  const size = new ResizeObserver(() => {
    stage.resize();
    schedule();
  });
  size.observe(canvas);
  document.addEventListener("visibilitychange", update, { signal });
  motion.addEventListener("change", update, { signal });
  canvas.addEventListener(
    "webglcontextlost",
    () => {
      lost = true;
      update();
      setStatus("unavailable");
    },
    { signal },
  );
  canvas.addEventListener(
    "webglcontextrestored",
    () => {
      lost = false;
      if (current) setStatus(inspecting ? "inspecting" : "ready");
      update();
    },
    { signal },
  );

  function dispose() {
    events.abort();
    cancelAnimationFrame(frame);
    size.disconnect();
    visibility.disconnect();
    stage.dispose();
  }

  return { select, dispose, reset };
}
