// Keeps the site smooth on slow computers and phones.
//
// "Lite" mode = the class `lite` on <html>. It looks almost the same, but skips the
// expensive extras (3D canvas, blur behind glass, endless swaying). It is switched on
// - before the first paint for weak devices or data saver (script in layout.tsx), or
// - while running, if the frames turn out to be slow (WorldGL.tsx).
// Add ?lite to the address to see it on any computer.

export const isLite = () => document.documentElement.classList.contains("lite");
export const goLite = () => document.documentElement.classList.add("lite");

export const liteScript = `try{var n=navigator,c=n.connection;if(/[?&]lite/.test(location.search)||(c&&c.saveData)||(n.deviceMemory&&n.deviceMemory<=4)||(n.hardwareConcurrency&&n.hardwareConcurrency<=4))document.documentElement.classList.add('lite')}catch(e){}`;

// Pauses the endless CSS animations of every section that is off screen
export function pauseOffscreen(sections: Iterable<Element>, root: Element | null = null) {
  const io = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle("is-off", !e.isIntersecting)), { root, rootMargin: "100px 0px" });
  for (const s of sections) io.observe(s);
  return () => io.disconnect();
}
