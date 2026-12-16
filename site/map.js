function caller(file) {
  const ref = "7de9cb8dc2a7235b1dc6e8d11b261462e481fa94";
  const event =
    workflow === "release"
      ? "  push:\n    tags: ['v*']"
      : workflow === "image"
        ? "  workflow_dispatch:"
        : "  pull_request:";
  const permissions =
    workflow === "release"
      ? "  actions: read\n  packages: write\n  id-token: write"
      : workflow === "codeql"
        ? "  actions: read\n  security-events: write"
        : "";
  const input =
    workflow === "hygiene"
      ? "dependencies: false"
      : workflow === "codeql"
        ? "language: " + (repoIndex === 1 ? "python" : "javascript-typescript")
        : workflow === "infra"
          ? "framework: terraform"
          : "";
  return [
    "name: " + stacks[repoIndex][0],
    "on:",
    event,
    "permissions:",
    "  contents: read",
    permissions,
    "jobs:",
    "  example:",
    "    uses: edcampbe/github-pipelines/" + file + "@" + ref,
    input && "    with:",
    input && "      " + input,
  ]
    .filter(Boolean)
    .join("\n");
}
const stacks = [
  ["naruto-rasengan-web", "Node.js", "security node codeql review updates"],
  ["gojo-infinity-api", "Python", "python security codeql review"],
  ["ichigo-bankai-service", "Java", "java security"],
  ["killua-godspeed-worker", ".NET", "dotnet security"],
  ["kakashi-chidori-cli", "Go", "go security"],
  ["gaara-sand-shield-cluster", "Terraform / K8s", "infra security image"],
  ["vegeta-final-flash-image", "Docker", "image release security"],
  ["goku-kamehameha-docs", "Static", "static hygiene"],
];
const el = (id) => document.getElementById(id);
let repoIndex = 0,
  workflow = "security",
  tool = "Gitleaks",
  code = false;
function choices(id, items, current, select) {
  el(id).replaceChildren(
    ...items.map(([key, label, sub]) => {
      const b = document.createElement("button");
      b.textContent = label;
      if (sub) {
        const e = document.createElement("em");
        e.textContent = sub;
        b.append(e);
      }
      b.setAttribute("aria-pressed", String(key === current));
      b.onclick = () => {
        select(key);
        render();
        el(id)
          .querySelector("[aria-pressed=true]")
          .focus({ preventScroll: true });
        if (innerWidth <= 680)
          el(
            { repos: "flows", flows: "tools", tools: "panel" }[id],
          ).scrollIntoView({ block: "nearest" });
      };
      return b;
    }),
  );
}
function draw() {
  const svg = el("lines");
  svg.replaceChildren();
  const box = svg.getBoundingClientRect();
  if (!box.width) return;
  for (const [start, end, color] of [
    ["repos", "flows", "#00ff9d"],
    ["flows", "tools", "#65caff"],
  ]) {
    const a = el(start)
      .querySelector("[aria-pressed=true]")
      .getBoundingClientRect();
    for (const button of el(end).children) {
      const b = button.getBoundingClientRect(),
        active = button.getAttribute("aria-pressed") === "true";
      const x = a.right - box.left,
        y = a.top + a.height / 2 - box.top,
        u = b.left - box.left,
        v = b.top + b.height / 2 - box.top,
        m = (x + u) / 2;
      const path = document.createElementNS(svg.namespaceURI, "path");
      path.setAttribute("d", `M${x} ${y} C${m} ${y} ${m} ${v} ${u} ${v}`);
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", active ? color : "#454961");
      path.setAttribute("stroke-width", active ? "2.4" : "1.3");
      svg.append(path);
    }
  }
}
function render() {
  const ids = stacks[repoIndex][2].split(" ");
  if (!ids.includes(workflow)) workflow = ids[0];
  const tools = workflows[workflow][3].split(" ");
  if (!tools.includes(tool)) tool = tools[0];
  choices(
    "repos",
    stacks.map(([n, t], i) => [i, n, t]),
    repoIndex,
    (i) => {
      repoIndex = i;
      workflow = stacks[i][2].split(" ")[0];
      tool = null;
    },
  );
  choices(
    "flows",
    ids.map((k) => [k, workflows[k][1], workflows[k][2]]),
    workflow,
    (k) => {
      workflow = k;
      tool = null;
    },
  );
  choices(
    "tools",
    tools.map((t) => [t, t.replace("-", " ")]),
    tool,
    (k) => (tool = k),
  );
  draw();
  panel();
}
function panel() {
  const [description, problem, fix, extra] = examples[tool];
  el("tool").textContent = tool.replace("-", " ");
  el("example").setAttribute("aria-pressed", String(!code));
  el("code").setAttribute("aria-pressed", String(code));
  const body = el("body");
  body.replaceChildren();
  function add(tag, text, target = body) {
    const child = document.createElement(tag);
    child.textContent = text;
    target.append(child);
    return child;
  }
  if (!code) {
    add("p", description);
    const row = add("div", "");
    row.className = "compare";
    for (const [label, value] of [
      ["SAMPLE FAILURE", problem],
      ["HOW TO FIX IT", fix],
    ]) {
      const col = add("div", "", row);
      add("small", label, col);
      add("p", value, col);
    }
  } else {
    const file = workflows[workflow][0];
    if (workflow !== "updates") {
      add(
        "small",
        stacks[repoIndex][0] + " / .github/workflows/ci.yml · SAMPLE CALLER",
      );
      add("pre", caller(file)).tabIndex = 0;
    } else {
      add(
        "p",
        "Install this template in .github/dependabot.yml. Dependabot runs on its own schedule.",
      );
    }
    const nested =
      extra || (workflow === "release" ? workflows.image[0] : null);
    for (const path of new Set([nested, file].filter(Boolean))) {
      const link = add("a", path + " ↗");
      link.href =
        "https://github.com/edcampbe/github-pipelines/blob/main/" + path;
      add("pre", yaml[path]).tabIndex = 0;
    }
  }
}
el("example").onclick = () => {
  code = false;
  panel();
};
el("code").onclick = () => {
  code = true;
  panel();
};
new ResizeObserver(draw).observe(el("board"));
render();
