package com.jonsuapps.rastro.ipad

import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

@Serializable
internal data class ExploreLab(
    val id: String, val title: String, val subject: String, val topic: String,
    val description: String, val engine: String, val asset: String,
    val sourceUrl: String, val attribution: String, val licenseUrl: String,
    val previewAsset: String = "",
    val lessonIdsBySubject: Map<String, List<String>> = emptyMap()
) {
    val preview get() = previewAsset.ifEmpty { "previews/$id.png" }
    // Keep the classification used by Android's ExploreLearningPanel.
    val kind get() = when (engine) {
        "web-anatomy" -> "3D con partes"
        "web-reviewed" -> if (id == "human-heart") "3D con partes" else "Esquema interactivo"
        "web-workspace" -> "Tabla interactiva"
        else -> if (asset.contains("/simulaciones/") || attribution.startsWith("Laboratorio creado por RASTRO"))
            "Simulador" else "Simulación 3D"
    }
}

@Serializable
internal data class ExploreCatalog(val schemaVersion: Int, val resources: List<ExploreLab>)

internal fun safeAsset(path: String): Boolean =
    path.matches(Regex("[a-zA-Z0-9_-]+(?:/[a-zA-Z0-9_.-]+)+")) && !path.contains("..")

internal fun parseExploreCatalog(text: String): List<ExploreLab> {
    val catalog = Json.decodeFromString<ExploreCatalog>(text)
    require(catalog.schemaVersion == 1 && catalog.resources.isNotEmpty())
    require(catalog.resources.map { it.id }.distinct().size == catalog.resources.size)
    catalog.resources.forEach {
        require(it.id.matches(Regex("[a-z0-9_-]+")) && it.title.isNotBlank() && it.subject.isNotBlank())
        require(it.engine in setOf("web-reviewed", "web-anatomy", "web-course", "web-workspace"))
        require(safeAsset(it.asset) && it.asset.endsWith("/index.html") && safeAsset(it.preview))
        require(it.attribution.isNotBlank())
    }
    return catalog.resources
}
