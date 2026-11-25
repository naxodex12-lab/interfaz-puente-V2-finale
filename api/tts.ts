import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const ttsAudioCache = new Map<string, string>();

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.status(405).json({ success: false, error: 'Method not allowed' });
    return;
  }

  const { text, voiceName = 'es-CL-CatalinaNeural', rate = '-8%' } = req.body || {};

  if (!text || typeof text !== 'string') {
    res.status(400).json({ success: false, error: 'Text parameter is required' });
    return;
  }

  const cleanSpeechText = String(text).trim();
  const selectedVoice =
    typeof voiceName === 'string' && voiceName.includes('-')
      ? voiceName
      : 'es-CL-CatalinaNeural';
  const safeRate = typeof rate === 'string' && /^[+-]?\d{1,2}%$/.test(rate) ? rate : '-8%';
  const cacheKey = `${selectedVoice}:${safeRate}:${cleanSpeechText}`;

  const cachedAudio = ttsAudioCache.get(cacheKey);
  if (cachedAudio) {
    res.status(200).json({
      success: true,
      mimeType: 'audio/mpeg',
      audio: cachedAudio,
    });
    return;
  }

  try {
    const tts = new MsEdgeTTS();
    await tts.setMetadata(selectedVoice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);

    const { audioStream } = tts.toStream(cleanSpeechText, { rate: safeRate });
    const chunks: Buffer[] = [];

    await new Promise<void>((resolve, reject) => {
      audioStream.on('data', (chunk: Buffer) => chunks.push(Buffer.from(chunk)));
      audioStream.on('end', () => resolve());
      audioStream.on('error', (err: Error) => reject(err));
    });

    const audioBuffer = Buffer.concat(chunks);
    if (audioBuffer.length === 0) {
      throw new Error('Empty audio stream returned by Edge TTS');
    }

    const base64Audio = audioBuffer.toString('base64');
    if (ttsAudioCache.size > 100) {
      const firstKey = ttsAudioCache.keys().next().value;
      if (firstKey) ttsAudioCache.delete(firstKey);
    }
    ttsAudioCache.set(cacheKey, base64Audio);

    res.status(200).json({
      success: true,
      mimeType: 'audio/mpeg',
      audio: base64Audio,
    });
  } catch (error: any) {
    console.warn('[Vercel TTS Edge Error]:', error?.message || error);
    res.status(200).json({
      success: false,
      error: 'Error generating natural speech with Edge TTS',
      fallbackToClient: true,
    });
  }
}
