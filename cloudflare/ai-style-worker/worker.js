/**
 * Cloudflare Workers AI proxy for Pincel Guia (img2img free tier).
 * Uses only trusted server-side style presets so anonymous clients cannot
 * supply arbitrary prompts, keeps daily Neuron usage low with 4-step FLUX.2
 * Klein models, and translates upstream failures into clear Portuguese messages.
 */

const MODELS = [
  '@cf/black-forest-labs/flux-2-klein-9b',
  '@cf/black-forest-labs/flux-2-klein-4b',
];

const PRESETS = {
  'cel-shading': {
    prompt:
      'Preserve the exact miniature character in input_image_0 with identical camera angle, framing, facial features, eyes, expression, pose, clothing folds, accessories and original color hues over a clean neutral dark studio background; repaint only the figure surface finish with matte hand-painted cel shading, crisp stepped two-tone highlight and shadow planes, smooth flat color zones and subtle delicate dark contour lines without heavy thick outlines',
    negative_prompt:
      'zoomed out, invented legs, changed pose, changed face, heavy thick black outlines, washed out pale colors, watermark, text',
  },
  grimdark: {
    prompt:
      'Preserve the exact miniature character in input_image_0 with identical camera angle, framing, facial features, pose, accessories and silhouette over a clean neutral dark studio background; repaint only the figure surface finish in dark grimdark oil-wash miniature painting, rich muted earthy pigments, weathered edges and deep atmospheric shadows',
    negative_prompt:
      'zoomed out, changed pose, changed face, bright neon, cartoon cel shading, watermark, text',
  },
  nmm: {
    prompt:
      'Preserve the exact miniature character in input_image_0 with identical camera angle, framing, facial features, pose, accessories and silhouette over a clean neutral dark studio background; repaint only the figure surface finish with Non-Metallic Metal NMM acrylic brushwork, vivid specular highlights, deep shadow transitions and crisp edge reflections',
    negative_prompt:
      'zoomed out, changed pose, grainy photo, flat uniform paint, blurry highlights, watermark, text',
  },
  osl: {
    prompt:
      'Preserve the exact miniature character in input_image_0 with identical camera angle, framing, facial features, pose, accessories and silhouette over a clean neutral dark studio background; repaint only the lighting on the figure with Object Source Lighting OSL, warm glowing orange rim light casting directional reflections across sculpted volumes against deep cool blue shadows',
    negative_prompt:
      'zoomed out, changed pose, flat even studio lighting, watermark, text',
  },
  slapchop: {
    prompt:
      'Preserve the exact miniature character in input_image_0 with identical camera angle, framing, facial features, pose, accessories and original color regions over a clean neutral dark studio background; repaint only the figure surface finish over zenithal grisaille slapchop drybrushed edges with vibrant translucent glazed contrast paints',
    negative_prompt:
      'zoomed out, changed pose, muddy low contrast, smooth blur, watermark, text',
  },
  'toy-pastel': {
    prompt:
      'Preserve the exact miniature character in input_image_0 with identical camera angle, framing, facial features, pose, accessories and silhouette over a clean neutral dark studio background; repaint only the figure surface finish as a smooth matte designer vinyl collectible with soft diffused lighting, clean color blocking and gentle harmonious pastel tones',
    negative_prompt:
      'zoomed out, changed pose, gritty dirt, dark mud, harsh thick ink lines, watermark, text',
  },
};

