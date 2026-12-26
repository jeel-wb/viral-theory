export function intro(prepare: () => void) {
  const stage = document.querySelector<HTMLElement>("#cinema")!;
  const film = stage.querySelector("video")!;
  const skip = stage.querySelector("button")!;
  const app = document.getElementById("experience")!;
  if (location.hash || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    stage.remove();
    prepare();
    return;
  }
  stage.hidden = false;
  app.inert = true;
  let timer = 0,
    finished = false,
    branded = false;
  function finish() {
    if (finished) return;
    finished = true;
    prepare();
    clearTimeout(timer);
    film.pause();
    stage.classList.add("exit");
    app.inert = false;
    if (stage.contains(document.activeElement))
      document.getElementById("menu")?.focus({ preventScroll: true });
    setTimeout(() => {
      stage.remove();
      film.removeAttribute("src");
      film.load();
    }, 500);
    removeEventListener("keydown", escape);
    removeEventListener("hashchange", finish);
  }
  function escape(e: KeyboardEvent) {
    if (e.key === "Escape") finish();
  }
  function reveal() {
    if (branded || finished) return;
    branded = true;
    film.pause();
    skip.disabled = true;
    window.setTimeout(prepare, 750);
    clearTimeout(timer);
    stage.classList.add("reveal");
    timer = window.setTimeout(finish, 1600);
  }
  skip.onclick = finish;
  addEventListener("hashchange", finish);
  addEventListener("keydown", escape);
  film.muted = true;
  film.onended = finish;
  film.onerror = reveal;
  film.onplaying = () => {
    if (!finished && !branded) {
      stage.classList.add("playing");
      clearTimeout(timer);
      timer = window.setTimeout(finish, 8500);
    }
  };
  timer = window.setTimeout(reveal, 4000);
  film.src = innerHeight * 1.33 > innerWidth ? "/intro-tall.mp4" : "/intro-wide.mp4";
  film.play().catch(reveal);
}
