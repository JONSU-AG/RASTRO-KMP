package com.jonsuapps.rastro.ipad

import androidx.compose.foundation.Image
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.jonsuapps.rastro.android.data.FormulasRepository
import com.jonsuapps.rastro.data.MnemotecniasRepository
import com.jonsuapps.rastro.theme.RastroThemeId
import com.jonsuapps.rastro.theme.RastroThemeTokens
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.jetbrains.compose.resources.ExperimentalResourceApi
import org.jetbrains.compose.resources.decodeToImageBitmap
import rastro.shared.generated.resources.Res

/** Existing A/B/C content only. The rest of the iPad application is still pending. */
@OptIn(ExperimentalResourceApi::class)
@Composable
fun RastroIPadApp(openAsset: (String) -> Unit) {
    val palette = RastroThemeTokens.getColors(RastroThemeId.LIGHT)
    MaterialTheme(colorScheme = lightColorScheme(
        primary = palette.readableAccent, background = palette.background,
        surface = palette.surface, onSurface = palette.textPrimary, onBackground = palette.textPrimary
    )) {
        var face by rememberSaveable { mutableIntStateOf(0) }
        var subject by rememberSaveable { mutableStateOf("Todas") }
        var query by rememberSaveable { mutableStateOf("") }
        var kind by rememberSaveable { mutableStateOf("Todos") }
        var retry by remember { mutableIntStateOf(0) }
        var labs by remember { mutableStateOf<List<ExploreLab>>(emptyList()) }
        var failed by remember { mutableStateOf(false) }
        var loading by remember { mutableStateOf(true) }
        LaunchedEffect(retry) {
            loading = true; failed = false
            try {
                labs = withContext(Dispatchers.Default) {
                    parseExploreCatalog(Res.readBytes("files/explore-labs/catalog.json").decodeToString())
                }
            } catch (_: Exception) { failed = true }
            finally { loading = false }
        }
        val subjects = when (face) {
            0 -> FormulasRepository.allFormulas.map { it.subject }
            1 -> MnemotecniasRepository.items.map { it.subject }
            else -> labs.map { it.subject }
        }.distinct().sorted()
        val selected = subject.takeIf { it in subjects } ?: "Todas"
        fun matches(course: String, text: String) =
            (selected == "Todas" || course == selected) && text.contains(query.trim(), ignoreCase = true)
        Surface(Modifier.fillMaxSize().safeDrawingPadding()) {
            Box(Modifier.fillMaxSize(), contentAlignment = Alignment.TopCenter) {
                LazyColumn(
                    Modifier.widthIn(max = 1100.dp).fillMaxSize(),
                    contentPadding = PaddingValues(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    item {
                        Text("RASTRO · Trucos", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
                        Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            listOf("Cara A · Fórmulas", "Cara B · Mnemotecnias", "Cara C · Explora").forEachIndexed { index, title ->
                                FilterChip(selected = face == index, onClick = { face = index; kind = "Todos" }, label = { Text(title) })
                            }
                        }
                        CoursePicker("Curso", listOf("Todas") + subjects, selected) { subject = it; kind = "Todos" }
                        OutlinedTextField(query, { query = it }, Modifier.fillMaxWidth(), label = { Text("Buscar por tema") }, singleLine = true)
                    }
                    when (face) {
                        0 -> {
                            val formulas = FormulasRepository.allFormulas.filter { matches(it.subject, "${it.name} ${it.topic} ${it.mainExpression} ${it.description}") }
                            if (formulas.isEmpty()) item { Text("No hay fórmulas para esta búsqueda.") }
                            items(formulas, key = { it.id }) { f ->
                                StudyCard(f.name, "${f.subject} · ${f.topic}") {
                                    Text(f.mainExpression, style = MaterialTheme.typography.headlineSmall)
                                    Text(f.description)
                                    f.vars.forEach { Text("${it.symbol}: ${it.name} (${it.unit})") }
                                    f.despejes.forEach { Text("${it.name}: ${it.mathExpression}") }
                                    Text(f.datoClave)
                                    if (f.mnemotecnia.isNotBlank()) Text(f.mnemotecnia)
                                    FormulasRepository.mnemonicsFor(f.id).forEach { Text("${it.phrase}\n${it.explicacion}") }
                                }
                            }
                        }
                        1 -> {
                            val mnemonics = MnemotecniasRepository.items.filter { matches(it.subject, "${it.phrase} ${it.topic} ${it.summary}") }
                            if (mnemonics.isEmpty()) item { Text("No hay mnemotecnias para esta búsqueda.") }
                            items(mnemonics, key = { it.id }) { m ->
                                StudyCard(m.phrase, "${m.subject} · ${m.topic} · ${m.origin.label}") {
                                    Text(m.shortFormula, style = MaterialTheme.typography.titleLarge)
                                    Text(m.summary)
                                    m.breakdown.forEach { Text("${it.letter} · ${it.word}: ${it.concept} ${it.unit}") }
                                    m.triangulo?.let { Text("${it.top}\n${it.bottomLeft}    ${it.bottomRight}\n${it.regla}") }
                                    Text(m.explicacion)
                                    if (m.ejemplo.isNotBlank()) Text(m.ejemplo)
                                    if (m.fijaExamen.isNotBlank()) Text(m.fijaExamen)
                                }
                            }
                        }
                        else -> {
                            item {
                                when {
                                    loading -> CircularProgressIndicator()
                                    failed -> { Text("No se pudo cargar Explora."); Button({ retry++ }) { Text("Reintentar") } }
                                    else -> CoursePicker("Tipo", listOf("Todos") + labs.filter { selected == "Todas" || it.subject == selected }.map { it.kind }.distinct(), kind) { kind = it }
                                }
                            }
                            val visible = labs.filter { matches(it.subject, "${it.title} ${it.topic} ${it.description}") && (kind == "Todos" || it.kind == kind) }
                            if (!loading && !failed && visible.isEmpty()) item { Text("No hay recursos para esta búsqueda.") }
                            items(visible, key = { it.id }) { lab ->
                                StudyCard(lab.title, "${lab.subject} · ${lab.kind}") {
                                    ExplorePreview(lab)
                                    Text(lab.description)
                                    Button(onClick = { openAsset("explore-labs/${lab.asset}") }, modifier = Modifier.heightIn(min = 48.dp)) {
                                        Text("Abrir ${lab.kind.lowercase()}")
                                    }
                                    Text(lab.attribution, style = MaterialTheme.typography.bodySmall)
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun CoursePicker(label: String, options: List<String>, selected: String, choose: (String) -> Unit) {
    var expanded by remember { mutableStateOf(false) }
    Box {
        OutlinedButton({ expanded = true }, Modifier.heightIn(min = 48.dp)) { Text("$label: $selected") }
        DropdownMenu(expanded, { expanded = false }) {
            options.forEach { option -> DropdownMenuItem(text = { Text(option) }, onClick = { choose(option); expanded = false }) }
        }
    }
}

@Composable
private fun StudyCard(title: String, subtitle: String, content: @Composable ColumnScope.() -> Unit) {
    OutlinedCard(Modifier.fillMaxWidth()) {
        Column(Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text(title, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
            Text(subtitle, style = MaterialTheme.typography.labelLarge)
            content()
        }
    }
}

@OptIn(ExperimentalResourceApi::class)
@Composable
private fun ExplorePreview(lab: ExploreLab) {
    var preview by remember(lab.id) { mutableStateOf<ImageBitmap?>(null) }
    LaunchedEffect(lab.id) {
        preview = withContext(Dispatchers.Default) {
            runCatching { Res.readBytes("files/explore-labs/${lab.preview}").decodeToImageBitmap() }.getOrNull()
        }
    }
    preview?.let { Image(it, "Vista previa: ${lab.title}", Modifier.fillMaxWidth().height(180.dp), contentScale = ContentScale.Fit) }
}
