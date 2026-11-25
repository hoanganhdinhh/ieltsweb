import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import OpenAI from 'openai';
import { toFile } from 'openai/uploads';

const app = express();
const upload = multer({ dest: 'uploads/' });
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const allowedOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
const supportedAudioExtensions = new Set([
  'flac',
  'm4a',
  'mp3',
  'mp4',
  'mpeg',
  'mpga',
  'oga',
  'ogg',
  'wav',
  'webm',
]);

app.use(cors({ origin: allowedOrigin }));

app.post('/api/evaluate-speaking', upload.single('file'), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'Please upload a supported audio file.' });
    return;
  }

  try {
    const audioPath = req.file.path;
    const extension = path.extname(req.file.originalname).slice(1).toLowerCase();
    if (!supportedAudioExtensions.has(extension)) {
      res.status(400).json({ error: 'Unsupported audio format. Please record or upload a supported audio file.' });
      return;
    }

    const question = req.body.prompt_question || 'General IELTS Speaking';
    const audioFile = await toFile(
      fs.createReadStream(audioPath),
      `speaking.${extension}`,
      { type: req.file.mimetype.split(';')[0] }
    );

    const transcription = await openai.audio.transcriptions.create({
      file: audioFile,
      model: 'whisper-1',
    });

    const userTranscript = transcription.text;

    // 2. Use GPT-4o to analyze the speaking response and provide scoring and feedback
    const systemPrompt = `
      You are a professional IELTS Speaking examiner. Please analyze the speaking response below based on the question: "${question}"
      And score according to the 4 criteria of Cambridge:
      1. Fluency and Coherence (FC)
      2. Lexical Resource (LR)
      3. Grammatical Range and Accuracy (GRA)
      4. Pronunciation (feedback based on the quality of pronunciation, intonation, and stress)
      
      Provide a JSON response with the following structure:
      - overall_band: (Real number, for example 6.5)
      - criteria_scores: { "FC": number, "LR": number, "GRA": number }
      - feedback: Detailed feedback on strengths and weaknesses.
      - improved_version: Write a better version of the text (Band 8.0+).
    `;

    const chatResponse = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Speaking response: ${userTranscript}` },
      ],
      response_format: { type: 'json_object' },
    });

    res.json({
      transcript: userTranscript,
      evaluation: JSON.parse(chatResponse.choices[0].message.content),
    });
  } catch (error) {
    console.error('Error processing speaking response:', {
      message: error.message,
      status: error.status,
      code: error.code,
      requestID: error.requestID,
    });
    res.status(500).json({
      error: error.status === 400
        ? 'The transcription service rejected this audio. Please record again using a supported format.'
        : 'Speaking evaluation failed. Check the Speaking API terminal for details.',
    });
  } finally {
    if (req.file?.path) {
      try {
        await fs.promises.unlink(req.file.path);
      } catch (cleanupError) {
        if (cleanupError.code !== 'ENOENT') {
          console.error('Unable to remove uploaded speaking audio:', cleanupError);
        }
      }
    }
  }
});

app.listen(5002, () => console.log('Server openai running on port 5002'));
