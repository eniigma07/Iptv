package com.mojatv.app.data

import android.content.Context
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import org.json.JSONArray
import org.json.JSONObject
import java.net.URLEncoder

/**
 * Zdjęcia aktorów. Dostawca podaje tylko nazwiska, więc zdjęć szukamy w Wikipedii (bez klucza i konta).
 * Te same zasady co w aplikacji na Samsunga (actors.js).
 */
class Actors(context: Context) {
    private val prefs = context.getSharedPreferences("actors2", Context.MODE_PRIVATE)
    private val lock = Mutex()

    /** Nazwisko → adres zdjęcia (bez wpisu, gdy zdjęcia nie ma). Znalezione pamiętamy 90 dni, brak — 14 dni. */
    suspend fun photos(names: List<String>): Map<String, String> = lock.withLock {
        val now = System.currentTimeMillis()
        val out = HashMap<String, String>()
        val missing = names.filter { n ->
            val saved = prefs.getString(n, null) ?: return@filter true
            val at = saved.substringBefore(' ').toLongOrNull() ?: 0L
            val url = saved.substringAfter(' ', "")
            if (now - at > (if (url.isEmpty()) 14 else 90) * 86_400_000L) return@filter true
            if (url.isNotEmpty()) out[n] = url
            false
        }
        if (missing.isEmpty()) return@withLock out
        try {
            val found = find(missing)
            val e = prefs.edit()
            if (prefs.all.size > 2000) e.clear()
            missing.forEach { n ->
                e.putString(n, "$now ${found[n].orEmpty()}")
                found[n]?.let { out[n] = it }
            }
            e.apply()
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            // brak internetu — zostają inicjały
        }
        out
    }

    private suspend fun find(names: List<String>): Map<String, String> {
        val found = HashMap<String, String>()
        val (arabic, latin) = names.partition { n -> n.any { it in '\u0600'..'\u06ff' } }
        suspend fun step(lang: String, list: List<String>, suffixes: List<String>) {
            val titles = LinkedHashMap<String, String>()
            list.filter { it !in found }.forEach { n -> suffixes.forEach { titles[n + it] = n } }
            if (titles.isNotEmpty()) ask(lang, titles).forEach { (n, url) -> found.putIfMissing(n, url) }
        }
        step("en", latin, listOf(""))
        step("en", latin, listOf(" (actor)", " (actress)"))
        step("pl", latin, listOf("", " (aktor)", " (aktorka)"))
        step("ar", arabic, listOf("", " (ممثل)", " (ممثلة)"))
        return found
    }

    private fun HashMap<String, String>.putIfMissing(k: String, v: String) { if (k !in this) put(k, v) }

    private suspend fun ask(lang: String, titles: Map<String, String>): Map<String, String> {
        val url = "https://$lang.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1" +
            "&prop=pageimages%7Cdescription%7Cpageprops&ppprop=disambiguation&piprop=thumbnail&pithumbsize=330&pilimit=50&titles=" +
            URLEncoder.encode(titles.keys.joinToString("|"), "UTF-8")
        val q = JSONObject(Http.getString(url)).optJSONObject("query") ?: return emptyMap()
        fun list(a: JSONArray?) = if (a == null) emptyList() else (0 until a.length()).mapNotNull { a.optJSONObject(it) }
        val pages = list(q.optJSONArray("pages")).associateBy { it.optString("title") }
        val move = (list(q.optJSONArray("normalized")) + list(q.optJSONArray("redirects")))
            .associate { it.optString("from") to it.optString("to") }
        val out = HashMap<String, String>()
        titles.forEach { (title, name) ->
            var at = title
            repeat(3) { at = move[at] ?: at }
            val p = pages[at] ?: return@forEach
            val image = p.optJSONObject("thumbnail")?.str("source") ?: return@forEach
            if (p.optJSONObject("pageprops")?.has("disambiguation") == true) return@forEach
            val d = p.str("description").orEmpty()
            if (PEOPLE.getValue(lang).containsMatchIn(d) && !NOT_PERSON.containsMatchIn(d)) out.putIfMissing(name, image)
        }
        return out
    }

    companion object {
        private val PEOPLE = mapOf(
            "en" to Regex("\\b(actors?|actress(es)?|film|television|tv|comedians?|performer|singer|musician|rapper|presenter|director|producer|filmmaker|model|dancer|wrestler|entertainer|host|stunt|screenwriter|playwright|broadcaster|personality|voice)\\b", RegexOption.IGNORE_CASE),
            "pl" to Regex("aktor|reżyser|piosenk|komik|prezent|satyryk|wokalist|muzyk|model|lektor|raper|tancer|scenarzyst|kabare", RegexOption.IGNORE_CASE),
            "ar" to Regex("ممثل|فنان|مخرج|مغن|كوميد|مذيع|مقدم|مسرح"),
        )
        private val NOT_PERSON = Regex("^\\d{4}\\b|\\b(film|series|album|song|novel|episode) by\\b|^(film|album|serial|فيلم|مسلسل)\\b", RegexOption.IGNORE_CASE)
        private val SPLIT = Regex("[,،;|\\n]+|\\s/\\s")
        private val ROLE = Regex("\\([^)]*\\)")
        private val SPACES = Regex("\\s+")

        /** „Jan Kowalski (Adam), Anna Nowak” → [Jan Kowalski, Anna Nowak] */
        fun parse(cast: String?, max: Int = 12): List<String> = cast.orEmpty().split(SPLIT)
            .map { it.replace(ROLE, " ").replace(SPACES, " ").trim() }
            .filter { it.length in 3..45 }
            .distinctBy { it.lowercase() }
            .take(max)
    }
}
