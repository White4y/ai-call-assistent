const express = require('express');
const twilio = require('twilio');
const app = express();

app.use(express.urlencoded({ extended: false }));
app.use(express.json());

const PORT = process.env.PORT || 3000;
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

// Simple in-memory conversation store (per call)
// Note: resets if server restarts. Fine for a personal assistant use case.
const conversations = {};

// Your assistant's personality — edit this freely
const SYSTEM_PROMPT = `You are a friendly personal phone assistant answering calls on behalf of your owner.
Keep responses SHORT (1-3 sentences) since this is a phone conversation, not text chat.
Be warm, helpful, and natural — like a polite human assistant.
If the caller asks something you don't know (like the owner's exact schedule), politely say you'll pass along the message.
Speak in the same language the caller uses (Bangla or English).`;

// Step 1: Call comes in — greet the caller and start listening
app.post('/voice', (req, res) => {
  const callSid = req.body.CallSid;
  conversations[callSid] = []; // reset conversation history for this call

  const twiml = new twilio.twiml.VoiceResponse();
  const gather = twiml.gather({
    input: 'speech',
    action: '/respond',
    speechTimeout: 'auto',
    language: 'bn-BD', // change to 'en-US' if you prefer English detection
  });
  gather.say(
    { voice: 'Polly.Aditi', language: 'en-IN' },
    'Hello! You have reached the personal assistant. How can I help you today?'
  );

  // If caller says nothing
  twiml.say('Sorry, I did not hear anything. Goodbye!');
  res.type('text/xml');
  res.send(twiml.toString());
});

// Step 2: Caller's speech comes in as text — send to Claude, speak back the reply
app.post('/respond', async (req, res) => {
  const callSid = req.body.CallSid;
  const callerSpeech = req.body.SpeechResult || '';

  if (!conversations[callSid]) conversations[callSid] = [];
  conversations[callSid].push({ role: 'user', content: callerSpeech });

  let aiReply = "Sorry, I'm having trouble right now. Please try again later.";

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 200,
        system: SYSTEM_PROMPT,
        messages: conversations[callSid],
      }),
    });

    const data = await response.json();
    aiReply = data.content?.[0]?.text || aiReply;
    conversations[callSid].push({ role: 'assistant', content: aiReply });
  } catch (err) {
    console.error('Claude API error:', err);
  }

  const twiml = new twilio.twiml.VoiceResponse();
  const gather = twiml.gather({
    input: 'speech',
    action: '/respond',
    speechTimeout: 'auto',
    language: 'bn-BD',
  });
  gather.say({ voice: 'Polly.Aditi', language: 'en-IN' }, aiReply);

  // If caller doesn't respond again, end politely
  twiml.say('Thank you for calling. Goodbye!');
  twiml.hangup();

  res.type('text/xml');
  res.send(twiml.toString());
});

app.get('/', (req, res) => {
  res.send('AI Call Assistant is running.');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
