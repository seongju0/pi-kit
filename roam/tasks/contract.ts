import { admin, obj, participant } from "@earendil-works/pi-roam/v1";
import { AgentTools } from "@earendil-works/pi-roam/v1/harness";
import { kit } from "../../plugin.ts";

export const taskMessages = kit.messages({ en: {
  tasksTitle: "Kit tasks",
  tasksUse: "Use session tasks",
} }, "tasks");

// An administrator opts in by making this thing. No seed; it holds no task data.
export const TasksKind = kit.thing("tasks", {
  version: 1,
  implements: AgentTools,
  make: { atLeast: admin, for: "people" },
  override: true,
  input: obj({}),
  state: {},
  methods: {},
  ticks: {
    use: { label: taskMessages.message("tasksUse"), gives: [], for: "agents", atLeast: participant },
  },
});
