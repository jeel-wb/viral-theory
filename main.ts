import {setupCards,showCard} from "./cards";
import { controls, journey } from "./journey";
import { intro } from "./intro";
const sceneReady = new Promise<void>((resolve) => intro(resolve));
import type { start } from "./scene";
const $ = (id: string) => document.getElementById(id)!;
const main = document.querySelector("main")!,
  articles = [...document.querySelectorAll("article")];
setupCards(articles);
const homeTitle=document.title;
const nodes = articles.slice(0, 10).map(({ dataset }, i) => {
  const id = dataset.world!;
  const a = document.createElement("a");
  a.href = "#" + id;
  a.innerHTML =
    '<img src="/worlds/' + id + '.webp" alt=""><span>' + id + "</span>";
  a.setAttribute("aria-label", id + " · " + dataset.title);
  $("targets").append(a);
  document.querySelector(`.worldList [href="#${id}"]`)?.insertAdjacentHTML("beforeend",`<span>${dataset.title}</span>`);
  return a;
});
let engine: ReturnType<typeof start> | undefined,
  paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
const icon = (path: string) =>
  '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  path +
  '"/></svg>';
$("menu").setAttribute("aria-label","Menu");
$("menu").innerHTML =
  "Menu " + icon("M4 5h5v5H4zM15 5h5v5h-5zM4 15h5v5H4zM15 15h5v5h-5z");
$("back").innerHTML = icon("M19 12H5m6-6-6 6 6 6") + "Back";
$("full").innerHTML = icon("M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7");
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
$("menu").onclick = () => (location.hash = "directory");
function leavePage() {
  location.hash = document.body.classList.contains("reading") ? location.hash.split("/")[0] : "";
}
$("back").onclick = leavePage;
onkeydown = (e) => {
  if (e.key === "Escape") leavePage();
};
let previous = 0,
  version = 0;

let closing = 0;
function route() {
  clearTimeout(closing);
  if (
    !location.hash &&
    main.classList.contains("ready") &&
    !paused &&
    !main.classList.contains("flight")
  ) {
    main.classList.add("out");
    closing = window.setTimeout(renderRoute, 290);
  } else renderRoute();
}
function renderRoute() {
  main.classList.remove("out");
  const token = ++version,
    [key,part] = location.hash.slice(1).split("/"),
    item = articles.find((a) => a.id === key || a.dataset.world === key),
    i = item ? articles.indexOf(item) : -1;
  showCard(item,part);
  if(!item?.dataset.world)document.title=homeTitle;
  document.body.classList.toggle("open", !!item);
  main.classList.remove("ready");
  document.body.classList.toggle("detail", !!item?.dataset.world);
  document.body.style.setProperty("--poster",item?.dataset.world ? "url(/worlds/"+item.dataset.world+".webp)" : "none");
  if (item?.classList.contains("category")) previous = -1;
  main.style.setProperty(
    "--accent",
    [
      "#ffd397",
      "#dccbb6",
      "#ffce84",
      "#78dceb",
      "#ff9c7c",
      "#ffd09a",
      "#ffe2a6",
      "#91f0ff",
      "#9abaff",
      "#f0cbb4",
    ][i] || "#ffd397",
  );
  main.classList.toggle("flight", key === "belt");
  articles.forEach((a) => (a.hidden = a !== item));
  const finish = () => {
    if (token !== version) return;
    if (item) {
      main.dataset.effect = String(i % 4);
      main.classList.add("ready");
      $("back").focus({ preventScroll: true });
      main.scrollTop = 0;
      if (part && part !== "read") {
        const section = part === "facts" ? item.querySelector(".facts") :
          [...item.querySelectorAll<HTMLElement>(".offer")].find(d => d.dataset.part === part);
        section?.scrollIntoView({block:"start"});
      }
      if (i < 10) { previous = i; journey.select(i); }
    } else if (token > 1)
      (previous < 0 ? $("menu") : document.body.classList.contains("single") ? $("featured") : nodes[previous]).focus({
        preventScroll: true,
      });
  };
  if (document.body.classList.contains("reading")) finish();
  else if (engine) engine.go(key === "belt" ? 10 : i < 10 ? i : -1, finish);
  else finish();
}
onhashchange = route;
function fail() {
  engine = undefined;
  document.body.classList.add("fallback");
  journey.select(journey.index);
  $("pause").hidden = true;
  route();
}
pause();
controls(nodes, () => engine?.refresh());
route();
function startScene(){
if (document.body.classList.contains("reading")) return;
removeEventListener("hashchange",startScene);
if (
  !document
    .querySelector("canvas")!
    .getContext("webgl2", { antialias: true, alpha: true })
)
  fail();
else
  import("./scene")
    .then(async ({ start }) => {
      await sceneReady;
      engine = start(nodes, fail);
      if (location.hash) route();
    })
    .catch(fail);
}
addEventListener("hashchange",startScene);
startScene();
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

document.addEventListener("pointermove", (e) => {
  if (paused || e.pointerType !== "mouse") return;
  const x = e.clientX / innerWidth - 0.5,
    y = e.clientY / innerHeight - 0.5;
  main.style.setProperty("--lean", x * 3 + "deg");
  main.style.setProperty("--pitch", -y * 2 + "deg");
  const button = (e.target as Element).closest<HTMLElement>("button,.cta");
  if (button) {
    const r = button.getBoundingClientRect();
    button.style.translate =
      (e.clientX - r.left - r.width / 2) * 0.06 +
      "px " +
      (e.clientY - r.top - r.height / 2) * 0.1 +
      "px";
    button.onpointerleave = () => (button.style.translate = "");
  }
});
