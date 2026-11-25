import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

// Caché en memoria para audios generados (respuesta instantánea en frases repetidas)
const ttsAudioCache = new Map<string, string>();

// TTS Endpoint con voz neuronal chilena gratuita (Microsoft Edge Neural TTS - Catalina)
app.post('/api/tts', async (req: Request, res: Response) => {
  const { text, voiceName = 'es-CL-CatalinaNeural', rate = '-8%' } = req.body;

  if (!text || typeof text !== 'string') {
    res.status(400).json({ success: false, error: 'Text parameter is required' });
    return;
  }

  const cleanSpeechText = String(text).trim();
  const selectedVoice = voiceName && voiceName.includes('-') ? voiceName : 'es-CL-CatalinaNeural';
  const safeRate = typeof rate === 'string' && /^[+-]?\d{1,2}%$/.test(rate) ? rate : '-8%';
  const cacheKey = `${selectedVoice}:${safeRate}:${cleanSpeechText}`;

  const cachedAudio = ttsAudioCache.get(cacheKey);
  if (cachedAudio) {
    res.json({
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
    if (ttsAudioCache.size > 150) {
      const firstKey = ttsAudioCache.keys().next().value;
      if (firstKey) ttsAudioCache.delete(firstKey);
    }
    ttsAudioCache.set(cacheKey, base64Audio);

    res.json({
      success: true,
      mimeType: 'audio/mpeg',
      audio: base64Audio,
    });
  } catch (error: any) {
    console.warn('[TTS Edge Error]:', error?.message || error);
    res.json({
      success: false,
      error: 'Error generating natural speech with Edge TTS',
      fallbackToClient: true,
    });
  }
});

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'interfaz-puente-backend' });
});

async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    // In development, hook up Vite middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // In production, serve dist folder
    const distPath = path.resolve('dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Interfaz Puente] Servidor activo en http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[Server Start Error]:', err);
});
