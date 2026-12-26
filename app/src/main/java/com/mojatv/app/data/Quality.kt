package com.mojatv.app.data

import java.text.Normalizer

/**
 * Jakość kanałów na żywo: rozpoznawanie oznaczeń w nazwach (4K, RAW, FHD, HD, SD, HEVC, 60fps)
 * i łączenie wersji tego samego kanału w jedną pozycję. Te same zasady co w aplikacji na Samsunga (quality.js).
 */
object Quality {
    data class Parsed(val name: String, val label: String, val rank: Double)

    /** Wersja kanału: kanał z playlisty i rozpoznana jakość. */
    data class Variant(val channel: LiveChannel, val label: String, val rank: Double)

    private const val SEP = "\\s|:\\-–—_.,()\\[\\]\\{\\}•★⭐✦»«>\\#/┃│▎▏║*"
    private const val EDGE = "(^|[$SEP])"
    private const val END = "(?=$|[$SEP])"
    private fun re(words: String) = Regex("$EDGE(?:$words)$END", RegexOption.IGNORE_CASE)

    // „ᴴᴰ”, „ᴿᴬᵂ”, „⁴ᴷ”
    private val superscript = Regex("[\\u00b2\\u00b3\\u00b9\\u02b0-\\u02ff\\u1d2c-\\u1d6a\\u1d78\\u1d9b-\\u1dbf\\u2070-\\u209c\\u2c7c\\u2c7d]+")

    private class Res(val label: String, val rank: Double, val re: Regex)

    private val resolutions = listOf(
        Res("8K", 8.0, re("8K|4320p")),
        Res("4K", 7.0, re("4K|UHD|2160p|ULTRA ?HD")),
        Res("FHD", 4.0, re("FHD|FULL ?HD|1080[pi]?")),
        Res("HD", 3.0, re("HD|720p")),
        Res("SD", 1.0, re("SD|576[pi]|480p|360p|LQ|LOW")),
    )
    private val raw = re("RAW")
    private val hevc = re("HEVC|H\\.?265|X265")
    private val fps = re("(?:50|60) ?FPS")
    private val wwe = Regex("wwe\\s*$", RegexOption.IGNORE_CASE)
    private val letters = Regex("[^$SEP]")
    private val separators = Regex("[$SEP]+")
    private val emptyBrackets = Regex("\\(\\s*\\)|\\[\\s*\\]|\\{\\s*\\}|\\|\\s*\\|")
    private val spaces = Regex("\\s+")
    private val beforeClose = Regex("\\s+([)\\]])")
    private val afterOpen = Regex("([\\[(])\\s+")
    private val trimEnds = Regex("^[\\s\\-–—:|_.,]+|[\\s\\-–—:|_.,]+$")

    fun parse(original: String): Parsed {
        var s = original
        if (superscript.containsMatchIn(s)) {
            s = superscript.replace(s) { " " + Normalizer.normalize(it.value, Normalizer.Form.NFKC) + " " }
        }

        fun cut(rx: Regex, keep: (MatchResult) -> Boolean = { false }): Boolean {
            var hit = false
            val out = rx.replace(s) { m ->
                if (keep(m)) m.value else { hit = true; m.groupValues[1] }
            }
            // zostaw choć kawałek nazwy („4K” jako cała nazwa)
            if (hit && !letters.containsMatchIn(out)) return false
            if (hit) s = out
            return hit
        }

        var found: Res? = null
        for (r in resolutions) {
            // „SD: Sudan TV” — oznaczenie kraju na początku, nie jakość
            val hit = cut(r.re) { m -> r.label == "SD" && s.substring(0, m.range.first + m.groupValues[1].length).isBlank() }
            if (hit && found == null) found = r
        }
        val isRaw = cut(raw) { m -> wwe.containsMatchIn(s.substring(0, m.range.first)) } // „WWE RAW” to program
        val isHevc = cut(hevc)
        val isFps = cut(fps)

        val res = found
        val label = listOfNotNull(
            res?.label?.takeIf { !(isRaw && res.rank < 7) },
            "RAW".takeIf { isRaw },
            "HEVC".takeIf { isHevc },
            "60fps".takeIf { isFps },
        ).joinToString(" ")
        var rank = when {
            isRaw -> if (res != null && res.rank >= 7) res.rank + 0.5 else 5.0
            res != null -> res.rank
            isHevc -> 3.0
            else -> 2.0
        }
        if (isFps) rank += 0.2
        if (isHevc) rank -= 0.05
        if (label.isEmpty()) return Parsed(original, "", rank)

        val name = s.replace(emptyBrackets, " ").replace(spaces, " ")
            .replace(beforeClose, "$1").replace(afterOpen, "$1").replace(trimEnds, "")
        return Parsed(name.ifEmpty { original }, label, rank)
    }

    private val prefix = Regex("^\\s*[\\[(|]?\\s*[A-Z]{2,3}\\s*[\\])|:\\-–]+\\s*")
    private val notName = Regex("[^\\p{L}\\p{N}+]+")

