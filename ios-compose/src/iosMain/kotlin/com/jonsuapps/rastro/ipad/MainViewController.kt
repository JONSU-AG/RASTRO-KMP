package com.jonsuapps.rastro.ipad

import androidx.compose.ui.window.ComposeUIViewController
import platform.Foundation.NSUserDefaults

fun MainViewController(openAsset: (String) -> Unit) = ComposeUIViewController {
    RastroIPadApp(openAsset)
}

internal actual fun readSetting(key: String): String? =
    NSUserDefaults.standardUserDefaults.stringForKey("rastro.ipad.$key")

internal actual fun writeSetting(key: String, value: String) {
    NSUserDefaults.standardUserDefaults.setObject(value, forKey = "rastro.ipad.$key")
}
