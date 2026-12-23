import { defineFacet } from "@earendil-works/pi-roam/v1";
import { builtInKindOf, ModelProvider, SessionModels } from "@earendil-works/pi-roam/v1/providers";
import { chord } from "@earendil-works/pi-roam/v1/worker";
import { thingHarness, type InterfaceHeld } from "@earendil-works/pi-roam/v1/worker/harness";
import { WebSearch } from "./contract.ts";
import { webSearchTool } from "./roam/search.ts";
import { registerTasksWorker } from "./roam/tasks/worker.ts";

const anthropic = builtInKindOf("anthropic")!;
const codex = builtInKindOf("openai-codex")!;

export default defineFacet((_host, self) => {
  registerTasksWorker(self);
  let providers: readonly InterfaceHeld<typeof ModelProvider>[] = [];
  thingHarness(self, ModelProvider, (held) => {
    providers = held;
    return {};
  });
  let nearest: string | undefined;
  thingHarness(self, WebSearch, (settings, { here, agent }) => {
    const setting = settings.at(-1);
    nearest = setting?.thing;
    if (!setting?.granted.has("use")) return {};
    return { description: "Search the public web with a signed-in model provider.", tools: [webSearchTool({
      enabled: () => nearest === setting.thing && here.state.value.kind === "live" &&
        agent.state.value.kind === "live" && setting.ref.state.value.kind === "live" && setting.ref.granted.has("use"),
      account: (id) => {
        const held = providers.find((entry) => entry.thing === id);
        if (!held) return undefined;
        const { thing, ref } = held;
        const usable = () => providers.some((current) => current.ref === ref && current.thing === thing) && ref.state.value.kind === "live" && ref.granted.has("use");
        const kind = held.kind === anthropic.name ? anthropic : held.kind === codex.name ? codex : undefined;
        if (!kind || !usable()) return undefined;
        return {
          kind: held.kind,
          signedIn: (method) => usable() && ref.info.value.status === "signedIn" && ref.info.value.method === method,
          definition: (model, context) => chord(async (ctx) => {
            if (ctx.principal?.kind !== "worker") throw new Error("Search requires the session worker.");
            const catalog = await ctx.get(SessionModels, { workspace: ctx.principal.session, agents: "own" });
            if (!catalog.definition) throw new Error("Search catalog unavailable.");
            return catalog.definition({ provider: thing, model }, ctx);
          }, context),
          authorize: (context) => chord(async (ctx) => {
            if (ctx.principal?.kind !== "worker") throw new Error("Search requires the session worker.");
            const account = await ctx.get(kind.contract, { workspace: ctx.principal.session, thing });
            const stored = () => usable() && account.state.value.kind === "live" && account.source.value.kind === "stored" &&
              account.info.value.status === "signedIn" && account.info.value.method === (kind === anthropic ? "api_key" : "oauth");
            if (!stored() || !ref.authorize) throw new Error("Search requires a stored provider sign-in with Use.");
            // Public unbound authorization is only admitted when no provider setup is in force. Do not retry with weaker checks.
            const auth = await ref.authorize({}, ctx);
            if (!stored()) throw new Error("Search authorization changed.");
            return auth;
          }, context),
        };
      },
    })] };
  });
});
