import { initWebGPU } from "./gpu/webgpu";
import { makePipelines } from "./gpu/pipeline"; // or "./gpu/pipelines"
import { makeFps } from "./gpu/fps";
import { cpuIntegrate } from "./cpu/updates"; // or "./cpu/update"

// HUD elements
const canvas = document.getElementById("gfx") as HTMLCanvasElement;
const useGpuEl = document.getElementById("useGpu") as HTMLInputElement;
const modeEl = document.getElementById("mode") as HTMLSpanElement;
const fpsEl = document.getElementById("fps") as HTMLSpanElement;
const countEl = document.getElementById("count") as HTMLInputElement;
const countLabelEl = document.getElementById("countLabel") as HTMLSpanElement;
const iterationsEl = document.getElementById("iterations") as HTMLInputElement;
const iterationsLabelEl = document.getElementById(
  "iterationsLabel"
) as HTMLSpanElement;
const resetBtn = document.getElementById("reset") as HTMLButtonElement;

// State
let particleCount = parseInt(countEl.value, 10);
let useGpu = useGpuEl.checked;
let iterations = parseInt(iterationsEl.value, 10);

// Init GPU + canvas
const { device, context, format, resizeCanvasToDisplaySize } = await initWebGPU(
  canvas
);

// Seed CPU data
let particleData = new Float32Array(particleCount * 4);
function seedParticles() {
  particleData = new Float32Array(particleCount * 4);
  for (let i = 0; i < particleCount; i++) {
    const o = i * 4;
    particleData[o + 0] = (Math.random() * 2 - 1) * 0.9; // x
    particleData[o + 1] = (Math.random() * 2 - 1) * 0.9; // y
    particleData[o + 2] = (Math.random() * 2 - 1) * 0.01; // vx
    particleData[o + 3] = (Math.random() * 2 - 1) * 0.01; // vy
  }
}
seedParticles();

// Create GPU buffer sized to current count
let particleBuffer = device.createBuffer({
  size: particleData.byteLength,
  usage:
    GPUBufferUsage.VERTEX | GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
});
device.queue.writeBuffer(particleBuffer, 0, particleData);

// Create pipelines/bind group for current buffer
let {
  computePipeline,
  computeBindGroup,
  renderPipeline,
  updateComputeUniforms,
} = makePipelines(device, format, particleBuffer);
updateComputeUniforms(iterations);

// UI: GPU/CPU toggle
useGpuEl.addEventListener("change", () => {
  useGpu = useGpuEl.checked;
  modeEl.textContent = useGpu ? "GPU" : "CPU";
});

// Debounced realloc when dragging the particle slider
let reallocRAF: number | undefined;
countEl.addEventListener("input", () => {
  particleCount = parseInt(countEl.value, 10);
  countLabelEl.textContent = particleCount.toLocaleString();

  if (reallocRAF) cancelAnimationFrame(reallocRAF);
  reallocRAF = requestAnimationFrame(() => {
    reallocParticles(particleCount);
  });
});

// UI: Iterations slider
iterationsEl.addEventListener("input", () => {
  iterations = parseInt(iterationsEl.value, 10);
  iterationsLabelEl.textContent = iterations.toLocaleString();
  updateComputeUniforms(iterations);
});

// Manual reset button (same realloc as slider)
resetBtn.addEventListener("click", () => {
  reallocParticles(particleCount);
});

// Recreate data + GPU buffer + bind groups safely for new count
function reallocParticles(newCount: number) {
  // 1) reseed CPU data for new size
  particleData = new Float32Array(newCount * 4);
  for (let i = 0; i < newCount; i++) {
    const o = i * 4;
    particleData[o + 0] = (Math.random() * 2 - 1) * 0.9;
    particleData[o + 1] = (Math.random() * 2 - 1) * 0.9;
    particleData[o + 2] = (Math.random() * 2 - 1) * 0.01;
    particleData[o + 3] = (Math.random() * 2 - 1) * 0.01;
  }

  // 2) recreate GPU buffer sized for new data
  particleBuffer = device.createBuffer({
    size: particleData.byteLength,
    usage:
      GPUBufferUsage.VERTEX | GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
  });
  device.queue.writeBuffer(particleBuffer, 0, particleData);

  // 3) rebuild pipelines/bind group to point at the new buffer
  ({
    computePipeline,
    computeBindGroup,
    renderPipeline,
    updateComputeUniforms,
  } = makePipelines(device, format, particleBuffer));
  updateComputeUniforms(iterations);
}

// FPS HUD
const updateFps = makeFps((s) => (fpsEl.textContent = s));

// Main frame loop
function frame() {
  resizeCanvasToDisplaySize();

  const encoder = device.createCommandEncoder();

  if (useGpu) {
    const cpass = encoder.beginComputePass();
    cpass.setPipeline(computePipeline);
    cpass.setBindGroup(0, computeBindGroup);
    const wgSize = 256;
    cpass.dispatchWorkgroups(Math.ceil(particleCount / wgSize));
    cpass.end();
  } else {
    cpuIntegrate(particleData, particleCount, iterations);
    device.queue.writeBuffer(particleBuffer, 0, particleData);
  }

  const view = context.getCurrentTexture().createView();
  const rpass = encoder.beginRenderPass({
    colorAttachments: [
      { view, clearValue: [0, 0, 0, 1], loadOp: "clear", storeOp: "store" },
    ],
  });
  rpass.setPipeline(renderPipeline);
  rpass.setVertexBuffer(0, particleBuffer);
  rpass.draw(particleCount, 1, 0, 0); // draw N points
  rpass.end();

  device.queue.submit([encoder.finish()]);
  updateFps();
  let animationFrameId: number | undefined;

  function startLoop() {
    if (animationFrameId !== undefined) {
      cancelAnimationFrame(animationFrameId);
    }
    animationFrameId = requestAnimationFrame(frame);
  }

  startLoop();

  // Handle HMR (Hot Module Replacement) to prevent duplicate loops
  if (import.meta.hot) {
    import.meta.hot.dispose(() => {
      if (animationFrameId !== undefined) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = undefined;
      }
    });
  }
}

requestAnimationFrame(frame);
