---
name: implementar-upload-imagem
description: Padrão de compressão a aplicar antes de criar ou alterar qualquer fluxo que grave uma imagem no object storage (upload de anexo, avatar, documento escaneado, etc.) — qualquer chamada ao client S3 (ADR-0009) com um arquivo de imagem. Dispara ao escrever o service/controller que orquestra esse upload. Não dispara para leitura/download de imagem já armazenada, nem para upload de arquivo que não seja imagem (PDF de texto, planilha).
---

Projetos nascidos deste boilerplate frequentemente ganham um fluxo de upload de imagem (anexo,
avatar, documento escaneado) sem nenhum padrão de tamanho — cada imagem é gravada no object
storage (ADR-0009, SeaweedFS em dev / S3-compatível em produção) no peso e resolução
originais, tipicamente muito maiores do que o necessário pra exibição. Esta skill existe pra
que o primeiro projeto a implementar esse fluxo não precise redescobrir o padrão — ele já
nasce com a compressão certa.

Desenho completo, alternativas rejeitadas e o raciocínio por trás de cada parâmetro: RFC 0002
(`docs/rfcs/0002-compressao-imagens-object-storage.md`) e ADR 0019/0020 no repositório
`provisionamento_forecast_hub_plataforma` — esta skill e o ADR-0039 deste repo adotam esses
mesmos parâmetros como baseline fixo do boilerplate. Guia de implementação completo (passo a
passo, snippets) em [`docs/ops/compressao-de-imagens.md`](../../../docs/ops/compressao-de-imagens.md).

## O padrão (baseline fixo — ADR-0039)

Para cada imagem recebida num upload:

1. **SVG ou GIF animado** → grava original, sem processar (conversão pra WebP quebraria a
   animação ou não se aplica a vetor).
2. **Arquivo já abaixo de 100KB** → grava original, sem processar (já é leve; reprocessar só
   arrisca perder qualidade à toa por um ganho de espaço desprezível).
3. Caso contrário:
   - Se o lado maior exceder **1920px**, redimensiona mantendo proporção até esse teto (nunca
     aumenta imagem menor que o teto).
   - Recomprime/converte sempre para **WebP, `quality=80`** — independente de ter mexido na
     dimensão.
4. Falha de processamento (arquivo corrompido, decodificação falha) → **fail-open**: grava o
   original sem compressão e loga um aviso com o identificador do objeto. Uma falha de
   otimização nunca bloqueia o upload do usuário.

Esses quatro números (SVG/GIF fora, piso 100KB, teto 1920px, `quality=80`) são o baseline do
boilerplate — não reabra essa discussão por projeto a menos que um caso real doa (ver
"Decisões em aberto" do ADR-0039).

## Onde implementar

A compressão roda no **service que orquestra o upload**, antes de chamar o client S3. O
client (ADR-0009) continua recebendo só um buffer e um mimetype — nunca aprende a existência de
compressão. Não implemente isso no client nem num proxy/sidecar na frente do storage: ver
Alternativas rejeitadas no ADR-0039 e na RFC 0002 original pra por quê.

## Biblioteca

`sharp` (binding sobre `libvips`) — padrão de mercado em Node, usado inclusive pelo
`next/image`. Ajuste o `Dockerfile` do projeto para **multi-stage build**, copiando pro
estágio final só o binário pré-compilado do `sharp`, sem toolchain de build — ver exemplo em
`docs/ops/compressao-de-imagens.md`. Meça o delta de tamanho da imagem Docker antes/depois.

## Imagens já existentes num bucket

Se o projeto adota este padrão depois de já ter imagens armazenadas sem compressão, **não**
reprocesse automaticamente como parte do deploy. Documente e disponibilize um script sob
demanda (template em `docs/ops/compressao-de-imagens.md`) — quem rodar decide quando, e faz
backup do bucket antes, igual qualquer operação em massa contra dado de produção.
