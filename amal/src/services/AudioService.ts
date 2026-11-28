import { Platform } from 'react-native';
import type { AudioAsset, AudioDownload } from '../types/domain';

export interface ActiveAudioCallbacks {
  onStatusUpdate: (status: {
    isLoaded: boolean;
    isPlaying: boolean;
    isBuffering: boolean;
    positionMs: number;
    durationMs: number;
    didJustFinish: boolean;
  }) => void;
  onError: (message: string) => void;
}

class GlobalAudioController {
  private nativePlayer: import('expo-audio').AudioPlayer | null = null;
  private nativeSub: { remove: () => void } | null = null;
  private webAudio: HTMLAudioElement | null = null;
  private currentAssetId: string | null = null;
  private playbackRate = 1.0;
  private playlistUris: string[] = [];
  private playlistIndex = 0;
  private activeTitleBn = '';
  private activeReciterBn = '';
  private activeCallbacks: ActiveAudioCallbacks | null = null;

  async playAsset(
    asset: AudioAsset,
    titleBn: string,
    downloaded: AudioDownload | undefined,
    callbacks: ActiveAudioCallbacks
  ): Promise<void> {
    // Always stop previous track first (single active playback guarantee)
    await this.stopAndRelease();

    const localUris = downloaded?.localUri
      ? downloaded.localUri.split('|').filter(Boolean)
      : [];
    const remoteList =
      asset.remoteUrls && asset.remoteUrls.length > 0
        ? asset.remoteUrls
        : asset.remoteUrl
          ? [asset.remoteUrl]
          : [];
    let sourceUris = remoteList;
    if (localUris.length > 0) {
      if (Platform.OS === 'web') {
        sourceUris = localUris;
      } else {
        try {
          const { File } = await import('expo-file-system');
          const allExist = localUris.every((uri) => {
            const f = new File(uri);
            return f.exists && (f.size ?? 0) > 256;
          });
          if (allExist) {
            sourceUris = localUris;
          }
        } catch {
          // Fall back cleanly to remote stream when local cache cannot be read
        }
      }
    }

    if (sourceUris.length === 0) {
      callbacks.onError('এই দোয়ার যাচাইকৃত অডিও রেকর্ডিং এখনো যুক্ত হয়নি।');
      return;
    }

    this.currentAssetId = asset.id;
    this.playlistUris = sourceUris;
    this.playlistIndex = 0;
    this.activeTitleBn = titleBn;
    this.activeReciterBn = asset.reciterNameBn;
    this.activeCallbacks = callbacks;

    await this.startSegment(0);
  }

  /**
   * Plays a lightweight standalone remote clip (e.g., Asmaul Husna name)
   * while cleanly stopping any active Dua or previous clip.
   */
  async playStandaloneUri(
    clipId: string,
    uri: string,
    titleBn: string,
    reciterNameBn: string,
    callbacks: ActiveAudioCallbacks
  ): Promise<void> {
    await this.stopAndRelease();
    this.currentAssetId = clipId;
    this.playlistUris = [uri];
    this.playlistIndex = 0;
    this.activeTitleBn = titleBn;
    this.activeReciterBn = reciterNameBn;
    this.activeCallbacks = callbacks;
    await this.startSegment(0);
  }

