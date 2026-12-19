# RASTRO iPad — integración mínima de Trucos

Este proyecto es independiente del build Android. Lee las fuentes comunes y las fórmulas originales, sin copiarlas de vuelta ni modificar sus datos. Incorpora únicamente el apartado solicitado de Trucos: A Fórmulas, B Mnemotecnias y C Explora. El resto de las pantallas de RASTRO todavía no está portado.

Explora conserva las 99 entradas y ocho cursos del catálogo actual, sus vistas previas, categorías y atribuciones. Los visores HTML/WebGL existentes se abren en WKWebView; la navegación y las herramientas A/B son Compose nativo. No se crean nuevos modelos ni contenido académico.

## Comprobar en Windows sin ejecutar la aplicación

Desde la raíz del repositorio, con Java 21:

```powershell
.\gradlew.bat -p ios-compose jvmTest
```

Esto comprueba el código común, el catálogo, las rutas y herramientas, y el test piloto compartido. No compila Swift o Kotlin/Native ni comprueba WebKit en iPad.

## Generar el paquete de dispositivo en macOS remoto

Se necesitan Java 21, Xcode y XcodeGen. Desde la raíz:

```bash
bash ios-compose/build-ipad.sh
```

El proyecto Xcode se genera desde `iosApp/project.yml`. El resultado previsto es `ios-compose/build/RASTRO-iPad-unsigned.ipa`, sin firma, para la firma posterior de la aplicación propia e instalación con Sideloadly desde Windows. El script y la compilación Apple todavía deben verificarse en macOS.

`ci/rastro-ipad.yml` es una plantilla manual para GitHub Actions, inactiva en su ubicación actual. No se ha enviado código al remoto, activado facturación ni ejecutado una compilación remota. Antes de activarla deben estar en la rama remota los mismos fuentes y recursos originales que usa este checkout; subir solo ios-compose no transporta los cambios previos de shared o Android. No subir secretos o archivos de firma.

Después de instalar en el iPad, detener el trabajo para que el usuario revise. No iniciar una nueva ampliación ni afirmar que los 99 recursos funcionan en WebKit sin prueba real.
