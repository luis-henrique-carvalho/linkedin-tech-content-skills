# LinkedIn Tech Content Skills & Starter Kit

Skills de agente e kit inicial determinístico para criar conteúdo técnico de LinkedIn — tanto em **GIFs animados (`800×1000`)** quanto em **Carrosséis PDF (`1080×1350`)** — com pesquisa direta em fontes primárias, **Modo de Aprendizado Ativo** e gates de qualidade mobile-first.

## O que vem neste repositório

### Skills autorais (`.agents/skills/`)

| Skill | Papel |
| :--- | :--- |
| **`linkedin-tech-content`** | Orquestrador ponta a ponta: setup, pesquisa direta em fontes primárias (sem NotebookLM), fact-check em `fontes.md`, Aprendizado Ativo (*Por baixo do capô* + Checkpoint + *Porquê Editorial*), Blueprint com trava de aprovação, integração com skills complementares e Gate de Qualidade Final. |
| **`linkedin-terminal-gif`** | Especificação visual e mecânica de GIFs animados `800×1000` em **Obsidian Ember/Amber** (`#f97316` / `#f59e0b`), 7 famílias de layout (`T1`, `T2`, `T3`, `T7`, `T8`, `T9`, `T10`), vocabulário de microdiagramas físicos, animação determinística (`25 fps × 4.8s`) e verificação mobile `390px`. |

### Starter Kit mínimo

- `src/cli.mjs` + `src/editorial.mjs`: CLI unificada (`check`, `lint`, `render`, `icons`, `context`) e gates editoriais/visuais em Node.js puro (zero dependências npm).
- `scripts/media.py`: download automático de ícones SVG (Iconify) + renderização determinística via Playwright + `ffmpeg` (GIF `800×1000`, MP4 opcional, Carrossel PDF `1080×1350` e previews salvos apenas em `$TMPDIR`).
- `templates/`: `terminal-theme.css` (Obsidian Ember/Amber), `dracula-theme.css` (Carrosséis `1080×1350`) e `editorial-kit.js` (rodapé configurável, alinhamento via `getBBox()` e easing cúbico em trilhos SVG).
- `perfil/README.md`, `referencias/`, `rascunhos/`, `assets/icons/`: estrutura pronta para começar.

---

## Como usar

### Opção 1 — Clonar o Starter Kit completo (recomendado)

```bash
git clone https://github.com/luis-henrique-carvalho/linkedin-tech-content-skills.git
cd linkedin-tech-content-skills

# Instalar ambiente Python + Playwright Chromium via uv
uv sync
uv run playwright install chromium

# Verificar o ambiente
npm test
npm run check
```

Abra o repositório no seu agente (Antigravity, Claude Code, Codex ou compatível): as skills em `.agents/skills/` são descobertas automaticamente.

### Opção 2 — Instalar apenas as skills em um projeto existente

```bash
npx skills add luis-henrique-carvalho/linkedin-tech-content-skills
```

*(Para renderizar GIFs/PDFs fora deste starter kit, consulte [`setup.md`](.agents/skills/linkedin-tech-content/references/setup.md).)*

---

## Pré-requisitos de ambiente

- **Node.js** `>= 20`
- **Python** `>= 3.11`
- **uv** (gerenciador de ambiente Python)
- **Playwright + Chromium** (`uv sync && uv run playwright install chromium`)
- **ffmpeg** instalado no `PATH`

### Personalização inicial

1. Edite `AUTHOR_NAME` e `AUTHOR_ROLE` em `templates/editorial-kit.js` (ou passe `data-author` / `data-role` no HTML).
2. Atualize seu posicionamento e tom de voz em `perfil/README.md`.

---

## Skills complementares recomendadas

A skill `linkedin-tech-content` orquestra explicitamente estas skills do ecossistema quando disponíveis no seu agente:

- **Copy e humanização:** `li-post` e `li-human` (`humanize.py` + `detect.py`)
- **Geometria de diagramas SVG:** `diagram-design` (`verify_geometry.py`) — ex.: `npx skills add cathrynlavery/diagram-design`
- **Carrosséis e composição visual:** `li-carousel` e `frontend-design`
- **Complementares opcionais de LinkedIn:** `li-plan`, `li-repurpose`, `li-reply`, `li-comment` e `li-audit`

---

## Fluxo em 5 estágios

1. **Estágio 0 — Setup:** verifica runtimes (`node`, `uv`, Playwright, `ffmpeg`) e estrutura base.
2. **Estágio 1 — Pesquisa em fontes primárias:** consulta documentação oficial vigente/RFCs, remove preços e dados voláteis, e registra os *Bastidores* em `referencias/<tema>.md` e `fontes.md`.
3. **Estágio 2 — Aprendizado Ativo + Blueprint (Trava):** entrega mini-aula *"Por baixo do capô"* + **Checkpoint** para domínio do tema + **Blueprint** com Filtro de Simplicidade & Corte, 3 opções de gancho e proposta visual única. A produção só inicia após aprovação explícita.
4. **Estágio 3 — Produção Visual & Copy:** gera GIF `800×1000` ou Carrossel `1080×1350`, renderiza mídia + previews em `$TMPDIR` e humaniza a legenda explicando cada *Porquê Editorial*.
5. **Estágio 4 — Gate Final & Resumo:** valida `fontes.md`, geometria/HTML, inspeção real do preview mobile `390px` (*Teste dos 3s*), lint de copy e fecha com **"O que você aprendeu hoje"** (síntese técnica + dica de debate para os comentários).

## Comandos úteis

```bash
npm test                                    # Roda testes unitários dos gates
npm run check                               # Valida rascunhos, fontes.md, HTMLs e ausência de PNGs soltos
node src/cli.mjs lint <arquivo.md|html>     # Valida uma legenda, fontes.md ou visual HTML
node src/cli.mjs lint <visual.html> --strict # Validação estrita de legibilidade mobile
node src/cli.mjs icons server database      # Baixa SVGs do Iconify para assets/icons/
node src/cli.mjs render <visual.html>       # Renderiza GIF/PDF + previews em $TMPDIR
```

## Licença

MIT — veja [LICENSE](LICENSE).
