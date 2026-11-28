import { create } from 'zustand';
import { audioController } from '../services/AudioService';
import type { AudioAsset, AudioDownload, Dua } from '../types/domain';

export type PlaybackSpeed = 0.5 | 0.75 | 1.0;

interface AudioStoreState {
  currentDuaId: string | null;
  currentAssetId: string | null;
  titleBn: string | null;
  reciterNameBn: string | null;
  isPlaying: boolean;
  isBuffering: boolean;
  positionMs: number;
  durationMs: number;
  playbackRate: PlaybackSpeed;
  repeatEnabled: boolean;
  repeatTarget: number; // 0 = infinite loop, >0 = repeat N times
  repeatCompleted: number;
  errorMessage: string | null;

  playDua: (dua: Dua, asset: AudioAsset | null, downloaded?: AudioDownload) => Promise<void>;
  togglePlayPause: () => void;
  seekTo: (ms: number) => Promise<void>;
  setPlaybackRate: (rate: PlaybackSpeed) => void;
  toggleRepeat: () => void;
  setRepeatTarget: (target: number) => void;
  clearError: () => void;
  stop: () => Promise<void>;
}

export const useAudioStore = create<AudioStoreState>((set, get) => ({
  currentDuaId: null,
  currentAssetId: null,
  titleBn: null,
  reciterNameBn: null,
  isPlaying: false,
  isBuffering: false,
  positionMs: 0,
  durationMs: 0,
  playbackRate: 1.0,
  repeatEnabled: false,
  repeatTarget: 1,
  repeatCompleted: 0,
  errorMessage: null,

  playDua: async (dua, asset, downloaded) => {
    const hasSources = Boolean(
      asset?.remoteUrl || (asset?.remoteUrls && asset.remoteUrls.length > 0) || downloaded?.localUri
    );
    if (!asset || !asset.isVerifiedRecording || !hasSources) {
      await audioController.stopAndRelease();
      set({
        currentDuaId: dua.id,
        currentAssetId: null,
        titleBn: dua.titleBn,
        reciterNameBn: null,
        isPlaying: false,
        isBuffering: false,
        positionMs: 0,
        durationMs: 0,
        errorMessage: 'এই দোয়ার যাচাইকৃত অডিও রেকর্ডিং এখনো যুক্ত হয়নি।',
      });
      return;
    }

    const active = get();
    if (active.currentDuaId === dua.id && active.currentAssetId === asset.id && !active.errorMessage) {
      if (active.isPlaying) {
        audioController.pause();
        set({ isPlaying: false });
      } else {
        audioController.resume();
        set({ isPlaying: true });
      }
      return;
    }

    set({
      currentDuaId: dua.id,
      currentAssetId: asset.id,
      titleBn: dua.titleBn,
      reciterNameBn: asset.reciterNameBn,
      isPlaying: false,
      isBuffering: true,
      positionMs: 0,
      durationMs: asset.durationMs,
      repeatCompleted: 0,
      errorMessage: null,
    });

    await audioController.playAsset(asset, dua.titleBn, downloaded, {
      onStatusUpdate: (status) => {
        const state = get();
        if (state.currentAssetId !== asset.id) return;

        if (status.didJustFinish) {
          const nextCompleted = state.repeatCompleted + 1;
          const shouldRepeat =
            state.repeatEnabled &&
            (state.repeatTarget === 0 || nextCompleted < state.repeatTarget);

          if (shouldRepeat) {
            set({ repeatCompleted: nextCompleted, positionMs: 0, isPlaying: true });
            void audioController.seekToMs(0).then(() => audioController.resume());
            return;
          }

          set({
            isPlaying: false,
            isBuffering: false,
            positionMs: 0,
            repeatCompleted: nextCompleted,
          });
          return;
        }

        set({
          isPlaying: status.isPlaying,
          isBuffering: status.isBuffering,
          positionMs: status.positionMs,
          durationMs: status.durationMs > 0 ? status.durationMs : state.durationMs,
        });
      },
      onError: (msg) => {
        set({
          isPlaying: false,
          isBuffering: false,
          errorMessage: msg,
        });
      },
    });
  },

  togglePlayPause: () => {
    const state = get();
    if (!state.currentAssetId) return;
    if (state.isPlaying) {
      audioController.pause();
      set({ isPlaying: false });
    } else {
      audioController.resume();
      set({ isPlaying: true, errorMessage: null });
    }
  },

  seekTo: async (ms) => {
    await audioController.seekToMs(ms);
    set({ positionMs: ms });
  },

  setPlaybackRate: (rate) => {
    audioController.setRate(rate);
    set({ playbackRate: rate });
  },

  toggleRepeat: () => {
    set((s) => ({ repeatEnabled: !s.repeatEnabled, repeatCompleted: 0 }));
  },

  setRepeatTarget: (target) => {
    set({ repeatTarget: target, repeatEnabled: target !== 1, repeatCompleted: 0 });
  },

  clearError: () => set({ errorMessage: null }),

  stop: async () => {
    await audioController.stopAndRelease();
    set({
      currentDuaId: null,
      currentAssetId: null,
      titleBn: null,
      reciterNameBn: null,
      isPlaying: false,
      isBuffering: false,
      positionMs: 0,
      durationMs: 0,
      repeatCompleted: 0,
      errorMessage: null,
    });
  },
}));
