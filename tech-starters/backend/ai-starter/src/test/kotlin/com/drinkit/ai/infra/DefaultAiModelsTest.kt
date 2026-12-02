package com.drinkit.ai.infra

import com.drinkit.ai.AiModels
import com.drinkit.ai.AiModelsTestContract
import com.drinkit.ai.CompatibleModels
import com.drinkit.ai.infra.AiProperties.Endpoint
import com.drinkit.ai.infra.AiProperties.Model
import com.drinkit.ai.infra.AiProperties.Provider
import com.drinkit.ai.infra.observation.ChatContent
import com.drinkit.ai.infra.observation.GenAiConventions
import io.kotest.matchers.collections.shouldContain
import io.kotest.matchers.shouldBe
import io.kotest.matchers.string.shouldNotContain
import io.micrometer.observation.ObservationRegistry
import org.junit.jupiter.api.AfterEach
import org.junit.jupiter.api.Test
import org.springframework.ai.chat.prompt.ChatOptions
import tools.jackson.databind.json.JsonMapper

internal class DefaultAiModelsTest : AiModelsTestContract() {

    private val server = FakeModelServer()
    private val localAi = Endpoint(baseUrl = "${server.url}/v1", apiKeyRequired = false)
    private val anthropic = Endpoint(provider = Provider.ANTHROPIC, baseUrl = server.url, apiKey = "sk-ant-test")
    private val catalog = mutableMapOf<String, Model>()

    override fun fetchAiModels(): AiModels = DefaultAiModels(properties(), ObservationRegistry.NOOP)

    override fun givenModel(model: String, answer: String) {
        catalog[model] = Model(endpoint = "localai")
        server.answers(model, answer)
    }

    override fun givenEmbeddingModel(model: String) {
        catalog[model] = Model(endpoint = "localai", dimensions = 3)
    }

    @AfterEach
    fun stopServer() = server.close()

    @Test
    fun `models on the Anthropic and the OpenAI protocols answer from the same configuration`() {
        // Given
        catalog["claude-sonnet"] = Model(endpoint = "anthropic", name = "claude-sonnet-5-5")
        catalog["qwen3-vl-4b"] = Model(endpoint = "localai", name = "qwen3-vl-4b-instruct")
        server.answers("claude-sonnet-5-5", "Bordeaux")
        server.answers("qwen3-vl-4b-instruct", "Bourgogne")
        val aiModels = DefaultAiModels(properties(), ObservationRegistry.NOOP)

        // When
        val answers = listOf("claude-sonnet", "qwen3-vl-4b").map { aiModels.ask(it) }

        // Then
        answers shouldBe listOf("Bordeaux", "Bourgogne")
    }

    @Test
    fun `caches the system prompt of a call to a model on the Anthropic protocol`() {
        // Given
        givenClaude()

        // When
        aiModels().chatClient("claude-sonnet").prompt().system("You are a sommelier.").user("Which region?").call()
            .content()

        // Then
        val system = server.chats.single().at("/system/0")
        system.at("/text").asString() shouldBe "You are a sommelier."
        system.at("/cache_control/type").asString() shouldBe "ephemeral"
    }

    @Test
    fun `keeps caching the system prompt when a call sets options of its own`() {
        // Given
        givenClaude()

        // When
        aiModels().chatClient("claude-sonnet").prompt().options(ChatOptions.builder().maxTokens(256))
            .system("You are a sommelier.").user("Which region?").call().content()

        // Then
        server.chats.single().at("/system/0/cache_control/type").asString() shouldBe "ephemeral"
    }

    @Test
    fun `marks nothing for the cache when a call has no system prompt`() {
        // Given
        givenClaude()

        // When
        aiModels().ask("claude-sonnet")

        // Then
        server.chats.single().toString() shouldNotContain "cache_control"
    }

    @Test
    fun `observes the tokens a call read from and wrote to the cache of the provider`() {
        // Given
        givenClaude()
        server.reportsCacheUsage = true
        val observations = RecordedObservations()
        val registry = ObservationRegistry.create().apply { observationConfig().observationHandler(observations) }

        // When
        DefaultAiModels(properties(), registry).ask("claude-sonnet")

        // Then
        val call = observations.stopped.single { it.name == "gen_ai.client.operation" }
        call.keys shouldContain ("gen_ai.usage.cache_read.input_tokens" to "${FakeModelServer.CACHE_READ_TOKENS}")
        call.keys shouldContain ("gen_ai.usage.cache_creation.input_tokens" to "${FakeModelServer.CACHE_WRITE_TOKENS}")
    }

    @Test
    fun `counts the tokens a call read from and wrote to the cache in its total, which the token budget charges`() {
        // Given
        givenClaude()
        server.reportsCacheUsage = true

        // When
        val usage = aiModels().chatClient("claude-sonnet").prompt().user("Which region?").call().chatResponse()
            ?.metadata?.usage

        // Then
        usage?.totalTokens shouldBe FakeModelServer.PROMPT_TOKENS + FakeModelServer.CACHE_READ_TOKENS +
            FakeModelServer.CACHE_WRITE_TOKENS + FakeModelServer.ANSWER_TOKENS
    }

