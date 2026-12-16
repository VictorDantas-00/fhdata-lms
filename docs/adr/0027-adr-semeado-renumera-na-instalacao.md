# ADR 0027 — ADR semeado renumera na instalação, nunca chega com número cravado

**Status:** Aceito · 2026-12-15

## Contexto

O instalador de hoje semeia ADRs com o número no nome do arquivo: `0009-…` a `0018-…`. Isso
funciona em repositório vazio e falha em qualquer outro.

A falha não é hipotética, e nem é rara — ela já está **dentro deste repositório**. Os ADRs
0009 a 0013 existem duas vezes: os do boilerplate (`0009-seaweedfs`, `0010-trivy`,
`0011-padroes-prisma`, `0012-pdf-timbrado`, `0013-lint-schema-prisma`) e os do kit
(`0009-estado-derivado-do-git`, `0010-spec-e-o-arquivo-de-estado`, e assim por diante). Foi
commitado assim de propósito, porque consertar à mão aqui seria trabalho jogado fora.

O caso que fecha a discussão apareceu no mapeamento da frota. **O `ocr-heineken` tem 35
ADRs**, e os de 0001 a 0008 são os mesmos arquivos deste boilerplate — mesmos nomes, mesma
numeração. Ele seguiu sozinho até o 0035, com decisões do próprio domínio. Instalar o kit ali
hoje colidiria em **dez números**, sobre um repositório que é o adotante mais avançado da
convenção que o kit existe para espalhar.

E o ADR-0015 já decidiu que o índice de decisões é derivado dos arquivos. Se o índice é
derivado, o número no nome do arquivo é dado, não identidade.

## Decisão

O pacote guarda as sementes **sem número**, e o instalador numera na hora.

1. No pacote, o arquivo é `adr/estado-derivado-do-git.md`, com o cabeçalho
   `# ADR NNNN — Estado de sessão derivado do git`.
2. Na instalação, o kit lê `docs/adr/`, acha o maior número existente, e numera as sementes a
   partir dali, em ordem estável (alfabética pelo slug, para que duas instalações do mesmo kit
   no mesmo repositório deem o mesmo resultado).
3. O `NNNN` do cabeçalho é substituído pelo número atribuído, e as referências cruzadas entre
   as próprias sementes são reescritas junto. **Semente que referencia semente usa o slug,
   nunca o número** — é o que torna a reescrita possível.
4. ADR já instalado nunca é renumerado. O `kit sync` que encontrar uma semente já presente
   pelo slug atualiza o conteúdo e preserva o número.
5. O slug é a chave de identidade da semente, em todo lugar: `.claude/VERSION`, `kit sync`,
   `kit raio-x`.

## Alternativas rejeitadas

- **Faixa reservada para o kit (ex.: 9000+).** Resolve a colisão e cria uma leitura estranha:
  o `docs/adr/` do projeto passa a ter um buraco de 8 mil números no meio. E não resolve dois
  kits — se um dia houver `kit-py`, a faixa precisa ser loteada.
- **Prefixo em vez de número** (`kit-0001-…`). Quebra o ADR-0015, que deriva o índice do
  padrão `NNNN-slug`, e cria duas classes de ADR dentro do mesmo diretório — quando a decisão
  do kit, uma vez instalada, é decisão do projeto como qualquer outra.
- **Pedir ao dev que resolva a colisão.** Instalação que começa com conflito manual é
  instalação que não acontece.
- **Renumerar à mão neste repositório agora.** Não resolve o `ocr-heineken` nem o próximo, e
  os arquivos saem daqui na extração de qualquer forma.

## Consequências

- ➕ O kit passa a ser instalável em repositório que já tem ADR — que são todos os
  interessantes, incluindo o mais maduro da frota.
- ➕ A duplicação 0009–0013 deste repositório deixa de ser dívida e passa a ser o primeiro
  caso de teste da renumeração.
- ➕ O `ocr-heineken`, com 35 ADRs, vira o teste de integração real: se o kit instala ali sem
  colidir, instala em qualquer lugar.
- ➖ O conteúdo das sementes fica proibido de citar número de ADR irmão. É restrição de
  escrita, e precisa de lint no repositório do kit para não ser esquecida.
- ⚠️ A ordem estável da regra 2 é alfabética por slug, o que não é a ordem cronológica das
  decisões. Dois projetos que instalem o mesmo kit terão a mesma ordem entre si, mas ela não
  conta a história na sequência em que as decisões foram tomadas. Se isso incomodar, a saída é
  um campo `ordem` na semente — não mudar o critério depois que houver projetos instalados.
