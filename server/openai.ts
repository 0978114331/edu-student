import process from 'node:process';
import type { AttachmentInput } from './aiPrompts.ts';

type OpenAiContentPart =
  | { type: 'text'; text: string }
  | { type: 'image_url'; image_url: { url: string; detail?: 'auto' | 'low' | 'high' } };

export interface OpenAiChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string | OpenAiContentPart[];
}

export class OpenAiRequestError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 500, code = 'OPENAI_REQUEST_FAILED') {
    super(message);
    this.name = 'OpenAiRequestError';
    this.status = status;
    this.code = code;
  }
}

export function isOpenAiConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY?.trim());
}

function getOpenAiKey(): string {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) {
    throw new OpenAiRequestError(
      'OpenAI API key is not configured yet. Please add OPENAI_API_KEY in Settings > Secrets or Vercel Environment Variables.',
      503,
      'OPENAI_API_KEY_MISSING'
    );
  }
  return key;
}

export function buildOpenAiMessages(
  messages: unknown,
  systemInstruction: string
): OpenAiChatMessage[] {
  if (!Array.isArray(messages)) {
    throw new OpenAiRequestError('Messages must be an array.', 400, 'BAD_REQUEST');
  }

  const out: OpenAiChatMessage[] = [
    { role: 'system', content: systemInstruction },
  ];

  const recent = messages.slice(-16);
  for (const item of recent) {
    if (!item || typeof item !== 'object') continue;
    const rawRole = (item as { role?: unknown }).role;
    const rawContent = (item as { content?: unknown }).content;
    const rawAttachments = (item as { attachments?: unknown }).attachments;
    if (rawRole !== 'user' && rawRole !== 'assistant') continue;
    if (typeof rawContent !== 'string') continue;

    if (rawRole === 'assistant') {
      if (rawContent.trim()) {
        out.push({ role: 'assistant', content: rawContent.slice(0, 16000) });
      }
      continue;
    }

    const parts: OpenAiContentPart[] = [];
    const atts = Array.isArray(rawAttachments) ? rawAttachments.slice(0, 4) : [];
    for (const rawAtt of atts) {
      if (!rawAtt || typeof rawAtt !== 'object') continue;
      const att = rawAtt as Partial<AttachmentInput>;
      const name = typeof att.name === 'string' ? att.name.slice(0, 120) : 'file';
      const mimeType = typeof att.mimeType === 'string' ? att.mimeType.trim() : '';
      const data = typeof att.data === 'string' ? att.data : '';
      if (!data) continue;

      if (att.kind === 'text') {
        parts.push({
          type: 'text',
          text: `[Attached file: ${name}]\n\`\`\`\n${data.slice(0, 60000)}\n\`\`\``,
        });
      } else if (att.kind === 'image' && mimeType.startsWith('image/')) {
        parts.push({
          type: 'image_url',
          image_url: { url: `data:${mimeType};base64,${data}`, detail: 'high' },
        });
      }
    }

    const trimmed = rawContent.trim().slice(0, 16000);
    if (trimmed) {
      parts.push({ type: 'text', text: trimmed });
    } else if (parts.length > 0) {
      parts.push({ type: 'text', text: 'Please analyze the attached file(s) clearly.' });
    }

    if (parts.length > 0) {
      out.push({ role: 'user', content: parts });
    }
  }

  return out;
}

function parseOpenAiErrorPayload(status: number, bodyText: string): OpenAiRequestError {
  let msg = bodyText || `OpenAI API error (${status})`;
  let apiCode = '';

  try {
    const parsed = JSON.parse(bodyText) as {
      error?: { message?: string; code?: string; type?: string };
    };
    if (parsed?.error?.message) msg = parsed.error.message;
    if (parsed?.error?.code) apiCode = parsed.error.code;
  } catch {
    // Keep raw text
  }

  const upper = `${msg} ${apiCode}`.toUpperCase();
  if (
    status === 402 ||
    upper.includes('INSUFFICIENT_QUOTA') ||
    upper.includes('BILLING') ||
    upper.includes('CREDIT')
  ) {
    return new OpenAiRequestError(
      'Your OpenAI API key needs billing credits on platform.openai.com/settings/organization/billing to run this request.',
      402,
      'OPENAI_BILLING_REQUIRED'
    );
  }
  if (status === 401 || upper.includes('INVALID_API_KEY')) {
    return new OpenAiRequestError(
      'The configured OPENAI_API_KEY appears invalid. Please verify it in Settings > Secrets or Vercel Environment Variables.',
      401,
      'OPENAI_KEY_INVALID'
    );
  }
  if (status === 429) {
    return new OpenAiRequestError(
      'OpenAI rate limit exceeded. Please wait a moment and try again.',
      429,
      'OPENAI_RATE_LIMIT'
    );
  }
  return new OpenAiRequestError(msg, status >= 400 ? status : 500, apiCode || 'OPENAI_ERROR');
}

