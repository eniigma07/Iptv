package com.mojatv.app.player

import android.content.Context
import android.net.Uri
import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.common.MimeTypes
import androidx.media3.common.util.UnstableApi
import androidx.media3.datasource.DefaultDataSource
import androidx.media3.datasource.okhttp.OkHttpDataSource
import androidx.media3.exoplayer.DefaultLoadControl
import androidx.media3.exoplayer.DefaultRenderersFactory
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.exoplayer.source.DefaultMediaSourceFactory
import androidx.media3.exoplayer.source.MediaSource
import androidx.media3.exoplayer.source.ProgressiveMediaSource
import androidx.media3.exoplayer.trackselection.DefaultTrackSelector
import androidx.media3.extractor.DefaultExtractorsFactory
import androidx.media3.extractor.ts.DefaultTsPayloadReaderFactory
import com.mojatv.app.data.Http
import com.mojatv.app.data.PlayItem

@androidx.annotation.OptIn(UnstableApi::class)
object PlayerFactory {

    fun create(
        context: Context,
        audioOnly: Boolean = false,
        /** Fire TV: obraz i dźwięk synchronizowane sprzętowo (płynniej na słabszych urządzeniach). */
        tunneling: Boolean = false,
        /** Domyślny (zgodny) sposób dzielenia strumienia TS na klatki. */
        tsCompat: Boolean = false,
        /** Fire TV: własny wybór dekodera (przeplot → programowy, reszta → sprzętowy). */
        tvDecoders: Boolean = false,
    ): ExoPlayer {
        val http = OkHttpDataSource.Factory(Http.client)
        val dataSource = DefaultDataSource.Factory(context, http)

        val extractors = DefaultExtractorsFactory()
            .setTsExtractorFlags(
                if (tsCompat) 0
                else DefaultTsPayloadReaderFactory.FLAG_DETECT_ACCESS_UNITS or
                    DefaultTsPayloadReaderFactory.FLAG_ALLOW_NON_IDR_KEYFRAMES
            )
            .setConstantBitrateSeekingEnabled(true)

        val renderers = (if (tvDecoders) TvRenderersFactory(context) else DefaultRenderersFactory(context))
            .setEnableDecoderFallback(true)

        val loadControl = DefaultLoadControl.Builder()
            .setBufferDurationsMs(
                /* minBufferMs = */ 15_000,
                /* maxBufferMs = */ 60_000,
                /* bufferForPlaybackMs = */ 2_000,
                /* bufferForPlaybackAfterRebufferMs = */ 4_000,
            )
            .build()

        val audio = AudioAttributes.Builder()
            .setUsage(C.USAGE_MEDIA)
            .setContentType(if (audioOnly) C.AUDIO_CONTENT_TYPE_MUSIC else C.AUDIO_CONTENT_TYPE_MOVIE)
            .build()

        val trackSelector = DefaultTrackSelector(context).apply {
            setParameters(buildUponParameters().setTunnelingEnabled(tunneling && !audioOnly))
        }

        return ExoPlayer.Builder(context, renderers)
            .setTrackSelector(trackSelector)
            .setMediaSourceFactory(DefaultMediaSourceFactory(dataSource, extractors))
            .setLoadControl(loadControl)
            .setAudioAttributes(audio, true)
            .setHandleAudioBecomingNoisy(true)
            .build()
    }

    /**
     * Ten sam kanał TS, ale z domyślnym (najprostszym) dzieleniem strumienia na klatki —
     * część dekoderów sprzętowych (Fire TV) zacina się na podziale używanym normalnie.
     */
    fun compatTsSource(context: Context, item: MediaItem): MediaSource {
        val dataSource = DefaultDataSource.Factory(context, OkHttpDataSource.Factory(Http.client))
        val extractors = DefaultExtractorsFactory()
            .setTsExtractorFlags(0)
            .setConstantBitrateSeekingEnabled(true)
        return ProgressiveMediaSource.Factory(dataSource, extractors).createMediaSource(item)
    }

    fun isHls(url: String): Boolean = url.substringBefore('?').lowercase().endsWith(".m3u8")

    fun isLocal(url: String): Boolean = url.startsWith("file:") || url.startsWith("content:")

    fun mediaItem(item: PlayItem, forceHls: Boolean = false): MediaItem {
        val uri = Uri.parse(item.url)
        val metadata = MediaMetadata.Builder()
            .setTitle(item.title)
            .setArtist(item.subtitle)
            .setArtworkUri(item.image?.let { Uri.parse(it) })
            .build()
        return MediaItem.Builder()
            .setUri(uri)
            .setMediaId(item.key)
            .setMediaMetadata(metadata)
            .setRequestMetadata(MediaItem.RequestMetadata.Builder().setMediaUri(uri).build())
            .apply { if (forceHls || isHls(item.url)) setMimeType(MimeTypes.APPLICATION_M3U8) }
            .build()
    }
}
