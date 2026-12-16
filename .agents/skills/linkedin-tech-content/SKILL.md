---
name: linkedin-tech-content
description: >-
  Run the end-to-end technical LinkedIn content pipeline for animated GIFs (800x1000)
  and slide carousels (1080x1350): direct primary-source research (no NotebookLM),
  Active Learning checkpoints, Blueprint approval gates, companion li-*/visual skills,
  and mobile-first quality gates. Use when creating a technical LinkedIn post, GIF, or
  carousel; setting up this pipeline from zero; or teaching both the technical topic
  and the editorial/visual method.
---

# LinkedIn Technical Content Pipeline

Workflow completo para criar conteúdo técnico de LinkedIn (GIF animado `800×1000` ou Carrossel PDF `1080×1350`) com rigor de fontes primárias, **Aprendizado Ativo** e **Gate** de qualidade mobile-first.

## Conceitos-guia (use sempre este vocabulário)

- **Bastidores vs. Vitrine**: rigor factual validado em fontes primárias fica em `referencias/` e `fontes.md` (Bastidores); o post e o visual entregam apenas o recorte didático digerível em 3 segundos (Vitrine).
- **Blueprint**: plano prévio de tese, corte, fontes, ganchos e proposta visual que precisa de aprovação explícita antes de gerar HTML, mídia ou texto final.
- **Checkpoint**: pausa ativa onde o usuário explica o mecanismo com as próprias palavras ou traz um caso real para dominar o assunto antes de publicar.
- **Porquê Editorial**: nota curta (1–2 frases) em cada decisão-chave (gancho, corte de jargão, escolha de layout, humanização) explicando o raciocínio para o usuário desenvolver critério próprio.
- **Gate**: verificação binária (passa ou bloqueia) antes de avançar de etapa ou entregar a peça.
- **Teste dos 3s**: inspeção visual no preview mobile `390px` sem zoom para confirmar leitura, contraste e compreensão imediata.

## Referências divulgadas sob demanda

Carregue cada arquivo somente quando o estágio ou ramificação exigir:

- **Ambiente novo, dependência ausente ou validação inicial de setup** → leia [`references/setup.md`](references/setup.md).
- **Estágios 1 e 2 (pesquisa sem NotebookLM, `referencias/`, `fontes.md`, Aprendizado Ativo, Blueprint e modelos de copy A–E)** → leia [`references/research-and-blueprint.md`](references/research-and-blueprint.md).
- **Estágios 3 e 4 (produção de GIF `800×1000` ou Carrossel `1080×1350`, renderização, Gate final e fechamento)** → leia [`references/visual-production.md`](references/visual-production.md).

## Mapa de skills do ecossistema

Acione cada skill complementar no momento exato da sua responsabilidade (sem duplicar suas regras aqui):

| Etapa / Necessidade | Skill(s) | Quando acionar |
| :--- | :--- | :--- |
| Pauta e calendário semanal | `li-plan` | Usuário ainda não escolheu o tema ou quer organizar a semana |
| Reaproveitar conteúdo longo | `li-repurpose` | Entrada é vídeo, artigo, documentação extensa ou talk para fatiar |
| Ganchos, estrutura e formato | `li-post` | Estágio 2 (3 opções de gancho) e Estágio 3 (rascunho da legenda) |
| Anti-slop e naturalidade | `li-human` | Obrigatório antes de mostrar a legenda final (`humanize.py` + `detect.py`) |
| GIF animado `800×1000` | `linkedin-terminal-gif` + `diagram-design` | Estágio 3 quando o formato aprovado for GIF (Obsidian Ember/Amber + geometria ortogonal + `verify_geometry.py`) |
| Carrossel/Slides `1080×1350` | `li-carousel` + `frontend-design` | Estágio 3 quando o formato aprovado for Carrossel (8–12 slides, 1 ideia/slide, variação visual real) |
| Comentários e respostas pós-post | `li-reply`, `li-comment` | Após publicação, para responder dúvidas técnicas ou engajar no feed |
| Auditoria de performance | `li-audit` | Revisão periódica de métricas do que funcionou ou falhou |

---

## Fluxo obrigatório (5 estágios com trava)

Execute os estágios em ordem. Conclua os Estágios 1 e 2 e aguarde aprovação explícita do Blueprint antes de gerar HTML, baixar ícones, renderizar mídia ou escrever a legenda final.

### Estágio 0 — Checagem de ambiente (somente na primeira execução ou erro de runtime)

Se o repositório ainda não estiver configurado ou algum comando falhar (`node`, `uv`, `playwright`, `ffmpeg`), abra [`references/setup.md`](references/setup.md), configure os pré-requisitos e rode os comandos de verificação.

**Critério de conclusão:** `node`, `uv`, Playwright (Chromium) e `ffmpeg` respondem, e a estrutura base (`templates/`, `assets/icons/`, `referencias/`, `rascunhos/`) existe.

### Estágio 1 — Pesquisa em fontes primárias e fact-check (sem NotebookLM)

Leia [`references/research-and-blueprint.md`](references/research-and-blueprint.md) (seções 1 e 2).

1. Localize e leia **fontes primárias vigentes** (documentação oficial do fornecedor, RFCs, especificações técnicas ou release notes) usando busca web e leitura direta das páginas oficiais. Nunca redija afirmações técnicas apoiado apenas em memória.
2. Para posts autorais (experiência prática, incidente real ou opinião), colete fatos, contexto e métricas reais diretamente com o usuário em perguntas curtas, sem inventar números.
3. Faça fact-check ponto a ponto de limites, nomes de recursos, comportamentos e trade-offs, substituindo preços (`$`/`R$`) e números voláteis por critérios relativos e duráveis.
4. Salve os Bastidores em `referencias/<tema>.md` (síntese + URLs oficiais) e crie `rascunhos/<pasta>/<slug>/fontes.md` com `Status: VERIFICADO`, URLs oficiais e checklist `- [x]` completo.