export async function* streamOpenAiChat(params: {
  messages: unknown;
  systemInstruction: string;
  model?: string;
}): AsyncGenerator<string> {
  const apiKey = getOpenAiKey();
  const payloadMessages = buildOpenAiMessages(params.messages, params.systemInstruction);

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: params.model ?? 'gpt-4o',
      messages: payloadMessages,
      stream: true,
      temperature: 0.3,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw parseOpenAiErrorPayload(response.status, errText);
  }

  const reader = response.body?.getReader();
  if (!reader) {
    throw new OpenAiRequestError('OpenAI stream unavailable', 502, 'STREAM_UNAVAILABLE');
  }

  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || !line.startsWith('data:')) continue;
      const dataStr = line.slice(5).trim();
      if (dataStr === '[DONE]') return;
      try {
        const parsed = JSON.parse(dataStr) as {
          choices?: Array<{ delta?: { content?: string } }>;
        };
        const delta = parsed.choices?.[0]?.delta?.content;
        if (typeof delta === 'string' && delta.length > 0) {
          yield delta;
        }
      } catch {
        // Ignore partial chunk JSON
      }
    }
  }
}

export async function runOpenAiPrompt(params: {
  input: string;
  attachments?: unknown;
  systemInstruction: string;
  model?: string;
}): Promise<string> {
  const apiKey = getOpenAiKey();
  const payloadMessages = buildOpenAiMessages(
    [{ role: 'user', content: params.input, attachments: params.attachments }],
    params.systemInstruction
  );

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: params.model ?? 'gpt-4o',
      messages: payloadMessages,
      temperature: 0.3,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw parseOpenAiErrorPayload(response.status, errText);
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = payload.choices?.[0]?.message?.content?.trim();
  if (!text) {
    throw new OpenAiRequestError('OpenAI returned an empty response.', 502, 'OPENAI_EMPTY');
  }
  return text;
}

export async function generateOpenAiImage(params: {
  prompt: string;
  size?: '1024x1024' | '1536x1024' | '1024x1536';
  styleHint?: string;
}): Promise<{ imageDataUrl: string; revisedPrompt?: string; model: string }> {
  const apiKey = getOpenAiKey();
  const fullPrompt = params.styleHint
    ? `${params.prompt.trim()}\n\nStyle direction: ${params.styleHint}`
    : params.prompt.trim();

  // Try gpt-image-1 first (supports crisp quality & returns b64_json cleanly)
  const tryModels = [
    { model: 'gpt-image-1', size: params.size ?? '1024x1024', includeResponseFormat: false },
    {
      model: 'dall-e-3',
      size: params.size === '1536x1024' ? '1792x1024' : params.size === '1024x1536' ? '1024x1792' : '1024x1024',
      includeResponseFormat: true,
    },
  ];

  let lastErr: unknown;
  for (const cfg of tryModels) {
    const body: Record<string, unknown> = {
      model: cfg.model,
      prompt: fullPrompt,
      size: cfg.size,
      n: 1,
    };
    if (cfg.includeResponseFormat) {
      body.response_format = 'b64_json';
    }

    const res = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      const json = (await res.json()) as {
        data?: Array<{ b64_json?: string; url?: string; revised_prompt?: string }>;
      };
      const first = json.data?.[0];
      if (first?.b64_json) {
        return {
          imageDataUrl: `data:image/png;base64,${first.b64_json}`,
          revisedPrompt: first.revised_prompt,
          model: cfg.model,
        };
      }
      if (first?.url) {
        return {
          imageDataUrl: first.url,
          revisedPrompt: first.revised_prompt,
          model: cfg.model,
        };
      }
    } else {
      const errText = await res.text().catch(() => '');
      lastErr = parseOpenAiErrorPayload(res.status, errText);
      // Do not retry second model on billing/auth errors
      if (
        lastErr instanceof OpenAiRequestError &&
        (lastErr.status === 401 || lastErr.status === 402 || lastErr.status === 429)
      ) {
        throw lastErr;
      }
    }
  }

  throw lastErr ?? new OpenAiRequestError('Failed to generate image via OpenAI.', 502, 'IMAGE_FAILED');
}

function decodeDataUrlToBlob(dataUrl: string): Blob {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) {
    throw new OpenAiRequestError('Invalid image format provided for Virtual Try-On.', 400, 'BAD_IMAGE');
  }
  const mime = match[1];
  const bytes = Buffer.from(match[2], 'base64');
  return new Blob([bytes], { type: mime });
}

