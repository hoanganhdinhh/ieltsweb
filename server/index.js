import http from 'node:http';
import 'dotenv/config';

const port = Number(process.env.PORT || 5000);
const allowedOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';

function sendJson(response, status, body) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  response.end(JSON.stringify(body));
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let data = '';

    request.on('data', chunk => {
      data += chunk;
      if (data.length > 10_000) {
        reject(new Error('Request body is too large.'));
        request.destroy();
      }
    });
    request.on('end', () => {
      try {
        resolve(JSON.parse(data || '{}'));
      } catch {
        reject(new Error('Invalid JSON body.'));
      }
    });
    request.on('error', reject);
  });
}

async function sendOtpEmail(email, otp) {
  const { MAILJET_API_KEY, MAILJET_API_SECRET, MAILJET_FROM_EMAIL, MAILJET_FROM_NAME = 'IELTS Practice' } = process.env;

  if (!MAILJET_API_KEY || !MAILJET_API_SECRET || !MAILJET_FROM_EMAIL) {
    throw new Error('Mailjet is not configured. Set MAILJET_API_KEY, MAILJET_API_SECRET and MAILJET_FROM_EMAIL.');
  }

  const mailjetResponse = await fetch('https://api.mailjet.com/v3.1/send', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${MAILJET_API_KEY}:${MAILJET_API_SECRET}`).toString('base64')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      Messages: [{
        From: { Email: MAILJET_FROM_EMAIL, Name: MAILJET_FROM_NAME },
        To: [{ Email: email }],
        Subject: 'Your IELTS Practice verification code',
        TextPart: `Your verification code is ${otp}. It expires in 5 minutes.`,
        HTMLPart: `<h2>Email verification</h2><p>Your verification code is <strong>${otp}</strong>.</p><p>This code expires in 5 minutes.</p>`,
      }],
    }),
  });

  if (!mailjetResponse.ok) {
    const details = await mailjetResponse.text();
    console.error('Mailjet rejected the email:', details);
    throw new Error('Mailjet could not send the OTP email.');
  }
}

const server = http.createServer(async (request, response) => {
  if (request.method === 'OPTIONS') {
    sendJson(response, 204, {});
    return;
  }

  if (request.method !== 'POST' || request.url !== '/api/send-otp') {
    sendJson(response, 404, { error: 'Not found.' });
    return;
  }

  try {
    const { email, otp } = await readJson(request);
    const normalizedEmail = typeof email === 'string' ? email.trim() : '';

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || !/^\d{6}$/.test(String(otp || ''))) {
      sendJson(response, 400, { error: 'A valid email and 6-digit OTP are required.' });
      return;
    }

    await sendOtpEmail(normalizedEmail, String(otp));
    sendJson(response, 200, { message: 'OTP email sent.' });
  } catch (error) {
    console.error('Unable to send OTP email:', error.message);
    sendJson(response, 500, { error: 'Unable to send OTP email.' });
  }
});

server.listen(port, () => {
  console.log(`OTP mail server listening on http://localhost:${port}`);
});
