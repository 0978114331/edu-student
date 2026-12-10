import type { IncomingMessage, ServerResponse } from 'node:http';
import { mapGeminiError } from '../_lib/aiPrompts';
import { runToolPrompt } from '../_lib/gemini';

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  const preParsed = (req as IncomingMessage & { body?: unknown }).body;
  if (Buffer.isBuffer(preParsed)) {
    const rawBuf = preParsed.toString('utf8').trim();
    return rawBuf ? (JSON.parse(rawBuf) as Record<string, unknown>) : {};
  }
  if (preParsed && typeof preParsed === 'object') {
    return preParsed as Record<string, unknown>;
  }
  if (typeof preParsed === 'string' && preParsed.trim()) {
    return JSON.parse(preParsed) as Record<string, unknown>;
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  return JSON.parse(raw) as Record<string, unknown>;
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  try {
    if (req.method === 'OPTIONS') {
      res.statusCode = 204;
      res.end();
      return;
    }

    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      sendJson(res, 405, { error: 'Method Not Allowed', code: 'METHOD_NOT_ALLOWED' });
      return;
    }

    let body: Record<string, unknown> = {};
    try {
      body = await readJsonBody(req);
    } catch {
      sendJson(res, 400, { error: 'Invalid JSON request body.', code: 'BAD_REQUEST' });
      return;
    }

    const hasAttachments = Array.isArray(body.attachments) && body.attachments.length > 0;
    if ((typeof body.input !== 'string' || !body.input.trim()) && !hasAttachments) {
      sendJson(res, 400, {
        error: 'Please enter your input or attach a file before running the tool.',
        code: 'BAD_REQUEST',
      });
      return;
    }

    const output = await runToolPrompt({
      slug: typeof body.slug === 'string' ? body.slug : 'ai-chat',
      name: typeof body.name === 'string' ? body.name : undefined,
      description: typeof body.description === 'string' ? body.description : undefined,
      input: typeof body.input === 'string' ? body.input : '',
      attachments: body.attachments,
      lang: typeof body.lang === 'string' ? body.lang : undefined,
    });
    sendJson(res, 200, { output });
  } catch (err) {
    const mapped = mapGeminiError(err);
    if (!res.headersSent) {
      sendJson(res, mapped.status, { error: mapped.message, code: mapped.code });
    } else if (!res.writableEnded) {
      res.end();
    }
  }
}
