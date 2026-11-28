import 'dotenv/config'
import express, { type Request, type Response } from 'express'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { GoogleGenAI, Type } from '@google/genai'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const isProd = process.env.NODE_ENV === 'production'
const PORT = (() => {
  if (process.env.APP_PORT) return Number(process.env.APP_PORT)
  if (process.env.NGINX_PORT && process.env.PORT === process.env.NGINX_PORT) {
    return Number(process.env.DEFAULT_APP_PORT || 3000)
  }
  if (!isProd && process.env.DEFAULT_APP_PORT) {
    return Number(process.env.DEFAULT_APP_PORT)
  }
  return Number(process.env.PORT || 3000)
})()

const TEXT_MODEL = 'gemini-4-hydrogen'
const IMAGE_MODEL = 'gemini-3.1-flash-lite-image'

function getAI(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.')
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  })
}

function parseJsonSafe<T>(raw: string | undefined): T | null {
  if (!raw) return null
  const cleaned = raw.replace(/```(?:json)?/gi, '').replace(/```/g, '').trim()
  try {
    return JSON.parse(cleaned) as T
  } catch {
    const start = cleaned.indexOf('{')
    const end = cleaned.lastIndexOf('}')
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1)) as T
      } catch {
        return null
      }
    }
    return null
  }
}

function parseDataUrl(dataUrl: string): { mimeType: string; data: string } | null {
  const m = /^data:([^;]+);base64,(.+)$/s.exec(dataUrl)
  if (!m) return null
  return { mimeType: m[1], data: m[2] }
}

function forwardAIError(err: unknown, res: Response, fallbackMsg: string) {
  const msg = err instanceof Error ? err.message : fallbackMsg
  const lower = msg.toLowerCase()
  const status = lower.includes('not configured')
    ? 503
    : lower.includes('permission_denied') || lower.includes('403')
      ? 403
      : lower.includes('resource_exhausted') || lower.includes('429')
        ? 429
        : 500
  res.status(status).json({ error: msg })
}

function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
}

