---
name: jdk-change
description: Moves DrinkIt to another JDK version, so that the toolchain, the Gradle daemon, the CI runners and the runtime images change together and every tool of the build supports the new bytecode, then moves the code to what the new JDK brings and off what it deprecates. Use it before changing the Java version, on a Renovate pull request that bumps java-jdk, and when looking for what a newer JDK could replace.
paths:
  - "gradle/gradle-daemon-jvm.properties"
  - ".github/actions/*jdk*/**"
---

# Changing the JDK

The Java version is written in four places, and nothing derives one from another. `common-convention` turns the
`jdk` entry of the catalog into the toolchain of every module, and the Kotlin plugin derives its `jvmTarget` from it:
`docs/content/en/1.engineering/4.build-and-data/1.build-tool.md` describes the conventions. This skill gives the
order, the traps, and what proves each step.

The move and the adoption of what the new JDK brings go in two pull requests, the move first: a regression then
points to one of them.

## Where the change comes from

Renovate reads the version in one place only, the `java-version` of the CI setup action, which its Dependency
Dashboard lists as `java-jdk`. A new major waits for its checkbox there. Its pull request changes the action alone
and can still pass, since the runner image may already hold the old JDK and Gradle picks it for the daemon: complete
the branch with the steps below before it is merged. Keep the version written in the action, since it is the only
alert of a new JDK.

## 1. Check that the tools support it

Check each tool that runs on the new JDK or reads its bytecode before changing a file. The major version of a class
file is the Java version plus 44: a tool too old for the new bytecode fails on that number.

