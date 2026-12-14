plugins {
    id("com.drinkit.common-convention")
    id("com.drinkit.documentation-convention")

    id("org.springframework.boot")

    id("com.gorylenko.gradle-git-properties")
    id("org.graalvm.buildtools.native")
}

dependencies {
    // `developmentOnly` is created by the Spring Boot plugin and belongs to no source set, so the
    // platform declared in common-convention never reaches it: a platform only constrains the
    // configuration it is declared in, or those extending it
    developmentOnly(platform(project(":platform")))

    implementation("org.springframework.boot:spring-boot-starter-webmvc")
    implementation("org.springframework:spring-tx")
    implementation("tools.jackson.module:jackson-module-kotlin")

    implementation(project(":kotlin-starter"))
    implementation(project(":observability-starter"))
    implementation(project(":spring-starter"))
}

// Build and git details for Actuator, without the build time, the branch or the machine's zone: a commit builds one jar
springBoot {
    buildInfo {
        excludes = setOf("time")
    }
}

gitProperties {
    gitPropertiesName = "git.properties"
    dateFormatTimeZone = "UTC"
    keys = listOf("git.commit.id", "git.commit.time", "git.commit.message.short")
}

dependencyLocking {
    lockAllConfigurations()
}

// No native test runs: its classpath only resolves when the project resolves it itself, while the module
// graph of the architecture tests reads every project's dependencies from the root project
graalvmNative {
    testSupport = false
}
