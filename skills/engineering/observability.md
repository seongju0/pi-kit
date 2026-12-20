# Observability

Measure the promised outcome. Report failures where someone decides what happens next. Stay within scope: no new recovery, vendor calls or live monitor changes by implication.

## Choose the signal by the question

Reuse framework request, job, workflow and dependency instrumentation for reach, traffic, latency and errors. Add custom signals only for missing business meaning: decisions, outcomes, skips, degradation or stalled progress.

- **Metrics:** Track health, saturation and trends. Separate attempts from logical operations; match failures to the eligible population. Age or missed deadlines may matter more than queue depth.
- **Traces:** Follow timing and dependencies. Reuse spans and propagate context across supported handoffs. Sampled traces aren't a reliability denominator.
- **Structured logs/events:** Explain consequential failures, decisions and recovery. Include stable operation, outcome, safe failure category, recovery decision and approved correlation fields when useful. Don't narrate every success.
- **Product analytics:** Use persisted models and analytics events for conversion, mix and adoption. Follow project guidance. Don't build monitoring metrics for funnels or alert from analytics pipelines.

## Report once, at the decision

Handle the failure or propagate it with safe causal detail. Catching isn't containment. Reuse the framework reporter; add context if handling hides a failure or explains a consequential decision. Don't catch, log and rethrow the same stack at each layer.

Dependency and end-to-end failures merit separate signals when the decision, consequence or owner differs. Marking a span failed isn't another exception report.

| Level | What happened at this boundary? |
| --- | --- |
| DEBUG/TRACE | Temporary diagnostics or routine attempts/retries |
| INFO | Meaningful normal outcome, expected decision or deliberate skip |
| WARN | Degraded or deferred work, or a fallback worth attention |
| ERROR | Unexpected failure prevents fulfillment, or a required invariant breaks |
| FATAL/critical | Process-ending failure where supported; check availability independently |

Judge the contract, not the HTTP range, exception or retry count. A failed attempt can precede success. Exhausted client retries, deferred recovery and terminal workflow failure differ. A fallback may still break promised quality.

## Quiet doesn't mean healthy

No errors can mean success, no demand or missing telemetry. Earlier failures may still be unresolved.

- Where work is expected, pair failure signals with volume, completion or freshness. Alert on absence only when expected work is missing and action is needed.
- Match windows and thresholds to cadence and impact. Don't blindly zero-fill, carry values forward or page on no data.
- **Dashboards:** Separate traffic and health from outcomes against the eligible population. Label what each panel proves and where to investigate.
- **Alerts:** Notify the owning team's channel for awareness or action. Specify condition, population, window, investigation and recovery meaning. A WARN can need action; an ERROR needn't page.
- Prefer failure rates, SLO burn where applicable, freshness or impending capacity/deadline breaches over error-log counts. Rare critical events may need direct alerts without a volume floor.

## Keep definitions with the feature

1. Design for an outcome, denominator, cadence and owner. Implement producers with the feature.
2. Commit dashboard and monitor definitions in repository observability config with the telemetry change. While no producer path is deployed, defer definitions and record their requirements.
3. **Committed isn't live.** Apply only through the approved path. Read back queries, thresholds and notification options. Reconcile drift either way; record links and readback date alongside definitions. Confirm data or an explained zero before trusting quiet panels or monitors.

## Datadog: check what the query counts

- Validate in the target environment. Sampling and availability vary. Generic errors can include 4xx or expected rejections; prefer status or outcome breakdowns.
- Log metrics use ingested events, not just indexed logs. Upstream drops reduce coverage; excluding logs from indexing may not. Verify generated points, not search hits. Reuse suitable events or count directly instead of logging bulky payloads for metrics.
- Locate APM aggregation. Trace-ingestion sampling may spare metrics; earlier application/OTel sampling can change coverage. Distinguish counts from rates; don't blindly sum rates or average host percentiles.

## Bound dimensions and protect evidence

Use bounded metric tags. Keep approved high-cardinality IDs in logs/traces. Masking and IDs don't make arbitrary fields safe. Never dump objects, payloads, credentials or raw exception chains.

Sample routine diagnostics where appropriate. Preserve required audit and critical health evidence with suitable capture and retention; best-effort metrics and sampled traces aren't durable ledgers.
