# ADR 0039 — Compressão padrão de imagem no upload para object storage

**Status:** Aceito · 2026-12-14

## Contexto

ADR-0009 já define o object storage S3-compatível deste boilerplate (SeaweedFS em dev), mas
deixa explícito que o client S3 (upload/download real) é decisão de cada projeto nascido daqui
— não há código de storage no boilerplate em si. Vários projetos vão implementar, cada um por
conta própria, um fluxo que grava imagem (anexo, avatar, documento escaneado) nesse object
storage. Sem um padrão comum, cada projeto reinventa (ou esquece) um critério de tamanho, e
imagens entram no storage no peso/resolução originais — tipicamente muito maiores do que o
necessário pra exibição, inflando custo de armazenamento sem necessidade.

Este padrão foi desenhado originalmente para o projeto `forecast_hub` (RFC 0002 e ADR 0019/0020
no repositório `provisionamento_forecast_hub_plataforma`, que documenta o contexto completo,
todas as alternativas consideradas e os riscos). Este ADR adota os mesmos parâmetros como
baseline fixo do boilerplate, pra qualquer projeto futuro que precise do mesmo tipo de fluxo —
sem repetir aqui o raciocínio completo já registrado lá.

## Decisão

Todo projeto nascido deste boilerplate que implementar upload de imagem para o object storage
segue este baseline (ver skill `implementar-upload-imagem` para o guia operacional):

1. Compressão roda no **service da aplicação**, nunca no client S3 — o client permanece
   agnóstico de provider e de conteúdo.
2. Pipeline: SVG/GIF animado passam direto; arquivo já abaixo de **100KB** passa direto;
   caso contrário, redimensiona (se o lado maior exceder **1920px**) e sempre recomprime para
   **WebP `quality=80`**.
3. Falha de processamento é **fail-open** (grava original, loga aviso) — nunca bloqueia o
   upload do usuário.
4. Biblioteca: `sharp`, com `Dockerfile` em multi-stage build pra minimizar o acréscimo de
   peso na imagem Docker do projeto.
5. Reprocessamento de imagens já existentes (projeto que adota o padrão tardiamente) é um
   script sob demanda, nunca automático em deploy.

## Alternativas rejeitadas

- **Compressão no client S3, interceptando todo `PUT` genericamente:** acoplaria lógica de
  domínio de imagem a uma camada que o ADR-0009 já define como agnóstica de provider/conteúdo.
- **Proxy/sidecar na frente do object storage, transformando em trânsito:** exigiria um
  componente de infra novo por projeto (pod, Dockerfile, manifest) pra resolver algo que o
  service da aplicação resolve com poucas linhas, no ponto onde o contexto do upload já é
  conhecido.
- **Reduzir dimensão proporcionalmente (ex. 80% de toda imagem recebida):** penaliza imagens já
  pequenas sem ganho real de espaço; um teto fixo só afeta quem de fato excede o necessário
  pra exibição.
- **Qualidade configurável por caso de uso desde o início:** over-engineering sem nenhum caso
  real hoje que peça fidelidade diferenciada — abre-se exceção quando doer, não antes.
- Ver RFC 0002 (`provisionamento_forecast_hub_plataforma`) para as alternativas completas, com
  mais detalhe por trás de cada rejeição.

## Consequências

- ➕ Qualquer projeto que precise de upload de imagem já nasce com um padrão testado e
  documentado — não reinventa critério de tamanho nem decide isso ad-hoc em cada service.
- ➕ Mesma fronteira de camada do ADR-0009: client S3 nunca carrega regra de negócio.
- ➖ `quality=80` e o teto de 1920px são fixos pra todo projeto — um caso real que precise de
  mais fidelidade (ex. imagem técnica com texto pequeno) exige revisitar este ADR, não é
  automaticamente configurável.
- ➖ `sharp`/`libvips` cresce a imagem Docker do projeto (mitigado por multi-stage build, mas
  não eliminado).
- ⚠️ Se um projeto específico tiver um caso de uso que doa com esses parâmetros, revisitar
  este ADR (não criar exceção silenciosa só naquele projeto) — mantém o baseline coerente pra
  quem vier depois.
