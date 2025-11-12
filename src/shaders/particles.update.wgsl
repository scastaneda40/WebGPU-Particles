@group(0) @binding(0) var<storage, read_write> particles : array<vec4<f32>>;
struct Uniforms {
  iterations: u32,
};
@group(0) @binding(1) var<uniform> uniforms : Uniforms;
// vec4(x, y, vx, vy) in clip-ish space (-1..1)

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) id : vec3<u32>) {
  let i = id.x;
  if (i >= arrayLength(&particles)) { return; }
  var p = particles[i];

  for (var j = 0u; j < uniforms.iterations; j++) {
    // integrate
    p.x += p.z;
    p.y += p.w;

    // bounds + soft damping
    if (abs(p.x) > 1.0) { p.x = clamp(p.x, -1.0, 1.0); p.z *= -0.98; }
    if (abs(p.y) > 1.0) { p.y = clamp(p.y, -1.0, 1.0); p.w *= -0.98; }

    // mild drift
    let a = sin(p.y * 7.0 + f32(j) * 0.01) * 0.0005;
    let b = cos(p.x * 9.0 + f32(j) * 0.01) * 0.0005;
    p.z = clamp(p.z + a, -0.02, 0.02);
    p.w = clamp(p.w + b, -0.02, 0.02);
  }

  particles[i] = p;
}
