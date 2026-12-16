#!/usr/bin/env node
// Instalador e atualizador do kit de estado.
//
//   node scripts/kit.mjs doctor [--em <projeto>]     confere pré-requisitos, não escreve
//   node scripts/kit.mjs instalar --em <projeto>     instala (pede autorização antes)
//   node scripts/kit.mjs sync --de <kit>             atualiza um projeto já instalado
//
// Em `sync`, --de aceita um caminho local OU a URL do repositório do kit, com
// `#<ref>` opcional. Sem ref, a tag mais recente.
//
// Origem = a cópia do kit de onde este script está rodando. Destino = --em, ou
// CLAUDE_PROJECT_DIR, ou o diretório atual. Os caminhos do kit são os mesmos nos
// dois lados, então instalar e atualizar são a mesma cópia com listas diferentes.
//
// Decisão (D16): o kit NUNCA instala dependência, não pede credencial e não liga
// hook sem autorização explícita. `gh` e Docker são opcionais — sem eles o kit
// funciona inteiro, só não sabe do CI nem sobe o Sonar local.

import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve, sep } from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";

// Arquivos do KIT: instalados e sobrescritos pelo `sync`.
const ORIGEM = dirname(dirname(fileURLToPath(import.meta.url)));

function argumento(nome) {
  const i = process.argv.indexOf(nome);
  return i !== -1 ? process.argv[i + 1] : null;
}

const DESTINO = resolve(argumento("--em") ?? process.env.CLAUDE_PROJECT_DIR ?? process.cwd());

// --- fontes ------------------------------------------------------------------
//
// Cada pacote declara o que entrega num `kit.manifesto.json`. O instalador lê daqui
// em vez de ter as listas no código, e é o que mantém a regra 1 do ADR-0025: o
// @fhdata/kit não conhece um único nome de arquivo do @fhdata/kit-next. A camada de
// stack chega por `--com <caminho>`, e um terceiro pacote (@fhdata/kit-py) nasce sem
// tocar numa linha daqui.

function valoresDe(nome) {
  return process.argv.reduce((lista, arg, i) => (arg === nome && process.argv[i + 1] ? [...lista, process.argv[i + 1]] : lista), []);
}

function lerManifesto(base) {
  const caminho = join(base, "kit.manifesto.json");
  if (!existsSync(caminho)) return null;
  try {
    return JSON.parse(readFileSync(caminho, "utf8"));
  } catch (erro) {
    log(`Manifesto ilegível em ${caminho}: ${erro.message}`);
    return null;
  }
}

function fontesDe(primeira, extras = []) {
  return [primeira, ...extras, ...valoresDe("--com").map((c) => resolve(c))]
    .map((base) => ({ base, manifesto: lerManifesto(base) }))
    .filter(({ manifesto }) => manifesto);
}

const sementesDeclaradas = (fontes) =>
  fontes.flatMap(({ base, manifesto }) => (manifesto.sementes ?? []).map(([de, para]) => ({ base, de, para })));

// Ordem alfabética pelo slug, estável entre execuções: duas instalações do mesmo
// conjunto de pacotes no mesmo repositório dão a mesma numeração.
const sementesAdrDeclaradas = (fontes) =>
  fontes.flatMap(({ base, manifesto }) => {
    const dir = manifesto.sementesAdr;
    if (!dir || !existsSync(join(base, dir))) return [];
    return readdirSync(join(base, dir))
      .filter((f) => f.endsWith(".md") && f !== "README.md" && f !== "TEMPLATE.md")
      .map((f) => ({ base, dir, slug: f.slice(0, -3) }));
  }).sort((a, b) => a.slug.localeCompare(b.slug));

function log(t = "") {
  process.stdout.write(`${t}\n`);
}

function existeComando(cmd, args = ["--version"]) {
  try {
    execFileSync(cmd, args, { stdio: "ignore", timeout: 8_000 });
    return true;
  } catch {
    return false;
  }
}

// Pergunta arquivo a arquivo. Quem só quer ver o que mudou, sem escrever, para antes
// daqui com `--nenhum`.
//
// `--sim` NÃO vale para semente, e isso é deliberado. Ele existe para o uso não
// interativo, onde aceitar arquivo do kit é seguro — eles são do kit, e sobrescrever é o
// que o sync faz. Semente é do projeto: ela carrega decisão escrita lá dentro, e um
// `--sim` que a sobrescrevesse apagaria o CLAUDE.md de quem rodou o comando sem terminal.
// Para aceitar semente sem terminal é preciso dizer isso em voz alta, com `--sementes`.
async function confirmarCada(perguntas) {
  if (process.argv.includes("--sementes")) return new Set(perguntas);
  if (process.argv.includes("--sim")) {
    if (!process.stdin.isTTY) {
      log("  (--sim não aceita semente: ela é do projeto. Para aceitá-las sem terminal, use --sementes.)");
      return new Set();
    }
  }
  if (!process.stdin.isTTY) {
    log("Sem terminal interativo para escolher arquivo a arquivo. Use --sim (aceita tudo) ou --nenhum.");
    return new Set();
  }
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const aceitos = new Set();
  for (const pergunta of perguntas) {
    const r = (await rl.question(`  atualizar ${pergunta}? [s/N] `)).trim().toLowerCase();
    if (r === "s" || r === "sim") aceitos.add(pergunta);
  }
  rl.close();
  return aceitos;
}

