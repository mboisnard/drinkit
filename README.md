# DrinkIt

DrinkIt manages cellars of wines, spirits, beers, ciders and sakes, and the cocktails you make from them. It is
also a sandbox to try engineering practices on a real product, from the architecture to the coding agents that
work on it.

<p align="center">
  <a href="docs/files/DrinkIt-Domains.png"><img src="docs/files/DrinkIt-Domains.png" alt="DrinkIt domains mind map" width="59%"></a>
  <a href="docs/files/DrinkIt-Technical.png"><img src="docs/files/DrinkIt-Technical.png" alt="DrinkIt technical mind map" width="38%"></a>
</p>

The domain map (left) and the technical map (right) show what DrinkIt does and what it aims to do. Many of
their branches are still ideas: the [DrinkIt Roadmap](https://github.com/users/mboisnard/projects/2) tracks
what is built and in which order.

## The product

A cellar manager comes first, for amateurs on their phone and for connoisseurs and professionals on a computer. Most
of what follows is planned, in the order of the roadmap. Users keep track of what they own, what they drank and with
whom, in the words of the trade: a legal mention, such as Brut or XO, shows as the label declares it, never derived
from a figure. Every fact the app did not get from the user keeps its source, so that anyone can check it.

- **Filling the cellar.** Scan a barcode, photograph a label read by a vision language model, or import a
  spreadsheet or the export of another cellar app, then pick the right one among the three closest catalog matches.
- **The catalog.** One reference of products and their releases, such as a vintage, a batch or a cask, built on
  open references, [LWIN](https://www.liv-ex.com/lwin/) and Wikidata, and on sources whose terms allow their reuse.
  An admin API takes the files of these sources, and the collectors that produce them live outside this repository.
- **Cellars and bottles.** Bottles bought together form a lot, with their price and where they were bought. Each
  bottle has its place, its state and, once opened, how much is left. Drinking windows send alerts, and the sealed
  bottles get an estimated value as a range, since prices vary by seller and date. A cellar can be shared with the
  people you live with.
- **Moments and tastings.** Record when, where and with whom a bottle was opened, guests without an account
  included, and run blind tastings from a QR code on the table.
- **Cocktails.** Recipes matched against your bottles: what you can make now, by opening a bottle, or with one more.
- **Taste and recommendations.** A taste profile per family of drinks, such as wines or whiskies, a score for you on
  each bottle, and bottles close to those you loved, each recommendation saying why, so that you can judge it.
- **Restaurants.** A sommelier publishes the wine list on DrinkIt, and guests add the wines of their evening to
  their cellar from a QR code on the bill.
- **AI where it removes friction.** Scanning, importing and choosing what to open tonight use models, and the screen
  says so, as the European AI Act requires. An assistant comes later, over the same actions as the screens.

## The engineering sandbox

DrinkIt is where practices get tried on a codebase that keeps growing, before they are used elsewhere.

- **Architecture.** A Kotlin and Spring Boot backend in a hexagonal architecture and a modular monolith, with
  event sourcing and a contract-first API, and a Nuxt frontend.
- **Reusable foundations.** Tech starters, one technical concern each, and Gradle convention plugins over a
  shared platform.
- **Quality.** Testcontainers, architecture tests, detekt, and a documentation site generated in part from the
  code.
- **Security and delivery.** Session security, headers, TOTP, then optimized images, Kubernetes, GitOps and
  OpenTelemetry.
- **AI.** Language models in the product (Spring AI, Embabel, an AI gateway, Langfuse), and coding agents that
  work on the code through a harness: `AGENTS.md`, skills, hooks, and a CI that guards master.

Links and tools to look at later are on the [ideas page](docs/content/en/3.reference/4.ideas.md).

## What's inside

- `drinkit/`: the application, a Kotlin and Spring Boot backend built along a hexagonal architecture, and a
  Nuxt frontend.
- `tech-starters/`: technical libraries, one concern each, with no business code, for the backend and as Nuxt
  layers for the frontend.
- `build-logic/`: the Gradle convention plugins the modules apply.
- `.hooks/`: the git hooks and the Claude Code hooks of the harness, with their bats suites, which
  `pnpm --dir .hooks test` runs.
- The [documentation site](https://mboisnard.github.io/drinkit/): architecture, guidelines, the pages
  generated from the code, and the [harness](docs/content/en/1.engineering/6.coding-assistants/1.harness.md) that guards master.

## Quick start

[CONTRIBUTING.md](CONTRIBUTING.md#setup) lists what it needs. One command starts the containers, applies the
database changelogs and the demo data, then starts the API:

```bash
./gradlew :drinkit-backend:bootRun     # starts deployment/local/compose.yml, then the API
```

[Developer experience](docs/content/en/1.engineering/1.dev-exp.md) describes the local start
and gives the account to log in with.

- API: `http://localhost:8080/drinkit/api/cellars`
- OpenAPI documentation: `http://localhost:8080/drinkit/openapi/ui` (admin role)
- Actuator: `http://localhost:8080/drinkit/actuator` (admin role)

The frontend, the documentation site and the hooks' tests share one pnpm workspace:

```bash
pnpm install --frozen-lockfile
pnpm --filter drinkit-frontend dev     # http://localhost:3000
```

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md) explains how to write issues and pull requests. [AGENTS.md](AGENTS.md)
holds the build commands, the git rules and which skill to read before each kind of change, for people and coding
agents alike.

## License

DrinkIt is licensed under the [Apache License 2.0](LICENSE). Copyright 2024-2026 Mathieu Boisnard.
