# Guia — Compressão de imagem no upload para object storage

> Para quem: o primeiro projeto nascido deste boilerplate que for implementar um fluxo de
> upload de imagem (anexo, avatar, documento escaneado) contra o object storage (ADR-0009).
> O padrão e a decisão de arquitetura estão no [`ADR-0039`](../adr/0039-compressao-de-imagem-no-upload.md);
> este guia é o "como implementar" — não repita o "porquê" aqui.
>
> Desenho original, com todas as alternativas consideradas e os riscos detalhados: RFC 0002 e
> ADR 0019/0020 no repositório `provisionamento_forecast_hub_plataforma` (projeto onde este
> padrão nasceu, para o `forecast_hub`).

## 1. O padrão, em uma tabela

| Parâmetro | Valor | Por quê (resumo — ver ADR-0039 pra detalhe) |
|---|---|---|
| Formato de saída | WebP | Melhor compressão que JPEG/PNG pra mesmo nível de qualidade visual |
| Qualidade | `quality=80` | Perda imperceptível a olho nu, ganho de tamanho relevante |
| Teto de dimensão | 1920px no lado maior | Imagem abaixo do teto não precisa encolher — não tem ganho real |
| Piso de segurança | 100KB | Abaixo disso, já é leve — processar só arrisca qualidade à toa |
| Exceções | SVG, GIF animado | Vetor não tem "resolução"; GIF animado perderia a animação |
| Falha de processamento | Fail-open (grava original + loga) | Otimização nunca pode bloquear o upload do usuário |

## 2. Onde implementar (camada)

A pipeline roda no **service** que orquestra o upload — antes de chamar o client S3. Nunca no
client, nunca num proxy/sidecar (ver ADR-0039, Alternativas rejeitadas).

```
app/api/.../route.ts        → controller (recebe o arquivo, chama o service)
  server/<domínio>/<x>.service.ts
    1. valida mimetype/tamanho (schema zod)
    2. comprimirImagem(buffer, mimetype)  ← pipeline desta skill/guia
    3. storageClient.put(chaveDoObjeto, bufferFinal, mimetypeFinal)
```

## 3. Esboço da função de compressão (`sharp`)

```ts
import sharp from "sharp";

const TETO_DIMENSAO_PX = 1920;
const PISO_SEGURANCA_BYTES = 100 * 1024;
const QUALIDADE_WEBP = 80;
const MIMETYPES_SEM_PROCESSAMENTO = ["image/svg+xml", "image/gif"]; // GIF: pode refinar
// para só pular se for animado (sharp expõe `pages > 1` no metadata).

type ImagemComprimida = { buffer: Buffer; mimetype: string };

async function comprimirImagem(
  buffer: Buffer,
  mimetypeOriginal: string,
): Promise<ImagemComprimida> {
  if (MIMETYPES_SEM_PROCESSAMENTO.includes(mimetypeOriginal)) {
    return { buffer, mimetype: mimetypeOriginal };
  }

  if (buffer.byteLength < PISO_SEGURANCA_BYTES) {
    return { buffer, mimetype: mimetypeOriginal };
  }

  try {
    const imagem = sharp(buffer);
    const metadata = await imagem.metadata();
    const ladoMaior = Math.max(metadata.width ?? 0, metadata.height ?? 0);

    const pipeline =
      ladoMaior > TETO_DIMENSAO_PX
        ? imagem.resize({
            width: TETO_DIMENSAO_PX,
            height: TETO_DIMENSAO_PX,
            fit: "inside",
            withoutEnlargement: true,
          })
        : imagem;

    const bufferFinal = await pipeline.webp({ quality: QUALIDADE_WEBP }).toBuffer();
    return { buffer: bufferFinal, mimetype: "image/webp" };
  } catch (erro) {
    // fail-open — loga e segue com o original; nunca bloqueia o upload do usuário.
    console.error("Falha ao comprimir imagem, gravando original", { erro });
    return { buffer, mimetype: mimetypeOriginal };
  }
}
```

Ajuste nomes/paths ao `service` real do projeto; isto é esqueleto, não código final — valide
contra o schema de validação de upload que o projeto já tiver (tipo de arquivo aceito, tamanho
máximo antes da compressão).

## 4. `Dockerfile` em multi-stage build

`sharp` precisa de `libvips` nativo. Garanta que o estágio final de produção só carrega o
binário pré-compilado, sem toolchain de build:

```dockerfile
# estágio de build — instala tudo, inclusive o sharp com suas dependências nativas
FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile
COPY . .
RUN yarn build

# estágio final — só o necessário pra rodar
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/package.json ./package.json
# node_modules copiado já inclui o binário pré-compilado do sharp (alpine/linux-x64) —
# não reinstale nem recompile no estágio final.
CMD ["yarn", "start"]
```

Meça o tamanho da imagem antes/depois de adicionar `sharp` (`docker images <nome> --format
"{{.Size}}"`) — parte do critério de aceite de quem implementar isso, conforme o ADR-0039.

## 5. Script de reprocessamento sob demanda

Só necessário se o projeto já tiver imagens não-comprimidas no bucket antes de adotar este
padrão. **Nunca** automático em deploy — roda manualmente, com backup do bucket antes (mesma
disciplina de qualquer operação em massa contra dado de produção).

```ts
// scripts/reprocessar-imagens-bucket.ts (esqueleto — adapte ao client S3 do projeto)
import { comprimirImagem } from "@/server/<dominio>/<x>.service"; // ajuste o import real

async function main() {
  const objetos = await storageClient.listAll(); // pagine se o bucket for grande
  for (const objeto of objetos) {
    if (!objeto.mimetype.startsWith("image/")) continue;
    const bufferOriginal = await storageClient.get(objeto.chave);
    const { buffer, mimetype } = await comprimirImagem(bufferOriginal, objeto.mimetype);
    if (mimetype === objeto.mimetype && buffer.equals(bufferOriginal)) continue; // já otimizado
    await storageClient.put(objeto.chave, buffer, mimetype);
    console.log(`Reprocessado: ${objeto.chave}`);
  }
}

main();
```

## 6. Checklist de validação manual

- [ ] Upload de imagem grande (ex. foto de celular, >3000px) → sai em WebP, ≤1920px no lado
      maior, peso bem menor.
- [ ] Upload de imagem pequena (<100KB) → grava sem alteração (mesmo mimetype/tamanho).
- [ ] Upload de SVG → grava sem alteração.
- [ ] Upload de GIF animado → grava sem alteração, animação intacta.
- [ ] Upload de arquivo corrompido/inválido como imagem → não derruba a requisição (fail-open,
      log de aviso aparece).
- [ ] Tamanho da imagem Docker do projeto medido antes/depois de adicionar `sharp`.
