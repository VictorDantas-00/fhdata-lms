**Pré-condição:** rode `/quality-check` antes de executar este comando. Se ainda não rodou, faça isso primeiro — `finish-feature` não substitui os testes nem a análise estática.

Execute as etapas abaixo em sequência para fechar a feature com qualidade. Pare e reporte se qualquer etapa falhar de forma irrecuperável.

## 1. Build

```bash
yarn build
```

Corrija quaisquer erros de compilação antes de continuar.

## 2. Lint e formatação

```bash
yarn format:check
yarn lint
```

Corrija todos os warnings e erros reportados. Um erro de `boundaries/dependencies`
indica import fora do fluxo `app/api → controller → service` (ADR-0007) — ajuste o
import, não desative a regra.

## 3. Documentação

Analise o diff da branch atual em relação à base (`git diff main...HEAD`) e atualize a documentação em `docs/` conforme o que mudou:

| O que mudou | Onde documentar |
|---|---|
| Nova feature ou comportamento visível | `docs/features/<responsabilidade>/` |
| Regra de negócio nova ou alterada | `docs/negocio/` |
| Decisão de arquitetura relevante | `docs/adr/` (use o template `docs/adr/TEMPLATE.md`) |
| Mudança no modelo de dados | `docs/db/modelo-de-dados.md` |
| Deploy, env, infraestrutura | `docs/ops/` |
| Mudança com impacto externo | `CHANGELOG.md` |

Siga as regras de ouro do projeto:
- Uma fonte da verdade por fato — se precisar repetir, linke.
- Nada de duplicar conteúdo; atualize o existente ou crie novo arquivo com link do README.

## 4. Commits

Execute `git status` para listar tudo que está modificado ou não-rastreado.

Agrupe as mudanças em commits atômicos por contexto — um commit por escopo coeso.
Nunca misture numa mesma mensagem mudanças de naturezas distintas (ex.: feat + chore).

Para cada commit:
1. Faça `git add` apenas dos arquivos daquele contexto.
2. Escreva a mensagem no formato Conventional Commit:
   ```
   <tipo>(<escopo>): <descrição curta no imperativo presente>

   <corpo: o que muda e por quê — detalhe suficiente para quem for corrigir
   ou fazer rollback entender o impacto sem precisar ler o diff. Inclua:
   - o que foi alterado e em qual camada
   - a motivação (por que era necessário)
   - efeitos colaterais relevantes ou pontos de atenção>
   ```
   **Regras de escrita:**
   - Título no **imperativo presente**: "Adiciona", "Corrige", "Extrai", "Remove" — nunca "Adicionado", "Corrigido", "foi adicionado".
   - Título descreve **o que o commit fará** quando aplicado em produção.
   - Corpo explica o **porquê** e o **impacto** — não lista arquivos.
   - Sem linha `Co-Authored-By`.

Após todos os commits, confirme com `git log --oneline -10` que ficou limpo.

**Não faça push** — apresente os commits criados e aguarde o usuário autorizar.

## 5. Mensagem de Pull Request

Com base no template `.github/PULL_REQUEST_TEMPLATE.md` e no diff da branch, gere a mensagem de PR preenchida:

- **Título**: formato Conventional Commit (`feat(escopo): descrição curta`)
- **O que muda e por quê**: comportamento entregue + motivação + links para docs/issues
- **Tipo**: marque o tipo correto
- **Checklist**: marque os itens que foram concluídos nesta sessão
- **Como testar**: passos objetivos para o revisor validar
- **Notas / prints**: riscos, decisões em aberto ou evidências visuais se for UI

Apresente a mensagem formatada em Markdown para que possa ser colada diretamente no GitHub.
