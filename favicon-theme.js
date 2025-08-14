(function(){
  const FAVI_ID = "favicon";
  const framesDark  = ["dark-frame1.png","dark-frame2.png","dark-frame3.png","dark-frame4.png"];
  const framesLight = ["light-frame1.png","light-frame2.png","light-frame3.png","light-frame4.png"];
  const SPEED = 200; // ms

  function currentTheme(){
    const attr = document.documentElement.getAttribute("data-theme");
    if (attr === "light") return "light";
    if (!attr) {
      return window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    }
    return "dark";
  }

  let i = 0;
  let timer = null;

  function startAnim(){
    stopAnim();
    const theme = currentTheme();
    const frames = theme === "light" ? framesLight : framesDark;
    const fav = document.getElementById(FAVI_ID);
    if (!fav) return;
    fav.href = frames[0];
    i = 0;
    timer = setInterval(() => {
      fav.href = frames[i];
      i = (i + 1) % frames.length;
    }, SPEED);
  }

  function stopAnim(){
    if (timer) { clearInterval(timer); timer = null; }
  }

  const obs = new MutationObserver(() => startAnim());
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  if (window.matchMedia) {
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    mq.addEventListener?.("change", startAnim);
    mq.addListener?.(startAnim);
  }

  startAnim();
})();
