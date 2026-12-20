import { randomUUID } from "node:crypto";
import { sortedTasks, statuses, type TaskView } from "./state.ts";

export type TaskNativeRequest = { v: 1; id: string; sessionId: string; generation: string; domain: "task"; action: string; input: Record<string, unknown> };
export class NativeError extends Error {
  constructor(public code: string, message: string) { super(message); }
}
export const bytes = (value: unknown) => Buffer.byteLength(JSON.stringify(value), "utf8");
export const uuid = (value: unknown): value is string => typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
export function request(value: unknown): TaskNativeRequest {
  const r = value as TaskNativeRequest;
  if (!r || typeof r !== "object" || Object.keys(r).sort().join(",") !== "action,domain,generation,id,input,sessionId,v"
    || r.v !== 1 || r.domain !== "task" || !uuid(r.id) || !uuid(r.generation) || typeof r.sessionId !== "string" || !/^[a-zA-Z0-9_-]{1,128}$/.test(r.sessionId)
    || typeof r.action !== "string" || !r.input || typeof r.input !== "object" || Array.isArray(r.input)) throw new NativeError("invalid_request", "Invalid Task native request");
  if (bytes(r) > 128 * 1024) throw new NativeError("payload_too_large", "Task request exceeds 128 KiB");
  return r;
}
export function fields(input: Record<string, unknown>, allowed: string[]) {
  if (Object.keys(input).some(key => !allowed.includes(key))) throw new NativeError("invalid_request", "Unexpected input field");
}
export function limit(input: Record<string, unknown>) {
  const n = input.limit ?? 50;
  if (!Number.isInteger(n) || (n as number) < 1 || (n as number) > 50) throw new NativeError("invalid_request", "limit must be 1–50");
  return n as number;
}
function summary(task: TaskView) {
  const { id, subject, status, createdAt, updatedAt, dependsOn, blockedBy } = task;
  return { id, subject, status, createdAt, updatedAt, dependencyCount: dependsOn.length, blockedCount: blockedBy.length };
}

// References are owner issued, revision-bound and bounded independently of Task storage.
export class TaskCursors {
  private cursors = new Map<string, { identity: string; position: number }>();
  position(cursor: unknown, identity: string) {
    if (cursor === undefined) return 0;
    const entry = typeof cursor === "string" ? this.cursors.get(cursor) : undefined;
    if (!entry || entry.identity !== identity) throw new NativeError("cursor_reset", "Tasks changed; reload this page");
    return entry.position;
  }
  issue(identity: string, position: number) {
    const token = randomUUID();
    this.cursors.set(token, { identity, position });
    if (this.cursors.size > 256) this.cursors.delete(this.cursors.keys().next().value!);
    return token;
  }
  clear() { this.cursors.clear(); }
  page<T>(all: T[], input: Record<string, unknown>, identity: string, envelope: Record<string, unknown>): Record<string, unknown> & { items: T[]; nextCursor: string | null } {
    const start = this.position(input.cursor, identity);
    const items: T[] = [];
    const count = limit(input);
    let end = start;
    while (end < all.length && items.length < count) {
      if (bytes({ ...envelope, items: [...items, all[end]], nextCursor: "x".repeat(36) }) > 256 * 1024) break;
      items.push(all[end++]!);
    }
    if (end === start && end < all.length) throw new NativeError("payload_too_large", "Task row exceeds native page budget");
    return { ...envelope, items, nextCursor: end < all.length ? this.issue(identity, end) : null };
  }

  read(r: TaskNativeRequest, tasks: TaskView[], revision: number) {
    const { input, action } = r;
    const key = `${r.sessionId}:${r.generation}:${revision}`;
    if (action === "list") {
      const counts = Object.fromEntries(statuses.map(status => [status, tasks.filter(task => task.status === status).length]));
      return this.page(sortedTasks(tasks).map(summary), input, `${key}:list:`, { revision, total: tasks.length, counts });
    }
    const task = tasks.find(task => task.id === input.id);
    if (!task) throw new NativeError("not_found", "Task does not exist");
    const blocked = new Set(task.blockedBy);
    const rows = task.dependsOn.map(id => ({ id, blocked: blocked.has(id) }));
    const dependencies = this.page(rows, action === "get" ? {} : input, `${key}:dependencies:${task.id}`, {
      revision, total: rows.length, blockedCount: blocked.size,
    });
    if (action === "dependencies") return dependencies;
    const { revision: _revision, ...dependencyPage } = dependencies;
    return { revision, task: { ...summary(task), description: task.description }, dependencies: dependencyPage };
  }
}