    /** Nazwa do dopasowania programu TV, gdy kanał nie ma identyfikatora: „PL - TVP 1 HD” → „tvp1”. */
    fun nameKey(name: String): String = normalizeText(parse(name).name.replace(prefix, "")).replace(notName, "")

    private fun groupKey(name: String) = normalizeText(name).replace(separators, " ").trim()

    /** Wszystkie kanały playlisty pogrupowane w wersje, od najlepszej jakości. */
    class Index(channels: List<LiveChannel>) {
        class Entry(val key: String, val base: String, val variant: Variant)

        val byId = HashMap<String, Entry>(channels.size * 2)
        val groups = HashMap<String, List<Variant>>()

        init {
            val tmp = HashMap<String, MutableList<Variant>>()
            for (ch in channels) {
                val p = parse(ch.name)
                val key = groupKey(p.name).ifEmpty { "id ${ch.id}" }
                val v = Variant(ch, p.label, p.rank)
                byId[ch.id] = Entry(key, p.name, v)
                tmp.getOrPut(key) { ArrayList(1) }.add(v)
            }
            tmp.forEach { (k, list) -> groups[k] = if (list.size > 1) list.sortedByDescending { it.rank } else list }
        }

        fun variants(playKey: String): List<Variant> {
            if (!playKey.startsWith("live:")) return emptyList()
            return byId[playKey.removePrefix("live:")]?.let { groups[it.key] }.orEmpty()
        }

        fun groupOf(playKey: String): String? =
            if (playKey.startsWith("live:")) byId[playKey.removePrefix("live:")]?.key else null
    }

    val LIMITS = listOf(
        "best" to "Najwyższa dostępna",
        "fhd" to "Do Full HD (bez 4K i RAW)",
        "hd" to "Do HD",
        "sd" to "Oszczędna (SD)",
    )

    private fun maxRank(limit: String) = when (limit) {
        "fhd" -> 4.5
        "hd" -> 3.5
        "sd" -> 1.5
        else -> 99.0
    }

    /** Wersja do odtworzenia. allowed = tylko te kanały (kategoria); remembered = wybór użytkownika. */
    fun pick(list: List<Variant>, limit: String, allowed: List<String>? = null, remembered: String? = null): Variant? {
        if (list.isEmpty()) return null
        val pool = allowed?.let { ids -> list.filter { it.channel.id in ids } }?.takeIf { it.isNotEmpty() } ?: list
        pool.firstOrNull { it.channel.id == remembered }?.let { return it }
        val max = maxRank(limit)
        return pool.firstOrNull { it.rank <= max } ?: pool.last()
    }

    /** Nazwy wersji do wyboru, z numerami przy powtórkach: „FHD”, „FHD (2)”. */
    fun names(list: List<Variant>): List<String> = numbered(list.map { it.label })

    private fun numbered(labels: List<String>): List<String> {
        val seen = HashMap<String, Int>()
        return labels.map { l ->
            val n = l.ifEmpty { "Standard" }
            val c = (seen[n] ?: 0) + 1
            seen[n] = c
            if (c > 1) "$n ($c)" else n
        }
    }

    /** Kanały → pozycje listy, jedna na kanał, ze znacznikami dostępnych jakości. */
    fun items(channels: List<LiveChannel>, index: Index, group: Boolean): List<PlayItem> {
        if (!group) {
            return channels.map { ch ->
                ch.toPlayItem().copy(quals = listOfNotNull(index.byId[ch.id]?.variant?.label?.ifEmpty { null }))
            }
        }
        val groups = LinkedHashMap<String, MutableList<Index.Entry>>()
        for (ch in channels) index.byId[ch.id]?.let { groups.getOrPut(it.key) { ArrayList(1) }.add(it) }
        return groups.values.map { list ->
            val first = list[0].variant.channel
            first.toPlayItem().copy(
                title = list[0].base,
                image = first.logo ?: list.firstNotNullOfOrNull { it.variant.channel.logo },
                epgId = first.epgId ?: list.firstNotNullOfOrNull { it.variant.channel.epgId },
                quals = list.map { it.variant }.sortedByDescending { it.rank }.map { it.label }.filter { it.isNotEmpty() }.distinct(),
                ids = list.map { it.variant.channel.id },
            )
        }
    }

    // ---------------- Filmy ----------------
    // Dostawcy dodają ten sam film kilka razy („Film 4K (2020)”, „Film (2020)” w kategorii „Filmy 4K”…).

    data class MovieVersion(val movie: Movie, val label: String, val rank: Double, val group: String)
    class ParsedMovie(val key: String, val label: String, val rank: Double)

