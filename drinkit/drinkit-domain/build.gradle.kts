plugins {
    id("com.drinkit.library-convention")
    id("com.drinkit.test-fixtures-convention")
}

dependencies {
    api(project(":identifier-starter"))
    implementation(project(":event-sourcing-starter"))

    testFixturesImplementation(project(":event-sourcing-starter"))
}