async function confirmar(pergunta) {
  if (process.argv.includes("--sim")) return true;
  if (!process.stdin.isTTY) {
    log("Sem terminal interativo para confirmar. Repita com --sim se é isso mesmo que você quer.");
    return false;
  }
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const r = (await rl.question(`${pergunta} [s/N] `)).trim().toLowerCase();
  rl.close();
  return r === "s" || r === "sim";
}

function copiar(de, para) {
  mkdirSync(dirname(para), { recursive: true });
  copyFileSync(de, para);
}

// Os eventos de hook que um settings.json declara. O kit entrega os ARQUIVOS de
// hook (DO_KIT, o sync sobrescreve) mas não o settings.json do projeto — então um
// projeto instalado numa versão antiga recebe um hook novo em disco e nunca o
// executa. Falha silenciosa, que é a classe de bug que este kit existe para
// eliminar. Daí comparar a FIAÇÃO, não só os arquivos. Ver ADR-0018.
function eventosDeHook(caminho) {
  try {
    return Object.keys(JSON.parse(readFileSync(caminho, "utf8")).hooks ?? {});
  } catch {
    return null; // ausente ou ilegível
  }
}

function fiacaoFaltante(origem) {
  const declarados = eventosDeHook(join(origem, ".claude", "settings.kit.json")) ?? [];
  const ligados = eventosDeHook(join(DESTINO, ".claude", "settings.json"));
  if (ligados === null) return { nunca: true, faltando: declarados };
  return { nunca: false, faltando: declarados.filter((e) => !ligados.includes(e)) };
}

// Acrescenta SÓ os eventos ausentes e preserva o resto: o settings.json é do
// projeto, o kit não reescreve o que já está configurado nele.
function ligarEventos(origem, eventos) {
  const destino = join(DESTINO, ".claude", "settings.json");
  const doKit = JSON.parse(readFileSync(join(origem, ".claude", "settings.kit.json"), "utf8"));
  const atual = JSON.parse(readFileSync(destino, "utf8"));
  atual.hooks ??= {};
  for (const evento of eventos) atual.hooks[evento] = doKit.hooks[evento];
  writeFileSync(destino, JSON.stringify(atual, null, 2) + "\n", "utf8");
}

function doctor() {
  const node = process.versions.node.split(".").map(Number);
  const checagens = [
    ["node >= 20", node[0] >= 20, `encontrado ${process.versions.node}`, true],
    ["git", existeComando("git"), "necessário para o hook de estado", true],
    ["destino é repositório git", existsSync(join(DESTINO, ".git")), DESTINO, true],
    ["yarn", existeComando("yarn"), "o gate (/quality-check) usa yarn", false],
    ["husky no destino", existsSync(join(DESTINO, ".husky")), "sem ele o contrato não entra no pre-push", false],
    ["docker", existeComando("docker"), "opcional — Sonar local e banco de dev", false],
    ["gh autenticado", existeComando("gh", ["auth", "status"]), "opcional — sem ele o relatório diz 'CI: indeterminado'", false],
    // A fiação é o elo fraco da distribuição: hook em disco e não ligado não dá
    // erro nenhum, só não roda.
    [
      "fiação dos hooks completa",
      (() => {
        const f = fiacaoFaltante(ORIGEM);
        return !f.nunca && f.faltando.length === 0;
      })(),
      "`kit:sync` liga os eventos que faltarem",
      false,
    ],
    // Com tool search (padrão), a definição de cada ferramenta MCP carrega sob
    // demanda e não entra no prefixo da sessão — que é relido em TODA requisição
    // (mediana medida: 41 mil tokens, ~10% de toda a releitura). Ver ADR-0017.
    [
      "tool search ligado",
      process.env.ENABLE_TOOL_SEARCH !== "false" && !process.env.ANTHROPIC_BASE_URL,
      "sem ele, todo servidor MCP entra inteiro no prefixo de cada sessão",
      false,
    ],
  ];
  let bloqueia = false;
  const versaoInstalada = (() => {
    try {
      return readFileSync(join(DESTINO, ".claude", "VERSION"), "utf8").trim();
    } catch {
      return "(não instalado)";
    }
  })();
  log(`Destino: ${DESTINO}  ·  kit ${versaoInstalada}`);
  log("Pré-requisitos:");
  for (const [nome, ok, detalhe, obrigatorio] of checagens) {
    if (!ok && obrigatorio) bloqueia = true;
    log(`  ${ok ? "ok   " : obrigatorio ? "FALTA" : "–    "} ${nome}${detalhe ? ` · ${detalhe}` : ""}`);
  }
  log(bloqueia ? "\nFalta item obrigatório: resolva antes de instalar." : "\nPronto para instalar.");
  return bloqueia ? 1 : 0;
}

