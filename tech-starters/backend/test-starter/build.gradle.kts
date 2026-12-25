plugins {
    id("com.drinkit.common-convention")
    id("com.drinkit.documentation-convention")
}

dependencies {
    implementation(project(":kotlin-starter"))

    api(libs.approvaltests)

    api(libs.kotest.assertions.core)
    api(libs.kotlin.faker)
    api(libs.rest.assured)

    api("org.springframework.boot:spring-boot-starter-test")
    runtimeOnly("org.junit.platform:junit-platform-launcher")
}