async function startServer() {
  const app = express()
  app.use(express.json({ limit: '16mb' }))

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'hamro-design-studio', aiConfigured: Boolean(process.env.GEMINI_API_KEY) })
  })

  app.get('/api/ai/capabilities', (_req: Request, res: Response) => {
    const configured = Boolean(process.env.GEMINI_API_KEY)
    res.json({
      configured,
      capabilities: {
        vision: configured,
        designAgent: configured,
        image: configured,
        write: configured,
        translate: configured,
        theme: configured,
      },
    })
  })

  app.post('/api/ai/write', async (req: Request, res: Response) => {
    try {
      const { prompt, kind = 'tagline', tone = 'bold' } = req.body as {
        prompt?: string
        kind?: string
        tone?: string
      }
      if (!prompt?.trim()) {
        res.status(400).json({ error: 'Prompt is required.' })
        return
      }
      const ai = getAI()
      const response = await ai.models.generateContent({
        model: TEXT_MODEL,
        contents: `Generate 3 distinct ${kind} copywriting options in a ${tone} tone for: "${prompt.trim()}". Support Nepali Devanagari if the prompt is in Nepali or requests Nepali; otherwise match the prompt's language.`,
        config: {
          systemInstruction: 'You are an expert graphic design copywriter for Hamro Design Studio.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ['options'],
          },
        },
      })
      const parsed = parseJsonSafe<{ options?: string[] }>(response.text)
      if (!parsed?.options?.length) {
        throw new Error('Could not generate copy options.')
      }
      res.json({ options: parsed.options.slice(0, 3) })
    } catch (err) {
      forwardAIError(err, res, 'Copy generation failed.')
    }
  })

  app.post('/api/ai/translate', async (req: Request, res: Response) => {
    try {
      const { language, texts } = req.body as { language?: string; texts?: string[] }
      if (!language || !Array.isArray(texts) || !texts.length) {
        res.status(400).json({ error: 'language and texts are required.' })
        return
      }
      const ai = getAI()
      const response = await ai.models.generateContent({
        model: TEXT_MODEL,
        contents: `Translate each string in the array into ${language}. Preserve exact array length (${texts.length}) and keep proper capitalization and concise poster/UI length.\n\nInput:\n${JSON.stringify(texts)}`,
        config: {
          systemInstruction: 'You are a bilingual Nepali and international design translator.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              translations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ['translations'],
          },
        },
      })
      const parsed = parseJsonSafe<{ translations?: string[] }>(response.text)
      if (!parsed?.translations || parsed.translations.length !== texts.length) {
        throw new Error('Translation count mismatch.')
      }
      res.json({ translations: parsed.translations })
    } catch (err) {
      forwardAIError(err, res, 'Translation failed.')
    }
  })

  app.post('/api/ai/theme', async (req: Request, res: Response) => {
    try {
      const { prompt } = req.body as { prompt?: string }
      if (!prompt?.trim()) {
        res.status(400).json({ error: 'Mood description is required.' })
        return
      }
      const ai = getAI()
      const response = await ai.models.generateContent({
        model: TEXT_MODEL,
        contents: `Create a cohesive 6-role color theme and font pairing for a graphic design with mood: "${prompt.trim()}". Use standard Google Font names (e.g. Poppins, Playfair Display, Montserrat, Noto Sans Devanagari, Mukta, Kalam).`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              mood: { type: Type.STRING },
              palette: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    role: { type: Type.STRING },
                    hex: { type: Type.STRING },
                  },
                  required: ['role', 'hex'],
                },
              },
              fonts: {
                type: Type.OBJECT,
                properties: {
                  heading: { type: Type.STRING },
                  body: { type: Type.STRING },
                },
                required: ['heading', 'body'],
              },
            },
            required: ['name', 'palette', 'fonts'],
          },
        },
      })
      const theme = parseJsonSafe<Record<string, unknown>>(response.text)
      if (!theme) throw new Error('Theme generation failed.')
      res.json({ theme })
    } catch (err) {
      forwardAIError(err, res, 'Theme generation failed.')
    }
  })

  app.post('/api/ai/notes', async (req: Request, res: Response) => {
    try {
      const { outline, tone = 'confident' } = req.body as { outline?: unknown[]; tone?: string }
      if (!Array.isArray(outline) || !outline.length) {
        res.status(400).json({ error: 'Presentation outline is required.' })
        return
      }
      const ai = getAI()
      const response = await ai.models.generateContent({
        model: TEXT_MODEL,
        contents: `Write concise, natural ${tone} speaker notes (1-3 sentences per slide) for each slide in this outline:\n${JSON.stringify(outline)}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              notes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    page: { type: Type.INTEGER },
                    text: { type: Type.STRING },
                  },
                  required: ['page', 'text'],
                },
              },
            },
            required: ['notes'],
          },
        },
      })
      const parsed = parseJsonSafe<{ notes?: { page: number; text: string }[] }>(response.text)
      if (!parsed?.notes?.length) throw new Error('Notes generation failed.')
      res.json({ notes: parsed.notes })
    } catch (err) {
      forwardAIError(err, res, 'Notes generation failed.')
    }
  })

  app.post('/api/ai/alt-text', async (req: Request, res: Response) => {
    try {
      const { image } = req.body as { image?: string }
      if (!image) {
        res.status(400).json({ error: 'Image is required.' })
        return
      }
      const parsedImg = parseDataUrl(image)
      const ai = getAI()
      const contents = parsedImg
        ? {
            parts: [
              { inlineData: parsedImg },
              { text: 'Write a concise, descriptive accessibility alt text sentence (under 140 characters) for this image.' },
            ],
          }
        : `Describe this image concisely for screen reader alt text: ${image}`
      const response = await ai.models.generateContent({
        model: TEXT_MODEL,
        contents,
      })
      res.json({ alt: (response.text ?? '').trim().slice(0, 200) })
    } catch (err) {
      forwardAIError(err, res, 'Alt text generation failed.')
    }
  })

  app.post('/api/ai/magic-layers', async (req: Request, res: Response) => {
    try {
      const { image } = req.body as { image?: string }
      const parsedImg = image ? parseDataUrl(image) : null
      if (!parsedImg) {
        res.status(400).json({ error: 'A base64 data URL image is required.' })
        return
      }
      const ai = getAI()
      const response = await ai.models.generateContent({
        model: TEXT_MODEL,
        contents: {
          parts: [
            { inlineData: parsedImg },
            {
              text: 'Analyze this flat graphic design image and extract editable regions (text, shape, photo, decoration) with normalized coordinates 0..1.',
            },
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              background: {
                type: Type.OBJECT,
                properties: {
                  kind: { type: Type.STRING },
                  from: { type: Type.STRING },
                  to: { type: Type.STRING },
                  angle: { type: Type.NUMBER },
                },
                required: ['kind'],
              },
              regions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    type: { type: Type.STRING },
                    bounds: {
                      type: Type.OBJECT,
                      properties: {
                        x: { type: Type.NUMBER },
                        y: { type: Type.NUMBER },
                        w: { type: Type.NUMBER },
                        h: { type: Type.NUMBER },
                      },
                      required: ['x', 'y', 'w', 'h'],
                    },
                    text: { type: Type.STRING },
                    color: { type: Type.STRING },
                    fontClass: { type: Type.STRING },
                    bold: { type: Type.BOOLEAN },
                    fontSize: { type: Type.NUMBER },
                    align: { type: Type.STRING },
                    shape: { type: Type.STRING },
                    subject: { type: Type.STRING },
                    confidence: { type: Type.NUMBER },
                  },
                  required: ['id', 'type', 'bounds', 'confidence'],
                },
              },
              notes: { type: Type.STRING },
            },
            required: ['background', 'regions'],
          },
        },
      })
      const parsed = parseJsonSafe<Record<string, unknown>>(response.text)
      if (!parsed) throw new Error('Could not parse design regions.')
      res.json(parsed)
    } catch (err) {
      forwardAIError(err, res, 'Layer extraction failed.')
    }
  })

  app.post('/api/ai/design-agent', async (req: Request, res: Response) => {
    try {
      const { prompt } = req.body as { prompt?: string }
      if (!prompt?.trim()) {
        res.status(400).json({ error: 'Design prompt is required.' })
        return
      }
      const ai = getAI()
      const response = await ai.models.generateContent({
        model: TEXT_MODEL,
        contents: `Design a complete multi-layer editable graphic layout for: "${prompt.trim()}".
Return a structured design specification with exact pixel coordinates for every editable element.
Support Nepali Devanagari text natively when requested (use fontFamily "Noto Sans Devanagari" or "Mukta" for Nepali text, "Poppins" or "Montserrat" for English).
Use crisp contrast, balanced hierarchy, decorative shapes, and clear typography.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              width: { type: Type.INTEGER },
              height: { type: Type.INTEGER },
              background: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING },
                  color: { type: Type.STRING },
                  from: { type: Type.STRING },
                  to: { type: Type.STRING },
                  angle: { type: Type.NUMBER },
                },
                required: ['type'],
              },
              elements: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    kind: { type: Type.STRING, description: 'shape or text or line' },
                    shape: { type: Type.STRING, description: 'rect, ellipse, star, triangle' },
                    x: { type: Type.NUMBER },
                    y: { type: Type.NUMBER },
                    width: { type: Type.NUMBER },
                    height: { type: Type.NUMBER },
                    fill: { type: Type.STRING },
                    stroke: { type: Type.STRING },
                    strokeWidth: { type: Type.NUMBER },
                    cornerRadius: { type: Type.NUMBER },
                    opacity: { type: Type.NUMBER },
                    text: { type: Type.STRING },
                    fontSize: { type: Type.NUMBER },
                    fontFamily: { type: Type.STRING },
                    bold: { type: Type.BOOLEAN },
                    align: { type: Type.STRING },
                    color: { type: Type.STRING },
                    lineHeight: { type: Type.NUMBER },
                    name: { type: Type.STRING },
                  },
                  required: ['kind', 'x', 'y', 'width', 'height'],
                },
              },
            },
            required: ['width', 'height', 'background', 'elements'],
          },
        },
      })

      const spec = parseJsonSafe<{
        width?: number
        height?: number
        background?: { type?: string; color?: string; from?: string; to?: string; angle?: number }
        elements?: Array<Record<string, unknown>>
      }>(response.text)

      if (!spec || !Array.isArray(spec.elements)) {
        throw new Error('Design generation returned an invalid specification.')
      }

      const w = Math.max(320, Math.min(2560, Number(spec.width) || 1080))
      const h = Math.max(320, Math.min(2560, Number(spec.height) || 1080))

      const bg =
        spec.background?.type === 'gradient'
          ? {
              type: 'gradient' as const,
              from: spec.background.from || '#17152B',
              to: spec.background.to || '#7047C6',
              angle: Number(spec.background.angle ?? 135),
            }
          : { type: 'solid' as const, color: spec.background?.color || '#FFFFFF' }

      const elements = spec.elements.map((el) => {
        const kind = String(el.kind || 'shape')
        const base = {
          id: uid('el'),
          x: Math.round(Number(el.x) || 0),
          y: Math.round(Number(el.y) || 0),
          width: Math.max(20, Math.round(Number(el.width) || 200)),
          height: Math.max(16, Math.round(Number(el.height) || 80)),
          rotation: 0,
          opacity: typeof el.opacity === 'number' ? Math.max(0.05, Math.min(1, el.opacity)) : 1,
          visible: true,
          locked: false,
          ...(el.name ? { name: String(el.name) } : {}),
        }
        if (kind === 'text') {
          const textStr = String(el.text || 'Heading')
          const isDevanagari = /[\u0900-\u097F]/.test(textStr)
          return {
            ...base,
            type: 'text',
            text: textStr,
            fontSize: Math.max(14, Math.min(180, Number(el.fontSize) || 44)),
            fontFamily: String(el.fontFamily || (isDevanagari ? 'Noto Sans Devanagari' : 'Poppins')),
            fill: String(el.color || el.fill || '#17152B'),
            align: (el.align as 'left' | 'center' | 'right') || 'center',
            bold: Boolean(el.bold),
            italic: false,
            underline: false,
            letterSpacing: 0,
            lineHeight: Number(el.lineHeight) || 1.25,
          }
        }
        if (kind === 'line') {
          return {
            ...base,
            type: 'line',
            height: 4,
            stroke: String(el.stroke || el.fill || '#7047C6'),
            strokeWidth: Math.max(2, Number(el.strokeWidth) || 4),
          }
        }
        const shapeRaw = String(el.shape || 'rect')
        const shape = ['rect', 'ellipse', 'triangle', 'star'].includes(shapeRaw) ? shapeRaw : 'rect'
        return {
          ...base,
          type: 'shape',
          shape,
          fill: String(el.fill || '#7047C6'),
          stroke: el.stroke ? String(el.stroke) : '',
          strokeWidth: Number(el.strokeWidth) || 0,
          cornerRadius: Number(el.cornerRadius) || 0,
        }
      })

      const page = { id: uid('page'), background: bg, elements }
      res.json({
        outcome: 'passed',
        pages: [page],
        briefConformance: [],
        warnings: [],
        report: {
          stages: [
            { name: 'plan+compile', ok: true, detail: `Generated ${elements.length} editable layers`, modelCall: true },
          ],
          modelCalls: 1,
          revisionRounds: 0,
          cycleGuard: false,
          brief: { rawPrompt: prompt.trim(), requiredTexts: [], requiredColors: [] },
          spec: { format: { width: w, height: h } },
          limits: { maxRevisions: 1, maxVisualPasses: 0 },
          visualPasses: [],
          visualVerification: 'unavailable',
        },
      })
    } catch (err) {
      forwardAIError(err, res, 'AI Design generation failed.')
    }
  })

  app.post('/api/ai/image', async (req: Request, res: Response) => {
    try {
      const { prompt, size = '1024x1024' } = req.body as { prompt?: string; size?: string }
      if (!prompt?.trim()) {
        res.status(400).json({ error: 'Image prompt is required.' })
        return
      }
      const [wStr, hStr] = size.split('x')
      const width = Number(wStr) || 1024
      const height = Number(hStr) || 1024
      const aspectRatio =
        width > height * 1.3 ? '16:9' : height > width * 1.3 ? '9:16' : width > height ? '4:3' : '1:1'

      const ai = getAI()
      const response = await ai.models.generateContent({
        model: IMAGE_MODEL,
        contents: prompt.trim(),
        config: {
          imageConfig: { aspectRatio },
        },
      })

      const parts = response.candidates?.[0]?.content?.parts ?? []
      const imgPart = parts.find((p) => p.inlineData?.data)
      if (!imgPart?.inlineData?.data) {
        throw new Error('No image was returned by the model.')
      }
      const mimeType = imgPart.inlineData.mimeType || 'image/png'
      res.json({
        dataUrl: `data:${mimeType};base64,${imgPart.inlineData.data}`,
        width,
        height,
      })
    } catch (err) {
      forwardAIError(err, res, 'AI image generation failed.')
    }
  })

  app.post('/api/ai/image-edit', async (req: Request, res: Response) => {
    try {
      const { image, prompt, instruction, mode, naturalWidth = 1024, naturalHeight = 1024 } = req.body as {
        image?: string
        prompt?: string
        instruction?: string
        mode?: string
        naturalWidth?: number
        naturalHeight?: number
      }
      const parsedImg = image ? parseDataUrl(image) : null
      if (!parsedImg) {
        res.status(400).json({ error: 'Image editing requires an uploaded or embedded image.' })
        return
      }
      const editInstruction =
        prompt || instruction || (mode ? `Apply ${mode} edit cleanly while preserving subject fidelity.` : 'Enhance this image cleanly.')
      const ai = getAI()
      const response = await ai.models.generateContent({
        model: IMAGE_MODEL,
        contents: {
          parts: [{ inlineData: parsedImg }, { text: editInstruction }],
        },
      })
      const parts = response.candidates?.[0]?.content?.parts ?? []
      const imgPart = parts.find((p) => p.inlineData?.data)
      if (!imgPart?.inlineData?.data) {
        throw new Error('No edited image was returned by the model.')
      }
      const mimeType = imgPart.inlineData.mimeType || 'image/png'
      res.json({
        dataUrl: `data:${mimeType};base64,${imgPart.inlineData.data}`,
        width: naturalWidth,
        height: naturalHeight,
      })
    } catch (err) {
      forwardAIError(err, res, 'AI image edit failed.')
    }
  })

  app.post('/api/ai/agent/vision', async (req: Request, res: Response) => {
    try {
      const { image, stateSummary } = req.body as { image?: string; stateSummary?: string }
      const parsedImg = image ? parseDataUrl(image) : null
      if (!parsedImg) {
        res.status(400).json({ error: 'Canvas snapshot required.' })
        return
      }
      const ai = getAI()
      const response = await ai.models.generateContent({
        model: TEXT_MODEL,
        contents: {
          parts: [
            { inlineData: parsedImg },
            {
              text: `Critique this graphic design canvas screenshot concisely. Context: ${stateSummary || 'none'}. List concrete visual issues if any.`,
            },
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              findings: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    severity: { type: Type.STRING },
                    issue: { type: Type.STRING },
                    fix: { type: Type.STRING },
                  },
                  required: ['severity', 'issue'],
                },
              },
            },
            required: ['findings'],
          },
        },
      })
      const parsed = parseJsonSafe<{ findings?: Array<Record<string, unknown>> }>(response.text)
      res.json({ findings: parsed?.findings ?? [] })
    } catch (err) {
      forwardAIError(err, res, 'Visual critique failed.')
    }
  })

  app.post('/api/ai/agent', async (req: Request, res: Response) => {
    if (req.query.bridge) {
      res.json({ ok: true })
      return
    }
    try {
      const { message = '', design } = req.body as { message?: string; design?: unknown }
      const ai = getAI()
      const response = await ai.models.generateContent({
        model: TEXT_MODEL,
        contents: `User design assistant request: "${message}". Current design summary: ${JSON.stringify(design ?? {}).slice(0, 4000)}. Respond concisely with clear advice or next steps.`,
      })
      res.setHeader('Content-Type', 'text/event-stream')
      res.setHeader('Cache-Control', 'no-cache')
      const reply = (response.text ?? 'Ready to help with your design.').trim()
      const sendEvent = (obj: Record<string, unknown>) => {
        res.write(`data: ${JSON.stringify(obj)}\n\n`)
      }
      sendEvent({ type: 'start', runId: uid('run') })
      sendEvent({ type: 'done', summary: reply, verification: 'completed' })
      res.end()
    } catch (err) {
      forwardAIError(err, res, 'Assistant request failed.')
    }
  })

  // Stock media availability probes (graceful offline fallback when keys are absent)
  app.get('/api/stock-photo/available', (_req: Request, res: Response) => {
    res.json({ available: false, providers: [] })
  })
  app.get('/api/stock-video/available', (_req: Request, res: Response) => {
    res.json({ available: false, providers: [] })
  })
  app.get('/api/stock-sound/available', (_req: Request, res: Response) => {
    res.json({ available: false, providers: [] })
  })

  app.get('/api/plugins', (_req: Request, res: Response) => {
    res.json({ installs: [] })
  })
  app.get('/api/fonts/custom', (_req: Request, res: Response) => {
    res.json({ fonts: [] })
  })

  // Iconify search/fetch proxy for IconsApp online search
  app.get('/api/icons', async (req: Request, res: Response) => {
    try {
      const q = typeof req.query.q === 'string' ? req.query.q.trim() : ''
      const svgRef = typeof req.query.svg === 'string' ? req.query.svg.trim() : ''
      const color = typeof req.query.color === 'string' ? req.query.color.trim() : '#7047C6'

      if (q) {
        const url = `https://api.iconify.design/search?query=${encodeURIComponent(q)}&limit=40`
        const upstream = await fetch(url)
        if (!upstream.ok) {
          res.status(502).json({ icons: [] })
          return
        }
        const data = (await upstream.json()) as { icons?: string[] }
        res.json({ icons: data.icons ?? [] })
        return
      }

      if (svgRef && /^[a-z0-9-]+:[a-z0-9-]+$/i.test(svgRef)) {
        const [prefix, name] = svgRef.split(':')
        const url = `https://api.iconify.design/${prefix}/${name}.svg?color=${encodeURIComponent(color)}`
        const upstream = await fetch(url)
        if (!upstream.ok) {
          res.status(404).send('Not found')
          return
        }
        const svgText = await upstream.text()
        res.setHeader('Content-Type', 'image/svg+xml')
        res.send(svgText)
        return
      }

      res.status(400).json({ error: 'Missing q or svg query' })
    } catch {
      res.status(502).json({ icons: [] })
    }
  })

  // Google Fonts TTF fetch proxy for vector PDF export
  app.get('/api/fonts/ttf', async (req: Request, res: Response) => {
    try {
      const family = typeof req.query.family === 'string' ? req.query.family.trim() : ''
      const weight = typeof req.query.weight === 'string' ? req.query.weight.trim() : '400'
      if (!family || family.length > 80) {
        res.status(400).send('Invalid family')
        return
      }
      const cssUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${encodeURIComponent(weight)}`
      const cssRes = await fetch(cssUrl, {
        headers: { 'User-Agent': 'Mozilla/4.0 (compatible; MSIE 6.0; Windows NT 5.1)' },
      })
      if (!cssRes.ok) {
        res.status(404).send('Font not found')
        return
      }
      const cssText = await cssRes.text()
      const match = /url\((https:\/\/fonts\.gstatic\.com\/[^)]+\.ttf)\)/.exec(cssText)
      if (!match?.[1]) {
        res.status(404).send('TTF not found')
        return
      }
      const fontRes = await fetch(match[1])
      if (!fontRes.ok) {
        res.status(502).send('Failed to download TTF')
        return
      }
      const buf = Buffer.from(await fontRes.arrayBuffer())
      res.setHeader('Content-Type', 'font/ttf')
      res.send(buf)
    } catch {
      res.status(502).send('Font proxy unavailable')
    }
  })

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite')
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    })
    app.use(vite.middlewares)
  } else {
    const distDir = path.resolve(__dirname, 'dist')
    app.use(express.static(distDir))
    app.get('*', (_req: Request, res: Response) => {
      const idx = path.join(distDir, 'index.html')
      if (fs.existsSync(idx)) {
        res.sendFile(idx)
      } else {
        res.status(404).send('Not built')
      }
    })
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Hamro Design Studio server listening on http://0.0.0.0:${PORT}`)
  })
}

void startServer()
