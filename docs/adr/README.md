# ADR — Architecture Decision Records

Registro das **decisões de arquitetura** — o *porquê* das escolhas estruturais. Cada ADR é
**imutável**: uma vez aceito, não se edita; se a decisão muda, cria-se um novo ADR que
**supersede** o anterior (e marca o antigo como `Substituído por ADR-NNNN`).

Formato (Michael Nygard): **Contexto → Decisão → Consequências**, com um **Status**. Comece a
partir de [`TEMPLATE.md`](./TEMPLATE.md), numerando `0001`, `0002`, … na ordem em que as
decisões são tomadas.

Status possíveis: `Proposto`, `Aceito`, `Substituído por ADR-NNNN`, `Revogado`.

## Índice

O índice **não se escreve aqui**. Ele é derivado dos próprios arquivos `NNNN-slug.md` deste
diretório e impresso pelo hook de estado no início de cada sessão (ADR-0015).

Uma tabela manual envelhece: a que existia aqui parou no ADR-0013 e ficou dezesseis decisões
atrás do diretório. Para ver as decisões vigentes, rode:

```bash
node .claude/hooks/estado.mjs estado
```
