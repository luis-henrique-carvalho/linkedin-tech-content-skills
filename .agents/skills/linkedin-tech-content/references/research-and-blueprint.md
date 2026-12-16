# Pesquisa Direta, Aprendizado Ativo e Blueprint

Referência operacional dos Estágios 1 e 2. Substitui qualquer dependência de NotebookLM por pesquisa direta feita pelo agente em fontes primárias oficiais, com o mesmo rigor auditável.

## 1. Pesquisa em fontes primárias (sem NotebookLM)

Execute antes de propor qualquer afirmação técnica:

1. **Identifique a autoridade primária do tema:** documentação oficial do fornecedor (ex.: AWS Docs, PostgreSQL Docs, Redis Docs, Kubernetes Docs, MDN, OpenAI/Anthropic/Google AI Docs), RFCs da IETF ou especificações oficiais.
2. **Leia a fonte vigente diretamente:** use busca web focada no domínio oficial e leia as páginas relevantes para confirmar comportamento atual, limites arquiteturais, nomes exatos de recursos e trade-offs. Baseie cada afirmação técnica exclusivamente em documentação oficial vigente, RFCs ou release notes (em vez de blogs secundários ou memória).
3. **Filtro anti-dados voláteis:** troque preços (`$`/`R$`), tabelas de cobrança por GB/hora e benchmarks transitórios por critérios duráveis (*gratuito vs. pago*, *cobra por requisição vs. capacidade provisionada*, *mínimo de retenção*, *menor latência vs. maior durabilidade*). Valores monetários só entram se o usuário pedir explicitamente e após checagem ao vivo na página oficial.
4. **Post autoral (experiência/incidente/opinião):** quando o tema for relato pessoal em vez de documentação técnica, entreviste o usuário com 2–4 perguntas curtas para obter cenário real, decisão tomada e resultado observado, sem inventar números.

## 2. Registro auditável (Bastidores)

Salve dois arquivos antes do Blueprint:

### A) `referencias/<tema>.md` (nota técnica consolidada)

- Resumo objetivo do mecanismo real, arquitetura e trade-offs.
- Lista de URLs primárias oficiais consultadas com data da verificação.
- Nuances avançadas e edge cases (úteis para responder comentários técnicos sem poluir o post).

### B) `rascunhos/<pasta>/<slug>/fontes.md` (gate auditável)

Use esta estrutura compatível com `node src/cli.mjs lint <caminho>/fontes.md`:

```markdown
# Fontes e Fact-Check — <Título do Tema>

Status: VERIFICADO
Tipo: Técnico (Fontes Primárias Oficiais)
- **Referência consolidada:** [<tema>.md](../../../referencias/<tema>.md)
- **Data da verificação:** AAAA-MM-DD

## URLs Oficiais Consultadas
- https://...
- https://...

## Checklist de Fact-Check Ponto a Ponto
- [x] **Afirmação 1:** detalhe validado diretamente na documentação oficial.
- [x] **Afirmação 2:** limite ou comportamento estrutural confirmado na fonte primária.
- [x] Nenhum valor monetário (`$`/`R$`) ou dado volátil incluído na copy ou no visual.

## Cortado da Vitrine (Bastidores)
- Detalhes internos de protocolo/API ou edge cases validados que ficam fora do post (reserva para comentários).
```

Para posts autorais sem fonte externa, use `Tipo: Autoral` e liste os fatos reais confirmados pelo usuário com `- [x]`.

## 3. Modo de Aprendizado Ativo (Tema + Método)

O objetivo é duplo: o usuário **domina o tema técnico** que publica e **desenvolve critério editorial/visual**.

### A) Mini-aula "Por baixo do capô" (entregue junto com o Blueprint)

Estruture em 3 blocos diretos e sem tom enciclopédico:

1. **Como funciona de verdade:** o mecanismo causal em 3–5 linhas (quem chama quem, onde o dado passa, o que trava ou escala).
2. **Analogia concreta:** 1 imagem mental cotidiana que traduz o conceito para quem nunca operou aquele recurso.
3. **Armadilhas de produção:** 2–3 confusões reais que derrubam sistemas ou geram discussão nos comentários.

### B) Checkpoint de domínio

Feche a mini-aula com 1–2 perguntas rápidas para o usuário responder junto com a aprovação do Blueprint:

- *"Em uma frase sua: que problema real isso resolve no dia a dia?"*
- *"Você já passou por esse cenário (ou viu um caso parecido) que valha trazer como exemplo concreto na legenda ou nos comentários?"*

Se a resposta do usuário revelar alguma imprecisão conceitual, corrija com clareza antes de ir para a produção — assim ele publica sabendo defender cada linha.

### C) Porquê Editorial (aprendizado do método)

Em cada etapa de decisão, adicione uma linha `Porquê Editorial:` explicando o raciocínio:

