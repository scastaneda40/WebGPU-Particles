export async function initWebGPU(canvas: HTMLCanvasElement) {
  if (!("gpu" in navigator)) throw new Error("WebGPU not supported");
  const adapter = await (navigator as any).gpu.requestAdapter();
  const device = await adapter?.requestDevice();
  if (!device) throw new Error("Failed to get GPU device");

  const context = canvas.getContext("webgpu")!;
  const format = (navigator as any).gpu.getPreferredCanvasFormat();
  context.configure({ device, format, alphaMode: "opaque" });

  function resizeCanvasToDisplaySize() {
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const w = Math.floor(canvas.clientWidth * dpr);
    const h = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }

  return { adapter, device, context, format, resizeCanvasToDisplaySize };
}