**Critério de conclusão:** `referencias/<tema>.md` e `fontes.md` existem com fontes oficiais, zero preços/dados voláteis, todas as afirmações `- [x]` e `node src/cli.mjs lint <caminho>/fontes.md` retorna `ok: true`.

### Estágio 2 — Aprendizado Ativo + Blueprint (Trava obrigatória)

Leia [`references/research-and-blueprint.md`](references/research-and-blueprint.md) (seções 3, 4 e 5) e consulte `li-post` para os ganchos.

Apresente ao usuário, numa única entrega estruturada:

1. **Mini-aula "Por baixo do capô" (Aprendizado do tema):**
   - Mecanismo real em linguagem direta + 1 analogia cotidiana concreta + 2–3 armadilhas comuns de produção.
   - **Checkpoint:** 1–2 perguntas curtas convidando o usuário a resumir a ideia central com as próprias palavras ou conectar a um caso real que já viveu (garantindo propriedade para responder comentários técnicos).
2. **Blueprint com Filtro de Simplicidade & Corte:**
   - **Tese e ângulo** abrindo pela dor concreta antes do nome técnico.
   - **Sem pré-requisito oculto**, **teto de conceitos** e **Cortado da Vitrine** (o que ficou nos Bastidores).
   - **Rastreabilidade das fontes** (URLs primárias + nuances encontradas).
   - **Estrutura da copy:** modelo escolhido (`A`–`E`), **3 opções de gancho** e esqueleto dos tópicos, cada um acompanhado de 1 frase de **Porquê Editorial**.
   - **Proposta visual única:** escolha justificada entre **GIF `800×1000`** (definindo família `T1/T2/T3/T7/T8/T9/T10`, textos curtos e ícones necessários) ou **Carrossel `1080×1350`** (arco slide a slide de 8–12 telas e variação visual planejada), com 1 frase de **Porquê Editorial**.

**TRAVA DE EXECUÇÃO:** Pare aqui. Aguarde a resposta do usuário ao **Checkpoint** e a aprovação explícita (ou ajustes) do **Blueprint** antes de iniciar o Estágio 3.

**Critério de conclusão:** Usuário validou o entendimento técnico (ou adicionou contexto prático) e aprovou o Blueprint, o formato visual e a direção de gancho/copy.

### Estágio 3 — Produção da mídia e da copy (com ensino do método)

Leia [`references/visual-production.md`](references/visual-production.md) e acione a trilha correspondente ao formato aprovado:

- **Se GIF animado (`800×1000`):** siga `linkedin-terminal-gif` + `diagram-design`. Baixe os ícones necessários (`node src/cli.mjs icons <nomes>`), construa o HTML/SVG em Obsidian Ember/Amber com `templates/terminal-theme.css` + `templates/editorial-kit.js` e animação determinística `window.renderAt(t)` (`25 fps × 4.8s`), rode `verify_geometry.py` até `0 finding(s)` e renderize via `node src/cli.mjs render <html_path>`.
- **Se Carrossel/Slides (`1080×1350`):** siga `li-carousel` + `frontend-design`. Construa 8–12 `<section class="slide">` com `templates/dracula-theme.css` (ou design system do projeto) + `templates/editorial-kit.js`, 1 ideia por slide (`<= 45` palavras), variação real de composição entre slides e português didático; renderize PDF + PNGs dos slides via `node src/cli.mjs render <html_path>`.
- **Legenda (ambos os formatos):** redija a copy com `li-post` sem transcrever o visual linha a linha, passe obrigatoriamente por `li-human` (`humanize.py` + `detect.py`) e ajuste os *structural tells* manualmente.
- Inclua notas breves de **Porquê Editorial** destacando o que foi ajustado na humanização e no layout.

**Critério de conclusão:** Mídia final renderizada (GIF ou PDF + PNGs em `$TMPDIR`), rascunho `.md` salvo e humanizado via `li-human`.

### Estágio 4 — Gate de Qualidade Final e fechamento de aprendizado

Execute todas as verificações descritas em [`references/visual-production.md`](references/visual-production.md) (seção 4) e bloqueie a entrega se qualquer item falhar:

1. **Gate Técnico:** `fontes.md` validado via linter (`Status: VERIFICADO`, fontes primárias, zero `- [ ]`, zero preços/dados voláteis).
2. **Gate Visual e Mobile:** geometria sem achados (`verify_geometry.py` com `0 finding(s)` para GIF), HTML validado (`--strict`) e **inspeção visual real** dos PNGs em `$TMPDIR` (`*-mobile-390.png` ou `slide-*.png`) passando no **Teste dos 3s**.
3. **Gate Textual:** `li-human` (`detect.py`) e `node src/cli.mjs lint <post.md>` aprovados, com jargões traduzidos e notas de **Porquê Editorial**.
4. **Resumo "O que você aprendeu hoje":** entregue ao final:
   - **Síntese técnica (30s):** o mecanismo central resumido em linguagem falada para defender em conversa ou entrevista.
   - **Dica de debate nos comentários:** 1 nuance real (da lista *Cortado da Vitrine*) pronta para responder dúvidas ou puxar discussão técnica qualificada no post.

**Critério de conclusão:** Todos os 3 Gates verdes, previews inspecionados, arquivos prontos entregues com links clicáveis e bloco "O que você aprendeu hoje" apresentado.
