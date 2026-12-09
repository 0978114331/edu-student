import http from 'node:http';
import test from 'node:test';
import assert from 'node:assert/strict';
import healthHandler from './health.ts';
import chatHandler from './ai/chat.ts';
import toolHandler from './ai/tool.ts';

async function invokeHandler(
  handler: (req: http.IncomingMessage, res: http.ServerResponse) => Promise<void>,
  method: string,
  body?: unknown
): Promise<{ status: number; json: unknown }> {
  const server = http.createServer((req, res) => {
    handler(req, res).catch((err) => {
      res.statusCode = 500;
      res.end(String(err));
    });
  });

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;

  try {
    const res = await fetch(`http://127.0.0.1:${port}/`, {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    return {
      status: res.status,
      json: text ? JSON.parse(text) : null,
    };
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

test('Vercel /api/health handler returns ok JSON on GET and 405 on POST', async () => {
  const ok = await invokeHandler(healthHandler, 'GET');
  assert.equal(ok.status, 200);
  const body = ok.json as { ok: boolean; aiConfigured: boolean };
  assert.equal(body.ok, true);
  assert.equal(typeof body.aiConfigured, 'boolean');

  const wrong = await invokeHandler(healthHandler, 'POST');
  assert.equal(wrong.status, 405);
});

test('Vercel /api/ai/chat handler enforces POST, validates empty payload, and detects missing API key', async () => {
  const wrong = await invokeHandler(chatHandler, 'GET');
  assert.equal(wrong.status, 405);

  const badRes = await invokeHandler(chatHandler, 'POST', { messages: [] });
  assert.equal(badRes.status, 400);

  const prevKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    const missingKeyRes = await invokeHandler(chatHandler, 'POST', {
      messages: [{ role: 'user', content: 'Hello' }],
    });
    assert.equal(missingKeyRes.status, 503);
  } finally {
    if (prevKey !== undefined) {
      process.env.GEMINI_API_KEY = prevKey;
    }
  }
});

test('Vercel /api/ai/tool handler enforces POST and validates empty input cleanly', async () => {
  const wrong = await invokeHandler(toolHandler, 'GET');
  assert.equal(wrong.status, 405);

  const badRes = await invokeHandler(toolHandler, 'POST', {
    slug: 'ai-programming',
    input: '   ',
  });
  assert.equal(badRes.status, 400);
});
