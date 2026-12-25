plugins {
    id("org.jetbrains.kotlinx.kover")
}

// The root project merges the coverage of every module into one report. Applied to the root before any module is
// configured, so its `kover` configuration exists when a module adds itself, as detekt's SARIF merge does
if (project != rootProject) {
    rootProject.dependencies.add("kover", rootProject.dependencies.project(path))
}

kover {
    reports {
        filters {
            excludes {
                // jOOQ and OpenAPI classes live under a `generated` package, which Konture leaves out too.
                // Kover filters classes by name only, and their @Generated annotation is gone from the bytecode
                classes("*.generated.*")
            }
        }

        // The job summary of CI reads each build/kover/coverage.txt, the root's being the merged total
        total {
            log {
                val module = if (project == rootProject) "Total" else projectDir.relativeTo(rootDir).path
                format = "$module line coverage: <value>%"
            }
        }
    }
}
