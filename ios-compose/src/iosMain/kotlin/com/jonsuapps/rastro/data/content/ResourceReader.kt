package com.jonsuapps.rastro.data.content

import kotlinx.cinterop.ExperimentalForeignApi
import platform.Foundation.NSBundle
import platform.Foundation.NSString
import platform.Foundation.NSUTF8StringEncoding
import platform.Foundation.stringWithContentsOfFile

@OptIn(ExperimentalForeignApi::class)
actual fun readResourceText(path: String): String? {
    if (path.startsWith("/") || path.split('/').any { it == ".." }) return null
    val resource = NSBundle.mainBundle.pathForResource(path, ofType = null) ?: return null
    return NSString.stringWithContentsOfFile(resource, NSUTF8StringEncoding, null)
}
