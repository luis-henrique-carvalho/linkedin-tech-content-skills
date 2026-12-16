/**
 * Editorial Gate & Repo Adapter Deep Module.
 * Bridges external li-* conventions with local repo docs (perfil/, publicados/, AGENTS.md)
 * and enforces PT-BR anti-slop, anti-volatile-price, discretion, and visual chrome invariants.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const DEFAULT_DETECT_CANDIDATES = [
  path.join(os.homedir(), '.gemini', 'config', 'skills', 'li-human', 'detect.py'),
  path.join(os.homedir(), '.agents', 'skills', 'li-human', 'detect.py'),
  path.join(os.homedir(), '.claude', 'skills', 'li-human', 'detect.py'),
];

const MONETARY_RE = /(?:^|[\s(>])(?:R\$\s*\d|\$\s*\d|\$\/\w+|\$\d)/m;
const URL_RE = /https?:\/\/\S+|lnkd\.in\/\S+/i;
const IPV4_CIDR_RE = /(?:^|[\s(>])(?:\d{1,3}\.){3}\d{1,3}(?:\/\d{1,2})?(?=$|[\s).,;!?])/m;
const BARE_DOMAIN_RE =
  /(?:^|[\s(>])[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com(?:\.br)?|org(?:\.br)?|net|edu|gov|io|ai|dev|app|tech|cloud|me|co|ly|gg)\b(?:\/\S*)?/i;
const HASHTAG_RE = /(?:^|\s)(#[\p{L}\d_]+)/gu;
const DISCRETION_RE = /\b(open to work|buscando (?:emprego|recoloca[çc][aã]o|vagas)|dispon[ií]vel para (?:freelas?|projetos)|aceito freelas?|contrate meus servi[çc]os)\b/i;

const ROBOTIC_PT_PATTERNS = [
  {
    id: 'enumeracao_robotica',
    re: /\bPrimeiro\b[\s\S]{0,160}\bSegundo\b[\s\S]{0,160}\bTerceiro\b/i,
  },
  {
    id: 'contraste_robotico_ia',
    re: /Não é só [^.,\n]+,\s*é [^.,\n]+/i,
  },
  {
    id: 'cliche_abertura_ia',
    re: /\b(No mundo acelerado de hoje|Chegou a hora de revolucionar|Em um cen[aá]rio cada vez mais)\b/i,
  },
];

const PT_VOICE_MARKERS_RE = /\b(eu|meu|minha|meus|minhas|voc[eê]|teu|tua|seu|sua|nosso|nossa|a gente|d[aá]|t[aá]|pra|pro|comigo|contigo|n[aã]o|j[aá])\b/gi;

function resolveDetectPy(explicitPath) {
  if (explicitPath && fs.existsSync(explicitPath)) return explicitPath;
  return DEFAULT_DETECT_CANDIDATES.find((p) => fs.existsSync(p)) || null;
}

/**
 * Run li-human/detect.py --json on post text and return parsed numeric scores.
 */
