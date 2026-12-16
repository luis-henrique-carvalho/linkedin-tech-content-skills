# Produção Visual, Legenda Final e Gate de Qualidade

Referência operacional dos Estágios 3 e 4 (executados somente após aprovação explícita do Blueprint e resposta ao Checkpoint).

## 1. Trilha A — GIF Animado (`800×1000`)

Acione em conjunto as skills **`linkedin-terminal-gif`** e **`diagram-design`**.

### Diretrizes essenciais de execução

- **Identidade Obsidian Ember/Amber:** use `templates/terminal-theme.css` (`#0b0c0f` / `#12141a` / `#161922`, acentos `#f97316` Ember e `#f59e0b` Amber) e `templates/editorial-kit.js` (`<g id="editorial-footer" data-theme="terminal" data-tag="...">`).
- **Canvas aberto e área útil:** omita barra de janela macOS (`*.arch` + 3 bolinhas); mantenha header compacto (`<= 15%` da altura / `y <= 150px`), área útil de diagrama `>= 60%` e no máximo `1–2` níveis de caixas aninhadas.
- **Contraste semântico contido:** para comparar `Erro/Bloqueado` vs. `OK/Saudável` (ou `Sem` vs. `Com`), combine `--term-ok` (`#22c55e`) ou neutro `#f8fafc` contra `--term-ember`/`--term-danger` (`#f97316`/`#ef4444`) **somado a diferença física clara no desenho** (nunca diferencie apenas por Ember vs. Amber).
- **Família de layout (escolha 1 por post):** `T1` (3 colunas), `T2` (painéis horizontais), `T3` (split 2+1 + ponte viva), `T7` (canvas aberto `01/02/03`), `T8` (coluna de serviço + raia com abas), `T9` (escala `1→1 / 1→N / N→N`) ou `T10` (mapa/grade por camadas `2×2`, `2×3` ou `2×4` com microdiagrama físico único por card).
- **Silhueta mecânica única:** cada bloco mostra diretamente `Origem → o que faz → Destino` com o mecanismo real do conceito (evite clonar o mesmo chip/bolinha genérico em múltiplos cards).
- **Tipografia e piso mobile (`390px`):** `Geist` para títulos/nós e `Geist Mono` (`<= 35%` dos `<text>`) apenas para badges curtos. Piso absoluto `>= 14px` em badges, `>= 15.5–17px` em rótulos de fluxo, `22–26px` em títulos de bloco, `36–42px` no título principal. Máximo `<= 10` palavras por `<text>` e `<= 120` tokens visíveis no SVG (alvo `<= 95`).
- **Posicionamento preciso:** use `data-badge-after` / `data-badge-text` do `editorial-kit.js` para alinhar badges inline via `getBBox()`; nunca estime largura proporcional no olho. Evite `->` ou `>` dentro de comentários HTML (`<!-- ... -->`) para não inflar a contagem de tokens do linter.
- **Animação determinística:** implemente `window.renderAt(t)` (`t` em `[0, 1)`) com `EditorialKit.easeInOutCubic` e `EditorialKit.placeOnPath` para renderização a **25 fps × 4.8s = 120 frames**. Use movimento com significado real (esteira contínua em filas, disparo simultâneo em fan-out, ondas seletivas em roteadores).

### Comandos da Trilha A

```bash
# 1. Baixar ícones reais necessários para assets/icons/
node src/cli.mjs icons <nome1> <nome2>

# 2. Validar geometria ortogonal e folgas (obrigatório: 0 finding(s))
python3 ~/.gemini/config/skills/diagram-design/scripts/verify_geometry.py <html_path>

# 3. Validar tokens, densidade e legibilidade mobile estrita
node src/cli.mjs lint <html_path> --strict

# 4. Renderizar GIF + previews temporários em $TMPDIR (*-preview.png e *-mobile-390.png)
node src/cli.mjs render <html_path>
```

## 2. Trilha B — Carrossel / Slides (`1080×1350`)

Acione em conjunto as skills **`li-carousel`** e **`frontend-design`**.

### Diretrizes essenciais de execução

- **Estrutura de 8–12 slides:**
  - `Slide 1 (Capa)`: gancho em até 6–8 palavras grandes + 1 linha de promessa que conquista o swipe.
  - `Slide 2 (Dor/Aposta)`: por que o problema importa na prática em 1 frase.
  - `Slides 3–N`: **1 ideia central por slide**, título de 3–7 palavras e no máximo `45` palavras no corpo (alvo ideal `<= 25–35` palavras para leitura confortável no celular).
  - `Penúltimo (Recap)`: síntese salvável/printável do mapa mental completo.
  - `Último (CTA)`: 1 única chamada inclusiva para debate nos comentários.
