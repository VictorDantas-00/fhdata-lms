import { CampoDeFormulario } from '@/shared/components/atoms/CampoDeFormulario'
import { EtiquetaDeSituacao, type Situacao } from '@/shared/components/atoms/EtiquetaDeSituacao'
import { LinkExterno } from '@/shared/components/atoms/LinkExterno'
import {
  type EstadoDaAcao,
  FormularioComEstado,
} from '@/shared/components/molecules/FormularioComEstado'

interface RegistroDeAvaliacao {
  decisao: 'aprovada' | 'recusada'
  comentario: string | null
  avaliador: string
  em: Date
}

interface Entrega {
  situacao: Situacao
  link: string | null
  comentario: string | null
  historico: RegistroDeAvaliacao[]
}

const DATA = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeZone: 'America/Recife' })

function HistoricoDaEntrega({ historico }: { historico: RegistroDeAvaliacao[] }) {
  if (historico.length === 0) return null
  return (
    <details className="text-sm text-slate-700">
      <summary className="cursor-pointer text-slate-600">
        Histórico de avaliações ({historico.length})
      </summary>
      <ol className="mt-2 flex flex-col gap-1">
        {historico.map((registro) => (
          <li key={registro.em.toISOString()}>
            {registro.decisao === 'aprovada' ? 'Aprovado' : 'Recusado'} por {registro.avaliador} em{' '}
            {DATA.format(registro.em)}
            {registro.comentario && (
              <span className="text-slate-500"> — {registro.comentario}</span>
            )}
          </li>
        ))}
      </ol>
    </details>
  )
}

export interface ProgressoDoNivel {
  matriculaId: string
  nivel: string
  etapas: Array<{ tipo: 'exercicio' | 'verificacao' } & Entrega>
  certificados: Array<
    { certificadoId: string; nome: string; emissor: string; url: string } & Entrega
  >
}

type Acao = (estado: EstadoDaAcao, formData: FormData) => Promise<EstadoDaAcao>

interface PainelDoNivelProps {
  progresso: ProgressoDoNivel
  acoes?: { enviarEtapa: Acao; enviarCertificado: Acao }
}

const ROTULO_DA_ETAPA = { exercicio: 'Exercício', verificacao: 'Verificação' } as const

function DetalheDaEntrega({ entrega }: { entrega: Entrega }) {
  return (
    <>
      {entrega.link && <LinkExterno href={entrega.link}>Ver entrega</LinkExterno>}
      {entrega.situacao === 'recusada' && entrega.comentario && (
        <p className="text-sm text-red-800">Motivo: {entrega.comentario}</p>
      )}
      <HistoricoDaEntrega historico={entrega.historico} />
    </>
  )
}

const ESTILO_DO_CARTAO = 'flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-4'

interface CartaoDeEtapaProps {
  etapa: ProgressoDoNivel['etapas'][number]
  matriculaId: string
  acao?: Acao
}

function CartaoDeEtapa({ etapa, matriculaId, acao }: CartaoDeEtapaProps) {
  return (
    <li className={ESTILO_DO_CARTAO}>
      <div className="flex items-center justify-between gap-2">
        <strong>{ROTULO_DA_ETAPA[etapa.tipo]}</strong>
        <EtiquetaDeSituacao situacao={etapa.situacao} />
      </div>
      <DetalheDaEntrega entrega={etapa} />
      {acao && (
        <FormularioComEstado acao={acao} rotuloDoBotao="Enviar para avaliação" variante="discreto">
          <input type="hidden" name="matriculaId" value={matriculaId} />
          <input type="hidden" name="tipo" value={etapa.tipo} />
          <CampoDeFormulario rotulo="Link da entrega (opcional)" nome="evidenciaUrl" tipo="url" />
        </FormularioComEstado>
      )}
    </li>
  )
}

interface CartaoDeCertificadoProps {
  certificado: ProgressoDoNivel['certificados'][number]
  matriculaId: string
  acao?: Acao
}

function CartaoDeCertificado({ certificado, matriculaId, acao }: CartaoDeCertificadoProps) {
  return (
    <li className={ESTILO_DO_CARTAO}>
      <div className="flex items-center justify-between gap-2">
        <LinkExterno href={certificado.url}>{certificado.nome}</LinkExterno>
        <EtiquetaDeSituacao situacao={certificado.situacao} />
      </div>
      <span className="text-xs text-slate-500">{certificado.emissor}</span>
      <DetalheDaEntrega entrega={certificado} />
      {acao && (
        <FormularioComEstado acao={acao} rotuloDoBotao="Enviar certificado" variante="discreto">
          <input type="hidden" name="matriculaId" value={matriculaId} />
          <input type="hidden" name="certificadoId" value={certificado.certificadoId} />
          <CampoDeFormulario rotulo="Link do certificado" nome="url" tipo="url" obrigatorio />
        </FormularioComEstado>
      )}
    </li>
  )
}

export function PainelDoNivel({ progresso, acoes }: PainelDoNivelProps) {
  const podeEnviar = (entrega: Entrega) => entrega.situacao !== 'aprovada'

  return (
    <section aria-label={`Nível ${progresso.nivel}`} className="flex flex-col gap-4">
      <h3 className="text-lg font-semibold">Nível atual: {progresso.nivel}</h3>
      <ul className="grid gap-3 md:grid-cols-2">
        {progresso.etapas.map((etapa) => (
          <CartaoDeEtapa
            key={etapa.tipo}
            etapa={etapa}
            matriculaId={progresso.matriculaId}
            acao={podeEnviar(etapa) ? acoes?.enviarEtapa : undefined}
          />
        ))}
      </ul>
      <h4 className="font-semibold">Certificados do nível</h4>
      {progresso.certificados.length === 0 && (
        <p className="text-sm text-slate-600">Este nível não pede certificados.</p>
      )}
      <ul className="grid gap-3 md:grid-cols-2">
        {progresso.certificados.map((certificado) => (
          <CartaoDeCertificado
            key={certificado.certificadoId}
            certificado={certificado}
            matriculaId={progresso.matriculaId}
            acao={podeEnviar(certificado) ? acoes?.enviarCertificado : undefined}
          />
        ))}
      </ul>
    </section>
  )
}