export function runDetectPy(text, detectPath = null) {
  const script = resolveDetectPy(detectPath);
  if (!script) return null;

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'editorial-detect-'));
  const draftFile = path.join(tmpDir, 'draft.txt');
  try {
    fs.writeFileSync(draftFile, text, 'utf8');
    const res = spawnSync('python3', [script, draftFile, '--json'], {
      encoding: 'utf8',
      timeout: 15_000,
    });
    const raw = (res.stdout || '').trim();
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function stripTags(html) {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function countWords(text) {
  const clean = text.trim();
  if (!clean) return 0;
  return clean.split(/\s+/).filter(Boolean).length;
}

/**
 * Load editorial context (profile voice rules, canonical signature, recent log entries)
 * from the repository's markdown docs as an adapter for skills and gates.
 */
export function loadEditorialContext(rootDir) {
  const perfilPath = path.join(rootDir, 'perfil', 'README.md');
  const logPath = path.join(rootDir, 'publicados', 'log.md');
  const agentsPath = path.join(rootDir, 'AGENTS.md');

  const perfilText = fs.existsSync(perfilPath) ? fs.readFileSync(perfilPath, 'utf8') : '';
  const logText = fs.existsSync(logPath) ? fs.readFileSync(logPath, 'utf8') : '';
  const agentsText = fs.existsSync(agentsPath) ? fs.readFileSync(agentsPath, 'utf8') : '';

  const sigMatch = perfilText.match(/Assinatura padrão[^`]*`([^`]+)`/);
  const urlMatches = [...perfilText.matchAll(/https:\/\/www\.linkedin\.com\/in\/[^\s)`]+/g)].map(
    (m) => m[0],
  );
  const uniqueUrls = [...new Set(urlMatches)];

  const recentHooks = [];
  for (const line of logText.split(/\r?\n/)) {
    if (!line.startsWith('|')) continue;
    const cols = line.split('|').map((c) => c.trim());
    if (cols.length >= 6 && /^\d{4}-\d{2}-\d{2}/.test(cols[1])) {
      recentHooks.push({ date: cols[1], format: cols[2], hook: cols[3], pillar: cols[4] });
    }
  }

  return {
    canonicalSignature:
      sigMatch?.[1] || 'Seu Nome • Engenharia de Software',
    profileUrlConflict: uniqueUrls.length > 1 ? uniqueUrls : [],
    discretionRequired: /Regra de discrição profissional/i.test(perfilText + agentsText),
    recentHooks,
  };
}

function computeLocalBurstinessAndSpecificity(text) {
  const sentences = (text.match(/[^.!?\n]+[.!?]*/g) || [])
    .map((s) => s.trim())
    .filter((s) => countWords(s) > 2);
  const lens = sentences.map(countWords);
  let cv = 0;
  let burstiness = 50;
  if (lens.length >= 4) {
    const mean = lens.reduce((a, b) => a + b, 0) / lens.length;
    const variance = lens.reduce((a, n) => a + (n - mean) ** 2, 0) / lens.length;
    cv = mean ? Math.sqrt(variance) / mean : 0;
    burstiness = Math.max(0, Math.min(100, ((cv - 0.22) / (0.7 - 0.22)) * 100));
  }

  const words = text.match(/[A-Za-zÀ-ÿ']+/g) || [];
  const numbers = (text.match(/\b\d[\d,.]*%?\b/g) || []).length;
  const proper = new Set(text.match(/(?<![.!?]\s)(?<!^)\b[A-Z][a-zA-Z0-9]{2,}\b/gm) || []).size;
  const hits = numbers + proper;
  const density = words.length ? (hits * 100) / words.length : 0;
  const specificity = Math.max(0, Math.min(100, ((density - 0.5) / (6.0 - 0.5)) * 100));

  return { cv: Number(cv.toFixed(2)), burstiness: Number(burstiness.toFixed(1)), specificity: Number(specificity.toFixed(1)) };
}

/**
 * Validate a LinkedIn post markdown draft against all AGENTS.md + PT-BR editorial invariants.
 */
export function lintPost(text, options = {}) {
  const {
    hasMedia = true,
    allowVolatilePrices = false,
    detectRunner = runDetectPy,
    detectPath = null,
    isPublished = false,
  } = options;

  const clean = String(text || '').trim();
  const errors = [];
  const warnings = [];

  if (!clean) {
    return { ok: false, errors: ['Post vazio'], warnings: [], stats: {} };
  }

  const lines = clean.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const hook = lines[0] || '';
  const bodyWithoutTags = clean.replace(/(?:^|\n)#[^\n]+$/u, '').trim();
  const wordCount = countWords(bodyWithoutTags);
  const hashtags = [...clean.matchAll(HASHTAG_RE)].map((m) => m[1]);

  if (!allowVolatilePrices && MONETARY_RE.test(clean)) {
    errors.push('Contém valor monetário volátil ($ ou R$); substitua por critério relativo.');
  }
  if (URL_RE.test(clean)) {
    errors.push('Contém URL externa no corpo do post; mova referências para o primeiro comentário.');
  }
  if (IPV4_CIDR_RE.test(clean)) {
    errors.push(
      'Contém IP/CIDR (ex: 0.0.0.0/0) que o LinkedIn converte em link externo e suprime distribuição; descreva por nome (ex: "rota padrão").',
    );
  }
  if (BARE_DOMAIN_RE.test(clean)) {
    errors.push('Contém domínio sem protocolo (ex: site.com) que o LinkedIn transforma em link externo.');
  }
  if (hashtags.length > 3) {
    errors.push(`Excesso de hashtags (${hashtags.length}/3 máx.).`);
  }
  if (clean.includes('—')) {
    errors.push('Contém travessão (—); FINGERPRINT precisa ficar em 100.');
  }
  if (/[\u200B-\u200D\uFEFF\u00AD]/.test(clean)) {
    errors.push('Contém caractere Unicode invisível.');
  }
  if (DISCRETION_RE.test(clean)) {
    errors.push('Viola regra de discrição profissional (sinal de busca de emprego/freelance).');
  }
  if (hook.length > 140) {
    warnings.push(`Gancho inicial tem ${hook.length} chars (corte mobile ~140 chars).`);
  }

  for (const pat of ROBOTIC_PT_PATTERNS) {
    if (pat.re.test(clean)) {
      errors.push(`Padrão robótico PT-BR detectado (${pat.id}).`);
    }
  }

  const ptVoiceHits = (clean.match(PT_VOICE_MARKERS_RE) || []).length;
  if (wordCount >= 25 && ptVoiceHits === 0) {
    warnings.push('Zero marcadores naturais de voz PT-BR (eu/você/a gente).');
  }

  const detect = detectRunner(clean, detectPath);
  const fallback = computeLocalBurstinessAndSpecificity(clean);
  const checks = detect?.checks || {};

  const burstScore = checks.BURSTINESS?.score ?? fallback.burstiness;
  const burstDetail = checks.BURSTINESS?.detail || '';
  const cvMatch = burstDetail.match(/variation\s+([\d.]+)/);
  const burstCv = cvMatch ? Number(cvMatch[1]) : fallback.cv;
  const specScore = checks.SPECIFICITY?.score ?? fallback.specificity;
  const slopScore = checks['SLOP DENSITY']?.score ?? 100;
  const fpScore = checks.FINGERPRINT?.score ?? (clean.includes('—') ? 0 : 100);
  const voiceDetail = checks.VOICE?.detail || '';
  const tellsMatch = voiceDetail.match(/(\d+)\s+structural tell/);
  const structuralTells = tellsMatch ? Number(tellsMatch[1]) : 0;

  if (slopScore < 100) errors.push(`SLOP DENSITY abaixo de 100 (${slopScore}).`);
  if (fpScore < 100) errors.push(`FINGERPRINT abaixo de 100 (${fpScore}).`);
  if (structuralTells > 0) errors.push(`${structuralTells} structural tell(s) detectado(s).`);

  const targetBucket = isPublished ? warnings : errors;
  if (burstCv < 0.45 && burstScore < 60) {
    targetBucket.push(`BURSTINESS baixo (cv ${burstCv.toFixed(2)}, score ${burstScore}; mínimo 0.45).`);
  } else if (burstCv < 0.55 && burstScore < 70) {
    warnings.push(`BURSTINESS moderado (cv ${burstCv.toFixed(2)}, score ${burstScore}; alvo >= 0.55).`);
  }
  if (specScore < 40) {
    targetBucket.push(`SPECIFICITY abaixo de 40 (${specScore}).`);
  } else if (specScore < 60) {
    warnings.push(`SPECIFICITY moderado (${specScore}; alvo >= 60 com exemplos reais).`);
  }
  const numberedTopics = (clean.match(/^\s*\d+\.\s+/gm) || []).length;
  const maxMediaWords = numberedTopics >= 3 ? 250 : 140;
  if (hasMedia && wordCount > maxMediaWords) {
    targetBucket.push(
      `Copy longa para post com mídia (${wordCount} palavras; limite ${maxMediaWords} palavras).`,
    );
  }

  const bodySentences = bodyWithoutTags
    .split(/[.!?\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const overloadedSentence = bodySentences.find(
    (s) => countWords(s) > 32 || (s.match(/;/g) || []).length >= 2,
  );
  if (overloadedSentence) {
    warnings.push(
      `Frase longa ou sobrecarregada (${countWords(overloadedSentence)} palavras); quebre em frases curtas ou bullets para leitura mobile.`,
    );
  }

  if (wordCount < 140) {
    const ignoredAcronyms = new Set(['IA', 'TI', 'PT', 'BR', 'UI', 'UX', 'OK', 'EM', 'DE']);
    const jargonMatches =
      bodyWithoutTags.match(/\b(?:[A-Z]{2,}(?:-[A-Z0-9]+)*|[a-z]{3,}\/[a-z]{3,})\b/g) || [];
    const distinctJargon = new Set(jargonMatches.filter((t) => !ignoredAcronyms.has(t)));
    if (distinctJargon.size > 6) {
      warnings.push(
        `Alta densidade de siglas/jargão em legenda curta (${distinctJargon.size} termos em ${wordCount} palavras); traduza ou mova detalhes para os comentários.`,
      );
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    stats: {
      chars: clean.length,
      words: wordCount,
      hookChars: hook.length,
      hashtags: hashtags.length,
      burstinessCv: burstCv,
      burstinessScore: burstScore,
      specificityScore: specScore,
      slopScore,
      fingerprintScore: fpScore,
      structuralTells,
      ptVoiceHits,
    },
  };
}

/**
 * Validate an HTML infographic or carousel against Dracula Editorial chrome,
 * mobile legibility, and anti-price rules.
 */
export function lintVisualHtml(htmlText, options = {}) {
  const { isPublished = false, strictLegibility = false } = options;
  const html = String(htmlText || '');
  const errors = [];
  const warnings = [];

  const isCarousel = /<section\b[^>]*class=["'][^"']*\bslide\b/i.test(html);
  const visibleOnly = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ');
  const visibleText = stripTags(visibleOnly);
  const visibleWords = countWords(visibleText);

  if (MONETARY_RE.test(visibleText)) {
    errors.push('Visual contém valor monetário volátil ($ ou R$).');
  }
  const hasThemeCss = html.includes('terminal-theme.css') || html.includes('dracula-theme.css');
  if (!hasThemeCss) {
    errors.push('HTML não referencia templates/terminal-theme.css (ou dracula-theme.css legado).');
  }
  if (!html.includes('editorial-kit.js')) {
    errors.push('HTML não referencia templates/editorial-kit.js.');
  }
  if (html.includes('packet-engine.js')) {
    errors.push('HTML ainda referencia packet-engine.js legado em vez de editorial-kit.js.');
  }
  if (!html.includes('var(--term-') && !html.includes('var(--dracula-')) {
    warnings.push('HTML não consome variáveis CSS var(--term-*) ou var(--dracula-*) do tema.');
  }
  if (/#282a36|#21222c/i.test(html) && !isCarousel) {
    warnings.push('Usa cores antigas (#282a36/#21222c) fora da paleta Dracula Editorial.');
  }
  if (/function\s+alignHeaderBadge\s*\(/.test(html)) {
    errors.push('Duplica alignHeaderBadge() inline em vez de usar data-badge-after do editorial-kit.js.');
  }

  let minFontSize = null;
  let smallTextCount = 0;

  if (isCarousel) {
    const slides = [...html.matchAll(/<section\b[^>]*class=["'][^"']*\bslide\b[^>]*>([\s\S]*?)<\/section>/gi)];
    if (slides.length < 8 || slides.length > 12) {
      warnings.push(`Carrossel tem ${slides.length} slides (alvo: 8-12 slides).`);
    }
    const targetBucket = isPublished ? warnings : errors;
    slides.forEach((m, idx) => {
      const inner = m[1]
        .replace(/<div\b[^>]*class=["'][^"']*topbar[^"']*["'][^>]*>[\s\S]*?<\/div>/gi, ' ')
        .replace(/<div\b[^>]*class=["'][^"']*footer[^"']*["'][^>]*>[\s\S]*?<\/div>/gi, ' ');
      const words = countWords(stripTags(inner));
      if (words > 45) {
        targetBucket.push(`Slide ${idx + 1} tem ${words} palavras (limite: 45 palavras).`);
      }
    });
  } else {
    if (!html.includes('id="editorial-footer"') && !html.includes("id='editorial-footer'")) {
      errors.push('Infográfico SVG sem <g id="editorial-footer"> do editorial-kit.js.');
    }

    const fontSizes = [];
    for (const m of visibleOnly.matchAll(/<text\b([^>]*)>/gi)) {
      const attrs = m[1];
      const sizeMatch =
        attrs.match(/font-size\s*=\s*["']?([\d.]+)/i) ||
        attrs.match(/font-size\s*:\s*([\d.]+)/i);
      if (sizeMatch) {
        const size = Number(sizeMatch[1]);
        if (Number.isFinite(size)) fontSizes.push(size);
      }
    }
    if (fontSizes.length > 0) {
      minFontSize = Math.min(...fontSizes);
      smallTextCount = fontSizes.filter((s) => s < 14).length;
    }

    const legibilityBucket = strictLegibility && !isPublished ? errors : warnings;
    if (smallTextCount > 0) {
      legibilityBucket.push(
        `Legibilidade mobile: ${smallTextCount} texto(s) com font-size < 14px (mín. ${minFontSize}px); use >= 14px em tags e >= 15.5px nos rótulos.`,
      );
    }
    if (visibleWords > 120) {
      legibilityBucket.push(
        `Densidade visual alta (${visibleWords} tokens no SVG; máximo 120 para leitura mobile sem zoom).`,
      );
    } else if (visibleWords > 95) {
      warnings.push(
        `Densidade visual moderada (${visibleWords} tokens no SVG; alvo recomendado <= 95).`,
      );
    }

    const svgWithoutFooter = visibleOnly.replace(
      /<g\b[^>]*id=["']editorial-footer["'][^>]*>[\s\S]*?<\/g>/gi,
      ' ',
    );
    let longLineWords = 0;
    for (const tm of svgWithoutFooter.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/gi)) {
      const innerWords = countWords(stripTags(tm[1]));
      if (innerWords > 10 && innerWords > longLineWords) {
        longLineWords = innerWords;
      }
    }
    if (longLineWords > 0) {
      warnings.push(
        `Texto longo em linha única no SVG (${longLineWords} palavras; máximo recomendado 10 palavras por <text>).`,
      );
    }

    const svgPlainText = stripTags(svgWithoutFooter);
    if (
      /\b(?:tools|resources|prompts)\/[a-z_]+\b|\b[a-z0-9-]+\.arch\b|\bJSON-RPC\s*\d(?:\.\d)?\b/i.test(
        svgPlainText,
      )
    ) {
      warnings.push(
        'Detalhe de wire-format/RPC ou filename .arch no SVG; prefira rótulos diretos em português claro.',
      );
    }
  }

  return {
    ok: errors.length === 0,
    kind: isCarousel ? 'carousel' : 'infographic',
    errors,
    warnings,
    stats: {
      visibleWords,
      minFontSize,
      smallTextCount,
    },
  };
}

/**
 * Validate a draft's fontes.md file ensuring primary sources (official docs / references)
 * and 1-to-1 fact-check completion before any publication.
 */
export function lintSourcesFile(text) {
  const raw = String(text || '').trim();
  const errors = [];
  if (!raw) {
    return { ok: false, errors: ['fontes.md vazio'] };
  }

  if (!/^Status:\s*VERIFICADO\b/im.test(raw)) {
    errors.push('fontes.md sem "Status: VERIFICADO".');
  }
  if (/^\s*-\s*\[\s\]/m.test(raw)) {
    errors.push('fontes.md ainda possui itens de fact-check pendentes (- [ ]).');
  }
  if (!/^\s*-\s*\[x\]/im.test(raw)) {
    errors.push('fontes.md sem nenhum item de fact-check confirmado (- [x]).');
  }

  const isAutoral = /^Tipo:\s*Autoral\b/im.test(raw);
  const hasPrimarySource =
    /https?:\/\/\S+/i.test(raw) ||
    /referencias\/[^\s)]+\.md/i.test(raw);

  if (!isAutoral && !hasPrimarySource) {
    errors.push(
      'fontes.md técnico sem URL oficial primária ou nota verificada em referencias/.',
    );
  }

  return {
    ok: errors.length === 0,
    kind: 'sources',
    errors,
  };
}