    @Test
    fun `observes each call with its model, its duration and its tokens, never with the prompt`() {
        // Given
        givenModel("qwen3-vl-4b", answer = "Bourgogne")
        val observations = RecordedObservations()
        val registry = ObservationRegistry.create().apply { observationConfig().observationHandler(observations) }

        // When
        DefaultAiModels(properties(), registry).ask("qwen3-vl-4b", question = "Which region is Pommard in?")

        // Then
        val call = observations.stopped.single { it.name == "gen_ai.client.operation" }
        call.started shouldBe true
        call.keys shouldContain ("gen_ai.request.model" to "qwen3-vl-4b")
        call.keys shouldContain ("gen_ai.usage.input_tokens" to "${FakeModelServer.PROMPT_TOKENS}")
        call.keys shouldContain ("gen_ai.usage.output_tokens" to "${FakeModelServer.ANSWER_TOKENS}")
        observations.stopped.flatMap { it.keys }.forEach { (_, value) -> value shouldNotContain "Pommard" }
    }

    @Test
    fun `observes an embedding with its model and its tokens, never with its text`() {
        // Given
        givenEmbeddingModel("qwen3-embedding-0.6b")
        server.embeds("qwen3-embedding-0.6b", "Pommard 2019", floatArrayOf(0.1f, 0.2f, 0.3f))
        val observations = RecordedObservations()
        val registry = ObservationRegistry.create().apply { observationConfig().observationHandler(observations) }

        // When
        DefaultAiModels(properties(), registry).embeddings("qwen3-embedding-0.6b").embed("Pommard 2019")

        // Then
        val call = observations.stopped.single { it.name == "gen_ai.client.operation" }
        call.keys shouldContain ("gen_ai.request.model" to "qwen3-embedding-0.6b")
        call.keys shouldContain ("gen_ai.usage.input_tokens" to "${FakeModelServer.PROMPT_TOKENS}")
        observations.stopped.flatMap { it.keys }.forEach { (_, value) -> value shouldNotContain "Pommard" }
    }

    @Test
    fun `hands the schema of a typed answer to the provider rather than to the prompt`() {
        // Given
        givenModel("qwen3-vl-4b", answer = """{"producer": "Château Les Trois Chênes", "vintage": 2019}""")
        val compatibleModels = CompatibleModels(DefaultAiModels(properties(), ObservationRegistry.NOOP))

        // When
        compatibleModels.entity(listOf("qwen3-vl-4b"), Label::class) { it.prompt().user("Read the label") }

        // Then
        val request = server.chats.single()
        request.at("/response_format/type").asString() shouldBe "json_schema"
        request.at("/response_format/json_schema/schema/required").toString() shouldBe """["producer","vintage"]"""
        request.at("/messages/0/content").toString() shouldNotContain "JSON"
    }

    @Test
    fun `marks a typed answer as a json output, as the GenAI conventions do`() {
        // Given
        givenModel("qwen3-vl-4b", answer = """{"producer": "Château Les Trois Chênes", "vintage": 2019}""")
        val observations = RecordedObservations()
        val registry = ObservationRegistry.create().apply {
            observationConfig().observationHandler(observations).observationFilter(GenAiConventions())
        }
        val compatibleModels = CompatibleModels(DefaultAiModels(properties(), registry))

        // When
        compatibleModels.entity(listOf("qwen3-vl-4b"), Label::class) { it.prompt().user("Read the label") }

        // Then
        val call = observations.stopped.single { it.name == "gen_ai.client.operation" }
        call.keys shouldContain ("gen_ai.output.type" to "json")
    }

    @Test
    fun `names an embedding call as the GenAI conventions do`() {
        // Given
        givenEmbeddingModel("qwen3-embedding-0.6b")
        server.embeds("qwen3-embedding-0.6b", "Pommard 2019", floatArrayOf(0.1f, 0.2f, 0.3f))
        val observations = RecordedObservations()
        val registry = ObservationRegistry.create().apply {
            observationConfig().observationHandler(observations).observationFilter(GenAiConventions())
        }

        // When
        DefaultAiModels(properties(), registry).embeddings("qwen3-embedding-0.6b").embed("Pommard 2019")

        // Then
        val call = observations.stopped.single { it.name == "gen_ai.client.operation" }
        call.keys shouldContain ("gen_ai.operation.name" to "embeddings")
    }

    @Test
    fun `puts the messages of a call on its span once the content is switched on`() {
        // Given
        givenModel("qwen3-vl-4b", answer = "Bourgogne")
        val observations = RecordedObservations()
        val registry = ObservationRegistry.create().apply {
            observationConfig().observationHandler(observations).observationFilter(ChatContent(JsonMapper()))
        }

        // When
        DefaultAiModels(properties(), registry).chatClient("qwen3-vl-4b").prompt()
            .system("You are a sommelier.").user("Which region is Pommard in?").call().content()

        // Then
        val call = observations.stopped.single { it.name == "gen_ai.client.operation" }.keys.toMap()
        call["gen_ai.system_instructions"] shouldBe """[{"type":"text","content":"You are a sommelier."}]"""
        call["gen_ai.input.messages"] shouldBe
            """[{"role":"user","parts":[{"type":"text","content":"Which region is Pommard in?"}]}]"""
        call["gen_ai.output.messages"] shouldBe
            """[{"role":"assistant","parts":[{"type":"text","content":"Bourgogne"}],"finish_reason":"stop"}]"""
    }

    private data class Label(val producer: String, val vintage: Int)

    private fun properties() =
        AiProperties(endpoints = mapOf("localai" to localAi, "anthropic" to anthropic), models = catalog.toMap())

    private fun givenClaude() {
        catalog["claude-sonnet"] = Model(endpoint = "anthropic", name = "claude-sonnet-5-5")
        server.answers("claude-sonnet-5-5", "Bordeaux")
    }

    private fun aiModels() = DefaultAiModels(properties(), ObservationRegistry.NOOP)

    private fun AiModels.ask(model: String, question: String = "Which region?") =
        chatClient(model).prompt().user(question).call().content()
}