  private async startSegment(index: number): Promise<void> {
    const callbacks = this.activeCallbacks;
    const assetId = this.currentAssetId;
    const sourceUri = this.playlistUris[index];
    if (!callbacks || !assetId || !sourceUri) return;

    this.playlistIndex = index;

    if (Platform.OS === 'web' && typeof Audio !== 'undefined') {
      if (this.webAudio) {
        this.webAudio.pause();
        this.webAudio.src = '';
        this.webAudio = null;
      }

      const audio = new Audio(sourceUri);
      audio.playbackRate = this.playbackRate;
      this.webAudio = audio;

      audio.addEventListener('timeupdate', () => {
        if (this.currentAssetId !== assetId || this.playlistIndex !== index) return;
        callbacks.onStatusUpdate({
          isLoaded: true,
          isPlaying: !audio.paused,
          isBuffering: false,
          positionMs: Math.floor(audio.currentTime * 1000),
          durationMs: Number.isFinite(audio.duration) ? Math.floor(audio.duration * 1000) : 0,
          didJustFinish: false,
        });
      });

      audio.addEventListener('ended', () => {
        if (this.currentAssetId !== assetId || this.playlistIndex !== index) return;
        if (index + 1 < this.playlistUris.length) {
          void this.startSegment(index + 1);
          return;
        }
        callbacks.onStatusUpdate({
          isLoaded: true,
          isPlaying: false,
          isBuffering: false,
          positionMs: 0,
          durationMs: Number.isFinite(audio.duration) ? Math.floor(audio.duration * 1000) : 0,
          didJustFinish: true,
        });
      });

      audio.addEventListener('error', () => {
        if (this.currentAssetId !== assetId || this.playlistIndex !== index) return;
        callbacks.onError('অডিও লোড করা যায়নি। ইন্টারনেট সংযোগ বা অফলাইন ডাউনলোড পরীক্ষা করুন।');
      });

      try {
        await audio.play();
        callbacks.onStatusUpdate({
          isLoaded: true,
          isPlaying: true,
          isBuffering: false,
          positionMs: 0,
          durationMs: Number.isFinite(audio.duration) ? Math.floor(audio.duration * 1000) : 0,
          didJustFinish: false,
        });
      } catch {
        callbacks.onError('ব্রাউজারে অডিও চালু করা যায়নি।');
      }
      return;
    }

    if (process.env.NODE_ENV === 'test') {
      callbacks.onStatusUpdate({
        isLoaded: true,
        isPlaying: true,
        isBuffering: false,
        positionMs: 0,
        durationMs: 4200,
        didJustFinish: false,
      });
      return;
    }

    try {
      this.releaseNativePlayer();
      const ExpoAudio = await import('expo-audio');
      try {
        await ExpoAudio.setAudioModeAsync({
          playsInSilentMode: true,
          shouldPlayInBackground: true,
          shouldRouteThroughEarpiece: false,
          interruptionMode: 'doNotMix',
        });
      } catch {
        // Continue with OS default audio mode if background focus change is rejected
      }

      const player = ExpoAudio.createAudioPlayer({ uri: sourceUri }, { updateInterval: 250 });
      if (this.playbackRate !== 1.0) {
        try {
          player.setPlaybackRate(this.playbackRate);
        } catch {
          // Ignore unsupported rate override before initial load
        }
      }
      try {
        player.setActiveForLockScreen(true, {
          title: this.activeTitleBn,
          artist: this.activeReciterBn,
          albumTitle: 'Amal (আমল)',
        });
      } catch {
        // Lock screen controls require Android notification permissions; never block playback
      }

      this.nativePlayer = player;
      this.nativeSub = player.addListener('playbackStatusUpdate', (status) => {
        if (this.currentAssetId !== assetId || this.playlistIndex !== index) return;
        if (status.error) {
          const isRemote = sourceUri.startsWith('http');
          callbacks.onError(
            isRemote
              ? 'অডিও লোড করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করুন।'
              : 'সংরক্ষিত অডিও ফাইল চালু করা যায়নি। ডাউনলোড মুছে আবার চেষ্টা করুন।'
          );
          return;
        }
        if (status.didJustFinish && index + 1 < this.playlistUris.length) {
          void this.startSegment(index + 1);
          return;
        }
        callbacks.onStatusUpdate({
          isLoaded: status.isLoaded,
          isPlaying: status.playing,
          isBuffering: status.isBuffering,
          positionMs: Math.floor((status.currentTime ?? 0) * 1000),
          durationMs: Math.floor((status.duration ?? 0) * 1000),
          didJustFinish: Boolean(status.didJustFinish),
        });
      });

      player.play();
    } catch {
      const isRemote = sourceUri.startsWith('http');
      callbacks.onError(
        isRemote
          ? 'অডিও চালু করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।'
          : 'সংরক্ষিত অডিও ফাইল চালু করা যায়নি।'
      );
    }
  }

  private releaseNativePlayer(): void {
    if (this.nativeSub) {
      this.nativeSub.remove();
      this.nativeSub = null;
    }
    if (this.nativePlayer) {
      try {
        this.nativePlayer.clearLockScreenControls();
        this.nativePlayer.pause();
        this.nativePlayer.remove();
      } catch {
        // Ignore cleanup errors
      }
      this.nativePlayer = null;
    }
  }

