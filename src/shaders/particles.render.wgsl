struct VSOut {
  @builtin(position) pos : vec4<f32>,
  @location(0) color : vec3<f32>,
};

@vertex
fn vs_main(@location(0) posVel : vec4<f32>) -> VSOut {
  var out : VSOut;
  out.pos = vec4(posVel.xy, 0.0, 1.0);

  let speed = clamp(length(posVel.zw) * 120.0, 0.0, 1.0);
  let c = mix(vec3(0.1,0.4,1.0), vec3(0.7,1.0,1.0), speed);
  out.color = mix(c, vec3(1.0), speed * 0.5);
  return out;
}

@fragment
fn fs_main(in : VSOut) -> @location(0) vec4<f32> {
  return vec4(in.color, 1.0);
}
