import updateWGSL from "../shaders/particles.update.wgsl?raw";
import renderWGSL from "../shaders/particles.render.wgsl?raw";

export function makePipelines(
  device: GPUDevice,
  format: GPUTextureFormat,
  particleBuffer: GPUBuffer
) {
  // Compute
  const computeModule = device.createShaderModule({ code: updateWGSL });
  const computeBindGroupLayout = device.createBindGroupLayout({
    entries: [
      {
        binding: 0,
        visibility: GPUShaderStage.COMPUTE,
        buffer: { type: "storage" },
      },
      {
        binding: 1,
        visibility: GPUShaderStage.COMPUTE,
        buffer: { type: "uniform" },
      },
    ],
  });

  const computePipelineLayout = device.createPipelineLayout({
    bindGroupLayouts: [computeBindGroupLayout],
  });

  const computePipeline = device.createComputePipeline({
    layout: computePipelineLayout,
    compute: { module: computeModule, entryPoint: "main" },
  });

  const uniformBuffer = device.createBuffer({
    size: 4, // sizeof(u32)
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });

  const computeBindGroup = device.createBindGroup({
    layout: computeBindGroupLayout,
    entries: [
      { binding: 0, resource: { buffer: particleBuffer } },
      { binding: 1, resource: { buffer: uniformBuffer } },
    ],
  });

  const uniformArray = new Uint32Array(1);
  const updateComputeUniforms = (iterations: number) => {
    uniformArray[0] = iterations;
    device.queue.writeBuffer(uniformBuffer, 0, uniformArray);
  };

  // Render
  const renderModule = device.createShaderModule({ code: renderWGSL });
  const renderPipeline = device.createRenderPipeline({
    layout: "auto",
    vertex: {
      module: renderModule,
      entryPoint: "vs_main",
      buffers: [
        {
          arrayStride: 16,
          attributes: [{ shaderLocation: 0, offset: 0, format: "float32x4" }],
        },
      ],
    },
    fragment: {
      module: renderModule,
      entryPoint: "fs_main",
      targets: [{ format }],
    },
    primitive: { topology: "point-list" },
  });

  return {
    computePipeline,
    computeBindGroup,
    renderPipeline,
    updateComputeUniforms,
  };
}
