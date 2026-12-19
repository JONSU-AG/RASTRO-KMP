plugins {
    kotlin("multiplatform") version "2.2.21"
    kotlin("plugin.serialization") version "2.2.21"
    id("org.jetbrains.kotlin.plugin.compose") version "2.2.21"
    id("org.jetbrains.compose") version "1.9.3"
}

val sharedResources = tasks.register<Sync>("prepareSharedResources") {
    // The original assets stay in Android; this is only a build output.
    from("../androidApp/src/main/assets/explore-labs") { into("files/explore-labs") }
    from("../androidApp/src/main/res/drawable/app_logo.png") { into("drawable") }
    into(layout.buildDirectory.dir("sharedResources"))
}

val formulaSource = tasks.register<Sync>("prepareFormulaSource") {
    from("../androidApp/src/main/kotlin") {
        include("com/jonsuapps/rastro/android/data/FormulasRepository.kt")
        include("com/jonsuapps/rastro/android/data/FormulaCatalogExtension.kt")
    }
    into(layout.buildDirectory.dir("formulaSource"))
}

kotlin {
    jvm() // Compile and test common UI on Windows, without launching an application.
    listOf(iosArm64(), iosSimulatorArm64(), iosX64()).forEach {
        it.binaries.framework { baseName = "RastroIPad"; isStatic = true }
    }
    sourceSets {
        commonMain {
            kotlin.srcDir("../shared/src/commonMain/kotlin")
            kotlin.srcDir(formulaSource)
            kotlin.include(
                "com/jonsuapps/rastro/ipad/**", "com/jonsuapps/rastro/theme/**", "rastro/shared/generated/resources/**",
                "com/jonsuapps/rastro/model/MnemotecniaModels.kt",
                "com/jonsuapps/rastro/data/MnemotecniasRepository.kt",
                "com/jonsuapps/rastro/data/AdditionalMnemotecnias.kt",
                "com/jonsuapps/rastro/data/MnemotecniasLibrary.kt",
                "com/jonsuapps/rastro/utils/AcademicSanitizer.kt",
                "com/jonsuapps/rastro/android/data/FormulasRepository.kt",
                "com/jonsuapps/rastro/android/data/FormulaCatalogExtension.kt"
            )
            dependencies {
                implementation(compose.runtime)
                implementation(compose.foundation)
                implementation(compose.material3)
                implementation(compose.ui)
                implementation(compose.components.resources)
                implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:1.10.2")
                implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:1.9.0")
                implementation("org.jetbrains.kotlinx:kotlinx-datetime:0.6.1")
            }
        }
        commonTest.dependencies { implementation(kotlin("test")) }
        iosMain { kotlin.exclude("com/jonsuapps/rastro/data/content/**") }
        jvmMain { kotlin.exclude("com/jonsuapps/rastro/data/content/**") }
        jvmTest {
            kotlin.include("**/IPadToolsTest.kt")
        }
    }
}

compose.resources {
    packageOfResClass = "rastro.shared.generated.resources"
    customDirectory(sourceSetName = "commonMain", directoryProvider = layout.dir(sharedResources.map { it.destinationDir }))
}
