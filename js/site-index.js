/* The static directory works without JavaScript. Add new local articles
   from the maintained series indexes without replacing the fallback links. */
"use strict";
for (const group of document.querySelectorAll("details[data-series]")) {
  const dir = group.dataset.series;
  const base = new URL(dir + "/", window.location.href);
  const list = group.querySelector("ul");
  const count = group.querySelector(".count");
  const first = list.firstChild;
  const known = new Set(Array.from(list.querySelectorAll("a"), (a) => a.href));
  fetch(new URL("index.html", base), {cache: "no-cache"})
    .then((response) => {
      if (!response.ok) throw new Error("Series index unavailable");
      return response.text();
    })
    .then((html) => {
      const doc = new DOMParser().parseFromString(html, "text/html");
      for (const entry of doc.querySelectorAll("main a[href]")) {
        const href = entry.getAttribute("href");
        if (!/^(?:\.\/)?[\w.-]+\.html$/.test(href)) continue;
        const url = new URL(href, base);
        const title = entry.textContent.trim();
        if (!title || url.href === new URL("index.html", base).href || known.has(url.href)) continue;
        const link = document.createElement("a");
        link.href = url.href;
        link.textContent = title;
        const item = document.createElement("li");
        item.append(link);
        list.insertBefore(item, first);
        known.add(url.href);
      }
      count.textContent = "（" + known.size + "）";
    })
    .catch(() => {}); // Preserve the complete published fallback.
}
