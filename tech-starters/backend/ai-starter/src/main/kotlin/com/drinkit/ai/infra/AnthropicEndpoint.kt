package com.drinkit.ai.infra

import io.micrometer.observation.ObservationRegistry
import org.springframework.ai.anthropic.AnthropicCacheOptions
import org.springframework.ai.anthropic.AnthropicCacheStrategy
import org.springframework.ai.anthropic.AnthropicChatModel
import org.springframework.ai.anthropic.AnthropicChatOptions
import org.springframework.ai.chat.model.ChatModel
import org.springframework.ai.embedding.EmbeddingModel

// A prompt below the model's minimum is sent uncached at no extra cost, so caching every system prompt is harmless
private val SYSTEM_PROMPT_CACHE = AnthropicCacheOptions.builder().strategy(AnthropicCacheStrategy.SYSTEM_ONLY).build()

internal class AnthropicEndpoint(
    private val endpoint: AiProperties.Endpoint,
    private val observationRegistry: ObservationRegistry,
) : ModelEndpoint {

    // The model builds its own HTTP clients from these options, with the observation registry
    override fun chatModel(model: String): ChatModel = AnthropicChatModel.builder()
        .options(
            AnthropicChatOptions.builder()
                .model(model)
                .baseUrl(endpoint.baseUrl)
                .apiKey(endpoint.apiKey)
                .timeout(endpoint.timeout)
                .maxRetries(endpoint.maxRetries)
                .cacheOptions(SYSTEM_PROMPT_CACHE)
                .build(),
        )
        .observationRegistry(observationRegistry)
        .build()

    // AiProperties refuses an embedding model on an Anthropic endpoint
    override fun embeddingModel(model: String): EmbeddingModel =
        throw UnsupportedOperationException("Anthropic serves no embedding model")
}
