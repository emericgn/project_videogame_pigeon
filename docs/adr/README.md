# Architecture Decision Records

ADRs capture hard-to-reverse decisions other agents will build on: engine,
dependencies, tooling, data contracts, content pipelines, save format, testing,
deployment, security, and agent workflow.

ADR `0001` owns engine/architecture. If no `0001-*.md` exists, create it before
choosing stack/tooling or adding runtime code.

Format:

- File name: `NNNN-short-title.md`
- Required sections: `Status:`, `Date: YYYY-MM-DD`, `Context`, `Decision`,
  `Consequences`, `Alternatives`
- Valid statuses: `Proposed`, `Accepted`, `Deprecated`, `Superseded`,
  `Rejected`

Do not delete old ADRs. If a decision changes, create a new ADR and mark the
old one superseded. Accepted decisions are files in this directory with
`Status: Accepted`.
