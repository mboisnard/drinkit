---
title: "030. Split the API contract by the domain or the tech starter that serves each route"
description: "Each path of the API contract lives with its models in the file of the domain or tech starter that serves it, api-definition.yaml lists them, and the frontend bundles the contract with Redocly before Hey API reads it."
navigation:
  title: "030 · Contract split by owner"
status: accepted
date: 2026-12-03
explainedIn:
  title: Contract first
  to: /en/engineering/architecture/contract-first
---

Each path of the OpenAPI contract lives, with its models, in the file of its owner, the business domain or the [tech
starter](../1.engineering/2.architecture/6.tech-starters.md) that serves it, and `api-definition.yaml` only lists the
paths, so that a reader finds a route by the code that serves it. The frontend bundles the contract into one document
with Redocly before Hey API generates its client, since Hey API mishandles a path taken from another file.

## Context

The [contract](../1.engineering/2.architecture/5.contract-first.md) from which the backend and the frontend generate
their code held every operation in `api-definition.yaml`, one file of more than 600 lines. Routes of the business
domains, such as the cellars, sat next to routes that tech starters serve without a controller, such as the sign-in
codes and passkeys of the security starter or the feature flags of the feature-management starter, and nothing in the
files told them apart. The models lived in fragments named after a role, such as `authParameters.yaml`, which held
responses too.

Both generators, OpenAPI Generator for the backend and Hey API for the frontend, read `api-definition.yaml` only, and
name the code after the tags, the `operationId`s and the schema names, never after a file. Moving a path or a schema to
another file therefore changes no generated code, as long as no two schemas share a name.

Measured in December 2026, OpenAPI Generator follows a path taken from another file and generates the same Kotlin code.
Hey API 0.99.0 generates the right functions, but its bundler also files each of these paths under the schemas: the
client then holds one stray `export type <Name> = unknown` per path. Two open bugs of Hey API describe it.

## Decision

**One file per owner.** The paths and models of a business domain live in `domains/<domain>.yaml`, named after the
domain's package, and those of a tech starter in `starters/<starter>.yaml`, named after its module. The error answers
and the headers every owner uses live in `shared.yaml`, which re-exports those a starter defines, such as the
idempotency key and its answers: a domain's file then references `shared.yaml`, never a starter's file, for them. A
model used by two owners stays with the one that defines it, and the other references it.

**`api-definition.yaml` is the index.** It holds the `info` object, the servers, the tags, their groups and the security
schemes, and each path as a `$ref` into its owner's file. The tags are grouped into domains and starters with
`x-tagGroups`.

**The frontend bundles before it generates.** The `api-client-starter`, the frontend tech starter that generates the
client, bundles the contract into one document with `@redocly/openapi-core`, then hands that document to Hey API, and
fails the generation when a `$ref` does not resolve, rather than generate a client without that part. The backend reads
the files as they are, since OpenAPI Generator follows them.

## Consequences

- A route and its models are found by the domain or the starter that serves it, and a starter's routes are set apart
  from the business ones.
- A new path takes two places: its owner's file, and a line in `api-definition.yaml`. That line's `$ref` writes each
  `/` of the path as `~1`, such as `~1api~1cellars` for `/api/cellars`.
- The frontend depends on one more package, `@redocly/openapi-core`, until Hey API fixes its bundler: once it does,
  the bundle step can go.
- A schema name must stay unique across the files: on a clash, both generators rename one of the models with a numeric
  suffix, and the code that imports it breaks.

## Alternatives

- **Keep the paths in `api-definition.yaml` and move only the models.** Rejected because the file would still mix
  every owner's routes in one list. It offered a split with no new dependency.
- **Split the paths and accept the extra `unknown` types.** Rejected because each split path adds a type to the
  generated client that nothing should import. It offered the split with no bundle step.
- **One file per path, as Redocly's `split` command writes them.** Rejected because the contract would grow to one
  file per route, when one file per owner already stays short. It offered `$ref`s with no escaped path.

## Sources

- [Best practices](https://learn.openapis.org/best-practices.html), OpenAPI Initiative
- [Multi-file OpenAPI definitions](https://redocly.com/learn/openapi/multi-file-definitions), Redocly
- [RESTful API guidelines](https://opensource.zalando.com/restful-api-guidelines/), Zalando, the case for one
  self-contained file
