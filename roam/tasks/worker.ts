import {
  agentTool, arr, described, forbidden, invalid, obj, oneOf, opt, str,
  type Context, type FacetSelf,
} from "@earendil-works/pi-roam/v1";
import { defineDoc, type ToolExecutionApi } from "@earendil-works/pi-roam/v1/worker";
import { answered, defineTool, thingHarness } from "@earendil-works/pi-roam/v1/worker/harness";
import { kit } from "../../plugin.ts";
import { apply, emptyState, statuses, taskViews, type Input } from "../../extensions/task/state.ts";
import { TasksKind } from "./contract.ts";

const Board = defineDoc({
  kind: kit.id("task-board"),
  scope: "session",
  version: 1,
  initial: emptyState,
  checkpointWhen: () => true,
});

const id = described(str(), "Task ID from tasks[0].id on create, or from list.");
const subject = described(str({ min: 1, max: 300 }), "Single-line task title.");
const description = described(str({ max: 20000 }), "Task context and acceptance criteria.");
const status = described(oneOf(...statuses), "Work status. Only completed tasks unblock dependents.");
const dependsOn = described(arr(id), "Complete list of prerequisite task IDs. [] clears dependencies.");
const Result = obj({ tasks: arr(obj({
  id, subject, description, status, dependsOn,
  blockedBy: described(arr(id), "Prerequisites that are not completed."),
  createdAt: described(str(), "Creation time in ISO 8601."),
  updatedAt: described(str(), "Last update time in ISO 8601."),
})) });

function select(input: Input, result: ReturnType<typeof apply>) {
  const tasks = taskViews(result.state);
  return { tasks: input.action === "list" ? tasks : tasks.filter(task => task.id === result.tasks[0]!.id) };
}

function applyInput(state: Parameters<typeof apply>[0], input: Input) {
  try {
    return apply(state, input);
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    throw invalid("args", error.message);
  }
}

export function registerTasksWorker(self: FacetSelf): void {
  let current: string | undefined;
  thingHarness(self, TasksKind, (things, { here, agent }) => {
    const nearest = things.at(-1);
    current = nearest?.thing;
    if (!nearest?.granted.has("use")) return {};
    const held = nearest;

    function authorize() {
      if (current !== held.thing || here.state.value.kind !== "live" ||
        agent.state.value.kind !== "live" || held.ref.state.value.kind !== "live" ||
        !held.ref.granted.has("use")) throw forbidden("Session tasks are not enabled here.");
    }

    async function read(input: Input, api: ToolExecutionApi, ctx: Context) {
      authorize();
      const state = (await api.snapshot(Board, ctx)) ?? emptyState();
      return answered(select(input, applyInput(state, input)));
    }

    async function write(input: Input, api: ToolExecutionApi, ctx: Context) {
      authorize();
      return answered(await api.commit(async tx => {
        const doc = await tx.doc(Board);
        authorize();
        ctx.abortSignal?.throwIfAborted();
        // Durable gives a transaction proxy; shared apply uses structuredClone on plain state.
        const result = applyInput(JSON.parse(JSON.stringify(doc)), input);
        doc.nextId = result.state.nextId;
        doc.tasks = result.state.tasks;
        return select(input, result);
      }, ctx));
    }

    return {
      description: "Track work in this Roam session. Does not execute tasks or launch workers.",
      tools: [
        defineTool({
          name: agentTool(TasksKind.name, "list"),
          description: "List tasks and their blockers in this session.",
          parameters: obj({}), structuredOutputSchema: Result, replay: "safe",
          execute: (_args, api, ctx) => read({ action: "list" }, api, ctx),
        }),
        defineTool({
          name: agentTool(TasksKind.name, "get"),
          description: "Read a task by its session-local ID.",
          parameters: obj({ id }), structuredOutputSchema: Result, replay: "safe",
          execute: (args, api, ctx) => read({ ...args, action: "get" }, api, ctx),
        }),
        defineTool({
          name: agentTool(TasksKind.name, "create"),
          description: "Create a pending task. If interrupted, list tasks before retrying.",
          parameters: obj({ subject, description, dependsOn: opt(dependsOn) }),
          structuredOutputSchema: Result, replay: "unsafe",
          execute: (args, api, ctx) => write({ ...args, action: "create" }, api, ctx),
        }),
        defineTool({
          name: agentTool(TasksKind.name, "update"),
          description: "Change supplied fields. A blocked task cannot start or complete. If interrupted, read the task before retrying.",
          parameters: obj({ id, subject: opt(subject), description: opt(description), status: opt(status), dependsOn: opt(dependsOn) }),
          structuredOutputSchema: Result, replay: "unsafe",
          execute: (args, api, ctx) => write({ ...args, action: "update" }, api, ctx),
        }),
      ],
    };
  });
}
