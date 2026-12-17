plugins {
    id("com.drinkit.api-convention")
    id("com.drinkit.contract-first-convention")
}

dependencies {
    implementation(project(":drinkit-domain"))
    implementation(project(":drinkit-infra"))

    implementation(project(":ai-starter"))
    implementation(project(":file-storage-starter"))
    implementation(project(":i18n-starter"))
    implementation(project(":idempotency-starter"))
    implementation(project(":messaging-starter"))
    implementation(project(":scheduler-starter"))
    implementation(project(":security-starter"))
    implementation(project(":sse-starter"))
    implementation(project(":feature-management-starter"))

    developmentOnly("org.springframework.boot:spring-boot-docker-compose")

    openApiInput(project(":drinkit-api-contract"))

    testImplementation(testFixtures(project(":drinkit-domain")))
    testImplementation(testFixtures(project(":i18n-starter")))
    testImplementation(testFixtures(project(":messaging-starter")))
    testImplementation(testFixtures(project(":security-starter")))
}

openApiGenerate {
    apiPackage.set("com.drinkit.api.generated.api")
    modelPackage.set("com.drinkit.api.generated.model")

    typeMappings.putAll(
        mapOf(
            "string+cellar-id" to "CellarId",
            "string+user-id" to "UserId",
        ),
    )
    importMappings.putAll(
        mapOf(
            "CellarId" to "com.drinkit.cellar.core.CellarId",
            "UserId" to "com.drinkit.user.core.UserId",
        ),
    )
}

// A local launch finds the docker compose file from the project root folder
tasks.bootRun {
    systemProperty("ROOT_FOLDER", "../../")
}
