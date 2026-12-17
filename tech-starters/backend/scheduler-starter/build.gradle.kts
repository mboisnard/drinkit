plugins {
    id("com.drinkit.library-convention")
    id("com.drinkit.jooq-codegen-convention")
}

dependencies {
    implementation("org.springframework.boot:spring-boot-autoconfigure")
    implementation(libs.db.scheduler)
    compileOnly("org.springframework.boot:spring-boot-starter-webmvc")
    compileOnly(project(":security-starter"))

    testImplementation("org.springframework.boot:spring-boot-starter-webmvc")
    testImplementation("org.springframework.boot:spring-boot-webmvc-test")
    testImplementation(project(":security-starter"))
    testImplementation(testFixtures(project(":security-starter")))
}

jooq {
    executions.getByName("main") {
        configuration.apply {
            generator.apply {
                database.apply {
                    includes = "scheduled_task|scheduled_task_run"
                    inputSchema = "drinkit_starters"
                }
                target.apply {
                    packageName = "com.drinkit.scheduler.generated.jooq"
                }
            }
        }
    }
}
