type Link = { code: string; url: string; hits: number };

const form = document.querySelector<HTMLFormElement>("#form")!;
const list = document.querySelector<HTMLUListElement>("#links")!;

async function render() {
  const links: Link[] = await fetch("/api/links").then((r) => r.json());
  list.replaceChildren(
    ...links.map((link) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = `/l/${link.code}`;
      a.textContent = `/l/${link.code}`;
      const meta = document.createElement("small");
      meta.textContent = ` → ${link.url} (${link.hits} hits)`;
      li.append(a, meta);
      return li;
    }),
  );
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const url = new FormData(form).get("url");
  const res = await fetch("/api/links", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
  if (res.ok) form.reset();
  await render();
});

render();
