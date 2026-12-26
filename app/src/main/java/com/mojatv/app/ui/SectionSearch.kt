package com.mojatv.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.mojatv.app.MojaTvApp
import com.mojatv.app.data.ContentKind
import com.mojatv.app.data.EpgProgram
import com.mojatv.app.data.PlayItem
import com.mojatv.app.data.Quality
import com.mojatv.app.ui.theme.TextSecondary
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext

/** Pole wyszukiwania nad listą: szuka w całej sekcji albo w wybranej kategorii. */
@Composable
fun SectionSearch(query: String, onQuery: (String) -> Unit, hint: String) {
    val focusManager = LocalFocusManager.current
    val isTv = LocalIsTv.current
    var open by remember { mutableStateOf(false) }
    val focus = remember { FocusRequester() }

    // na telewizorze samo przejście pilotem nie powinno otwierać klawiatury
    if (isTv && !open && query.isEmpty()) {
        OutlinedButton(onClick = { open = true }, modifier = Modifier.padding(horizontal = 12.dp)) {
            Icon(Icons.Filled.Search, null)
            Text(hint, modifier = Modifier.padding(start = 8.dp), maxLines = 1)
        }
        return
    }
    if (isTv) LaunchedEffect(Unit) { delay(80); runCatching { focus.requestFocus() } }

    OutlinedTextField(
        value = query,
        onValueChange = onQuery,
        placeholder = { Text(hint, maxLines = 1, overflow = TextOverflow.Ellipsis, color = TextSecondary) },
        leadingIcon = { Icon(Icons.Filled.Search, null, tint = TextSecondary) },
        trailingIcon = {
            if (query.isNotEmpty()) IconButton(onClick = { onQuery("") }) { Icon(Icons.Filled.Close, "Wyczyść") }
        },
        singleLine = true,
        shape = RoundedCornerShape(28.dp),
        keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
        keyboardActions = KeyboardActions(onSearch = { focusManager.clearFocus() }),
        modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp).focusRequester(focus),
    )
}

/** Lista przefiltrowana w tle (playlisty mają dziesiątki tysięcy pozycji). */
@Composable
fun <T> rememberFiltered(items: List<T>, query: String, nameOf: (T) -> String): List<T> {
    val q = query.trim()
    var result by remember(items) { mutableStateOf<Pair<String, List<T>>?>(null) }
    LaunchedEffect(items, q) {
        if (q.isEmpty()) { result = null; return@LaunchedEffect }
        delay(200)
        result = q to withContext(Dispatchers.Default) { Quality.filterByName(items, q, nameOf) }
    }
    return if (q.isEmpty()) items else result?.second ?: items
}

fun searchHint(options: List<Pair<String, String>>, selected: String, all: String): String =
    if (selected == ALL) all else "Szukaj w: " + (options.firstOrNull { it.first == selected }?.second ?: "")

/** Znaczniki jakości przy kanale: 4K, RAW, FHD… */
@Composable
fun QualityTags(quals: List<String>, max: Int = 3) {
    Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
        quals.take(max).forEach { q ->
            val top = q.startsWith("4K") || q.startsWith("8K") || q.contains("RAW")
            Text(
                q,
                fontSize = 9.sp,
                lineHeight = 12.sp,
                fontWeight = FontWeight.Bold,
                color = if (top) Color(0xFFF5C65A) else Color(0xFFC5CBD4),
                maxLines = 1,
                modifier = Modifier
                    .background(if (top) Color(0xFF4A3A17) else Color(0xFF2A303A), RoundedCornerShape(4.dp))
                    .padding(horizontal = 5.dp, vertical = 1.dp),
            )
        }
    }
}

/**
 * „Teraz” i „następnie” dla kanału na liście. Najpierw z pobranego programu (XMLTV),
 * a gdy tam go nie ma — zapytanie do serwera tylko o ten kanał, dopóki wiersz jest na ekranie.
 */
@Composable
fun rememberNowNext(item: PlayItem, now: Long, epg: Map<String, List<EpgProgram>>): Pair<EpgProgram?, EpgProgram?> {
    val repo = MojaTvApp.repo
    val ready = remember(item.key, now, epg) { if (epg.isEmpty()) null to null else repo.nowAndNext(item, now) }
    val fetched by produceState(emptyList<EpgProgram>(), item.key, ready.first == null, now / 300_000) {
        if (ready.first == null && item.kind == ContentKind.LIVE && repo.storage.epgEnabled) {
            delay(300) // szybkie przewijanie nie wysyła zapytań
            value = withContext(Dispatchers.IO) { repo.programsFor(item) }
        }
    }
    return if (ready.first != null) ready else {
        val p = repo.pickNow(fetched, now)
        if (p.first != null || p.second != null) p else ready
    }
}