- **Gradle** runs its daemon on it: the [compatibility matrix](https://docs.gradle.org/current/userguide/compatibility.html)
  must list it under "Support for running Gradle" for the version of `gradle/wrapper/gradle-wrapper.properties`.
- **Kotlin** compiles to it twice: the modules with the `kotlin` version of `gradle/platform/pluginLibs.versions.toml`,
  and `build-logic` with the Kotlin that Gradle embeds for `kotlin-dsl`, which `./gradlew --version` prints. Both
  must accept the new [`-jvm-target`](https://kotlinlang.org/docs/compiler-reference.html#jvm-target-version).
  detekt and KSP analyse the code with a Kotlin of their own, at the module's target: their release notes must
  name a Kotlin that accepts it too.
- **Spring Boot** runs on it: its system requirements list the Java versions it supports.
- **CodeQL** extracts the code on CI only: its
  [supported versions](https://codeql.github.com/docs/codeql-overview/supported-languages-and-frameworks/) must
  include both the JDK and the Kotlin version.
- **GraalVM**: `api-convention` applies the native image plugin, and `nativeCompile` needs a GraalVM of the new
  version. `git grep -n nativeCompile .github` shows whether CI builds a native image.
- **The runtime image**: each Dockerfile starts from a distroless Java image whose name holds the version, and
  distroless does not publish every JDK. This prints the digest of the new image, or "not found" when there is
  none, with `<D>` the Debian release of the current `FROM`:

  ```
  docker buildx imagetools inspect gcr.io/distroless/java<N>-debian<D>:nonroot --format '{{.Manifest.Digest}}'
  ```

  Without that image, the move waits, or the maintainer chooses another base image.

A tool that lags moves first, in a pull request of its own: wait for Renovate, or follow the `dependency-change`
skill.

## 2. Install the JDK locally

Gradle never downloads a JDK, since the build configures no toolchain repository. Install it with SDKMAN or
IntelliJ, then check that Gradle detects it:

```
./gradlew -q javaToolchains
```

Without it, every build stops on "Unable to download toolchain matching the requirements ({languageVersion=<N>, ...".

## 3. Change the four places together

| Where | What it sets |
|---|---|
| `jdk` in `gradle/platform/libs.versions.toml` | The toolchain of every module and of `build-logic`: compilation, tests, `bootRun` |
| `toolchainVersion` in `gradle/gradle-daemon-jvm.properties` | The JVM of the Gradle daemon, locally and on CI |
| `java-version` in the action that runs `actions/setup-java` | The JDK installed on every CI runner that runs Gradle |
| The distroless `FROM` of each Dockerfile, its tag and its digest | The JVM that runs the published image |

`git grep -l actions/setup-java .github` finds the action, and `git grep -l distroless/java -- '*Dockerfile'` the
Dockerfiles.

- Keep the daemon and the catalog on the same version. The daemon loads `build-logic`, which is compiled for the
  catalog version, and a daemon behind it fails with "Dependency requires at least JVM runtime version <N>. This
  build uses a Java <N-1> JVM."
- Edit `gradle-daemon-jvm.properties` by hand: `./gradlew updateDaemonJvm` fails with "Toolchain download
  repositories have not been configured."
- No other file names the version: a document that needs it points to `gradle/gradle-daemon-jvm.properties`. With
  `<old>` the old version, this lists only the four places before the change and nothing after it:

  ```
  git grep -nIiP '(jdk|java|jvm|temurin|toolchain)\D{0,20}(?<!\d)<old>(?!\d)' -- ':!gradle/verification-metadata.xml' ':!*.lockfile' ':!pnpm-lock.yaml'
  ```

## 4. Check the JVM options

Each JDK removes options and restricts more APIs. Every option of `org.gradle.jvmargs` in `gradle.properties` must
still exist: a removed one fails with "Unable to start the daemon process." and "Unrecognized VM option" before the
build starts. A removed option in a `jvmArgs` of `build-logic` fails the task whose JVM it starts, and one in the
`ENTRYPOINT` of a Dockerfile fails the image at start.

## 5. Prove it

```
./gradlew --version                    # the "Daemon JVM" line names the new version
./gradlew build detektAll --continue   # needs Docker
./gradlew :drinkit-backend:bootRun
```

- The build compiles, tests and checks every module on the new JDK, `build-logic` included.
- Read the `WARNING:` lines that the test JVMs and `bootRun` print at start. A library that uses an API the new JDK
  restricts, such as `sun.misc.Unsafe`, native access or a dynamic agent, gets bumped through `dependency-change`
  rather than silenced with a JVM flag.
- A JDK change alone changes no dependency, but a library may publish a variant per JVM version. If dependency
  verification or the lock fails, regenerate and review as the `dependency-change` skill says.
- `bootRun` starts without a stack trace.
- Reload the Gradle project in IntelliJ.

Changing the action runs every lane of CI on the new JDK, and the Updater lane builds and runs the image on its new
base. CodeQL stays out of the `CI gate`, so check that it is green too. The four places go in one commit, under the
topic of `commitMessagePrefix` in `.github/renovate.json`.

## 6. Adopt what the new JDK brings

Once the move is merged, read what changed between the old version and the new one, release by release: the JEPs on
`https://openjdk.org/projects/jdk/<N>/`, and the new, deprecated and removed APIs on
`https://javaalmanac.io/jdk/<new>/apidiff/<old>/`. DrinkIt's code is Kotlin: a JEP of the Java language changes
nothing for it, a JEP of the API or of the runtime may. Leave preview and incubator JEPs out: they need
`--enable-preview` on every compiler and JVM, and their API still changes.

- **Deprecated APIs.** The Kotlin compiler warns on each call to a deprecated JDK API of the toolchain. This lists
  them, those deprecated for removal to fix first, each replaced by what its Javadoc names:

  ```
  ./gradlew compileKotlin compileTestKotlin compileTestFixturesKotlin --rerun-tasks --console=plain 2>&1 | grep -i '^w: .*deprecat'
  ```

- **Code a new API replaces.** `git grep` the code for what a new API does: a helper, a workaround, or a library the
  JDK now covers. Keep the Kotlin standard library or coroutines where they already cover it. Removing a library
  follows `dependency-change`. The domain may use only the JDK packages that the `domain.uses-only-allowed-code`
  architecture test lists: a new API outside them stays in an adapter or a starter.
- **JVM options.** Each option of `gradle.properties`, of a `jvmArgs` of `build-logic` and of a Dockerfile's
  `ENTRYPOINT` stays only while it still changes something: one the new JDK makes its default goes. A new option
  comes with its measured gain, as the Dockerfile's comment on C1 gives it. Spring Boot exposes some JDK features
  as properties, as `spring.threads.virtual.enabled` in `application.yml`: its reference says which.
- **Structuring choices.** A JEP that changes how the application runs or ships, such as its concurrency model, its
  runtime image or a startup cache, is the maintainer's: ask, then record the decision with `new-adr`. The "JDK
  tools" of `docs/content/en/3.reference/4.ideas.md` are ideas put aside for such a time.

What the pull request leaves for later becomes an issue through `new-issue`, never a comment in the code.

## Before you finish

- [ ] Gradle, every Kotlin compiler, Spring Boot and CodeQL support the new version, and distroless publishes its
  image.
- [ ] The four places hold the same version, and the grep for the old one finds nothing.
- [ ] `./gradlew --version` names the new daemon JVM, and `./gradlew build detektAll --continue` passes.
- [ ] Every JVM option still exists, and no new `WARNING:` was silenced with a flag.
- [ ] `bootRun` starts.
- [ ] CodeQL and the `CI gate` are green.
- [ ] Once the move is merged, the deprecation warnings are fixed, and every JEP worth adopting is done, asked or
  recorded as an issue.
