import type { start } from "./scene";
const $ = (id: string) => document.getElementById(id)!;
const main = document.querySelector("main")!,
  articles = [...document.querySelectorAll("article")];
const nodes = articles.slice(0, 10).map(({ id }) => {
  const a = document.createElement("a");
  a.href = "#" + id;
  a.innerHTML = "<span>" + id + "</span>";
  $("targets").append(a);
  return a;
});
let engine: ReturnType<typeof start> | undefined,
  paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
const icon = (path: string) =>
  '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  path +
  '"/></svg>';
$("menu").innerHTML =
  "Menu " + icon("M4 5h5v5H4zM15 5h5v5h-5zM4 15h5v5H4zM15 15h5v5h-5z");
$("explore").innerHTML =
  icon(
    "M12 2a10 10 0 1 0 .01 0M8 16l2-6 6-2-2 6zM12 2v2M12 20v2M2 12h2M20 12h2",
  ) + "Explore planets";
$("back").innerHTML = icon("M19 12H5m6-6-6 6 6 6") + "Back";
$("full").innerHTML = icon("M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7");
$("dock").insertAdjacentHTML(
  "beforebegin",
  '<div id="hint">' +
    icon("M7 8a5 5 0 0 1 10 0v8a5 5 0 0 1-10 0zM12 7v4") +
    "<span>Scroll to explore</span></div>",
);
function pause() {
  engine?.pause(paused);
  $("pause").innerHTML = icon(
    paused ? "M7 4l12 8-12 8z" : "M8 5h2v14H8zM15 5h2v14h-2z",
  );
  $("pause").ariaLabel = paused ? "Play motion" : "Pause motion";
  document.body.classList.toggle("still", paused);
}
$("pause").onclick = () => {
  paused = !paused;
  pause();
};
$("full").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
if (!document.fullscreenEnabled) $("full").hidden = true;
$("menu").onclick = $("explore").onclick = () => (location.hash = "directory");
$("back").onclick = () => (location.hash = "");
onkeydown = (e) => {
  if (e.key === "Escape") location.hash = "";
};
let previous = 0,
  version = 0;
function route() {
  const token = ++version,
    key = location.hash.slice(1),
    item = articles.find((a) => a.id === (key === "why" ? "neptune" : key)),
    i = item ? articles.indexOf(item) : -1;
  document.body.classList.toggle("open", !!item);
  main.classList.remove("ready");
  main.style.setProperty(
    "--accent",
    [
      "#ffc66d",
      "#dccbb6",
      "#ffce84",
      "#65d9f5",
      "#ff9c7c",
      "#ffd09a",
      "#ffe2a6",
      "#91f0ff",
      "#9abaff",
      "#f0cbb4",
    ][i] || "#ffc66d",
  );
  main.classList.toggle("flight", key === "belt");
  articles.forEach((a) => (a.hidden = a !== item));
  const finish = () => {
    if (token !== version) return;
    if (item) {
      main.classList.add("ready");
      $("back").focus({ preventScroll: true });
      main.scrollTop = key === "why" ? $("why").offsetTop - 80 : 0;
      if (i < 10) previous = i;
    } else if (token > 1) nodes[previous].focus({ preventScroll: true });
  };
  if (engine) engine.go(key === "belt" ? 10 : i < 10 ? i : -1, finish);
  else finish();
}
onhashchange = route;
function fail() {
  engine = undefined;
  document.body.classList.add("fallback");
  $("pause").hidden = true;
  route();
}
pause();
route();
if (
  !document
    .querySelector("canvas")!
    .getContext("webgl2", { antialias: true, alpha: true })
)
  fail();
else
  import("./scene")
    .then(({ start }) => {
      engine = start(nodes, fail);
      if (location.hash) route();
    })
    .catch(fail);
const form = document.querySelector("form")!;
form.onsubmit = async (e) => {
  e.preventDefault();
  const out = form.querySelector("output")!,
    button = form.querySelector("button")!;
  button.disabled = true;
  out.textContent = "Sending…";
  try {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok || !(await res.json()).sent) throw Error();
    form.reset();
    out.textContent = "Message sent.";
  } catch {
    out.textContent =
      "Message not sent. Please check your details or try again later.";
  } finally {
    button.disabled = false;
  }
};
