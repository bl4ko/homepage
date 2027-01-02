import {
  ACESFilmicToneMapping,
  Mesh,
  Object3D,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  Texture,
  WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

function disposeObject(root: Object3D) {
  root.traverse((obj) => {
    if (obj instanceof Mesh) {
      obj.geometry.dispose();
      const materials = Array.isArray(obj.material)
        ? obj.material
        : [obj.material];
      for (const material of materials) {
        if (material && typeof material === "object") {
          for (const value of Object.values(material)) {
            if (value instanceof Texture) {
              value.dispose();
            }
          }
          material.dispose();
        }
      }
    }
  });
}

export function mountEarthScene(
  container: HTMLDivElement,
  canvas: HTMLCanvasElement,
  modelBuffer: ArrayBuffer,
  onReady: () => void,
  onError: () => void,
): () => void {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
  } catch {
    onError();
    return () => {};
  }

  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const initialWidth = Math.max(container.clientWidth, 1);
  const initialHeight = Math.max(container.clientHeight, 1);
  renderer.setSize(initialWidth, initialHeight, false);

  const scene = new Scene();
  const camera = new PerspectiveCamera(
    45,
    initialWidth / initialHeight,
    0.1,
    200,
  );
  camera.position.set(-4, 3, 6);

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reducedMotion = motionQuery.matches;
  let cancelled = false;
  let rafId = 0;
  let contextLost = false;
  let isVisible = true;
  let modelLoaded = false;

  const controls = new OrbitControls(camera, canvas);
  controls.autoRotate = !reducedMotion;
  controls.autoRotateSpeed = 0.75;
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI / 2;
  controls.minPolarAngle = Math.PI / 2;

  const renderOnce = () => {
    if (cancelled || contextLost) {
      return;
    }
    renderer.render(scene, camera);
  };

  const tick = () => {
    rafId = 0;
    if (
      cancelled ||
      contextLost ||
      reducedMotion ||
      !isVisible ||
      document.hidden
    ) {
      return;
    }
    controls.update();
    renderer.render(scene, camera);
    rafId = window.requestAnimationFrame(tick);
  };

  const startLoop = () => {
    if (
      !rafId &&
      modelLoaded &&
      !cancelled &&
      !contextLost &&
      !reducedMotion &&
      isVisible &&
      !document.hidden
    ) {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const stopLoop = () => {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const handleControlChange = () => {
    if (reducedMotion && modelLoaded) {
      renderOnce();
    }
  };
  controls.addEventListener("change", handleControlChange);

  const handleMotionChange = (event: MediaQueryListEvent) => {
    reducedMotion = event.matches;
    controls.autoRotate = !reducedMotion;
    if (reducedMotion) {
      stopLoop();
      renderOnce();
    } else {
      startLoop();
    }
  };
  motionQuery.addEventListener("change", handleMotionChange);

  const handleVisibilityChange = () => {
    if (document.hidden) {
      stopLoop();
    } else {
      startLoop();
    }
  };
  document.addEventListener("visibilitychange", handleVisibilityChange);

  const handleContextLost = (event: Event) => {
    event.preventDefault();
    contextLost = true;
    stopLoop();
  };
  const handleContextRestored = () => {
    contextLost = false;
    if (modelLoaded) {
      renderOnce();
      startLoop();
    }
  };
  canvas.addEventListener("webglcontextlost", handleContextLost);
  canvas.addEventListener("webglcontextrestored", handleContextRestored);

  const resizeObserver = new ResizeObserver((entries) => {
    const entry = entries[0];
    if (!entry || cancelled) {
      return;
    }
    const width = Math.max(Math.round(entry.contentRect.width), 1);
    const height = Math.max(Math.round(entry.contentRect.height), 1);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    if (modelLoaded) {
      renderOnce();
    }
  });
  resizeObserver.observe(container);

  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
      if (isVisible) {
        startLoop();
      } else {
        stopLoop();
      }
    },
    { threshold: 0 },
  );
  intersectionObserver.observe(container);

  const loader = new GLTFLoader();
  loader.parse(
    modelBuffer,
    "",
    (gltf) => {
      if (cancelled) {
        disposeObject(gltf.scene);
        return;
      }
      gltf.scene.scale.setScalar(3);
      gltf.scene.position.y = 0;
      gltf.scene.rotation.y = 0;
      scene.add(gltf.scene);
      modelLoaded = true;
      controls.update();
      renderOnce();
      onReady();
      startLoop();
    },
    () => {
      if (!cancelled) {
        onError();
      }
    },
  );

  return () => {
    cancelled = true;
    stopLoop();
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    motionQuery.removeEventListener("change", handleMotionChange);
    document.removeEventListener("visibilitychange", handleVisibilityChange);
    canvas.removeEventListener("webglcontextlost", handleContextLost);
    canvas.removeEventListener("webglcontextrestored", handleContextRestored);
    controls.removeEventListener("change", handleControlChange);
    controls.dispose();
    disposeObject(scene);
    renderer.dispose();
  };
}
