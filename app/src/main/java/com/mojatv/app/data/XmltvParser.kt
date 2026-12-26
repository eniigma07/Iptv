package com.mojatv.app.data

import org.xmlpull.v1.XmlPullParser
import org.xmlpull.v1.XmlPullParserFactory
import java.io.InputStream
import java.text.SimpleDateFormat
import java.util.Locale
import java.util.TimeZone

/**
 * Strumieniowy parser XMLTV. Zachowuje tylko programy z okna czasowego
 * i tylko dla kanałów, które są w playliście (klucze w małych literach).
 */
object XmltvParser {

    fun parse(
        input: InputStream,
        wantedIds: Set<String>,
        fromMs: Long,
        toMs: Long,
        /** Nazwy kanałów (Quality.nameKey) do dopasowania, gdy identyfikator się nie zgadza. Wynik pod "name:nazwa". */
        wantedNames: Set<String> = emptySet(),
    ): Map<String, List<EpgProgram>> {
        val withZone = SimpleDateFormat("yyyyMMddHHmmss Z", Locale.US)
        val noZone = SimpleDateFormat("yyyyMMddHHmmss", Locale.US).apply { timeZone = TimeZone.getTimeZone("UTC") }

        fun time(s: String?): Long? {
            if (s.isNullOrBlank()) return null
            val t = s.trim()
            return try {
                if (t.length > 15) withZone.parse(t)?.time else noZone.parse(t.take(14))?.time
            } catch (e: Exception) {
                null
            }
        }

        val result = HashMap<String, MutableList<EpgProgram>>()
        val parser = XmlPullParserFactory.newInstance().newPullParser()
        parser.setFeature(XmlPullParser.FEATURE_PROCESS_NAMESPACES, false)
        parser.setInput(input, null)

        fun wall(s: String?): Long? = try {
            if (s.isNullOrBlank()) null else noZone.parse(s.trim().take(14))?.time
        } catch (e: Exception) {
            null
        }

        val aliases = HashMap<String, MutableSet<String>>()
        var channelId: String? = null
        var channel: String? = null
        var start = 0L
        var end = 0L
        var wallStart: Long? = null
        var wallEnd: Long? = null
        var title: String? = null
        var desc: String? = null
        var inProgramme = false

        var event = parser.eventType
        // uszkodzony albo urwany plik: zostaje to, co udało się przeczytać
        try { while (event != XmlPullParser.END_DOCUMENT) {
            if (event == XmlPullParser.START_TAG) {
                when (parser.name) {
                    "channel" -> channelId = parser.getAttributeValue(null, "id")?.lowercase()
                    "display-name" -> {
                        val id = channelId
                        val key = if (id != null && wantedNames.isNotEmpty()) safeText(parser)?.let { Quality.nameKey(it) } else null
                        if (id != null && !key.isNullOrEmpty() && key in wantedNames) aliases.getOrPut(id) { HashSet() }.add(key)
                    }
                    "programme" -> {
                        val ch = parser.getAttributeValue(null, "channel")?.lowercase()
                        val s = time(parser.getAttributeValue(null, "start"))
                        val e = time(parser.getAttributeValue(null, "stop"))
                        inProgramme = ch != null && s != null && e != null &&
                            (ch in wantedIds || ch in aliases) && e > fromMs && s < toMs
                        if (inProgramme) {
                            channel = ch
                            start = s!!
                            end = e!!
                            wallStart = wall(parser.getAttributeValue(null, "start"))
                            wallEnd = wall(parser.getAttributeValue(null, "stop"))
                            title = null
                            desc = null
                        }
                    }
                    "title" -> if (inProgramme && title == null) title = safeText(parser)
                    "desc" -> if (inProgramme && desc == null) desc = safeText(parser)
                }
            } else if (event == XmlPullParser.END_TAG && parser.name == "programme") {
                if (inProgramme) {
                    val ch = channel
                    if (ch != null) {
                        result.getOrPut(ch) { ArrayList() }
                            .add(EpgProgram(title ?: "", desc, start, end, wallStart, wallEnd))
                    }
                }
                inProgramme = false
            }
            event = parser.next()
        } } catch (e: org.xmlpull.v1.XmlPullParserException) {
            if (result.isEmpty()) throw e
        }
        val sorted = result.mapValues { (_, v) -> v.sortedBy { it.start } }.toMutableMap<String, List<EpgProgram>>()
        aliases.forEach { (id, names) -> sorted[id]?.let { list -> names.forEach { sorted.getOrPut("name:$it") { list } } } }
        return sorted
    }

    private fun safeText(parser: XmlPullParser): String? = try {
        parser.nextText()?.trim()
    } catch (e: Exception) {
        null
    }
}
