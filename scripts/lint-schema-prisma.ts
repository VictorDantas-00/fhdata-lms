import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { getDMMF } from '@prisma/internals'

type Dmmf = Awaited<ReturnType<typeof getDMMF>>
type DmmfModel = Dmmf['datamodel']['models'][number]
type DmmfField = DmmfModel['fields'][number]

const SCHEMA_DIR = join(process.cwd(), 'prisma', 'schema')
const JSONB_EXCEPTION_MARKER = 'jsonb-ok:'

type Finding = {
  rule: string
  message: string
}

function readMergedSchema(): string {
  const files = readdirSync(SCHEMA_DIR).filter((file) => file.endsWith('.prisma'))
  return files.map((file) => readFileSync(join(SCHEMA_DIR, file), 'utf-8')).join('\n\n')
}

function isUnjustifiedJsonField(field: DmmfField): boolean {
  if (field.kind !== 'scalar' || field.type !== 'Json') return false
  const documentation = field.documentation?.toLowerCase() ?? ''
  return !documentation.includes(JSONB_EXCEPTION_MARKER)
}

function isRelationMissingOnDelete(field: DmmfField): boolean {
  const ownsForeignKey = (field.relationFromFields?.length ?? 0) > 0
  if (field.kind !== 'object' || !ownsForeignKey) return false
  return !field.relationOnDelete
}

function findingsForField(model: DmmfModel, field: DmmfField): Finding[] {
  const findings: Finding[] = []

  if (isUnjustifiedJsonField(field)) {
    findings.push({
      rule: 'json-sem-excecao',
      message:
        `${model.name}.${field.name} é Json sem justificativa (ADR-0011) — adicione ` +
        `"/// ${JSONB_EXCEPTION_MARKER} <motivo>" acima do campo, ou modele colunas/tabela própria.`,
    })
  }

  if (isRelationMissingOnDelete(field)) {
    findings.push({
      rule: 'on-delete-ausente',
      message:
        `${model.name}.${field.name} não declara onDelete (ADR-0011) — adicione ` +
        `onDelete: Restrict|Cascade|SetNull em @relation(...).`,
    })
  }

  return findings
}

function findingsForSchema(dmmf: Dmmf): Finding[] {
  return dmmf.datamodel.models.flatMap((model) =>
    model.fields.flatMap((field) => findingsForField(model, field)),
  )
}

async function main(): Promise<void> {
  const datamodel = readMergedSchema()
  const dmmf = await getDMMF({ datamodel })
  const findings = findingsForSchema(dmmf)

  if (findings.length === 0) {
    console.log('✔ prisma/schema/: nenhuma violação do baseline do ADR-0011 encontrada.')
    return
  }

  console.error(`✘ ${findings.length} violação(ões) do baseline de robustez (ADR-0011):\n`)
  for (const finding of findings) {
    console.error(`  [${finding.rule}] ${finding.message}`)
  }
  process.exitCode = 1
}

main().catch((error: unknown) => {
  console.error('Falha ao analisar prisma/schema/:', error)
  process.exitCode = 1
})
