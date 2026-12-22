const express = require('express');
const axios = require('axios');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN || 'token_yako_ya_siri';
const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN || 'WEKA_ACCESS_TOKEN_YAKO_HAPA';
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID || 'WEKA_PHONE_NUMBER_ID_HAPA';

app.get('/', (req, res) => {
  res.status(200).send('WhatsApp Cloud API bot inafanya kazi!');
});

// Uthibitishaji wa Webhook na Meta
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    console.log('Webhook imethibitishwa kikamilifu.');
    return res.status(200).send(challenge);
  }
  return res.sendStatus(403);
});

// Kupokea ujumbe na kutuma jibu
app.post('/webhook', async (req, res) => {
  try {
    const entry = req.body.entry?.[0];
    const change = entry?.changes?.[0];
    const message = change?.value?.messages?.[0];

    if (message && message.type === 'text') {
      const from = message.from;
      const incomingText = message.text.body;

      console.log(`Ujumbe kutoka ${from}: ${incomingText}`);

      const replyText = `Nimepokea ujumbe wako: "${incomingText}"`;

      await axios.post(
        `https://graph.facebook.com/v21.0/${PHONE_NUMBER_ID}/messages`,
        {
          messaging_product: 'whatsapp',
          to: from,
          text: { body: replyText },
        },
        {
          headers: {
            Authorization: `Bearer ${WHATSAPP_TOKEN}`,
            'Content-Type': 'application/json',
          },
        }
      );

      console.log(`Jibu limetumwa kwenda ${from}`);
    }

    res.sendStatus(200);
  } catch (error) {
    console.error('Hitilafu wakati wa kuchakata ujumbe:', error.response?.data || error.message);
    res.sendStatus(500);
  }
});

app.listen(PORT, () => {
  console.log(`Server inaendesha kwenye port ${PORT}`);
});
