# Trilhas por área

**Status:** em-desenvolvimento
**Responsabilidade:** ui
**Branch:** feature/ui-UI01/trilhas-por-area
**Autor:** Victor Dantas · **Data:** 2026-12-16

> Esta spec é também o **estado** da feature. O que o git sabe (commits, arquivos,
> camadas tocadas) é calculado pelo hook e não se escreve aqui. O que mora aqui é o
> que nenhum commit guarda: intenção, próximo passo e dívida.

## Estado

<!-- kit:camadas -->
- [x] teste — service, controller, páginas, proxy e robots
- [x] doc — esta spec e o ADR-0040
- [x] prisma — não se aplica: o catálogo é dado estático nesta fase
- [x] service — `catalogo.service.ts`
- [x] controller — `catalogo.controller.ts`
- [x] route — não se aplica: as páginas são Server Components, sem API pública
- [x] ui — página inicial, `/trilhas/[trilha]` e `/trilhas/basico`
<!-- /kit:camadas -->

**Próximo passo:** levar o catálogo para o banco (domínio `catalogo` no Prisma) e abrir
os domínios `usuarios` e `matriculas`, que dependem de autenticação.

## Problema / motivação
O Roadmap Tech existe como uma página única, com o progresso guardado só no navegador.
O LMS precisa do mesmo conteúdo como base para registrar quem está em qual trilha.

## Escopo
**Entra:**
- As cinco áreas (Dev, DevOps e QA, Dados, Design, Gestão) e as doze trilhas.
- Por nível: o que domina, exercício, verificação, erros comuns, critério de promoção e
  os cursos e certificados gratuitos com link de acesso.
- O básico: semana de trilha, 30 dias de projeto, critérios de saída e certificados.

**Não entra (fora de escopo):**
- Matrícula, progresso e visão do gestor (precisam de login).
- Módulos compartilhados, padrões FH, glossário do gerente e tabela de permissões do roadmap.

## Comportamento / fluxos
- `/` lista as áreas com um cartão por trilha (níveis, quantos cursos com link, pré-requisito).
- `/trilhas/<id>` mostra a ficha da trilha e um bloco por nível. Id fora do catálogo é 404.
- `/trilhas/basico` mostra o básico.
- Todo link de curso abre em nova aba com `rel="noopener noreferrer"`.

## Impacto técnico
- **Banco:** nenhum. Fonte: `src/server/catalogo/dados/`, transcrito do Roadmap Tech de 09/12/2026.
- **API:** nenhuma rota nova.
- **UI:** átomos `EtiquetaCredencial` e `LinkExterno`; moléculas `CartaoCertificado` e
  `CartaoTrilha`; organismos `SecaoArea`, `FichaDaTrilha` e `BlocoNivel`.

## Critérios de aceite

<!-- kit:criterios -->
- [x] As doze trilhas aparecem agrupadas nas cinco áreas
- [x] Todo certificado citado numa trilha existe e tem link https (teste de integridade)
- [x] Trilha inexistente responde 404
- [x] Nenhuma violação de CSP no console nas páginas novas
<!-- /kit:criterios -->

## Dívida / não exercitado
- O catálogo é uma cópia do Roadmap Tech: se o roadmap mudar, os arquivos de dados
  precisam ser atualizados à mão até o catálogo ir para o banco.
- Os textos longos de "erros comuns" de Infra e Engenharia de dados foram resumidos.
