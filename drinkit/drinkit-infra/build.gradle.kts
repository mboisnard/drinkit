plugins {
    id("com.drinkit.library-convention")
    id("com.drinkit.jooq-codegen-convention")
}

dependencies {
    implementation(project(":drinkit-domain"))

    implementation(project(":configuration-starter"))
    implementation(project(":event-sourcing-starter"))
    implementation(project(":i18n-starter"))
    implementation(project(":mail-starter"))
    implementation(project(":http-client-starter"))

    implementation("org.springframework.boot:spring-boot-health")

    testImplementation(testFixtures(project(":drinkit-domain")))
    testImplementation(testFixtures(project(":i18n-starter")))
    testImplementation(testFixtures(project(":mail-starter")))
    testImplementation(testFixtures(project(":messaging-starter")))
}

// The catalog the frontend shares, which i18n-starter reads from the classpath, and what the emails take from the
// design system
tasks.processResources {
    val root = rootProject.layout.projectDirectory
    from(root.dir("translations")) { into("translations") }
    from(root.file("design-system/design-tokens/email/theme.mjml")) { into("mail/layout") }
    from(root.file("design-system/design-system/app/assets/brand/logo.png")) { into("mail") }
}

jooq {
    executions.getByName("main") {
        configuration.apply {
            generator.apply {
                database.apply {
                    includes = "cellar | user_event | user | exchange_rate"
                    inputSchema = "drinkit_application"
                }
                target.apply {
                    packageName = "com.drinkit.generated.jooq"
                }
            }
        }
    }
}