    /** Wielkość liter ma znaczenie: „Raw (2016)” czy „Low” to tytuły, nie oznaczenia. */
    private fun reCase(words: String) = Regex("$EDGE(?:$words)$END")
    private val movieRes = listOf(
        Res("8K", 8.0, reCase("8[Kk]|4320p")),
        Res("4K", 7.0, reCase("4[Kk]|UHD|2160p|ULTRA ?HD|Ultra ?HD")),
        Res("FHD", 4.0, reCase("FHD|FULL ?HD|Full ?HD|1080[pi]")),
        Res("HD", 3.0, reCase("HD|720p")),
        Res("SD", 1.0, reCase("SD|576p|480p|360p")),
    )
    private val movieExtra = listOf(
        Res("HDR", 0.3, reCase("HDR10\\+?|HDR|DOLBY VISION|Dolby Vision")),
        Res("HEVC", -0.05, reCase("HEVC|[HhXx]\\.?265")),
        Res("60fps", 0.2, reCase("(?:50|60) ?(?:FPS|fps)")),
    )
    private val year = Regex("\\b(19|20)\\d\\d\\b")
    private val country = Regex("^\\s*[\\[(|]?\\s*[a-z]{2,3}\\s*[\\])|:\\-–]+")
    private fun plain(s: String) = superscript.replace(s) { " " + Normalizer.normalize(it.value, Normalizer.Form.NFKC) + " " }

    /** Nazwa filmu → klucz do łączenia wersji i oznaczenie; oznaczenie bywa tylko w nazwie kategorii. */
    fun parseMovie(original: String, category: String? = null): ParsedMovie {
        var s = plain(original)
        fun cut(rx: Regex): Boolean {
            val out = rx.replace(s) { it.groupValues[1] }
            // zostać musi tytuł, a nie sam rok albo oznaczenie kraju
            if (out == s || normalizeText(out).replace(country, "").replace(year, "").replace(separators, "").isEmpty()) return false
            s = out
            return true
        }
        var found = movieRes.filter { cut(it.re) }.firstOrNull()
        val extra = movieExtra.filter { cut(it.re) }
        if (found == null && category != null) found = plain(category).let { c -> movieRes.firstOrNull { it.re.containsMatchIn(c) } }
        return ParsedMovie(
            groupKey(s),
            (listOfNotNull(found?.label) + extra.map { it.label }).joinToString(" "),
            (found?.rank ?: 2.0) + extra.sumOf { it.rank },
        )
    }

    private val tag = Regex("(?:^|[^\\p{L}\\p{N}])(PL|AR|EN|UK|US|DE|FR|ES|IT|TR|RU|UA|NL|PT|BR|IN|GR|RO)(?=$|[^\\p{L}\\p{N}])")
    private fun langOf(m: Movie, categories: Map<String, String>) =
        (tag.find(m.name) ?: tag.find(categories[m.categoryId].orEmpty()))?.groupValues?.get(1)

    /** Wszystkie wersje filmu, od najlepszej. */
    fun movieVersions(movie: Movie, movies: List<Movie>, categories: Map<String, String>): List<MovieVersion> {
        val me = parseMovie(movie.name, categories[movie.categoryId])
        // najdłuższe słowo tytułu odsiewa resztę bez rozbierania dziesiątek tysięcy nazw
        val words = me.key.split(" ")
        val word = plain(movie.name).split(separators).filter { normalizeText(it) in words }.maxByOrNull { it.length }.orEmpty()
        val lang = langOf(movie, categories)
        val same = movies.mapNotNull { m ->
            if (m.id == movie.id) return@mapNotNull MovieVersion(m, me.label, me.rank, "film ${me.key}")
            if (!m.name.contains(word, ignoreCase = true)) return@mapNotNull null
            val l = langOf(m, categories)
            if (l != null && lang != null && l != lang) return@mapNotNull null
            val p = parseMovie(m.name, categories[m.categoryId])
            if (p.key == me.key) MovieVersion(m, p.label, p.rank, "film ${me.key}") else null
        }
        // film bez oznaczenia języka, a pozostałe są w kilku językach — nie mieszamy ich
        val mixed = same.mapNotNull { langOf(it.movie, categories) }.distinct().size > 1
        return (if (mixed) same.filter { langOf(it.movie, categories) == lang } else same).sortedByDescending { it.rank }
    }

    fun movieNames(list: List<MovieVersion>) = numbered(list.map { it.label })

    /** Prawdziwa rozdzielczość → klasa: 3840×1600 → „4K”, 1920×804 → „FHD”. */
    fun sizeClass(w: Int, h: Int) = when {
        w <= 0 || h <= 0 -> ""
        w >= 7000 || h >= 4000 -> "8K"
        w >= 3200 || h >= 2000 -> "4K"
        w >= 1800 || h >= 1000 -> "FHD"
        w >= 1200 || h >= 700 -> "HD"
        else -> "SD"
    }

    /** Zostawia pozycje, których nazwa zawiera wszystkie wpisane słowa. */
    fun <T> filterByName(list: List<T>, query: String, nameOf: (T) -> String): List<T> {
        val words = normalizeText(query).split(spaces).filter { it.isNotEmpty() }
        if (words.isEmpty()) return list
        return list.filter { o ->
            val n = normalizeText(nameOf(o))
            words.all { it in n }
        }
    }
}
