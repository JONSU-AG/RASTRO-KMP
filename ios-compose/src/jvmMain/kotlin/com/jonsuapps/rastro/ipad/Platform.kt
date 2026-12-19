package com.jonsuapps.rastro.ipad

// Test host only. It never writes to a user's Android or iOS profile.
private val settings = mutableMapOf<String, String>()
internal actual fun readSetting(key: String): String? = settings[key]
internal actual fun writeSetting(key: String, value: String) { settings[key] = value }