// Skill não é só o SKILL.md: `modelar-schema-prisma` carrega fontes, o timbrado em PDF,
// o gerador em Python e a referência de formato, e o SKILL.md os invoca por caminho.
// Copiar só o markdown instalava uma skill que falha na primeira execução.
function arquivosDe(base, relativo) {
  const abs = join(base, relativo);
  if (!existsSync(abs)) return [];
  return readdirSync(abs, { withFileTypes: true }).flatMap((entrada) =>
    entrada.isDirectory() ? arquivosDe(base, join(relativo, entrada.name)) : [join(relativo, entrada.name)],
  );
}

function arquivosDoKit(fontes) {
  return fontes.flatMap(({ base, manifesto }) => [
    ...(manifesto.doKit ?? []).filter((f) => existsSync(join(base, f))).map((rel) => ({ base, rel })),
    ...(manifesto.skills ?? []).flatMap((skill) =>
      arquivosDe(base, join(".claude", "skills", skill)).map((rel) => ({ base, rel })),
    ),
  ]);
}

// Skill declarada no manifesto e ausente do pacote. O instalador entregava as outras
// e saía com 0: o projeto ficava sem ela e nada no `sync` tinha como perceber, porque
// o sync só compara o que encontra. Declarar é prometer.
function skillsDeclaradasAusentes(fontes) {
  return fontes.flatMap(({ base, manifesto }) =>
    (manifesto.skills ?? [])
      .filter((skill) => arquivosDe(base, join(".claude", "skills", skill)).length === 0)
      .map((skill) => `${manifesto.pacote}: ${skill}`),
  );
}

// ---------------------------------------------------------------------------
// Sementes de ADR: o pacote guarda sem número, o instalador numera na hora.
//
// Número cravado só funciona em repositório vazio. Este boilerplate já tem ADR 0001
// a 0029 e o `ocr-heineken` chegou ao 0035 sozinho — instalar sementes 0009 a 0018
// ali colidiria em dez números, sobre o adotante mais avançado da convenção.
// Como o índice é derivado dos arquivos, o número é dado, não identidade: a
// identidade é o slug.
// ---------------------------------------------------------------------------

// Lê `docs/adr/` do destino e devolve { maior, porSlug }. Semente já instalada é
// reconhecida pelo slug e NUNCA renumerada.
function adrsDoDestino() {
  const abs = join(DESTINO, "docs", "adr");
  const achados = { maior: 0, porSlug: new Map() };
  if (!existsSync(abs)) return achados;
  for (const arquivo of readdirSync(abs)) {
    const m = /^(\d{4})-(.+)\.md$/.exec(arquivo);
    if (!m) continue;
    const numero = Number(m[1]);
    if (numero > achados.maior) achados.maior = numero;
    achados.porSlug.set(m[2], m[1]);
  }
  return achados;
}

// Plano de numeração: o que entra, com que número, e o que já existe e fica como está.
function planoDeAdr(fontes) {
  const { maior, porSlug } = adrsDoDestino();
  const numeroPorSlug = new Map(porSlug);
  const novos = [];
  const declaradas = sementesAdrDeclaradas(fontes);
  const numeroDe = (indice) => String(maior + indice).padStart(4, "0");
  declaradas
    .filter(({ slug }) => !numeroPorSlug.has(slug))
    .forEach((semente, indice) => {
      const numero = numeroDe(indice + 1);
      numeroPorSlug.set(semente.slug, numero);
      novos.push({ ...semente, numero, para: join("docs", "adr", `${numero}-${semente.slug}.md`) });
    });
  const slugs = declaradas.map(({ slug }) => slug);
  return { novos, numeroPorSlug, jaInstalados: [...porSlug.keys()].filter((s) => slugs.includes(s)) };
}

// Conteúdo que a semente deveria ter hoje, vinda da origem. ADR passa pela
// renderização para que o número preservado e as referências fiquem certos.
function conteudoDaSemente(semente, fontes) {
  const { numeroPorSlug } = planoDeAdr(fontes);
  if (!semente.slug) return resolverReferencias(readFileSync(join(semente.base, semente.de), "utf8"), numeroPorSlug);
  return renderizarSemente(semente, numeroPorSlug.get(semente.slug), numeroPorSlug);
}

