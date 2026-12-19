package com.jonsuapps.rastro.data.content

actual fun readResourceText(path: String): String? {
    if (path.startsWith("/") || path.split('/').any { it == ".." }) return null
    return Thread.currentThread().contextClassLoader.getResourceAsStream(path)
        ?.bufferedReader(Charsets.UTF_8)?.use { it.readText() }
}
