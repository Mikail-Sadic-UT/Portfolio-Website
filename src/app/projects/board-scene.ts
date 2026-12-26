import {
  ACESFilmicToneMapping, Box3, Color, DirectionalLight, Group, Mesh, MeshStandardMaterial, PerspectiveCamera,
  PMREMGenerator, Quaternion, Scene, Texture, Vector3, WebGLRenderer,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

const home = [82, 38, 150] as const;

export type BoardScene = {
  setGlow: (color: string) => void;
  setMotion: (reduced: boolean) => void;
  setZoom: (enabled: boolean) => void;
  nudge: (x: number, y: number, zoom: number) => void;
  reset: () => void;
  dispose: () => void;
};

export async function createBoardScene(
  canvas: HTMLCanvasElement, src: string, zoom: number, signal: AbortSignal, exposure = .95,
): Promise<BoardScene> {
  const model = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(src);
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;

  const scene = new Scene();
  const generator = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = generator.fromScene(room, .03);
  scene.environment = environment.texture;
  scene.environmentIntensity = .7;
  room.dispose();
  generator.dispose();

  const camera = new PerspectiveCamera(28, 1, 10, 1200);
  // The lights and reflections follow the camera so both sides of the board stay readable.
  const lights = new Group();
  const key = new DirectionalLight("#fff8ee", .8);
  key.position.set(-60, 90, 80);
  const rim = new DirectionalLight("#ffffff", .55);
  rim.position.set(110, 10, -40);
  lights.add(key, key.target, rim, rim.target);
  scene.add(lights);

  // Undoes the starting angle, so the reflections in the first view hold for both sides.
  camera.position.set(...home);
  camera.lookAt(0, 0, 0);
  const fromHome = camera.quaternion.clone().invert();
  const turned = new Quaternion();

  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.dampingFactor = .07;
  controls.rotateSpeed = .8;
  // Vertical swipes keep scrolling the page. Sideways drags turn the board.
  canvas.style.touchAction = "pan-y";

  let frame = 0;
  let visible = true;
  let disposed = false;
  let distance = 0;
  let radius = 57;

  function render() {
    frame = 0;
    if (disposed || !visible) return;
    // A moving camera fires "change", which schedules the next frame.
    controls.update();
    lights.quaternion.copy(camera.quaternion);
    scene.environmentRotation.setFromQuaternion(turned.multiplyQuaternions(camera.quaternion, fromHome));
    renderer.render(scene, camera);
  }
  function invalidate() {
    if (!frame && visible && !disposed) frame = requestAnimationFrame(render);
  }
  function resize() {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
    const angle = Math.tan(camera.fov * Math.PI / 360) * Math.min(1, camera.aspect * 1.2);
    // A square frame, as on phones, has no room at the sides for the extra zoom.
    const next = radius / angle / (camera.aspect > 1.1 ? zoom : 1);
    // Keep the current zoom level when the canvas changes size.
    if (distance) camera.position.multiplyScalar(next / distance);
    else camera.position.set(...home).setLength(next);
    distance = next;
    // Large models sit further back than the default range.
    camera.far = Math.max(1200, next * 2.5);
    camera.updateProjectionMatrix();
    controls.minDistance = next * .25;
    controls.maxDistance = next * 1.4;
    invalidate();
  }
  function nudge(x: number, y: number, zoom: number) {
    const offset = camera.position;
    const length = Math.min(controls.maxDistance, Math.max(controls.minDistance, offset.length() * zoom));
    const polar = Math.min(3.1, Math.max(.04, Math.acos(offset.y / offset.length()) + y));
    const turn = Math.atan2(offset.x, offset.z) + x;
    offset.set(Math.sin(polar) * Math.sin(turn), Math.cos(polar), Math.sin(polar) * Math.cos(turn)).multiplyScalar(length);
    invalidate();
  }

  controls.addEventListener("change", invalidate);
  controls.addEventListener("start", invalidate);
  const resizing = new ResizeObserver(resize);
  resizing.observe(canvas);
  const watching = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    invalidate();
  });
  watching.observe(canvas);

  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    resizing.disconnect();
    watching.disconnect();
    controls.dispose();
    const textures = new Set<Texture>();
    scene.traverse(object => {
      if (!(object instanceof Mesh)) return;
      object.geometry.dispose();
      for (const value of Object.values(object.material)) {
        if (value instanceof Texture && value !== environment.texture) textures.add(value);
      }
      object.material.dispose();
    });
    textures.forEach(texture => {
      texture.dispose();
      if (typeof ImageBitmap !== "undefined" && texture.image instanceof ImageBitmap) texture.image.close();
    });
    environment.dispose();
    renderer.dispose();
  }
  signal.addEventListener("abort", dispose);

  try {
    const { scene: board } = await model;
    signal.throwIfAborted();
    board.traverse(object => {
      if (!(object instanceof Mesh) || !(object.material instanceof MeshStandardMaterial)) return;
      // The solder mask sits just above the copper, so draw it after everything opaque.
      if (object.material.transparent) object.renderOrder = 1;
      // Plated copper reflects more than the rest, so pads and lettering shine in the soft light.
      if (object.material.name === "gold") {
        object.material.envMap = environment.texture;
        object.material.envMapIntensity = 1.5;
        object.material.envMapRotation = scene.environmentRotation;
      }
    });
    scene.add(board);
    // Include depth for models like the RC car, which is longest along Z.
    const size = new Box3().setFromObject(board).getSize(new Vector3());
    radius = Math.max(size.x, size.y, size.z) * .58;
    resize();
    // Compile the shaders before the first frame to avoid a hitch.
    await renderer.compileAsync(scene, camera);
    signal.throwIfAborted();
    render();
  } catch (error) {
    dispose();
    throw error;
  }

  return {
    setGlow(color) {
      rim.color = new Color(color).lerp(new Color("white"), .5);
      invalidate();
    },
    setMotion(reduced) { controls.enableDamping = !reduced; },
    setZoom(enabled) { controls.enableZoom = enabled; },
    nudge,
    reset() {
      camera.position.set(...home).setLength(distance);
      invalidate();
    },
    dispose,
  };
}