// Sementes presentes no destino cujo conteúdo divergiu do que o kit entrega hoje.
// Semente ausente não entra: entregar semente nova é trabalho do `instalar`.
function sementesDesatualizadas(fontes) {
  const candidatas = sementesDeclaradas(fontes).filter(({ base, de }) => existsSync(join(base, de)));
  const { numeroPorSlug } = planoDeAdr(fontes);
  for (const semente of sementesAdrDeclaradas(fontes)) {
    const numero = numeroPorSlug.get(semente.slug);
    if (!numero) continue;
    candidatas.push({ ...semente, para: join("docs", "adr", `${numero}-${semente.slug}.md`) });
  }
  return candidatas.filter((semente) => {
    const destino = join(DESTINO, semente.para);
    if (!existsSync(destino)) return false;
    try {
      return readFileSync(destino, "utf8") !== conteudoDaSemente(semente, fontes);
    } catch {
      return false;
    }
  });
}

// Substitui o NNNN do cabeçalho e resolve ADR-{{slug}} para o número atribuído.
function resolverReferencias(texto, numeroPorSlug) {
  return texto.replace(/ADR-\{\{([a-z0-9-]+)\}\}/g, (bruto, alvo) => {
    const n = numeroPorSlug.get(alvo);
    if (!n) return bruto;
    return `ADR-${n}`;
  });
}