- **No gancho:** por que abrir pela dor concreta retém mais no corte mobile (`~140` chars) do que abrir pelo nome do protocolo.
- **No corte de escopo:** por que tirar wire-format/siglas soltas aumenta compreensão sem empobrecer a técnica.
- **No formato visual:** por que o tema pede GIF (mecanismo vivo, estados, fluxo contínuo ou mapa de padrões) vs. Carrossel (sequência passo a passo, narrativa progressiva ou comparação aprofundada).
- **Na humanização:** qual padrão de IA (*structural tell* ou repetição rítmica) foi removido e por que a frase ficou mais natural.

## 4. Blueprint + Filtro de Simplicidade & Corte

Apresente o Blueprint neste formato antes de produzir qualquer artefato visual ou texto final:

1. **Tese e Ângulo:** ideia central em 1–2 frases e o que a diferencia de uma definição de manual.
2. **Filtro de Simplicidade & Corte:**
   - **Dor antes do nome técnico:** sintoma ou quebra concreta que abre o gancho e o subtítulo visual.
   - **Sem pré-requisito oculto:** declare em 1 linha o que o leitor *não* precisa saber previamente.
   - **Teto de conceitos:**
     - Visual: `1` ideia central + `2–3` blocos de mecanismo **ou** `4–8` itens paralelos no mesmo nível com frase de `3–6` palavras (`Verbo + Objeto`).
     - Copy curta (`60–110w`): até `3` conceitos técnicos, máx. `18–20` palavras/frase, máx. `35` palavras/parágrafo, sem `;` encadeando conceitos.
   - **Teste dos 3s (Iniciante + Pleno/Sênior):** o iniciante entende em 3s *que problema resolve*? O pleno/sênior leva um mapa mental ou critério de decisão salvável?
   - **Cortado da Vitrine:** 2–3 linhas listando o que foi validado nos Bastidores (`fontes.md`) e cortado deliberadamente do post/visual (wire-format, métodos RPC/CLI, siglas sem tradução, edge cases raros).
3. **Fontes & Rastreabilidade:** lista de URLs primárias consultadas + resumo do fact-check + divergências/nuances encontradas.
4. **Estrutura da Copy (`li-post`):**
   - Modelo escolhido (`A`–`E` abaixo), variando em relação ao último post publicado.
   - **3 opções de gancho (Linha 1)** usando fórmulas distintas de `li-post` (máx. 1 gancho de negação por semana), recomendando 1 com `Porquê Editorial`.
   - Esqueleto dos tópicos + CTA inclusivo de duas portas (funciona tanto para quem opera em produção quanto para quem está aprendendo).
5. **Proposta Visual Única:**
   - Escolha justificada entre **GIF `800×1000`** (família `T1/T2/T3/T7/T8/T9/T10`, blocos, textos curtos e ícones necessários) ou **Carrossel `1080×1350`** (lista numerada de 8–12 slides com ideia central e tipo de composição visual de cada slide).
   - `Porquê Editorial` da escolha.

**Trava obrigatória:** aguarde resposta ao Checkpoint e aprovação explícita do Blueprint antes de criar HTML, baixar ícones, renderizar ou finalizar a legenda.

## 5. Os 5 modelos de legenda (alterne entre eles)

- **Modelo A — Cena Real em 15s (`60–90w`):** dor/quebra concreta na L1 → efeito dominó em 2 frases → 1 analogia cotidiana (o visual mostra os estados) → CTA inclusivo.
- **Modelo B — Tradução em 3 Linhas (`75–105w`):** dor prática na L1 → 1 linha-ponte → 3 itens numerados (`Termo: o que faz + exemplo concreto`) → ganho prático → CTA inclusivo.
- **Modelo C — Guia de Bolso / Checklist (`150–220w`, máx. `250w` com `3+` itens numerados):** obrigatório para mapas/grids numerados de `N` itens (`T10`); dor universal na L1 → promessa numerada na L2 → explicação de 1 linha por item com variação rítmica (`BURSTINESS >= 0.45`) → CTA participativo.
- **Modelo D — Antes vs. Depois (`70–95w`):** problema/ganho direto na L1 → `Sem X:` (2 linhas) → `Com X:` (2 linhas) → critério prático de quando usar → CTA simples.
- **Modelo E — Pergunta de Júnior, Resposta de Sênior (`80–110w`):** dúvida honesta na L1 → resposta direta em 1 frase → porquê prático → 1 linha de nuance de produção → CTA acolhedor.

**Regras invariantes de copy:**
- Traduza todo termo técnico com exemplo concreto ou português falado.
- Complemente o visual sem transcrever rótulos ou estados linha a linha.
- Mantenha foco 100% no tema principal; mova links de referência e detalhes secundários para os comentários.
- Respeite discrição profissional (nenhum sinal de busca de vaga ou freela em posts/CTAs/rodapés).
