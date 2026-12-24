package com.drinkit.kotlin

import com.drinkit.documentation.tech.starter.TechStarterTool
import java.util.*

@TechStarterTool
val <T> Optional<T>.orNull get(): T? = this.orElse(null)
