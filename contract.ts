import { admin, viewer } from "@earendil-works/pi-roam/v1";
import { AgentTools } from "@earendil-works/pi-roam/v1/harness";
import { kit } from "./plugin.ts";

export const searchMessages = kit.messages({ en: {
  searchTitle: "Kit web search",
  searchUse: "Search the public web with a model provider",
  searchHidden: "Kit web search is disabled here.",
} });

// No seed: a person must make this setting before any agent gets the tool.
export const WebSearch = kit.thing("web-search", {
  version: 1,
  implements: AgentTools,
  override: true,
  make: { atLeast: admin, for: "people" },
  state: {},
  ticks: {
    use: { for: "agents", atLeast: viewer, label: searchMessages.message("searchUse") },
  },
});
