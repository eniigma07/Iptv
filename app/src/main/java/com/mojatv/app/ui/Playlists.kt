package com.mojatv.app.ui

import android.widget.Toast
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.RadioButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import com.mojatv.app.MojaTvApp
import com.mojatv.app.data.SavedProfile
import com.mojatv.app.ui.theme.Accent
import com.mojatv.app.ui.theme.TextSecondary
import kotlinx.coroutines.launch

/** Zapisane playlisty: przełączanie, zmiana nazwy, usuwanie. onSwitched — po udanym przełączeniu. */
@Composable
fun PlaylistList(onSwitched: () -> Unit) {
    val repo = MojaTvApp.repo
    val storage = repo.storage
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val list by storage.profiles.collectAsState()
    val currentKey = storage.source?.let { SavedProfile.profileKey(it) }
    var switching by remember { mutableStateOf<SavedProfile?>(null) }
    var error by remember { mutableStateOf<String?>(null) }
    var editing by remember { mutableStateOf<SavedProfile?>(null) }
    var deleting by remember { mutableStateOf<SavedProfile?>(null) }

    fun switchTo(p: SavedProfile) {
        switching = p
        error = null
        scope.launch {
            try {
                repo.signIn(p.config, p.name)
                Toast.makeText(context, "Playlista: ${p.name}", Toast.LENGTH_SHORT).show()
                onSwitched()
            } catch (e: Exception) {
                error = "${p.name}: ${e.message ?: "nie udało się wczytać."}"
            } finally {
                switching = null
            }
        }
    }

    list.forEach { p ->
        val isCurrent = p.key == currentKey
        Row(
            Modifier
                .fillMaxWidth()
                .clickable { if (!isCurrent && switching == null) switchTo(p) }
                .padding(start = 12.dp, end = 4.dp, top = 4.dp, bottom = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            RadioButton(selected = isCurrent, onClick = null)
            Column(Modifier.weight(1f).padding(horizontal = 12.dp)) {
                Text(
                    p.name, maxLines = 1, overflow = TextOverflow.Ellipsis,
                    fontWeight = if (isCurrent) FontWeight.SemiBold else FontWeight.Normal,
                )
                Text(
                    if (isCurrent) "Używana teraz" else SavedProfile.defaultName(p.config),
                    color = TextSecondary, fontSize = 12.sp, maxLines = 1, overflow = TextOverflow.Ellipsis,
                )
            }
            IconButton(onClick = { editing = p }) { Icon(Icons.Filled.Edit, "Edytuj playlistę", tint = TextSecondary) }
        }
    }
    error?.let {
        Text(it, color = MaterialTheme.colorScheme.error, fontSize = 13.sp, modifier = Modifier.padding(horizontal = 16.dp, vertical = 4.dp))
    }

    switching?.let { p ->
        AlertDialog(
            onDismissRequest = {},
            title = { Text("Przełączam playlistę") },
            text = {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    CircularProgressIndicator(Modifier.padding(end = 16.dp))
                    Text("${p.name}\nWczytuję kanały, filmy i seriale…")
                }
            },
            confirmButton = {},
        )
    }

    editing?.let { p ->
        var name by remember(p.key) { mutableStateOf(p.name) }
        AlertDialog(
            onDismissRequest = { editing = null },
            title = { Text("Edytuj playlistę") },
            text = {
                Column {
                    OutlinedTextField(
                        value = name, onValueChange = { name = it },
                        label = { Text("Nazwa, np. Dom albo Sport") }, singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                    )
                    Text(
                        if (p.key == currentKey) "Tej playlisty teraz używasz. Żeby ją usunąć, najpierw przełącz się na inną."
                        else SavedProfile.defaultName(p.config),
                        color = TextSecondary, fontSize = 12.sp, modifier = Modifier.padding(top = 8.dp),
                    )
                    if (p.key != currentKey) {
                        TextButton(onClick = { editing = null; deleting = p }) { Text("Usuń playlistę", color = Accent) }
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = { storage.renameProfile(p.key, name); editing = null }) { Text("Zapisz") }
            },
            dismissButton = { TextButton(onClick = { editing = null }) { Text("Anuluj") } },
        )
    }

    deleting?.let { p ->
        AlertDialog(
            onDismissRequest = { deleting = null },
            title = { Text("Usunąć playlistę?") },
            text = { Text("„${p.name}” zniknie z listy razem z zapisanymi dla niej ulubionymi i historią.") },
            confirmButton = {
                TextButton(onClick = { storage.removeProfile(p.key); deleting = null }) { Text("Usuń", color = Accent) }
            },
            dismissButton = { TextButton(onClick = { deleting = null }) { Text("Anuluj") } },
        )
    }
}

/** Szybki wybór playlisty (dotknięcie nazwy playlisty na górze ekranu). */
@Composable
fun PlaylistDialog(nav: NavController, onDismiss: () -> Unit) {
    val isTv = LocalIsTv.current
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Playlisty") },
        text = {
            Column(Modifier.heightIn(max = 420.dp).verticalScroll(rememberScrollState())) {
                PlaylistList(onSwitched = onDismiss)
            }
        },
        confirmButton = {
            TextButton(onClick = {
                onDismiss()
                nav.navigate(if (isTv) Routes.PAIR else Routes.ADD_PROFILE)
            }) { Text("+ Dodaj playlistę") }
        },
        dismissButton = { TextButton(onClick = onDismiss) { Text("Zamknij") } },
    )
}