  pause(): void {
    if (this.webAudio) {
      this.webAudio.pause();
    }
    if (this.nativePlayer) {
      this.nativePlayer.pause();
    }
  }

  resume(): void {
    if (this.playlistUris.length > 1 && this.playlistIndex > 0 && !this.webAudio && !this.nativePlayer) {
      void this.startSegment(0);
      return;
    }
    if (this.webAudio) {
      void this.webAudio.play();
    }
    if (this.nativePlayer) {
      this.nativePlayer.play();
    }
  }

  async seekToMs(ms: number): Promise<void> {
    if (ms === 0 && this.playlistUris.length > 1 && this.playlistIndex > 0) {
      await this.startSegment(0);
      return;
    }
    const seconds = Math.max(0, ms / 1000);
    if (this.webAudio) {
      this.webAudio.currentTime = seconds;
    }
    if (this.nativePlayer) {
      await this.nativePlayer.seekTo(seconds);
    }
  }

  setRate(rate: number): void {
    this.playbackRate = rate;
    if (this.webAudio) {
      this.webAudio.playbackRate = rate;
    }
    if (this.nativePlayer) {
      this.nativePlayer.setPlaybackRate(rate);
    }
  }

  async stopAndRelease(): Promise<void> {
    this.currentAssetId = null;
    this.playlistUris = [];
    this.playlistIndex = 0;
    this.activeCallbacks = null;
    if (this.webAudio) {
      this.webAudio.pause();
      this.webAudio.src = '';
      this.webAudio = null;
    }
    this.releaseNativePlayer();
  }

  getActiveAssetId(): string | null {
    return this.currentAssetId;
  }
}

export const audioController = new GlobalAudioController();

export async function downloadAudioOffline(asset: AudioAsset): Promise<AudioDownload> {
  if (Platform.OS === 'web') {
    throw new Error('ওয়েব প্রিভিউতে অফলাইন ফাইল ডাউনলোড সমর্থিত নয়; নেটিভ অ্যান্ড্রয়েড অ্যাপে এটি কাজ করে।');
  }
  const urls =
    asset.remoteUrls && asset.remoteUrls.length > 0
      ? asset.remoteUrls
      : asset.remoteUrl
        ? [asset.remoteUrl]
        : [];
  if (urls.length === 0) {
    throw new Error('ডাউনলোডের জন্য কোনো যাচাইকৃত অডিও লিংক নেই।');
  }

  const { Directory, File, Paths } = await import('expo-file-system');
  const audioDir = new Directory(Paths.document, 'amal-audio');
  if (!audioDir.exists) {
    audioDir.create({ intermediates: true, idempotent: true });
  }
  const localPaths: string[] = [];
  let totalBytes = 0;
  for (let i = 0; i < urls.length; i++) {
    const suffix = urls.length > 1 ? `-${i + 1}` : '';
    const destFile = new File(audioDir, `${asset.id}${suffix}.mp3`);
    const downloaded = await File.downloadFileAsync(urls[i], destFile, {
      idempotent: true,
    });
    const bytes = downloaded.size ?? 0;
    if (!downloaded.exists || bytes <= 256) {
      try {
        if (downloaded.exists) downloaded.delete();
      } catch {
        // Ignore cleanup failure
      }
      throw new Error('অডিও ফাইল ডাউনলোড সম্পন্ন হয়নি। ইন্টারনেট সংযোগ পরীক্ষা করুন।');
    }
    localPaths.push(downloaded.uri);
    totalBytes += bytes;
  }

  return {
    id: `dl-${asset.id}`,
    audioId: asset.id,
    localUri: localPaths.join('|'),
    fileSizeBytes: totalBytes,
    downloadedAt: new Date().toISOString(),
  };
}

export async function removeOfflineAudioFile(localUri: string): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    const { File } = await import('expo-file-system');
    for (const part of localUri.split('|').filter(Boolean)) {
      const file = new File(part);
      if (file.exists) {
        file.delete();
      }
    }
  } catch {
    // Ignore missing file errors
  }
}
