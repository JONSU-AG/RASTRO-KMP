package com.jonsuapps.rastro.ipad

internal expect fun readSetting(key: String): String?
internal expect fun writeSetting(key: String, value: String)
