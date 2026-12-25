// Ordinary stock Pi local-package discovery from the actual npm dry-run inventory.
// No pi install, lifecycle dispatch, provider calls or personal discovery roots.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFile, mkdir, mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repo = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const resourceRoot = repo;
const sdkRoot = process.env.PI_TEST_PACKAGE_ROOT ?? join(repo, "node_modules/@earendil-works/pi-coding-agent");
const scratch = await mkdtemp(join(tmpdir(), "herdr-resources-package-"));
const previous = { HOME: process.env.HOME, PI_CODING_AGENT_DIR: process.env.PI_CODING_AGENT_DIR };
try {
  const home = join(scratch, "home"), agentDir = join(scratch, "agent"), cwd = join(scratch, "project"), packaged = join(scratch, "package");
  await Promise.all([home, agentDir, cwd, packaged].map(path => mkdir(path)));
  process.env.HOME = home; process.env.PI_CODING_AGENT_DIR = agentDir;
  const manifest = JSON.parse(await readFile(join(resourceRoot, "package.json"), "utf8"));
  assert.equal(manifest.private, true);
  assert.equal(manifest.name, "pi-kit-agent-resources");
  assert.equal(manifest.engines.node, ">=26");
  assert.deepEqual(manifest.pi, {
    extensions: ["./extensions/task/index.ts", "./extensions/web-search/index.ts"],
    skills: ["./skills"],
  });
  const supplied = ["@earendil-works/pi-coding-agent", "@earendil-works/pi-ai", "@earendil-works/pi-agent-core", "@earendil-works/pi-tui", "typebox"];
  for (const name of supplied) {
    assert.equal(manifest.peerDependencies[name], "*");
    assert.equal(manifest.dependencies?.[name], undefined, "Pi supplies its own runtime packages");
    assert.equal(manifest.devDependencies[name], name === "typebox" ? "1.3.27" : "1.8.0");
  }
  const roam = "@earendil-works/pi-roam";
  assert.equal(manifest.peerDependencies[roam], "^1.10.0");
  assert.equal(manifest.peerDependenciesMeta[roam].optional, true);
  assert.equal(manifest.dependencies?.[roam], undefined, "Stock Pi does not install the Roam SDK");
  const plugin = JSON.parse(await readFile(join(resourceRoot, "plugin.json"), "utf8"));
  assert.equal(plugin.name, "seongju.pi-kit");
  assert.equal(plugin.version, manifest.version);
  assert.equal(plugin.default, "off", "Roam does not enable Pi Kit by default");
  const [inventory] = JSON.parse(execFileSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], { cwd: resourceRoot, encoding: "utf8", env: { ...process.env, npm_config_cache: join(scratch, "npm-cache") } }));
  const files = inventory.files.map(file => file.path).sort();
  assert.ok(files.length > 0);
  assert.ok(!files.some(path => /^(host|herdr-app|install|bin|extension|scripts|agent-resources)\//.test(path)), "Standalone Kit ships no chat runtime, installer or development harness");
  assert.ok(!files.some(path => path.startsWith("extensions/statusline/") || path === "extensions/lib/status-style.ts"), "Retired statusline and custom result styling must not ship");
  assert.ok(!files.some(path => /(^|\/)AGENTS\.md$/.test(path)), "Kit templates must not become implicit context files");
  assert.ok(!files.some(path => /(^|\/)(tests|node_modules|dist)(\/|$)|(^|\/)tsconfig[^/]*\.json$|\.tsbuildinfo$/.test(path)), "No tests, dev harness, built trees or typecheck files ship");
  for (const file of ["defaults/settings.json", "defaults/AGENTS.template.md", "LICENSE", "licenses/agent-stuff-MIT.txt", "README.md", "skills/checkout/checkout.mjs", "skills/checkout/checkout.sh", "skills/engineering/code-changes.md"]) assert.ok(files.includes(file), `Shipped ${file}`);
  assert.ok(!files.some(path => path.startsWith("examples/")), "Retired example guidance must not ship");
  assert.deepEqual(JSON.parse(await readFile(join(resourceRoot, "defaults/settings.json"), "utf8")), {
    defaultTools: ["+codemode"], steeringMode: "all", followUpMode: "all",
  }, "Ship exactly the agreed native-focused preset");
  assert.match(await readFile(join(resourceRoot, "README.md"), "utf8"), /https:\/\/github\.com\/seongju0\/agent-stuff/, "The package keeps source attribution");
  assert.match(await readFile(join(resourceRoot, "LICENSE"), "utf8"), /Copyright \(c\) 2026 Adam Chmara/);
  assert.match(await readFile(join(resourceRoot, "licenses/agent-stuff-MIT.txt"), "utf8"), /Copyright \(c\) 2026 Seongju Lee/);
  const expectedResources = [];
  const walk = async relative => {
    for (const entry of await readdir(join(resourceRoot, relative), { withFileTypes: true })) {
      if (entry.name.startsWith(".") || ["tests", "node_modules", "dist"].includes(entry.name) || /^tsconfig.*\.json$|\.tsbuildinfo$/.test(entry.name)) continue;
      const path = `${relative}/${entry.name}`;
      if (entry.isDirectory()) await walk(path); else if (entry.isFile()) expectedResources.push(path);
    }
  };
  const resourceDirectories = ["skills", "extensions", "roam"];
  for (const directory of resourceDirectories) await walk(directory);
  assert.deepEqual(files.filter(path => resourceDirectories.some(dir => path.startsWith(`${dir}/`))), expectedResources.sort(), "Complete resource helpers/references ship, not just TS entry files");
  for (const file of ["plugin.json", "plugin.ts"]) assert.ok(files.includes(file), `Shipped ${file}`);
  for (const file of await readdir(resourceRoot)) {
    if (["worker.ts", "server.ts", "contract.ts", "web.ts"].includes(file)) assert.ok(files.includes(file), `Shipped ${file}`);
  }
  for (const path of files) {
    await mkdir(dirname(join(packaged, path)), { recursive: true });
    await copyFile(join(resourceRoot, path), join(packaged, path));
  }
  // Verify closure from the standalone package, not files left in the checkout.
  const checkMarkdown = async directory => {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const file = join(directory, entry.name);
      if (entry.isDirectory()) { await checkMarkdown(file); continue; }
      if (!entry.name.endsWith(".md")) continue;
      const body = await readFile(file, "utf8");
      for (const [, target] of body.matchAll(/\[[^\]]+\]\(([^\s)]+)\)/g)) {
        if (/^[a-z][a-z\d+.-]*:/i.test(target) || target.startsWith("#")) continue;
        await assert.doesNotReject(readFile(join(dirname(file), target.split("#")[0])), `Missing packaged reference ${file}: ${target}`);
      }
    }
  };
  await checkMarkdown(packaged);
  const { loadProjectContextFiles } = await import(pathToFileURL(join(sdkRoot, "dist/core/resource-loader.js")));
  assert.deepEqual(loadProjectContextFiles({ cwd: join(packaged, "defaults"), agentDir }), [], "The shipped template is not auto-loaded even when running inside defaults");
  const { DefaultResourceLoader, SettingsManager } = await import(pathToFileURL(join(sdkRoot, "dist/index.js")));
  const loader = new DefaultResourceLoader({ cwd, agentDir, settingsManager: SettingsManager.inMemory({ packages: [packaged] }), disabledBuiltinExtensions: ["mcp"], noPromptTemplates: true, noThemes: true, noContextFiles: true });
  await loader.reload();
  const loaded = loader.getExtensions();
  assert.deepEqual(loaded.errors, []);
  assert.deepEqual(loaded.extensions.map(e => e.path).sort(), manifest.pi.extensions.map(path => join(packaged, path)).sort(), "Only the two manifest defaults load through ordinary package settings");
  for (const name of ["task", "web_search"]) assert.equal(loaded.extensions.filter(e => e.tools.has(name)).length, 1, `Exactly one ${name} owner`);
  assert.ok(!files.some(path => /^(extensions\/(workflow|orchestration|handoff)|skills\/orchestrate)\//.test(path)));
  for (const name of ["continue", "move", "no-sleep", "view"]) {
    assert.ok(files.includes(`extensions/${name}/index.ts`), `Optional ${name} source ships`);
    assert.ok(!loaded.extensions.some(e => e.path === join(packaged, "extensions", name, "index.ts")), `Optional ${name} remains disabled`);
  }
  assert.ok(!loaded.extensions.some(e => /herdr-chat-native|herdr-chat-lock|statusline/.test(e.path)));
  const skills = loader.getSkills();
  assert.deepEqual(skills.diagnostics, []);
  const skillDirectories = [];
  for (const entry of await readdir(join(packaged, "skills"), { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    try { await readFile(join(packaged, "skills", entry.name, "SKILL.md")); skillDirectories.push(entry.name); }
    catch (error) { if (error.code !== "ENOENT") throw error; }
  }
  assert.equal(skills.skills.length, 13, "Preserve the selected discovered skill inventory");
  assert.deepEqual(skills.skills.map(skill => skill.name).sort(), skillDirectories.sort());
  for (const name of ["research", "plan", "deliver", "review", "roam"]) assert.equal(skills.skills.filter(skill => skill.name === name).length, 1);
  assert.ok(!skills.skills.some(skill => skill.name === "search-browser"), "Retired Search browser skill is not discovered");
  assert.ok(!skills.skills.some(skill => ["engineering", "to-linear", "context"].includes(skill.name)));
  console.log(`PASS: stock local Pi package discovers two extension owners and ${skills.skills.length} skills from ${files.length} npm dry-run files; optional resources ship without auto-loading.`);
} finally {
  for (const [key, value] of Object.entries(previous)) if (value === undefined) delete process.env[key]; else process.env[key] = value;
  await rm(scratch, { recursive: true, force: true });
}
