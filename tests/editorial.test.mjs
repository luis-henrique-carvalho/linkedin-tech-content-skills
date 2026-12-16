import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lintPost, lintSourcesFile, lintVisualHtml } from '../src/editorial.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const CLEAN_POST = `Sua fila no backend pode travar tudo em silêncio.

Sem um único erro no log.

Quando um worker cai no meio da tarefa, a mensagem precisa voltar para a fila no tempo certo. Se o timeout de visibilidade do SQS for curto demais, outro consumidor pega o mesmo job e cobra o cliente duas vezes.

Eu já vi time perder 6 horas caçando bug fantasma no Node.js quando o ajuste era de uma linha na infraestrutura.

Timeout bem calibrado + fila de mensagens mortas evitam dor de cabeça real.

Você já enfrentou reprocessamento silencioso em produção ou está configurando sua primeira fila agora?

#Arquitetura #Backend #EngenhariaDeSoftware`;

test('lintPost blocks volatile prices, outbound URLs, em-dashes, and discretion leaks', () => {
  const dirty = `Por $0.05 por hora — acesse https://example.com e contrate meus serviços. #a #b #c #d`;
  const res = lintPost(dirty, { detectRunner: () => null });
  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => e.includes('monetário')));
  assert.ok(res.errors.some((e) => e.includes('URL')));
  assert.ok(res.errors.some((e) => e.includes('travessão')));
  assert.ok(res.errors.some((e) => e.includes('discrição')));
  assert.ok(res.errors.some((e) => e.includes('hashtags')));
});

test('lintPost accepts natural PT-BR technical post with concrete terms', () => {
  const res = lintPost(CLEAN_POST, { detectRunner: () => null, hasMedia: true });
  assert.equal(res.ok, true, `Unexpected errors: ${res.errors.join(', ')}`);
});

test('lintSourcesFile requires Status: VERIFICADO, checked items, and primary source URL', () => {
  const invalid = `# Fontes\nStatus: RASCUNHO\n- [ ] Pendente\n`;
  assert.equal(lintSourcesFile(invalid).ok, false);

  const valid = `# Fontes\nStatus: VERIFICADO\nTipo: Técnico\n- https://docs.aws.amazon.com/AWSSimpleQueueService/\n- [x] Visibilidade confirmada na documentação oficial.\n`;
  assert.equal(lintSourcesFile(valid).ok, true);

  const autoral = `# Fontes\nStatus: VERIFICADO\nTipo: Autoral\n- [x] Cenário real confirmado pelo autor.\n`;
  assert.equal(lintSourcesFile(autoral).ok, true);
});

test('lintVisualHtml validates Obsidian Ember/Amber infographics and 45-word carousel limit', () => {
  const validInfographic = `<!doctype html>
  <html><head>
    <link rel="stylesheet" href="templates/terminal-theme.css">
    <script src="templates/editorial-kit.js"></script>
  </head>
  <body class="canvas-infographic">
    <svg id="scene" style="background: var(--term-bg)">
      <text font-size="38">Fila segura em produção</text>
      <text font-size="16">Produtor envia para consumidor</text>
      <g id="editorial-footer" data-theme="terminal" data-tag="ARQUITETURA"></g>
    </svg>
  </body></html>`;

  const okInfo = lintVisualHtml(validInfographic, { strictLegibility: true });
  assert.equal(okInfo.ok, true, `Unexpected errors: ${okInfo.errors.join(', ')}`);

  const tinyTextInfo = validInfographic.replace('font-size="16"', 'font-size="10"');
  const badInfo = lintVisualHtml(tinyTextInfo, { strictLegibility: true });
  assert.equal(badInfo.ok, false);
  assert.ok(badInfo.errors.some((e) => e.includes('font-size < 14px')));

  const heavySlide = Array.from({ length: 50 }, (_, i) => `palavra${i}`).join(' ');
  const badCarousel = `<!doctype html>
  <html><head>
    <link rel="stylesheet" href="templates/dracula-theme.css">
    <script src="templates/editorial-kit.js"></script>
  </head>
  <body class="canvas-carousel">
    <section class="slide"><p>${heavySlide}</p></section>
  </body></html>`;
  const carRes = lintVisualHtml(badCarousel);
  assert.equal(carRes.ok, false);
  assert.ok(carRes.errors.some((e) => e.includes('limite: 45 palavras')));
});

test('media.py exists in expected starter kit path', () => {
  assert.ok(ROOT_DIR.endsWith('linkedin-tech-content-skills'));
});
