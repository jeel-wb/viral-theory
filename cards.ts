import "./cards.css";

const topics: Record<string, [string, string, string]> = {
  about: ["studio", "people-group", "We never forget that."],
  services: ["brand", "layer-group", "we do"],
  why: ["performance", "lightbulb", "emotion."],
  contact: ["social", "earth-americas", "Let’s grow it together."],
  process: ["print", "compass", "we work"],
  digital: ["tech", "satellite", "Services"],
  offline: ["print", "pen-nib", "Offline Services"],
  solutions: ["custom", "wand-magic-sparkles", "Your plan should be too."],
  branding: ["brand", "pen-nib", "people believe in."],
  theory: ["studio", "rocket", "Emotion wins them."],
};
const captions: Record<string, string> = {
  studio: "A camera lens, brass pen and The Viral Theory notebook",
  brand: "Ivory and midnight editions of The Viral Theory brand book",
  print: "Printed business cards and a palette of material samples",
  social: "Mobile brand artwork alongside a lens and brand book",
  tech: "An aluminium keyboard with code keys",
  performance: "A sculpted chart of metal columns",
  search: "A brass magnifier over the brand mark",
  custom: "A custom arrangement of interlocking metal blocks",
};
const art = (name: string) =>
  '<img class="still-life" loading="lazy" src="/studio/' +
  name +
  '.webp" alt="' +
  captions[name] +
  '">';
const icon = (name: string) =>
  '<i aria-hidden="true" class="glyph" style="--icon:url(/icons/' +
  name +
  '.svg)"></i>';
const expand = (id: string, part: string, label: string) =>
  '<a class="expand" href="#' +
  id +
  "/" +
  part +
  '" target="_blank" rel="noopener" aria-label="Expand ' +
  label +
  ' in a new tab">Expand ' +
  icon("arrow-up-right-from-square") +
  "</a>";

export function setupCards(articles: HTMLElement[]) {
  for (const el of articles) {
    if (!el.dataset.world) continue;
    const [shot, symbol, accent] = topics[el.id];
    const title = el.querySelector<HTMLElement>("h1,h2,h3")!;
    title.classList.add("headline");
    const line = title.textContent!.trim().replace(/\s+/g, " ");
    if (line.endsWith(accent)) {
      const em = document.createElement("em");
      em.textContent = accent;
      title.replaceChildren(line.slice(0, -accent.length), em);
    }
    const label = el.querySelector("small")!;
    label.innerHTML = icon(symbol) + el.dataset.title;
    const lead = el.querySelector(":scope > p");
    const category = el.querySelector(":scope > .categories");
    const anchor =
      category && !el.classList.contains("category") ? category : lead || title;
    const cardImage = '<div class="art">' + art(shot) + "</div>";
    anchor.insertAdjacentHTML(
      "afterend",
      '<div class="feature-art">' +
        cardImage +
        expand(el.id, "read", el.dataset.title!) +
        "</div>",
    );
    if (el.id === "contact")
      el.querySelector("form")!.after(el.querySelector(".feature-art")!);
    if (el.id === "about")
      el.querySelectorAll("p")[2].insertAdjacentHTML(
        "afterend",
        '<div class="more art">' + art("brand") + "</div>",
      );
    for (const child of el.querySelectorAll(
      ":scope > p,:scope > h3:not(.headline),:scope > ul",
    )) {
      if (child !== lead) child.classList.add("more");
    }
    const offers = el.querySelectorAll<HTMLDetailsElement>(".offer");
    const photos =
      el.id === "offline"
        ? ["print", "brand"]
        : ["social", "tech", "performance", "search", "custom"];
    const icons =
      el.id === "offline"
        ? ["print", "pen-nib"]
        : [
            "share-nodes",
            "code",
            "chart-line",
            "magnifying-glass",
            "layer-group",
          ];
    offers.forEach((offer, i) => {
      const summary = offer.querySelector("summary")!;
      offer.open = false;
      offer.dataset.part = photos[i];
      summary.insertAdjacentHTML("afterbegin", icon(icons[i]));
      summary.insertAdjacentHTML(
        "afterend",
        '<div class="art">' + art(photos[i]) + "</div>",
      );
      offer.insertAdjacentHTML(
        "beforeend",
        expand(el.id, photos[i], summary.textContent!),
      );
    });
    const facts = el.querySelector(".facts")!;
    facts.insertAdjacentHTML(
      "beforeend",
      expand(el.id, "facts", el.dataset.world + " facts"),
    );
  }
}

export function showCard(
  item: HTMLElement | undefined,
  part: string | undefined,
) {
  const focused = !!item?.dataset.world && !!part;
  document.body.classList.toggle("reading", focused);
  if (!item?.dataset.world) return;
  item.querySelectorAll("details").forEach(d => { d.open = focused; });
  document.title = item.dataset.title + " | The Viral Theory";
}