function renderizarSemente(semente, numero, numeroPorSlug) {
  const texto = readFileSync(join(semente.base, semente.dir, `${semente.slug}.md`), "utf8");
  return resolverReferencias(texto.replace(/^# ADR NNNN —/m, `# ADR ${numero} —`), numeroPorSlug);
}

// Arquivo do kit também cita ADR, e o número da semente só existe depois de instalada:
// no repositório do kit ela não tem número, e em cada projeto tem um diferente. Um hook
// que diz "ADR-0013" acerta no repositório onde foi escrito e mente em todos os outros.
// Por isso a resolução de ADR-{{slug}} vale aqui também, e não só nas sementes.
//
// Só arquivo de texto passa pela renderização: a skill de schema carrega PDF e fontes, e
// lê-los como utf8 para reescrever corromperia o binário.
const RENDERIZAVEIS = /\.(md|mjs|cjs|js|json|ts|tsx|yml|yaml)$/i;

// --- checklist de camadas ---------------------------------------------------
//
// A lista das camadas viveu em dois lugares — a constante do hook e o checklist
// do TEMPLATE.md — e quem mudasse a arquitetura precisava lembrar dos dois.
// Agora há uma fonte só, o mapa (ADR-0030), e o checklist
// é derivado dele aqui, na instalação. Sem mapa, o template diz isso em vez de
// vir com um checklist vazio que parece uma feature sem camada nenhuma.

const DIR_MAPAS = join(".claude", "kit", "camadas");
const ABRE_CAMADAS = "<!-- kit:camadas -->";
const FECHA_CAMADAS = "<!-- /kit:camadas -->";

// Só UM arquivo tem o checklist derivado — o template da spec, que é o que a
// regra 7 do ADR-0030 nomeia. Procurar o marcador em todo
// arquivo de texto seria mutilar quem apenas o DOCUMENTA: dois comandos, uma
// semente de ADR e este próprio script carregam os marcadores como literal, e a
// primeira versão desta função reescreveu o código-fonte dela mesma.
const TEMPLATE_DE_SPEC = join("docs", "features", "TEMPLATE.md");

function arquivosDeMapa(base) {
  const dir = join(base, DIR_MAPAS);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((arquivo) => {
      try {
        return { arquivo, camadas: JSON.parse(readFileSync(join(dir, arquivo), "utf8")).camadas ?? [] };
      } catch {
        return { arquivo, camadas: [] };
      }
    });
}

// Mesma precedência que o hook aplica em tempo de execução: o `camadas` do
// .fhkit.json do projeto substitui os mapas dos pacotes, não os completa.
function camadasParaChecklist(fontes) {
  try {
    const doProjeto = JSON.parse(readFileSync(join(DESTINO, ".fhkit.json"), "utf8")).camadas;
    if (Array.isArray(doProjeto)) return doProjeto;
  } catch {
    // sem .fhkit.json, ou ilegível: vale o que os pacotes entregam
  }
  // A origem desta rodada manda no mapa que ela carrega; o que já está instalado
  // e não veio nesta rodada continua valendo. Um `sync` sem `--com` não pode
  // apagar do checklist a stack que o projeto instalou.
  const daOrigem = fontes.flatMap(({ base }) => arquivosDeMapa(base));
  const nomes = new Set(daOrigem.map(({ arquivo }) => arquivo));
  const doDestino = arquivosDeMapa(DESTINO).filter(({ arquivo }) => !nomes.has(arquivo));
  return [...daOrigem, ...doDestino].flatMap(({ camadas }) => camadas);
}

function renderizarChecklistDeCamadas(texto, camadas) {
  const inicio = texto.indexOf(ABRE_CAMADAS);
  const fim = texto.indexOf(FECHA_CAMADAS);
  if (inicio === -1 || fim === -1 || fim < inicio) return texto;
  const linhas = camadas.length
    ? camadas
        .filter(({ nome }) => typeof nome === "string" && nome.trim())
        .map(({ nome, descricao }) => `- [ ] ${nome.trim()}${descricao ? ` — ${descricao}` : ""}`)
    : [`<!-- Nenhum mapa de camadas instalado: veja ${DIR_MAPAS.split(sep).join("/")}/ ou a chave \`camadas\` do .fhkit.json. -->`];
  return `${texto.slice(0, inicio + ABRE_CAMADAS.length)}\n${linhas.join("\n")}\n${texto.slice(fim)}`;
}

// Devolve o texto que o arquivo de origem terá no destino, ou null quando a cópia
// é byte a byte. O `sync` precisa disto tanto quanto a cópia: comparar a origem
// CRUA com o destino marca todo arquivo renderizado como "mudou" em todo sync,
// para sempre — e quem vê a mesma lista toda vez para de ler a lista.
function textoRenderizado(de, para, numeroPorSlug, camadas) {
  if (!RENDERIZAVEIS.test(de)) return null;
  const texto = readFileSync(de, "utf8");
  const comAdr = resolverReferencias(texto, numeroPorSlug);
  const renderizado = para.endsWith(TEMPLATE_DE_SPEC) ? renderizarChecklistDeCamadas(comAdr, camadas) : comAdr;
  return renderizado === texto ? null : renderizado;
}

function copiarResolvendo(de, para, numeroPorSlug, camadas = []) {
  const renderizado = textoRenderizado(de, para, numeroPorSlug, camadas);
  if (renderizado === null) return copiar(de, para);
  mkdirSync(dirname(para), { recursive: true });
  writeFileSync(para, renderizado, "utf8");
}

async function instalar() {
  if (DESTINO === ORIGEM) {
    log("Origem e destino são o mesmo diretório. Use --em <caminho do projeto>.");
    return 1;
  }
  if (doctor() !== 0) return 1;

  // As sementes vivem em `modelo/`, que só existe no repositório do kit. Rodar o
  // instalador a partir de uma cópia já instalada num projeto chegava até a escrita e
  // estourava um ENOENT cru, deixando o destino pela metade.
  const origens = fontesDe(ORIGEM);
  if (!origens.length) {
    log(`\nNenhum kit.manifesto.json em ${ORIGEM}. Aponte para o pacote do kit, não para um projeto que o instalou.`);
    return 1;
  }

  const sementesAusentes = sementesDeclaradas(origens).filter(({ base, de }) => !existsSync(join(base, de)));
  const skillsAusentes = skillsDeclaradasAusentes(origens);
  if (sementesAusentes.length || skillsAusentes.length || sementesAdrDeclaradas(origens).length === 0) {
    log(`\nOrigem incompleta: ${ORIGEM}`);
    for (const { de } of sementesAusentes) log(`  falta a semente ${de}`);
    for (const skill of skillsAusentes) log(`  skill declarada e ausente — ${skill}`);
    log("  Aponte para o pacote do kit (o que tem `modelo/`), não para um projeto que o instalou.");
    return 1;
  }

  const adr = planoDeAdr(origens);

  const doKit = arquivosDoKit(origens);
  const sementesNovas = sementesDeclaradas(origens).filter(({ para }) => !existsSync(join(DESTINO, para)));
  const sementesExistentes = sementesDeclaradas(origens).filter(({ para }) => existsSync(join(DESTINO, para)));

  const settings = join(DESTINO, ".claude", "settings.json");
  const ligarHooks = !existsSync(settings);
  const gitignore = join(DESTINO, ".gitignore");
  const temIgnore = existsSync(gitignore) && readFileSync(gitignore, "utf8").includes(".claude/.cache/");
  const prePush = join(DESTINO, ".husky", "pre-push");
  const porPrePush = existsSync(join(DESTINO, ".husky")) && !existsSync(prePush);

  log(`\nSerão copiados ${doKit.length} arquivos de ${origens.map(({ manifesto }) => manifesto.pacote).join(" + ")}.`);
  if (sementesNovas.length) {
    log("\nSementes (entregues uma vez, suas a partir daí):");
    for (const { para } of sementesNovas) log(`  - ${para}`);
  }
  if (adr.novos.length) {
    log(`\nSementes de ADR, numeradas a partir do maior existente em docs/adr/:`);
    for (const { slug, para } of adr.novos) log(`  - ${para}  (slug ${slug})`);
  }
  if (adr.jaInstalados.length) {
    log("\nSementes de ADR já presentes pelo slug — número preservado, conteúdo não tocado:");
    for (const slug of adr.jaInstalados) log(`  - ${slug} é o ADR ${adr.numeroPorSlug.get(slug)}`);
  }
  if (sementesExistentes.length) {
    log("\nJá existem no destino e NÃO serão tocados:");
    for (const { de, para } of sementesExistentes) log(`  - ${para}  (compare à mão com ${de} do kit)`);
  }
  log("\nAlém disso:");
  const eventosDoKit = eventosDeHook(join(ORIGEM, ".claude", "settings.kit.json")) ?? [];
  if (ligarHooks) log(`  - .claude/settings.json — liga os hooks ${eventosDoKit.join(", ")} (hoje inertes em settings.kit.json)`);
  if (!temIgnore) log("  - .gitignore — ignora .claude/.cache/, onde mora o estado derivado");
  if (porPrePush) log("  - .husky/pre-push — roda o contrato de estado antes do push");
  log("\nO que passa a rodar sozinho, e o que cada um faz:");
  log("  estado.mjs  — no início da sessão e a cada parada. Lê git, specs e (se houver gh) o CI;");
  log("                escreve só em .claude/.cache/. Avisa quando o contexto passa de 200 mil tokens.");
  log("  higiene.mjs — ANTES de cada Read e de cada Bash. Confere o tamanho do arquivo a ser lido e");
  log("                RECUSA leitura inteira acima de 40 KB, pedindo grep + leitura por faixa.");
  log("                Ele PODE BLOQUEAR uma chamada de ferramenta — é o ponto desta autorização.");
  log("  Nenhum dos dois acessa a rede, lê credencial ou escreve fora de .claude/.cache/.");

  if (!(await confirmar("\nAutoriza?"))) {
    log("Nada foi escrito.");
    return 1;
  }

  const camadas = camadasParaChecklist(origens);
  for (const { base, rel } of doKit) copiarResolvendo(join(base, rel), join(DESTINO, rel), adr.numeroPorSlug, camadas);
  log(`  copiados ${doKit.length} arquivos do kit`);
  for (const { base, de, para } of sementesNovas) {
    // Semente também cita ADR, e pelo mesmo motivo das outras: o número só existe
    // depois de instalada. Entregá-la crua fazia `ADR-{{slug}}` aterrissar literal
    // no projeto — em silêncio, porque nada compara semente com nada.
    copiarResolvendo(join(base, de), join(DESTINO, para), adr.numeroPorSlug);
    log(`  semente ${para}`);
  }
  for (const semente of adr.novos) {
    const destino = join(DESTINO, semente.para);
    mkdirSync(dirname(destino), { recursive: true });
    writeFileSync(destino, renderizarSemente(semente, semente.numero, adr.numeroPorSlug), "utf8");
    log(`  semente ${semente.para}`);
  }
  if (ligarHooks) {
    copiar(join(ORIGEM, ".claude", "settings.kit.json"), settings);
    log("  escrito .claude/settings.json");
  }
  if (!temIgnore) {
    const atual = existsSync(gitignore) ? readFileSync(gitignore, "utf8") : "";
    writeFileSync(gitignore, `${atual.replace(/\s*$/, "")}\n\n# estado derivado do kit (nunca versionado — ver CLAUDE.md)\n.claude/.cache/\n`, "utf8");
    log("  atualizado .gitignore");
  }
  if (porPrePush) {
    writeFileSync(prePush, "node .claude/hooks/contrato.mjs\n", { mode: 0o755 });
    log("  escrito .husky/pre-push");
  }

  log("\nFaltam dois passos manuais (o kit não edita arquivo que é seu):");
  log('  1. package.json → "kit:doctor": "node scripts/kit.mjs doctor", "kit:sync": "node scripts/kit.mjs sync"');
  log("  2. eslint.config.mjs → import { regrasDoKit } from './eslint.kit.mjs' e espalhe no defineConfig");
  log("  (o índice de ADR não precisa de passo manual: o hook o deriva dos arquivos — ADR-0015)");
  log("\nDepois: abra o Claude Code no projeto e rode /feature.");
  return 0;
}

// --- origem remota -----------------------------------------------------------
//
// `sync --de <caminho>` exigia um clone do kit já na máquina. O caminho feliz
// escondia a pior falha possível para esta ferramenta: com o clone velho, o sync
// compara contra um kit antigo e responde "Nada a atualizar" — errado, e calado.
// Agora --de também aceita a URL do repositório; sem `#<ref>`, a tag mais recente.

const TEMPORARIOS = [];

// Ordem numérica por segmento. Comparadas como texto, "v1.9.1" > "v1.11.0" — e o
// sync buscaria uma tag velha para então jurar que o projeto está em dia.
function compararVersao(a, b) {
  const partes = (tag) =>
    tag
      .replace(/^v/, "")
      .split(".")
      .map((n) => Number.parseInt(n, 10) || 0);
  const [esquerda, direita] = [partes(a), partes(b)];
  const tamanho = Math.max(esquerda.length, direita.length);
  const primeiraDiferenca = Array.from({ length: tamanho }, (_, i) => (esquerda[i] ?? 0) - (direita[i] ?? 0)).find(
    (d) => d !== 0,
  );
  return primeiraDiferenca ?? 0;
}

function ultimaTag(url) {
  const saida = execFileSync("git", ["ls-remote", "--tags", "--refs", url], { encoding: "utf8" });
  const tags = saida
    .split("\n")
    .map((linha) => linha.split("refs/tags/")[1])
    .filter(Boolean);
  return tags.length ? tags.sort(compararVersao).at(-1) : null;
}

// Devolve null em qualquer falha, depois de dizer o que houve: sem origem não há
// comparação, e seguir com meia origem daria um diff que mente.
function clonarOrigem(alvo) {
  const [url, refPedida] = alvo.split("#");
  const ref = refPedida || (() => {
    try {
      return ultimaTag(url);
    } catch {
      return null;
    }
  })();
  if (!ref) {
    log(`Não consegui resolver uma tag em ${url}.`);
    log("  Confira o acesso (`ssh -T git@github.com`) ou passe a referência: --de <url>#<ref>");
    return null;
  }
  const dir = mkdtempSync(join(tmpdir(), "fh-kit-origem-"));
  TEMPORARIOS.push(dir);
  try {
    execFileSync("git", ["clone", "--depth", "1", "--branch", ref, url, dir], { stdio: ["ignore", "ignore", "pipe"] });
  } catch (erro) {
    log(`Não consegui clonar ${url} em ${ref}.`);
    log(`  ${String(erro?.stderr ?? erro?.message ?? erro).trim().split("\n").slice(-1)[0]}`);
    return null;
  }
  return { dir, ref };
}

async function sync() {
  // Rodando por `npx -p git+...#tag fh-kit sync --em <projeto>`, este script já está
  // dentro de um clone do kit na tag pedida: ele é a origem, e exigir --de seria pedir
  // de novo o que o npx acabou de buscar. Só vale quando a origem é mesmo um pacote do
  // kit — dentro de um projeto instalado, ORIGEM é o projeto, e aí o uso é impresso.
  const pedido = argumento("--de") ?? (lerManifesto(ORIGEM) ? ORIGEM : null);
  if (!pedido) {
    log("Uso: node scripts/kit.mjs sync --de <caminho local do kit | URL do repositório[#ref]>");
    return 1;
  }
  // Caminho que existe aqui é clone local; o resto é remoto. Sem sniffing de
  // esquema: `file://`, `git@` e `https://` entram todos pelo mesmo lugar.
  const remoto = existsSync(pedido) ? null : clonarOrigem(pedido);
  if (!existsSync(pedido) && !remoto) return 1;
  const origem = remoto ? join(remoto.dir, "packages", "kit") : pedido;
  // Quando a origem veio do git ou do próprio clone em que este script roda, o pacote
  // de stack é irmão dela: somá-lo sozinho evita um sync que se diz completo e deixa o
  // eslint.kit.mjs e as skills de camada para trás. Com --de explícito nada muda — ali
  // quem escolhe os pacotes é quem chamou, por --com.
  const irmaoDeStack = join(dirname(origem), "kit-next");
  const extras = !argumento("--de") || remoto ? [irmaoDeStack].filter((d) => existsSync(join(d, "kit.manifesto.json"))) : [];
  if (remoto) log(`Origem: ${pedido.split("#")[0]} em ${remoto.ref}`);
  if (remoto && !existsSync(origem)) {
    log(`  o clone não tem packages/kit — ${remoto.ref} é do repositório certo?`);
    return 1;
  }
  const versao = (base) => {
    try {
      return readFileSync(join(base, ".claude", "VERSION"), "utf8").trim();
    } catch {
      return "(não instalado)";
    }
  };
  log(`Kit local ${versao(DESTINO)} → origem ${versao(origem)}`);

  const fontes = fontesDe(resolve(origem), extras);
  if (!fontes.length) {
    log(`\nNenhum kit.manifesto.json em ${origem}.`);
    return 1;
  }

  const fiacao = fiacaoFaltante(origem);
  if (fiacao.nunca) {
    log("\n.claude/settings.json não existe no destino: o kit está em disco e inerte. Rode `instalar`.");
  } else if (fiacao.faltando.length) {
    log(`\nFIAÇÃO DEFASADA: o kit declara ${fiacao.faltando.join(", ")} e o settings.json deste projeto não.`);
    log("  Sem isso o arquivo do hook é atualizado e nunca executa — a pior falha possível, porque é silenciosa.");
  }

  const { numeroPorSlug } = planoDeAdr(fontes);
  const camadas = camadasParaChecklist(fontes);

  const diferentes = arquivosDoKit(fontes).filter(({ base, rel }) => {
    const b = join(DESTINO, rel);
    if (!existsSync(b)) return true;
    try {
      const de = join(base, rel);
      return (textoRenderizado(de, b, numeroPorSlug, camadas) ?? readFileSync(de, "utf8")) !== readFileSync(b, "utf8");
    } catch {
      return true;
    }
  });

  const ligarAgora = fiacao.faltando.length > 0 && !fiacao.nunca;

  // Arquivos iguais NÃO quer dizer nada a fazer: a fiação pode estar velha.
  // Sair aqui deixaria o hook em disco e inerte, que é o bug que a comparação de
  // fiação existe para pegar.
  if (!diferentes.length && !ligarAgora && !sementesDesatualizadas(fontes).length) {
    log("Nada a atualizar: arquivos e fiação já estão na versão da origem.");
    return 0;
  }

  if (diferentes.length) log("\nArquivos do kit que mudaram:");
  for (const { base, rel } of diferentes) {
    if (!existsSync(join(DESTINO, rel))) {
      log(`  - ${rel}  (novo)`);
      continue;
    }
    log(`  - ${rel}`);
    try {
      // --no-index sai com 1 quando há diferença: é o caso normal aqui, não erro.
      execFileSync("git", ["--no-pager", "diff", "--no-index", "--stat", join(DESTINO, rel), join(base, rel)], { stdio: "inherit" });
    } catch {
      /* diferença encontrada ou git ausente: a lista já basta */
    }
  }
  // Sementes também envelhecem. Antes o sync as declarava intocáveis em bloco, e o
  // dev nunca ficava sabendo que o CLAUDE.md ou um ADR do kit tinha mudado. Agora elas
  // entram na conversa — uma a uma, porque semente instalada é do projeto: ele pode
  // ter escrito decisão própria dentro dela, e sobrescrever em bloco apagaria isso.
  const sementesMudadas = sementesDesatualizadas(fontes);
  if (sementesMudadas.length) {
    log("\nSementes que mudaram no kit (seu arquivo pode ter edição sua — escolha uma a uma):");
    for (const { para } of sementesMudadas) {
      log(`  - ${para}`);
      try {
        execFileSync("git", ["--no-pager", "diff", "--no-index", "--stat", join(DESTINO, para), "-"], {
          input: conteudoDaSemente(sementesMudadas.find((x) => x.para === para), fontes),
          stdio: ["pipe", "inherit", "ignore"],
        });
      } catch {
        /* diferença encontrada ou git ausente: a lista já basta */
      }
    }
  }
  log(`\nNunca tocados pelo sync: docs/features/**/NNNN-*.md`);
  if (ligarAgora) {
    log(`\nSerão ACRESCENTADOS ao seu .claude/settings.json os eventos: ${fiacao.faltando.join(", ")}.`);
    log("  O resto do arquivo fica como está — o kit não reescreve o que você configurou.");
  }
  // `--nenhum` é o modo "me mostre e não encoste": tudo acima já foi listado, e
  // daqui para baixo só há escrita. Sair aqui com 0 é o que o diferencia de uma
  // recusa — não há nada errado em querer só ver.
  if (process.argv.includes("--nenhum")) {
    log("\n--nenhum: nada foi escrito.");
    return 0;
  }
  if (!(await confirmar("\nAplicar?"))) {
    log("Nada foi escrito.");
    return 1;
  }
  if (ligarAgora) {
    ligarEventos(origem, fiacao.faltando);
    log(`  ligado em .claude/settings.json: ${fiacao.faltando.join(", ")}`);
  }
  for (const { base, rel } of diferentes) {
    copiarResolvendo(join(base, rel), join(DESTINO, rel), numeroPorSlug, camadas);
    log(`  atualizado ${rel}`);
  }
  if (sementesMudadas.length) {
    const aceitas = await confirmarCada(sementesMudadas.map(({ para }) => para));
    for (const semente of sementesMudadas) {
      if (!aceitas.has(semente.para)) {
        log(`  mantido  ${semente.para}`);
        continue;
      }
      writeFileSync(join(DESTINO, semente.para), conteudoDaSemente(semente, fontes), "utf8");
      log(`  atualizado ${semente.para}`);
    }
  }
  log("\nRevise o diff antes de commitar: git diff");
  return 0;
}

const acoes = { doctor: async () => doctor(), instalar, sync };
const comando = process.argv[2];
if (!acoes[comando]) {
  log("Comandos: doctor · instalar --em <projeto> · sync --de <kit local | URL[#ref]> [--nenhum: só mostra]");
  process.exit(1);
}
const codigoDeSaida = await acoes[comando]();
for (const dir of TEMPORARIOS) rmSync(dir, { recursive: true, force: true });
process.exit(codigoDeSaida);
