import { execFileSync } from "node:child_process";
import { access, cp, glob, mkdir, mkdtemp, realpath, rm, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repo = dirname(dirname(fileURLToPath(import.meta.url)));
if (!process.env.PI_ROAM_DIR) {
  throw new Error("Set PI_ROAM_DIR to the installed @earendil-works/pi-roam package directory.");
}
const sdk = await realpath(process.env.PI_ROAM_DIR);
const cli = join(sdk, "dist/pi-roam.js");
const tsc = join(repo, "node_modules/typescript/bin/tsc");
await access(cli);
await access(tsc);

const scratch = await mkdtemp(join(tmpdir(), "pi-kit-roam-check-"));
try {
  const cwd = join(scratch, "checkout");
  const home = join(scratch, "home");
  const temp = join(scratch, "tmp");
  const deps = join(cwd, "node_modules");
  const scope = join(deps, "@earendil-works");
  await mkdir(scope, { recursive: true });
  await mkdir(join(deps, "@types"));
  await mkdir(home);
  await mkdir(temp);

  // Copy the source: Node must load it and the tests from outside node_modules.
  for (const path of ["package.json", "README.md", "plugin.json", "plugin.ts", "roam", "extensions"]) {
    await cp(join(repo, path), join(cwd, path), { recursive: true });
  }
  for await (const path of glob(["worker.ts", "server.ts", "contract.ts", "web.ts"], { cwd: repo })) {
    await cp(join(repo, path), join(cwd, path));
  }
  await cp(join(repo, "tsconfig.roam.json"), join(cwd, "tsconfig.json"));
  await symlink(sdk, join(scope, "pi-roam"), "junction");
  await symlink(join(repo, "node_modules/@earendil-works/pi-ai"), join(scope, "pi-ai"), "junction");
  await symlink(join(repo, "node_modules/@types/node"), join(deps, "@types/node"), "junction");

  const tests = [];
  for await (const path of glob("roam/**/tests/*.test.ts", { cwd })) tests.push(path);
  if (tests.length === 0) throw new Error("No Roam tests found under roam/**/tests/*.test.ts.");

  // Do not inherit credentials, Node preloads, or paths to personal state.
  const env = { HOME: home, USERPROFILE: home, TMPDIR: temp, TMP: temp, TEMP: temp, XDG_RUNTIME_DIR: temp };
  const run = args => execFileSync(process.execPath, args, { cwd, env, stdio: "inherit" });
  run([tsc, "-p", "tsconfig.json"]);
  run([cli, "plugin", "check", "."]);
  run(["--import", "@earendil-works/pi-roam/v1/testing/register", "--test", ...tests.sort()]);
} finally {
  await rm(scratch, { recursive: true, force: true });
}