function corsHeaders(origin, allowed) {
  const ok =
    !origin ||
    allowed.some((item) => origin === item || origin.endsWith('.vercel.app')) ||
    origin.startsWith('http://localhost:') ||
    origin.startsWith('http://127.0.0.1:');
  return {
    'Access-Control-Allow-Origin': ok ? origin || '*' : allowed[0],
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

function base64ToBlob(b64) {
  const clean = b64.includes(',') ? b64.slice(b64.indexOf(',') + 1) : b64;
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const isPng = bytes[0] === 0x89 && bytes[1] === 0x50;
  return new Blob([bytes], { type: isPng ? 'image/png' : 'image/jpeg' });
}

/**
 * Fits output dimensions to FLUX.2 limits (512..640px) preserving aspect ratio
 * so each generation uses minimal daily free Neurons.
 */
function fitFluxDimensions(rawWidth, rawHeight) {
  const w = Number(rawWidth);
  const h = Number(rawHeight);
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) {
    return { width: 512, height: 512 };
  }
  const minEdge = Math.min(w, h);
  const maxEdge = Math.max(w, h);
  let scale = 1;
  if (minEdge < 512) scale = 512 / minEdge;
  if (maxEdge * scale > 640) scale = 640 / maxEdge;
  const snap = (val) => Math.min(640, Math.max(512, Math.round(val / 16) * 16));
  return {
    width: snap(w * scale),
    height: snap(h * scale),
  };
}

function mapFriendlyError(rawErrors) {
  const joined = rawErrors.join(' | ').toLowerCase();
  if (
    joined.includes('4006') ||
    joined.includes('allocation') ||
    joined.includes('10,000 neurons') ||
    joined.includes('quota')
  ) {
    return {
      status: 429,
      error:
        'A cota diária gratuita da IA na Cloudflare (10.000 Neurons) acabou por hoje — ela renova automaticamente às 21h (horário de Brasília). Use a prévia local ou copie o prompt pronto acima.',
    };
  }
  if (joined.includes('flagged') || joined.includes('3030')) {
    return {
      status: 422,
      error:
        'O filtro automático da Cloudflare bloqueou essa foto ou estilo (pode ocorrer em esculturas com muita pele exposta). Tente outro ângulo, outro estilo ou use a prévia local gratuita.',
    };
  }
  return {
    status: 503,
    error:
      'O servidor gratuito de IA da Cloudflare está temporariamente instável. Tente novamente em instantes ou use a prévia local gratuita.',
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowedOrigins = (env.ALLOWED_ORIGINS || 'https://pincel-guia.vercel.app')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const headers = corsHeaders(origin, allowedOrigins);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers });
    }
    if (request.method !== 'POST') {
      return Response.json(
        { error: 'Método não permitido. Use POST.' },
        { status: 405, headers },
      );
    }

    try {
      if (!env.AI || typeof env.AI.run !== 'function') {
        return Response.json(
          { error: 'Binding Workers AI (env.AI) não configurado no Worker.' },
          { status: 500, headers },
        );
      }

      const ip = encodeURIComponent(request.headers.get('CF-Connecting-IP') || 'anon');
      const hourBucket = Math.floor(Date.now() / 3_600_000);
      const hourlyCap = Number(env.HOURLY_LIMIT || 30);
      const reqUrl = new URL(request.url);
      const rateKey = new Request(`${reqUrl.origin}/__rate/${ip}/${hourBucket}`);
      let used = 0;
      try {
        const prev = await caches.default.match(rateKey);
        used = prev ? Number(await prev.text()) || 0 : 0;
        if (used >= hourlyCap) {
          return Response.json(
            {
              error:
                'Limite temporário de requisições atingido nesta hora. Aguarde alguns minutos ou use a prévia local gratuita.',
            },
            { status: 429, headers },
          );
        }
      } catch {
        // Cache API may be unavailable in some contexts; continue without blocking.
      }

      let body;
      try {
        body = await request.json();
      } catch {
        return Response.json(
          { error: 'Não foi possível ler os dados enviados para a IA.' },
          { status: 400, headers },
        );
      }

      const preset = PRESETS[body?.styleId];
      const imageBase64 = typeof body?.imageBase64 === 'string' ? body.imageBase64 : '';
      if (!preset || !imageBase64 || imageBase64.length > 2_000_000) {
        return Response.json(
          {
            error:
              'Estilo inválido ou imagem maior que o limite permitido para envio à IA.',
          },
          { status: 400, headers },
        );
      }

      const cleanNote =
        typeof body?.note === 'string'
          ? body.note.replace(/[^a-zA-Z0-9À-ÿ ,.-]/g, '').trim().slice(0, 80)
          : '';
      const prompt = cleanNote
        ? `${preset.prompt}, accent palette: ${cleanNote}`
        : preset.prompt;

      const blob = base64ToBlob(imageBase64);
      const { width, height } = fitFluxDimensions(body?.width, body?.height);

      const errors = [];
      let output;
      for (const modelId of MODELS) {
        try {
          const form = new FormData();
          form.append('prompt', prompt);
          form.append('input_image_0', blob, 'miniature.jpg');
          form.append('width', String(width));
          form.append('height', String(height));
          const formResponse = new Response(form);
          output = await env.AI.run(modelId, {
            multipart: {
              body: formResponse.body,
              contentType: formResponse.headers.get('content-type'),
            },
          });
          break;
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          errors.push(`${modelId}: ${msg}`);
        }
      }

      if (!output) {
        const mapped = mapFriendlyError(errors);
        return Response.json(
          { error: mapped.error },
          { status: mapped.status, headers },
        );
      }

      try {
        await caches.default.put(
          rateKey,
          new Response(String(used + 1), {
            headers: { 'Cache-Control': 'max-age=3600' },
          }),
        );
      } catch {
        // Ignore non-fatal cache write errors.
      }

      if (output && typeof output === 'object' && 'image' in output && typeof output.image === 'string') {
        return Response.json(
          { image: output.image },
          {
            headers: {
              ...headers,
              'Cache-Control': 'no-store',
            },
          },
        );
      }

      return new Response(output, {
        headers: {
          ...headers,
          'Content-Type': 'image/png',
          'Cache-Control': 'no-store',
        },
      });
    } catch {
      return Response.json(
        {
          error:
            'Erro interno ao processar a solicitação na Cloudflare. Use a prévia local gratuita ou tente novamente.',
        },
        { status: 500, headers },
      );
    }
  },
};
