export function makeFps(update: (fps: string) => void) {
  let frames = 0;
  let last = performance.now();
  return () => {
    frames++;
    const now = performance.now();
    if (now - last >= 500) {
      const fps = (frames * 1000) / (now - last);
      update(fps.toFixed(1));
      frames = 0;
      last = now;
    }
  };
}
