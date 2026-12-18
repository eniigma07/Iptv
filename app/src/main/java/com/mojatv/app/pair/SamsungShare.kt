package com.mojatv.app.pair

import android.net.Uri
import com.mojatv.app.data.SourceConfig
import com.mojatv.app.data.SourceType
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import org.json.JSONObject
import java.io.BufferedInputStream
import java.io.ByteArrayOutputStream
import java.io.InputStream
import java.io.OutputStream
import java.net.InetSocketAddress
import java.net.ServerSocket
import java.net.Socket
import java.net.URLDecoder
import kotlin.concurrent.thread

/**
 * Telefon → telewizor Samsung (Tizen).
 *
 * Aplikacja na Samsungu nie może przyjmować połączeń z sieci, dlatego kierunek jest odwrócony:
 * telewizor pokazuje kod QR z PIN-em, telefon na chwilę udostępnia wybrany profil
 * (tylko w domowej sieci Wi‑Fi, tylko z dobrym PIN-em), a telewizor sam przeszukuje sieć,
 * znajduje telefon i pobiera dane. Po zalogowaniu telewizor zgłasza wynik i udostępnianie się kończy.
 */
class SamsungShare(
    private val config: SourceConfig,
    private val profileName: String,
    private val pin: String,
    /** Adres telewizora z kodu QR — odpowiadamy tylko jemu (null = PIN wpisany ręcznie). */
    private val tvIp: String?,
) {
    sealed class Status {
        /** Czekamy, aż telewizor znajdzie telefon. */
        data object Waiting : Status()
        /** Telewizor pobrał dane i wczytuje kanały. */
        data object Sent : Status()
        data class Done(val message: String) : Status()
        data class Failed(val message: String) : Status()
    }

    private val _status = MutableStateFlow<Status>(Status.Waiting)
    val status: StateFlow<Status> = _status

    @Volatile private var server: ServerSocket? = null
    @Volatile private var wrongPins = 0
    @Volatile private var startedAt = 0L

    /** Uruchamia udostępnianie. Zwraca opis błędu albo null. */
    fun start(): String? {
        if (server != null) return null
        val s = try {
            ServerSocket().apply { reuseAddress = true; bind(InetSocketAddress(PORT)) }
        } catch (e: Exception) {
            return "Nie udało się uruchomić udostępniania (port $PORT zajęty). Zamknij i otwórz MojaTV ponownie."
        }
        server = s
        startedAt = System.currentTimeMillis()
        thread(isDaemon = true, name = "mojatv-samsung") {
            while (!s.isClosed) {
                val client = try { s.accept() } catch (e: Exception) { break }
                thread(isDaemon = true, name = "mojatv-samsung-conn") { handle(client) }
            }
        }
        // bezpiecznik: udostępnianie wygasa samo
        thread(isDaemon = true, name = "mojatv-samsung-timeout") {
            while (server === s) {
                Thread.sleep(1000)
                if (server === s && System.currentTimeMillis() - startedAt > TIMEOUT_MS) {
                    if (_status.value == Status.Waiting) {
                        _status.value = Status.Failed(
                            "Telewizor nie odezwał się w ciągu 5 minut. Sprawdź, czy telefon i telewizor są w tej samej sieci Wi‑Fi, i spróbuj ponownie."
                        )
                    }
                    stop()
                }
            }
        }
        return null
    }

    fun stop() {
        runCatching { server?.close() }
        server = null
    }

    val isRunning: Boolean get() = server != null

    // ---------------- HTTP ----------------

    private fun handle(socket: Socket) {
        socket.use { sock ->
            try {
                sock.soTimeout = 10_000
                val remote = sock.inetAddress?.hostAddress.orEmpty().removePrefix("::ffff:")
                val (method, path, query) = readRequest(BufferedInputStream(sock.getInputStream())) ?: return
                val out = sock.getOutputStream()
                when {
                    method == "OPTIONS" -> respond(out, "204 No Content", ByteArray(0))
                    path == "/mojatv/samsung" -> sendProfile(out, remote, query)
                    path == "/mojatv/result" -> receiveResult(out, remote, query)
                    else -> json(out, "404 Not Found", JSONObject().put("ok", false))
                }
            } catch (e: Exception) {
                // telewizor przerwał połączenie (np. przekroczony czas)
            }
        }
    }

    /** Odpowiadamy tylko telewizorowi z kodu QR i tylko na dobry PIN. */
    private fun allowed(out: OutputStream, remote: String, query: Map<String, String>): Boolean {
        if (tvIp != null && remote != tvIp) {
            json(out, "403 Forbidden", JSONObject().put("ok", false))
            return false
        }
        if (query["pin"] != pin) {
            wrongPins++
            json(out, "403 Forbidden", JSONObject().put("ok", false))
            if (wrongPins >= MAX_WRONG_PINS) {
                _status.value = Status.Failed("Za dużo prób z błędnym PIN-em — udostępnianie zatrzymane. Spróbuj ponownie.")
                stop()
            }
            return false
        }
        return true
    }

    private fun sendProfile(out: OutputStream, remote: String, query: Map<String, String>) {
        if (!allowed(out, remote, query)) return
        val c = config
        val profile = JSONObject()
            .put("type", if (c.type == SourceType.M3U) "m3u" else "xtream")
            .put("server", c.server)
            .put("username", c.username)
            .put("password", c.password)
            .put("m3uUrl", c.m3uUrl)
            .put("epgUrl", c.epgUrl)
            .put("name", profileName)
        json(out, "200 OK", JSONObject().put("ok", true).put("app", "MojaTV").put("profile", profile))
        if (_status.value == Status.Waiting) _status.value = Status.Sent
    }

    private fun receiveResult(out: OutputStream, remote: String, query: Map<String, String>) {
        if (!allowed(out, remote, query)) return
        json(out, "200 OK", JSONObject().put("ok", true))
        val msg = query["msg"]?.takeIf { it.isNotBlank() }
        _status.value = if (query["ok"] == "1") {
            Status.Done(msg ?: "Gotowe! Telewizor jest zalogowany.")
        } else {
            Status.Failed(msg ?: "Telewizor nie mógł się zalogować tymi danymi.")
        }
        stop()
    }

    private fun json(out: OutputStream, status: String, o: JSONObject) =
        respond(out, status, o.toString().toByteArray(Charsets.UTF_8))

    private fun respond(out: OutputStream, status: String, body: ByteArray) {
        val head = StringBuilder("HTTP/1.1 ").append(status).append("\r\n")
            .append("Content-Type: application/json; charset=utf-8\r\n")
            .append("Content-Length: ").append(body.size).append("\r\n")
            .append("Cache-Control: no-store\r\n")
            .append("Access-Control-Allow-Origin: *\r\n")
            .append("Connection: close\r\n\r\n")
        out.write(head.toString().toByteArray(Charsets.ISO_8859_1))
        out.write(body)
        out.flush()
    }

    private fun readRequest(input: InputStream): Triple<String, String, Map<String, String>>? {
        val requestLine = readLine(input) ?: return null
        while (true) {
            val line = readLine(input) ?: break
            if (line.isEmpty()) break
        }
        val parts = requestLine.split(" ")
        val target = parts.getOrNull(1) ?: "/"
        val query = target.substringAfter('?', "").split('&').filter { it.contains('=') }.associate {
            URLDecoder.decode(it.substringBefore('='), "UTF-8") to URLDecoder.decode(it.substringAfter('='), "UTF-8")
        }
        return Triple(parts.getOrNull(0)?.uppercase() ?: "GET", target.substringBefore('?'), query)
    }

    private fun readLine(input: InputStream): String? {
        val buf = ByteArrayOutputStream()
        while (true) {
            val b = input.read()
            if (b < 0) return if (buf.size() == 0) null else buf.toString("ISO-8859-1")
            if (b == '\n'.code) break
            if (b != '\r'.code) buf.write(b)
            if (buf.size() > 8192) return null
        }
        return buf.toString("ISO-8859-1")
    }

    /** Dane z kodu QR na telewizorze. */
    data class Link(val pin: String, val tvIp: String?)

    companion object {
        /** Ten sam port w aplikacji na Samsungu (tv-samsung/src/pairing.js). */
        const val PORT = 47830
        private const val MAX_WRONG_PINS = 20
        private const val TIMEOUT_MS = 5 * 60 * 1000L

        /** Kod QR otwarty aparatem (link mojatv://samsung?…) czeka tu na ekran „Wyślij na telewizor”. */
        val pending = MutableStateFlow<Link?>(null)

        /** „mojatv://samsung?ip=192.168.1.50&pin=1234” → Link. */
        fun parse(text: String?): Link? {
            val uri = runCatching { Uri.parse(text?.trim().orEmpty()) }.getOrNull() ?: return null
            if (!uri.scheme.equals("mojatv", ignoreCase = true) || !uri.host.equals("samsung", ignoreCase = true)) return null
            val pin = uri.getQueryParameter("pin")?.trim().orEmpty()
            if (pin.length != 4 || !pin.all { it.isDigit() }) return null
            val ip = uri.getQueryParameter("ip")?.trim()?.takeIf { Regex("""\d{1,3}(\.\d{1,3}){3}""").matches(it) }
            return Link(pin, ip)
        }

        /** Czy telefon i telewizor są w tej samej podsieci /24 (telewizor szuka telefonu tylko w swojej). */
        fun sameSubnet(phoneIp: String?, tvIp: String?): Boolean {
            if (phoneIp == null || tvIp == null) return true
            return phoneIp.substringBeforeLast('.') == tvIp.substringBeforeLast('.')
        }
    }
}