- **Variação visual real entre slides:** alterne composições de slide para slide (diagramas SVG ocupando o canvas, fluxo passo a passo com setas, cena Antes vs. Depois, código curto anotado, grade comparativa) sem repetir o mesmo molde de caixas nem deixar metade da tela vazia.
- **Template e rodapé canônico:** use `templates/dracula-theme.css` (ou o design system oficial do projeto) com `<section class="slide">` (`1080×1350`) + `templates/editorial-kit.js` para numeração (`3/10`) e assinatura consistente em todos os slides.
- **Didática em português claro:** traduza siglas na hora em que aparecem, explique utilidade prática de produção e prefira termos naturais a calques literais do inglês.

### Comandos da Trilha B

```bash
# 1. Validar estrutura, limite de 45 palavras/slide e referências de template
node src/cli.mjs lint <html_path>

# 2. Renderizar PDF 1080x1350 + PNGs individuais (slide-01.png..slide-NN.png) em $TMPDIR
node src/cli.mjs render <html_path>
```

## 3. Legenda final e humanização

Acione **`li-post`** e **`li-human`** para fechar o arquivo `<slug>.md`:

1. Escreva a legenda seguindo o modelo (`A`–`E`) e o gancho aprovados no Blueprint, complementando o visual sem transcrevê-lo.
2. Execute o pipeline de humanização:

```bash
python3 ~/.gemini/config/skills/li-human/humanize.py <post.md> -o <post-clean.md> --report
python3 ~/.gemini/config/skills/li-human/detect.py <post.md> <post-clean.md>
```

3. Reescreva manualmente todos os *structural tells* apontados (ex.: contrastes robóticos *"Não é só X, é Y"*, tríades artificiais, ritmo uniforme de frases) e valide no linter do projeto:

```bash
node src/cli.mjs lint <post.md>
```

**Critérios de aprovação da legenda:**
- `SLOP DENSITY = 100`, `FINGERPRINT = 100` (zero travessões `—` e zero caracteres Unicode invisíveis), `0 structural tells`.
- `BURSTINESS >= 0.45` (alvo `>= 0.55`) e `SPECIFICITY >= 40` (alvo `>= 60` com exemplos concretos).
- Zero preços (`$`/`R$`), zero URLs/IPs/CIDRs/domínios soltos no corpo (links vão no primeiro comentário), no máximo 3 hashtags.
- Teto de tamanho com mídia: `60–110w` (máx. `140w`, ou até `250w` no Modelo C com `3+` itens numerados).

## 4. Gate de Qualidade Final (checklist bloqueante)

Antes de considerar a tarefa concluída, confirme cada item com evidência real:

- [ ] **Gate Técnico:** `node src/cli.mjs lint <pasta>/fontes.md` passou (`Status: VERIFICADO`, URLs primárias oficiais, zero `- [ ]` pendentes, zero preços/dados voláteis).
- [ ] **Gate Geométrico/HTML:** `verify_geometry.py` retornou `0 finding(s)` (GIF) e `node src/cli.mjs lint <html_path> --strict` passou sem erros.
- [ ] **Gate Visual e Mobile (Teste dos 3s):** abriu e inspecionou os PNGs reais em `$TMPDIR` (`*-preview.png` e `*-mobile-390.png` para GIF, ou `slide-01.png..slide-NN.png` para Carrossel) sem zoom confirmando:
  - *Dor/Utilidade (1s):* problema real claro de imediato.
  - *Contraste Semântico (1s):* distinção instantânea ao semicerrar os olhos.
  - *Glossário Zero (1s):* nenhum jargão solto sem tradução ou exemplo.
  - *Silhueta & Respiro:* blocos visualmente distintos e leitura confortável em `390px`.
- [ ] **Gate Textual:** `li-human` (`detect.py`) + `node src/cli.mjs lint <post.md>` aprovados, com 1–2 notas de **Porquê Editorial** sobre o que melhorou.
- [ ] **Integridade do workspace (quando usar o repo completo):** `node src/cli.mjs check --offline` limpo (zero previews PNG fora do `$TMPDIR`).

## 5. Fechamento obrigatório — "O que você aprendeu hoje"

Encerre toda entrega com este bloco curto de consolidação para o autor:

```markdown
### O que você aprendeu hoje
- **Conceito na ponta da língua:** <síntese de 2–3 frases explicando o mecanismo central e o critério de decisão em linguagem natural>.
- **Carta na manga para os comentários:** <1 nuance técnica real — retirada do bloco "Cortado da Vitrine" — que você pode usar para aprofundar a conversa ou responder perguntas avançadas no post>.
```

*(Opcional pós-publicação: use `li-reply` para responder comentários no próprio post, `li-comment` para rotina de engajamento em outros perfis e `li-audit` para avaliar resultados depois de publicado.)*
