# Setup e Pré-requisitos do Ambiente

Guia de configuração inicial para rodar o pipeline determinístico de GIFs (`800×1000`), Carrosséis (`1080×1350`) e validação editorial do zero.

## 1. Dependências de sistema e runtime

Verifique ou instale os quatro componentes obrigatórios:

| Componente | Versão / Requisito | Papel no pipeline |
| :--- | :--- | :--- |
| **Node.js** | `>= 20` (ESM nativo) | Executa a CLI (`src/cli.mjs`), linters editoriais/visuais e testes (`node --test`) |
| **Python** | `>= 3.11` | Executa `scripts/media.py`, `li-human` (`humanize.py`/`detect.py`) e `verify_geometry.py` |
| **uv** | Atual | Gerencia o ambiente Python isolado (`.venv`) e roda `scripts/media.py` |
| **Playwright + Chromium** | `playwright>=1.50.0` | Captura frames determinísticos via `window.renderAt(t)` e exporta Carrosséis em PDF/PNG |
| **ffmpeg** | Atual (no `PATH`) | Gera paleta ótima + GIF animado (`25 fps × 4.8s`), MP4 opcional e preview mobile `390px` |

### Instalação rápida (Linux / macOS)

```bash
# 1. Conferir runtimes
node -v
python3 --version
uv --version
ffmpeg -version

# 2. Instalar ambiente Python + browser Chromium via uv
uv sync
uv run playwright install chromium
```

Se estiver configurando o projeto em um repositório novo sem `pyproject.toml`, crie o ambiente mínimo:

```bash
uv init --python ">=3.11"
uv add "playwright>=1.50.0"
uv run playwright install chromium
```

## 2. Estrutura de arquivos e templates base

O pipeline espera esta organização na raiz do repositório:

```text
<raiz-do-repo>/
├── package.json                 # Scripts npm (sync, check, lint, render, test)
├── pyproject.toml               # Dependência playwright>=1.50.0 gerenciada pelo uv
├── src/
│   ├── cli.mjs                  # CLI unificada: sync | check | lint | render | icons | publish | context
│   ├── editorial.mjs            # Linters de copy, HTML/SVG e fontes.md
│   └── workspace.mjs            # Descoberta de artefatos e checagem de consistência
├── scripts/
│   └── media.py                 # Download de ícones (Iconify) + renderização GIF/PDF + previews em $TMPDIR
├── templates/
│   ├── terminal-theme.css       # Tokens Obsidian Ember/Amber (#f97316 / #f59e0b) para GIFs 800x1000
│   ├── dracula-theme.css        # Tokens e paginação @page 1080x1350 para Carrosséis PDF
│   └── editorial-kit.js         # Rodapé canônico, alinhamento getBBox() e engine de easing/trilhos SVG
├── assets/
│   └── icons/                   # Cache local de SVGs baixados via `node src/cli.mjs icons <nomes>`
├── referencias/                 # Bastidores: notas técnicas verificadas em fontes primárias
└── rascunhos/                   # Pastas por semana/tema contendo post.md, fontes.md e visual (.html/.gif/.pdf)
```

### Personalização para um novo autor

Ao reaproveitar este fluxo em outra conta, ajuste três pontos:

1. `templates/editorial-kit.js`: atualize `AUTHOR_NAME` e `AUTHOR_ROLE` no topo do arquivo (alimenta automaticamente o rodapé de todos os GIFs e Carrosséis).
2. `perfil/README.md` (ou `~/.claude/linkedin/voice.md` para `li-post`): registre posicionamento, público-alvo, assinatura padrão e regras de tom.
3. Skills complementares instaladas no agente: `li-post`, `li-human`, `li-carousel`, `linkedin-terminal-gif`, `diagram-design` e `frontend-design` (opcionais: `li-plan`, `li-repurpose`, `li-reply`, `li-comment`, `li-audit`).

## 3. Verificação rápida do ambiente (smoke checks)

Rode estes comandos antes da primeira produção para confirmar que todo o ferramental está operacional:

```bash
# 1. Testes unitários do pipeline editorial
npm test

# 2. Integridade do workspace em modo offline (sem precisar de integração de agendamento)
node src/cli.mjs check --offline

# 3. Teste de download de ícone via Iconify
node src/cli.mjs icons server

# 4. Teste de lint em um rascunho e em um HTML existente
node src/cli.mjs lint <caminho/do/post.md>
node src/cli.mjs lint <caminho/do/visual.html> --strict

# 5. Teste de renderização determinística (gera GIF/PDF + previews somente em $TMPDIR)
node src/cli.mjs render <caminho/do/visual.html>

# 6. Validação geométrica de SVG (para GIFs; deve retornar 0 finding(s))
python3 ~/.gemini/config/skills/diagram-design/scripts/verify_geometry.py <caminho/do/visual.html>
```

### Uso fora do repositório original (modo autônomo)

Se alguém instalar apenas a pasta desta skill em outro projeto sem `src/cli.mjs`, copie `scripts/media.py`, `templates/` (`terminal-theme.css`, `dracula-theme.css`, `editorial-kit.js`) e `pyproject.toml` do repositório base, ou rode os passos equivalentes diretamente:

- Renderização: `uv run python scripts/media.py render <html_path>` (e `uv run python scripts/media.py icons <nomes>`)
- Humanização/detecção: `python3 <skills-dir>/li-human/humanize.py` e `detect.py`
- Geometria SVG: `python3 <skills-dir>/diagram-design/scripts/verify_geometry.py <html_path>`

### Armadilhas comuns no setup

- **Previews PNG salvos no workspace:** o `scripts/media.py` grava previews exclusivamente em `$TMPDIR` para não poluir o repositório (`node src/cli.mjs check` bloqueia PNGs soltos na árvore do projeto).
- **Playwright sem binário do Chromium:** rode `uv run playwright install chromium` (em Linux headless, se faltar biblioteca de sistema, use `uv run playwright install-deps chromium`).
- **Script `verify_geometry.py` ou `detect.py` em caminho diferente:** localize onde suas skills globais estão instaladas (`~/.gemini/config/skills/` ou `~/.agents/skills/`) e passe o caminho correspondente.