export async function virtualTryOnOpenAi(params: {
  personDataUrl: string;
  outfitDataUrl?: string;
  outfitDescription: string;
  bgHex: string;
  sizeLabel: string;
  mode?: 'tryon' | 'retouch';
}): Promise<{ imageDataUrl: string; model: string }> {
  const apiKey = getOpenAiKey();

  const form = new FormData();
  form.append('model', 'gpt-image-1');
  form.append('size', '1024x1536');

  const personBlob = decodeDataUrlToBlob(params.personDataUrl);
  form.append('image[]', personBlob, 'person.png');

  const isRetouchOnly = params.mode === 'retouch' && !params.outfitDataUrl;

  if (params.outfitDataUrl && params.mode !== 'retouch') {
    const outfitBlob = decodeDataUrlToBlob(params.outfitDataUrl);
    form.append('image[]', outfitBlob, 'outfit.png');
  }

  const prompt = isRetouchOnly
    ? [
        `Transform and retouch the portrait into a crisp, handsome, balanced professional ${params.sizeLabel} studio ID photograph.`,
        'Preserve the exact person facial identity, eyes, eyebrows, nose, mouth, glasses shape, hairstyle, and natural skin tone with 100% likeness.',
        'Fix imperfect lighting or phone selfie flaws: remove harsh reflections or screen glare on eyeglasses, gently even out shadows and harsh blemishes while keeping natural skin texture, tidy stray hair flyaways cleanly around the edges, straighten subtle head/shoulder posture symmetry, and ensure clothing looks neatly pressed.',
        `Replace the background completely with a clean, smooth, even studio portrait backdrop in exact hex color ${params.bgHex} with soft three-point studio front lighting and sharp photographic focus.`,
      ].join(' ')
    : params.outfitDataUrl
    ? [
        `Create a crisp, handsome, high-definition professional ${params.sizeLabel} studio ID portrait photo.`,
        'Preserve the exact face, facial features, natural skin tone, eyes, glasses frame, hair, and expression of the person in the FIRST image with 100% likeness.',
        'Upgrade studio quality naturally: reduce any harsh glasses glare or uneven phone shadows, balance flattering softbox front studio lighting, clean hair edges, and align posture cleanly.',
        `Replace their original clothing completely with the exact formal outfit shown in the SECOND image (${params.outfitDescription}) so no original collar or shirt shows underneath, seamlessly fitting the neck, collar, and shoulders naturally.`,
        `Set a completely smooth, even studio backdrop in exact color ${params.bgHex} with high-definition photographic sharpness.`,
      ].join(' ')
    : [
        `Create a crisp, handsome, high-definition professional ${params.sizeLabel} studio ID portrait photo.`,
        'Preserve the exact face, facial features, skin tone, eyes, hair, and expression of the person in the input image with 100% likeness.',
        'Enhance studio lighting and cleanliness: soften harsh shadows or glasses glare, clean hair borders, and balance natural skin tones cleanly.',
        `Replace their clothing completely with ${params.outfitDescription}, naturally fitting the neck, crisp shirt collar, and blazer shoulders with zero remnants of the old shirt.`,
        `Set a smooth studio background in exact color ${params.bgHex} with clean soft front studio lighting.`,
      ].join(' ');

  form.append('prompt', prompt);

  const res = await fetch('https://api.openai.com/v1/images/edits', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
    body: form,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw parseOpenAiErrorPayload(res.status, errText);
  }

  const json = (await res.json()) as {
    data?: Array<{ b64_json?: string; url?: string }>;
  };
  const first = json.data?.[0];
  if (first?.b64_json) {
    return {
      imageDataUrl: `data:image/png;base64,${first.b64_json}`,
      model: 'gpt-image-1',
    };
  }
  if (first?.url) {
    return {
      imageDataUrl: first.url,
      model: 'gpt-image-1',
    };
  }

  throw new OpenAiRequestError('OpenAI studio photo editor returned an empty image.', 502, 'TRYON_EMPTY');
}

export async function transcribeAudioWithOpenAi(params: {
  audioBase64: string;
  mimeType: string;
  lang?: string;
}): Promise<{ text: string; model: string }> {
  const apiKey = getOpenAiKey();
  const safeMime = params.mimeType.split(';')[0].trim() || 'audio/webm';
  const ext = safeMime.includes('mp4')
    ? 'mp4'
    : safeMime.includes('mpeg')
    ? 'mp3'
    : safeMime.includes('wav')
    ? 'wav'
    : safeMime.includes('ogg')
    ? 'ogg'
    : 'webm';

  const bytes = Buffer.from(params.audioBase64, 'base64');
  const blob = new Blob([bytes], { type: safeMime });
  const form = new FormData();
  form.append('file', blob, `voice.${ext}`);
  form.append('model', 'whisper-1');
  if (params.lang === 'km' || params.lang === 'km-KH') {
    form.append('language', 'km');
  } else if (params.lang === 'en' || params.lang === 'en-US') {
    form.append('language', 'en');
  }

  const res = await fetch('https://api.openai.com/v1/audio/transcriptions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
    body: form,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw parseOpenAiErrorPayload(res.status, errText);
  }

  const json = (await res.json()) as { text?: string };
  const text = json.text?.trim() ?? '';
  return { text, model: 'whisper-1' };
}
