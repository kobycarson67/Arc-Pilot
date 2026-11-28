ACCEPTED — candidate `1f1fed84568a39f22821d314e7c8bfba605bf9d9`, tree `bb24c3e8f6bfc9d0a047b58eccec51a2f9833de6` — pre-publication acceptance to proceed to main checks only.

Against supplied live predecessor `597cba8d462111b8e61013d51a7064be4aacad57` (tree `5387192e34bbb863adca13928c5011293242d41d`), the evidence supports the narrow responsive routing fix:

- Role-scoped memoization prevents a waiting-side result from remaining authoritative after promotion. Capturing the role once keeps resolution consistent. Entry-identity checks protect newer memo entries from older failures; delayed rejection is not directly tested.
- Shared persisted-role initialization retains the legacy `active` default and prevents a delayed persisted `waiting` read from undoing activation.
- The supplied predecessor negative reproduction targets the claimed defect. The candidate’s reported 229 passing tests and successful exact-head ARC Regression Gate strengthen that evidence.
- Single-page Apply evidence records candidate dashboard rendering and worker-served critical assets without early 503s. Revised two-page evidence adds exact readiness, controller change, both candidate dashboards, and exact assets after foregrounding.
- The completed cold/late-evidence progression records healthy predecessor routing before evidence, refused premature staging, verified pending Apply after evidence arrives, candidate routing after Apply, and retained rollback eligibility.

The earlier two-page navigation non-observation remains a limitation: the revised readiness check and lower probe rate do not prove automatic readiness propagation or deterministic race elimination. The early cold harness’s absent `document.body` sample is inconclusive; the explicit completed settle-guard result supplies the usable progression evidence.

The diff preserves reviewer, integrity, closure, recovery, and explicit-Apply boundaries. Supplied wrong-reviewer and corruption checks support those boundaries without proving detection of every post-verification mutation.

**CI is mixed:** `.github/workflows/checkpoint-card-dock.yml` failed on this exact head. Its cause and required-check status must be resolved during main checks; this acceptance does not waive it.

This is my independent assessment of supplied source and operator evidence. I did not author the patch, perform the operator tests, independently verify Git objects, or make external calls or changes. Samsung device causation and device acceptance remain unproven. Further live checks and independent post-publication evidence remain mandatory; publication is not authorized by this decision.