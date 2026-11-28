import { AUDIO_ASSETS, DUAS, validateSeedDataset } from '../src/content';

describe('Audio Coverage & Strict Alignment', () => {
  test('every verified dua/dhikr audio asset has valid HTTPS sources and passes schema validation', () => {
    expect(() => validateSeedDataset()).not.toThrow();
    expect(AUDIO_ASSETS.length).toBeGreaterThanOrEqual(39);

    const ids = new Set(AUDIO_ASSETS.map((a) => a.id));
    expect(ids.size).toBe(AUDIO_ASSETS.length);

    for (const asset of AUDIO_ASSETS) {
      expect(asset.isVerifiedRecording).toBe(true);
      expect(asset.bundledAssetKey).toBeNull();
      const urls = asset.remoteUrls && asset.remoteUrls.length > 0 ? asset.remoteUrls : [asset.remoteUrl];
      expect(urls.length).toBeGreaterThanOrEqual(1);
      for (const url of urls) {
        expect(url).toMatch(/^https:\/\/.+\.mp3$/);
      }
    }

    const withAudio = DUAS.filter((d) => Boolean(d.audioId));
    expect(withAudio.length).toBeGreaterThanOrEqual(40);
  });
});
