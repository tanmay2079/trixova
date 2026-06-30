export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'GROQ_API_KEY not configured' });
    }

    const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + apiKey
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: messages.slice(-10),
        temperature: 0.7,
        max_tokens: 300
      })
    });

    if (groqRes.status === 429) {
      return res.status(429).json({ error: 'Rate limited' });
    }

    if (!groqRes.ok) {
      return res.status(502).json({ error: 'Groq API error' });
    }

    const data = await groqRes.json();
    const reply = data.choices?.[0]?.message?.content || 'Sorry, I couldn\'t process that.';

    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
}
