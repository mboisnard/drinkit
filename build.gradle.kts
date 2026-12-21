// The root project holds what applies to the build as a whole rather than to any module — here, the
// analysis of the build scripts, the coverage merged across modules and the module graph the architecture tests read
// https://docs.gradle.org/current/userguide/best_practices_structuring_builds.html
plugins {
    id("com.drinkit.code-analysis-convention")
    id("com.drinkit.architecture-tests-convention")
    id("com.drinkit.coverage-convention")
}
