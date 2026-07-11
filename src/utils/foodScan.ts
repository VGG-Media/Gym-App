// ─── KI-Foto-Erkennung für Mahlzeiten ────────────────────────────────────────
// Nutzt die Claude Vision API direkt aus dem Browser (BYOK: eigener API-Key,
// bleibt lokal auf dem Gerät). Structured Outputs garantieren valides JSON.

export interface ScannedFoodItem {
  name: string
  grams: number
  kcal: number
  protein: number
  carbs: number
  fat: number
}

export interface FoodScanResult {
  items: ScannedFoodItem[]
  confidence: 'low' | 'medium' | 'high'
  notes?: string
}

export const SCAN_MODELS = [
  { id: 'claude-opus-4-8', label: 'Opus 4.8 (Standard, beste Qualität)' },
  { id: 'claude-sonnet-5', label: 'Sonnet 5 (schnell & präzise)' },
  { id: 'claude-haiku-4-5', label: 'Haiku 4.5 (am günstigsten)' },
] as const

export const DEFAULT_SCAN_MODEL = 'claude-opus-4-8'

/** Bild clientseitig verkleinern: spart Tokens/Kosten und beschleunigt den Upload. */
export async function downscaleImage(file: File, maxDim = 1024): Promise<{ base64: string; dataUrl: string }> {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error('Bild konnte nicht geladen werden. Bitte JPG/PNG verwenden.'))
      el.src = url
    })
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight))
    const w = Math.max(1, Math.round(img.naturalWidth * scale))
    const h = Math.max(1, Math.round(img.naturalHeight * scale))
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas nicht verfügbar.')
    ctx.drawImage(img, 0, 0, w, h)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.82)
    return { base64: dataUrl.split(',')[1], dataUrl }
  } finally {
    URL.revokeObjectURL(url)
  }
}

const SCAN_SCHEMA = {
  type: 'object',
  properties: {
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Deutscher Name des Lebensmittels/Gerichts' },
          grams: { type: 'number', description: 'Geschätzte Portionsgröße in Gramm (bei Getränken: ml)' },
          kcal: { type: 'number', description: 'Kalorien der geschätzten Portion' },
          protein: { type: 'number', description: 'Protein in Gramm für die Portion' },
          carbs: { type: 'number', description: 'Kohlenhydrate in Gramm für die Portion' },
          fat: { type: 'number', description: 'Fett in Gramm für die Portion' },
        },
        required: ['name', 'grams', 'kcal', 'protein', 'carbs', 'fat'],
        additionalProperties: false,
      },
    },
    confidence: { type: 'string', enum: ['low', 'medium', 'high'] },
    notes: { type: 'string', description: 'Kurzer Hinweis, z. B. bei Unsicherheit oder wenn kein Essen erkennbar ist' },
  },
  required: ['items', 'confidence'],
  additionalProperties: false,
} as const

const PROMPT = `Analysiere dieses Foto einer Mahlzeit für ein Ernährungstagebuch.

Identifiziere jedes sichtbare Lebensmittel bzw. Gericht einzeln. Schätze für jedes:
- die Portionsgröße in Gramm (bei Getränken in ml), anhand von Tellergröße, Besteck und typischen Portionen
- Kalorien, Protein, Kohlenhydrate und Fett für GENAU DIESE geschätzte Portion (nicht pro 100 g)

Verwende deutsche, alltagsübliche Namen (z. B. "Hähnchenbrust", "Basmatireis", "Gurkensalat").
Fasse identische Komponenten zusammen, trenne aber unterschiedliche (z. B. Reis und Fleisch getrennt).
Setze confidence auf low/medium/high, je nachdem wie sicher die Erkennung und Portionsschätzung ist.
Wenn auf dem Bild kein Essen zu erkennen ist, gib eine leere items-Liste zurück und erkläre das kurz in notes.`

export class ScanError extends Error {
  constructor(message: string, public retryable = false) {
    super(message)
  }
}

/** Foto an die Claude API senden und erkannte Lebensmittel zurückgeben. */
export async function analyzeFoodPhoto(apiKey: string, model: string, imageBase64: string): Promise<FoodScanResult> {
  const { default: Anthropic } = await import('@anthropic-ai/sdk')
  const client = new Anthropic({
    apiKey,
    // BYOK-App ohne Backend: Der Key gehört dem Nutzer und bleibt auf dessen Gerät.
    dangerouslyAllowBrowser: true,
    maxRetries: 1,
  })

  // Haiku 4.5 unterstützt weder adaptive thinking noch output_config.effort.
  const isHaiku = model.includes('haiku')

  try {
    const response = await client.messages.create({
      model,
      max_tokens: 4000,
      ...(isHaiku ? {} : { thinking: { type: 'adaptive' as const }, output_config: { effort: 'low' as const, format: { type: 'json_schema' as const, schema: SCAN_SCHEMA } } }),
      ...(isHaiku ? { output_config: { format: { type: 'json_schema' as const, schema: SCAN_SCHEMA } } } : {}),
      messages: [
        {
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: imageBase64 } },
            { type: 'text', text: PROMPT },
          ],
        },
      ],
    })

    if (response.stop_reason === 'refusal') {
      throw new ScanError('Die Analyse wurde abgelehnt. Bitte versuche es mit einem anderen Foto.')
    }
    if (response.stop_reason === 'max_tokens') {
      throw new ScanError('Antwort unvollständig – bitte erneut versuchen.', true)
    }

    const text = response.content
      .filter((b): b is Extract<typeof b, { type: 'text' }> => b.type === 'text')
      .map((b) => b.text)
      .join('')
    const parsed = JSON.parse(text) as FoodScanResult

    // Werte defensiv säubern
    parsed.items = (parsed.items ?? [])
      .filter((i) => i && i.name)
      .map((i) => ({
        name: String(i.name).slice(0, 60),
        grams: Math.max(0, Math.round(Number(i.grams) || 0)),
        kcal: Math.max(0, Math.round(Number(i.kcal) || 0)),
        protein: Math.max(0, Math.round((Number(i.protein) || 0) * 10) / 10),
        carbs: Math.max(0, Math.round((Number(i.carbs) || 0) * 10) / 10),
        fat: Math.max(0, Math.round((Number(i.fat) || 0) * 10) / 10),
      }))
    return parsed
  } catch (err) {
    if (err instanceof ScanError) throw err
    const { default: Anthropic } = await import('@anthropic-ai/sdk')
    if (err instanceof Anthropic.AuthenticationError) {
      throw new ScanError('API-Schlüssel ungültig. Prüfe ihn in den Einstellungen (Mehr → KI-Foto-Erkennung).')
    }
    if (err instanceof Anthropic.RateLimitError) {
      throw new ScanError('Rate-Limit erreicht – bitte kurz warten und erneut versuchen.', true)
    }
    if (err instanceof Anthropic.APIConnectionError) {
      throw new ScanError('Keine Verbindung zur API. Prüfe deine Internetverbindung.', true)
    }
    if (err instanceof Anthropic.APIError) {
      throw new ScanError(`API-Fehler (${err.status ?? '?'}): ${err.message}`, true)
    }
    if (err instanceof SyntaxError) {
      throw new ScanError('Antwort konnte nicht gelesen werden – bitte erneut versuchen.', true)
    }
    throw new ScanError(err instanceof Error ? err.message : 'Unbekannter Fehler bei der Analyse.')
  }
}
