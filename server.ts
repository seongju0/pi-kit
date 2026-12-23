import { defineFacet } from "@earendil-works/pi-roam/v1";
import { thingServer } from "@earendil-works/pi-roam/v1/server";
import { WebSearch } from "./contract.ts";
import { registerTasksServer } from "./roam/tasks/server.ts";

export default defineFacet((host) => {
  thingServer(host, WebSearch, { implement: () => ({}) });
  registerTasksServer(host);
});
