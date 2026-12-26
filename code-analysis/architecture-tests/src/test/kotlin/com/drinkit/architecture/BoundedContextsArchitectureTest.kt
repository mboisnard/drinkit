package com.drinkit.architecture

import io.github.baole.konture.rule
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.assertAll

internal class BoundedContextsArchitectureTest {

    @Test
    fun `bounded contexts depend on each other without a cycle`() {
        inEachDomain { domain ->
            rule("contexts.no-cycle-between-contexts") {
                description = "Two contexts of $domain never depend on each other both ways: move what both need " +
                    "into the one that owns it, or into common"
                slices(sourceSetsOf(listOf(domain))) {
                    matching("${rootOf(domain)}.(*)..")
                    // A rule below already forbids every dependency of common on a context
                    that().notHaveKey("common")
                    should().beFreeOfCycles()
                }
            }.check()
        }
    }

    @Test
    fun `the packages of the domain depend on each other without a cycle`() {
        inEachDomain { domain ->
            rule("contexts.no-cycle-between-packages") {
                description = "The packages of $domain depend on each other one way only: move the type that closes " +
                    "the cycle into the package the others use"
                slices(sourceSetsOf(listOf(domain))) {
                    matching("${rootOf(domain)}.(**)")
                    that().notHaveKey("common")
                    should().beFreeOfCycles()
                }
            }.check()
        }
    }

    @Test
    fun `common depends on no bounded context`() {
        rule("contexts.common-depends-on-no-context") {
            description = "Every context uses common, so common uses none of them: move the type into the context it " +
                "depends on"
            files {
                that().inModules(DOMAINS)
                that().satisfy { roleOf(it.declaration.packageName) == Role.COMMON }
                should().notDependOnPackages(contexts.filterNot { it.endsWith(".common") }.map { "$it.." })
            }
        }.check()
    }

    // One failure per domain, all of them at once
    private fun inEachDomain(check: (String) -> Unit) = assertAll(domainsWithCode.map { domain -> { check(domain) } })
}
