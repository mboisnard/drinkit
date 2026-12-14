plugins {
    id("com.drinkit.common-convention")
    id("com.drinkit.documentation-convention")
}

dependencies {
    // Any other dependency stays in the script of each module using it, even when another module declares it too or a
    // starter it uses exposes it: neither a convention nor another starter decides what a module uses
    implementation("org.springframework:spring-context")
    implementation("org.springframework:spring-tx")
    implementation(project(":kotlin-starter"))
}
