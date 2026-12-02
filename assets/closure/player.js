// 模型与贴图来自 OndoP3901/Closure-Codex 的 bd79643d，版权归上海鹰角网络所有。
// 模型仅保留 Idle、Interact。分段与混合来自 assets/src/anim/director.js 和 main.js。
const asset = (path) => new URL(path, import.meta.url);

async function read(path) {
  const response = await fetch(asset(path));
  if (!response.ok) throw new Error(path + ' ' + response.status);
  return response.text();
}

function loadRuntime(mode) {
  if (window.spine?.[mode]) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.onload = resolve;
    script.onerror = () => reject(new Error('无法载入 Spine ' + mode));
    script.src = asset('vendor/spine-' + mode + '.js');
    document.head.append(script);
  });
}

// 同一取景范围包含 Idle 和 Interact 的全部姿态及三件小物。
const world = { width: 452, height: 350, x: -8, y: 162 };

function createSurface(canvas, gl, spine, image) {
  if (gl) {
    const context = new spine.webgl.ManagedWebGLRenderingContext(gl);
    const renderer = new spine.webgl.SceneRenderer(canvas, context, false);
    const camera = renderer.camera;
    camera.setViewport(world.width, world.height);
    camera.position.x = world.x;
    camera.position.y = world.y;
    camera.update();
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    return {
      texture: new spine.webgl.GLTexture(context, image),
      draw(skeleton) {
        gl.clear(gl.COLOR_BUFFER_BIT);
        renderer.begin();
        renderer.drawSkeleton(skeleton, false);
        renderer.end();
      }
    };
  }
  const ctx = canvas.getContext('2d');
  const renderer = new spine.canvas.SkeletonRenderer(ctx);
  renderer.triangleRendering = true;
  const scale = canvas.width / world.width;
  return {
    texture: new spine.canvas.CanvasTexture(image),
    draw(skeleton) {
      ctx.resetTransform();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(scale, 0, 0, -scale,
        canvas.width / 2 - world.x * scale, canvas.height / 2 + world.y * scale);
      renderer.draw(skeleton);
    }
  };
}

export async function createPlayer(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false });
  const image = new Image();
  image.src = asset('model/ac_s_closur_spine.png');
  const [atlasText, model] = await Promise.all([
    read('model/ac_s_closur_spine.atlas'), read('model/closure.json'),
    image.decode(), loadRuntime(gl ? 'webgl' : 'canvas')
  ]);
  const spine = window.spine;
  const surface = createSurface(canvas, gl, spine, image);
  const atlas = new spine.TextureAtlas(atlasText, () => surface.texture);
  const data = new spine.SkeletonJson(new spine.AtlasAttachmentLoader(atlas)).readSkeletonData(JSON.parse(model));
  const skeleton = new spine.Skeleton(data);
  const floor = skeleton.findSlot('BG_Floor');
  const settings = new spine.AnimationStateData(data);
  // 上游先设 INTERACT_MIX，再在 motion.forEach 中把 Interact → Idle 设为 0.16。
  settings.setMix('Interact', 'Idle', 0.16);
  const state = new spine.AnimationState(settings);
  const duration = data.findAnimation('Interact').duration;
  let end = null;
  function idle() {
    end = null;
    state.setAnimation(0, 'Idle', true);
  }
  idle();
  return {
    idle,
    interact(index) {
      if (end !== null) return false;
      const from = index === 0 ? 0 : 2.10;
      const entry = state.setAnimation(0, 'Interact', false);
      entry.trackTime = from;
      entry.animationLast = from;
      end = index === 0 ? 2.10 : duration;
      return true;
    },
    advance(dt) {
      state.update(dt);
      state.apply(skeleton);
      floor.setAttachment(null);
      skeleton.updateWorldTransform();
      if (end !== null && state.getCurrent(0).trackTime >= end) idle();
      surface.draw(skeleton);
    }
  };
}
