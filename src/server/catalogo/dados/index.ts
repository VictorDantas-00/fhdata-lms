import type { Certificado, Trilha } from '@/server/catalogo/catalogo.types'
import { certificadosDadosGestao } from '@/server/catalogo/dados/certificados-dados-gestao.data'
import { certificadosTecnicos } from '@/server/catalogo/dados/certificados-tecnicos.data'
import { trilhaBack } from '@/server/catalogo/dados/trilha-back.data'
import { trilhaBaseDados } from '@/server/catalogo/dados/trilha-base-dados.data'
import { trilhaBi } from '@/server/catalogo/dados/trilha-bi.data'
import { trilhaCiencia } from '@/server/catalogo/dados/trilha-ciencia.data'
import { trilhaDesign } from '@/server/catalogo/dados/trilha-design.data'
import { trilhaEngenharia } from '@/server/catalogo/dados/trilha-engenharia.data'
import { trilhaFront } from '@/server/catalogo/dados/trilha-front.data'
import { trilhaGestao } from '@/server/catalogo/dados/trilha-gestao.data'
import { trilhaIa } from '@/server/catalogo/dados/trilha-ia.data'
import { trilhaInfra } from '@/server/catalogo/dados/trilha-infra.data'
import { trilhaMobile } from '@/server/catalogo/dados/trilha-mobile.data'
import { trilhaQa } from '@/server/catalogo/dados/trilha-qa.data'

export { basico } from '@/server/catalogo/dados/basico.data'
export {
  areas,
  niveisGestao,
  niveisTecnicos,
  regraDePromocao,
} from '@/server/catalogo/dados/niveis.data'

// Fonte: Roadmap Tech da FH, versão de 09/12/2026. Enquanto o catálogo não vai para o
// banco, ele mora aqui como dado estático — o service é o único que o lê.
export const ATUALIZADO_EM = '09/12/2026'

export const certificados: Record<string, Certificado> = {
  ...certificadosTecnicos,
  ...certificadosDadosGestao,
}

export const trilhas: Trilha[] = [
  trilhaFront,
  trilhaBack,
  trilhaMobile,
  trilhaInfra,
  trilhaQa,
  trilhaBaseDados,
  trilhaEngenharia,
  trilhaBi,
  trilhaCiencia,
  trilhaIa,
  trilhaDesign,
  trilhaGestao,
]
