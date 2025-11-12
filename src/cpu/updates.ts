export function cpuIntegrate(
  data: Float32Array,
  count: number,
  iterations: number
) {
  for (let i = 0; i < count; i++) {
    const o = i * 4;
    let x = data[o + 0],
      y = data[o + 1],
      vx = data[o + 2],
      vy = data[o + 3];

    x += vx;
    y += vy;

    if (Math.abs(x) > 1) {
      x = Math.sign(x);
      vx *= -0.98;
    }
    if (Math.abs(y) > 1) {
      y = Math.sign(y);
      vy *= -0.98;
    }

    // Introduce more complex calculations to increase CPU load
    for (let j = 0; j < iterations; j++) {
      // Nested loop to simulate more work
      vx = Math.min(
        0.02,
        Math.max(-0.02, vx + Math.sin(y * 7.0 + j * 0.01) * 0.0005)
      );
      vy = Math.min(
        0.02,
        Math.max(-0.02, vy + Math.cos(x * 9.0 + j * 0.01) * 0.0005)
      );
    }

    data[o + 0] = x;
    data[o + 1] = y;
    data[o + 2] = vx;
    data[o + 3] = vy;
  }
}
