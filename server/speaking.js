import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import fs from 'node:fs';
import cors from 'cors';
import OpenAI from 'openai';

const app = express();
const upload = multer({ dest: 'uploads/' });
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const allowedOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';

app.use(cors({ origin: allowedOrigin }));

app.post('/api/evaluate-speaking', upload.single('file'), async (req, res) => {
  try {
    const audioPath = req.file.path;
    const question = req.body.prompt_question || 'General IELTS Speaking';

    // Transcribe the audio using OpenAI's Whisper model
    const transcription = await openai.audio.transcriptions.create({
      file: fs.createReadStream(audioPath),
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

    // Clean up the uploaded audio file
    fs.unlinkSync(audioPath);

    res.json({
      transcript: userTranscript,
      evaluation: JSON.parse(chatResponse.choices[0].message.content),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error processing speaking response' });
  }
});

app.listen(5002, () => console.log('Server openai running on port 5002'));
