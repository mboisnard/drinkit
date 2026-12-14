rootProject.name = "build-logic"

dependencyResolutionManagement {
    repositories {
        // Plugin markers, whose POM differs on Maven Central, and the plugins only the Portal publishes
        exclusiveContent {
            forRepository { gradlePluginPortal() }
            filter {
                includeModuleByRegex(".*", ".*\\.gradle\\.plugin")
                includeModule("com.gorylenko.gradle-git-properties", "gradle-git-properties")
                includeModule("io.github.baole.konture", "plugin-gradle")
                includeModule("org.openapitools", "openapi-generator-gradle-plugin")
            }
        }
        mavenCentral()
    }

    versionCatalogs {
        // Catalogs live in the platform module, hence the explicit location
        create("libs") {
            from(files("../gradle/platform/libs.versions.toml"))
        }
        create("pluginLibs") {
            from(files("../gradle/platform/pluginLibs.versions.toml"))
        }
    }
}
