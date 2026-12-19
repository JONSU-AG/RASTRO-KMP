package com.jonsuapps.rastro.model

import kotlinx.serialization.Serializable

@Serializable
data class MnemotecniaBreakdown(
    val letter: String,
    val word: String,
    val concept: String,
    val unit: String
)

@Serializable
data class MnemotecniaTriangulo(
    val top: String,
    val bottomLeft: String,
    val bottomRight: String,
    val regla: String
)

/** De dónde viene el truco: así no se presenta como "clásico" algo que es una asociación propia. */
@Serializable
enum class MnemonicOrigin(val label: String) {
    KNOWN("Truco conocido"), ORIGINAL("Asociación propia de RASTRO"), UNSPECIFIED("Truco de estudio")
}

@Serializable
data class MnemotecniaItem(
    val id: String,
    val subject: String,
    val topic: String,
    val phrase: String,
    val shortFormula: String,
    val importance: String,
    val category: String,
    val summary: String,
    val breakdown: List<MnemotecniaBreakdown> = emptyList(),
    val triangulo: MnemotecniaTriangulo? = null,
    val explicacion: String,
    val fijaExamen: String,
    val ejemplo: String,
    val tags: List<String> = emptyList(),
    val isFavorito: Boolean = false,
    val origin: MnemonicOrigin = MnemonicOrigin.UNSPECIFIED
)

@Serializable
data class FormulaVariable(
    val symbol: String,
    val name: String,
    val unit: String,
    val defaultValue: Double? = null
)

@Serializable
data class FormulaInteractive(
    val id: String,
    val subject: String,
    val category: String,
    val name: String,
    val latexFormula: String,
    val description: String,
    val variables: List<FormulaVariable>,
    val calculateFunctionId: String, // Identificador para la calculadora viva
    val tips: String = ""
)
