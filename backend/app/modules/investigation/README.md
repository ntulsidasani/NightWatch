# Investigation Module

## 1. Module Overview

Investigation correlates trustedly referenced but untrusted operational evidence and returns advisory, evidence-linked hypotheses and candidate recommendations.

## 2. Responsibilities

Request bounded logs/metrics/change evidence; correlate incident time windows; distinguish facts from hypotheses; validate model output; report confidence basis, contradictions, gaps and limitations; nominate registered action IDs only as candidates.

## 3. Features

Planned provider abstraction (Bedrock first candidate), deterministic local fake, prompt/data separation, report validation, evidence-reference checks, deployment/change correlation and uncertainty reporting.

## 4. Technology Stack

Python, Pydantic, Bedrock via Boto3 adapter behind an AI provider interface, Pytest. Avoid vector databases until a demonstrated retrieval need exists.

## 5. Folder Structure

Planned: `application/` investigation use case; `domain/` report/hypothesis policy; `ports/` evidence and model interfaces; `adapters/` Bedrock/mock; `README.md`. Add implementation files only when needed.

## 6. Inputs and Outputs

Inputs: incident scope, UTC window, `MonitoringEvidence`, change references and registered-action catalog metadata. Outputs: `InvestigationReport`, `RootCauseHypothesis`, cited facts, candidate action data and limitations. Never output authority or executable shell text.

## 7. APIs and Interfaces

Expose `Investigator.investigate(incident_context) -> InvestigationReport`. Evidence requests use monitoring read ports; model requests and responses use a provider-neutral interface and strict schema. Report fields and evidence rules are in `docs/api-contracts.md`.

## 8. Dependencies

Called by incidents; consumes monitoring evidence and change history; remediation consumes candidate proposals through incidents. It must not call remediation execution, approval, or write adapters. API reads persisted reports rather than provider APIs.

## 9. Implementation Guidelines

Label evidence as untrusted data; delimit it from instructions; bound tokens, bytes and costs; redact according to data policy; verify every cited ID; reject malformed output and unknown action identifiers. Record model/provider version and limitations. Keep provider outages degradable to partial/inconclusive reports.

## 10. Expected Deliverables

Investigation application interface, evidence correlation, structured provider abstraction, Bedrock and deterministic fake adapters, validated reports and safe failure handling. Completion means facts and hypotheses are distinct and every factual claim resolves to evidence.

## 11. Testing Requirements

Mock evidence and AI provider. Test prompt-injection-bearing logs, fabricated evidence IDs, malformed/overconfident output, contradiction handling, empty/stale evidence, provider timeout and deterministic fake behavior. Assert no action execution or authorization can occur.
