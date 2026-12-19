package com.jonsuapps.rastro.ipad

import com.jonsuapps.rastro.android.data.FormulasRepository
import com.jonsuapps.rastro.data.MnemotecniasRepository
import com.jonsuapps.rastro.utils.AcademicSanitizer
import java.io.File
import kotlin.test.*

class IPadToolsTest {
    private val root = File("../androidApp/src/main/assets/explore-labs")
    @Test fun originalCatalogKeepsCoursesPreviewsAndProcesses() {
        val labs = parseExploreCatalog(File(root, "catalog.json").readText())
        assertEquals(99, labs.size)
        assertEquals(8, labs.map { it.subject }.distinct().size)
        labs.forEach { lab ->
            assertTrue(File(root, lab.asset).isFile, lab.id)
            assertTrue(File(root, lab.preview).isFile, lab.id)
        }
        assertEquals("Esquema interactivo", labs.single { it.id == "ciclo_calvin_interactivo" }.kind)
        assertEquals("3D con partes", labs.single { it.id == "human-heart" }.kind)
    }
    @Test fun originalToolsAreAvailableAndFormulaLinksResolve() {
        val tricks = MnemotecniasRepository.items
        assertTrue(FormulasRepository.allFormulas.isNotEmpty())
        assertTrue(tricks.isNotEmpty())
        FormulasRepository.allFormulas.forEach { formula ->
            assertTrue(formula.mainExpression.isNotBlank())
            FormulasRepository.mnemonicsFor(formula.id).forEach { assertTrue(it in tricks) }
        }
        tricks.forEach {
            assertFalse(AcademicSanitizer.hasUnrelatedStemContamination(it.subject, it.phrase))
        }
    }
    @Test fun localPathsRejectRemoteUrlsAndTraversal() {
        assertTrue(safeAsset("courses/previews/fotosintesis.png"))
        listOf("../secret", "https://example.com/a", "a/../secret", "a/%2e%2e/x", "/etc/file").forEach {
            assertFalse(safeAsset(it), it)
        }
    }
}
