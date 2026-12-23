import type { FacetHost, PiRoamPrincipal } from "@earendil-works/pi-roam/v1";
import { thingServer } from "@earendil-works/pi-roam/v1/server";
import { TasksKind } from "./contract.ts";

export function registerTasksServer(host: FacetHost<PiRoamPrincipal>): void {
  thingServer(host, TasksKind, { implement: () => ({}) });
}
