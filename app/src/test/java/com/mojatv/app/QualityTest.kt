package com.mojatv.app

import com.mojatv.app.data.LiveChannel
import com.mojatv.app.data.Movie
import com.mojatv.app.data.Quality
import org.junit.Assert.assertEquals
import org.junit.Test

/** Te same przypadki co tv-samsung/test/quality-test.mjs. */
class QualityTest {
    @Test fun names() {
        listOf(
            Triple("PL - TVP 1 HD", "PL - TVP 1", "HD"), Triple("PL: TVP 1 FHD", "PL: TVP 1", "FHD"), Triple("PL| TVP 1 4K", "PL| TVP 1", "4K"),
            Triple("TVP 1 ᴿᴬᵂ", "TVP 1", "RAW"), Triple("TVP 1ᴴᴰ", "TVP 1", "HD"), Triple("PL 4K - Canal+ Sport", "PL - Canal+ Sport", "4K"),
            Triple("TVN [FHD] HEVC", "TVN", "FHD HEVC"), Triple("TVN (1080p)", "TVN", "FHD"), Triple("beIN Sports 1 ⁴ᴷ", "beIN Sports 1", "4K"),
            Triple("TVP 1 HD RAW", "TVP 1", "RAW"), Triple("TVP 1 UHD RAW", "TVP 1", "4K RAW"), Triple("TVN Full HD", "TVN", "FHD"),
            Triple("Polsat SD", "Polsat", "SD"), Triple("SD: Sudan TV", "SD: Sudan TV", ""), Triple("WWE RAW", "WWE RAW", ""),
            Triple("TVN 24", "TVN 24", ""), Triple("4K", "4K", ""), Triple("HDTV Show", "HDTV Show", ""), Triple("قناة الجزيرة HD", "قناة الجزيرة", "HD"),
            Triple("TVN HD 60FPS", "TVN", "HD 60fps"), Triple("AR | MBC 1 | FHD |", "AR | MBC 1", "FHD"),
        ).forEach { (raw, name, q) ->
            val p = Quality.parse(raw)
            assertEquals(raw, name, p.name)
            assertEquals(raw, q, p.label)
        }
    }

    @Test fun nameKeys() {
        assertEquals("tvp1", Quality.nameKey("PL - TVP 1 HD"))
        assertEquals("tvp1", Quality.nameKey("TVP 1"))
        assertEquals("canal+sport", Quality.nameKey("[PL] Canal+ Sport 4K"))
        assertEquals("قناةالجزيرة", Quality.nameKey("AR: قناة الجزيرة HD"))
    }

    @Test fun groups() {
        val ch = listOf("PL - TVP 1 HD", "PL: TVP 1 FHD", "PL| TVP 1 4K", "PL - TVP 1 RAW", "PL - TVP 1 FHD", "PL - TVP 1", "PL - TVP 2 HD", "TVN", "TVN +1")
            .mapIndexed { i, n -> LiveChannel("$i", n, null, "c", null, "u$i") }
        val ix = Quality.Index(ch)
        assertEquals(4, ix.groups.size)
        val g = ix.variants("live:0")
        assertEquals(listOf("4K", "RAW", "FHD", "FHD (2)", "HD", "Standard"), Quality.names(g))
        fun pick(limit: String, ids: List<String>? = null, own: String? = null) = Quality.pick(g, limit, ids, own)!!.label
        assertEquals("4K", pick("best")); assertEquals("FHD", pick("fhd")); assertEquals("HD", pick("hd")); assertEquals("", pick("sd"))
        assertEquals("FHD", pick("best", listOf("0", "1"))); assertEquals("HD", pick("best", null, "0"))
        val items = Quality.items(ch, ix, true)
        assertEquals(4, items.size)
        assertEquals("PL - TVP 1", items[0].title)
        assertEquals(listOf("4K", "RAW", "FHD", "HD"), items[0].quals)
        assertEquals(1, Quality.filterByName(items, "tvp 4k") { it.title + " " + it.quals.joinToString(" ") }.size)
    }

    @Test fun movies() {
        val cats = mapOf("1" to "Filmy", "2" to "Filmy 4K UHD", "3" to "VOD PL")
        val all = listOf("PL - Diuna (2021)" to "1", "PL 4K - Diuna (2021)" to "1", "PL - Diuna (2021)" to "2", "PL - Diuna 1080p HEVC (2021)" to "1", "PL - Diuna (1984)" to "1",
            "EN - Diuna (2021)" to "1", "Raw (2016)" to "1", "UHD (2016)" to "1", "Łowca (2020)" to "3", "Łowca (2020)" to "2", "فيلم الرسالة" to "1", "فيلم الرسالة 4K" to "1")
            .mapIndexed { i, (n, c) -> Movie("${i + 1}", n, null, c, null, "u$i", 0) }
        fun v(id: Int) = Quality.movieVersions(all[id - 1], all, cats).map { it.movie.id + ":" + it.label }
        assertEquals(listOf("2:4K", "3:4K", "4:FHD HEVC", "1:"), v(1))
        assertEquals(v(1), v(4)); assertEquals(listOf("5:"), v(5)); assertEquals(listOf("6:"), v(6)); assertEquals(listOf("7:"), v(7)); assertEquals(listOf("8:"), v(8))
        assertEquals(listOf("10:4K", "9:"), v(9)); assertEquals(listOf("12:4K", "11:"), v(11))
        assertEquals("FHD", Quality.sizeClass(1920, 804)); assertEquals("4K", Quality.sizeClass(3840, 1600)); assertEquals("SD", Quality.sizeClass(720, 576))
    }
}
