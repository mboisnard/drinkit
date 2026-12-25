import org.gradle.api.tasks.testing.logging.TestExceptionFormat
import org.gradle.api.tasks.testing.logging.TestLogEvent

plugins {
    kotlin("jvm")
}

// The tests read the time in UTC, as CI does, whatever the zone of the machine
tasks.withType<Test>().configureEach {
    useJUnitPlatform()
    systemProperty("user.timezone", "UTC")

    // The containers of the test fixtures outlive the run, which Testcontainers allows only with this switch
    environment("TESTCONTAINERS_REUSE_ENABLE", "true")

    // A failure prints its whole message in the console, such as the id and the fix of a broken rule
    testLogging {
        events(TestLogEvent.FAILED)
        exceptionFormat = TestExceptionFormat.FULL
        showStackTraces = false
    }
}

dependencies {
    testImplementation(project(":test-starter"))
}
