# Compressão de imagem no upload

**Status:** entregue
**Responsabilidade:** processo
**Branch:** feature/infra-INFRA07/compressao-de-imagem-no-upload
**Autor:** FH Data Analysis · **Data:** 2026-12-16

> Esta spec é também o **estado** da feature. O que o git sabe (commits, arquivos,
> camadas tocadas) é calculado pelo hook e não se escreve aqui. O que mora aqui é o
> que nenhum commit guarda: intenção, próximo passo e dívida.

## Estado

<!-- kit:camadas -->
- [x] teste — não se aplica: nada executável entra nesta branch, só skill e documentação
- [x] doc — ADR-0039, `docs/ops/compressao-de-imagens.md` e a skill
- [x] prisma — não se aplica
- [x] service — não se aplica: a implementação é de quem usar a skill
- [x] controller — não se aplica
- [x] route — não se aplica
- [x] ui — não se aplica
<!-- /kit:camadas -->

**Próximo passo:** nenhum nesta branch. O próximo passo real é de quem for implementar um upload de imagem: a skill dispara sozinha e aplica o padrão.

## Problema / motivação

Imagem subida crua para o object storage (ADR-0009) custa armazenamento e banda para
sempre, e cada projeto da frota resolvia isso — quando resolvia — com um parâmetro
diferente. Sem baseline escrito, a decisão é retomada do zero a cada upload novo, e o
resultado diverge entre repositórios sem ninguém perceber.

## Escopo

- O padrão em si, como decisão de arquitetura: `docs/adr/0039-compressao-de-imagem-no-upload.md`.
- O runbook de operação: `docs/ops/compressao-de-imagens.md`.
- A skill `implementar-upload-imagem`, que dispara ao escrever o service/controller de um
  upload de imagem e aplica o baseline sem precisar ser lembrada.

Fora de escopo: implementar um upload concreto. O template não tem um, e inventar um para
exercitar a skill criaria código sem consumidor.

## Dívida / não exercitado

- **A skill nunca rodou contra um upload real.** Ela foi escrita a partir do padrão, não
  extraída de uma implementação que funcionou. O primeiro projeto que a usar é quem vai
  descobrir o que falta nela.
- **A skill talvez devesse morar no `fh-kit`, não aqui.** Skill de camada é do kit desde a
  extração, e esta é de camada. Ficou no template porque mover é decisão própria, não
  consequência deste resgate.
- **O ADR nasceu como 0014 e colidiu.** Esta branch estava parada desde 14/12 e o número
  já tinha sido ocupado pelo ADR de higiene de contexto. Renumerado para 0039 aqui, com as
  12 referências ajustadas — o git não acusa esse tipo de colisão, porque os nomes de
  arquivo diferem.
