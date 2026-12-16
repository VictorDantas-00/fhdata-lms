import type { Certificado } from '@/server/catalogo/catalogo.types'

const KAGGLE = 'Kaggle Learn'
const IBM = 'IBM SkillsBuild'
const ESCOLA_VIRTUAL = 'Escola Virtual.Gov'
const MICRO_CURSO = 'Micro-curso com certificado.'
const CATALOGO_IBM = {
  titulo: 'Catálogo IBM SkillsBuild',
  url: 'https://skillsbuild.org/digital-credentials',
}

export const certificadosDadosGestao: Record<string, Certificado> = {
  'fcc-data': {
    nome: 'Data Analysis with Python',
    emissor: 'freeCodeCamp',
    tipo: 'certificado',
    url: 'https://www.freecodecamp.org/learn/data-analysis-with-python/',
    nota: 'Pandas, NumPy e visualização. Currículo antigo: confira se ainda emite certificado.',
  },
  'fcc-ml': {
    nome: 'Machine Learning with Python',
    emissor: 'freeCodeCamp',
    tipo: 'certificado',
    url: 'https://www.freecodecamp.org/learn/machine-learning-with-python/',
    nota: 'Redes neurais com TensorFlow. Currículo antigo: confira se ainda emite certificado.',
  },
  'gcp-dados': {
    nome: 'Derive Insights from BigQuery Data e trilha Data Engineer',
    emissor: 'Google Skills',
    tipo: 'selo',
    url: 'https://www.skills.google/course_templates/623',
    nota: 'O skill badge de BigQuery é introdutório; a trilha Data Engineer é maior. Usam os 35 créditos gratuitos por mês.',
    links: [
      {
        titulo: 'Derive Insights from BigQuery Data',
        url: 'https://www.skills.google/course_templates/623',
      },
      {
        titulo: 'Data Engineer Learning Path',
        url: 'https://www.cloudskillsboost.google/paths/16',
      },
    ],
  },
  'kaggle-py': {
    nome: 'Python, Pandas e Intro to SQL',
    emissor: KAGGLE,
    tipo: 'certificado',
    url: 'https://www.kaggle.com/learn/python',
    nota: 'Micro-cursos curtos, com certificado.',
    links: [
      { titulo: 'Python', url: 'https://www.kaggle.com/learn/python' },
      { titulo: 'Pandas', url: 'https://www.kaggle.com/learn/pandas' },
      { titulo: 'Intro to SQL', url: 'https://www.kaggle.com/learn/intro-to-sql' },
    ],
  },
  'kaggle-adv': {
    nome: 'Advanced SQL e Data Cleaning',
    emissor: KAGGLE,
    tipo: 'certificado',
    url: 'https://www.kaggle.com/learn/advanced-sql',
    nota: 'Micro-cursos com certificado.',
    links: [
      { titulo: 'Advanced SQL', url: 'https://www.kaggle.com/learn/advanced-sql' },
      { titulo: 'Data Cleaning', url: 'https://www.kaggle.com/learn/data-cleaning' },
    ],
  },
  'kaggle-viz': {
    nome: 'Data Visualization',
    emissor: KAGGLE,
    tipo: 'certificado',
    url: 'https://www.kaggle.com/learn/data-visualization',
    nota: MICRO_CURSO,
  },
  'kaggle-ml': {
    nome: 'Intro to Machine Learning',
    emissor: KAGGLE,
    tipo: 'certificado',
    url: 'https://www.kaggle.com/learn/intro-to-machine-learning',
    nota: MICRO_CURSO,
  },
  'kaggle-ml2': {
    nome: 'Intermediate Machine Learning',
    emissor: KAGGLE,
    tipo: 'certificado',
    url: 'https://www.kaggle.com/learn/intermediate-machine-learning',
    nota: MICRO_CURSO,
  },
  dbt: {
    nome: 'dbt Fundamentals',
    emissor: 'dbt Labs',
    tipo: 'selo',
    url: 'https://learn.getdbt.com/courses/dbt-fundamentals',
    nota: 'Curso de 5h. O selo chega por e-mail e pode atrasar: guarde o print da conclusão.',
  },
  airflow: {
    nome: 'Airflow 101',
    emissor: 'Astronomer Academy',
    tipo: 'curso',
    url: 'https://academy.astronomer.io/path/airflow-101',
    nota: 'Trilha gratuita com 12 módulos. O exame de certificação custa US$ 150.',
  },
  'ibm-datalit': {
    nome: 'Data Literacy (3h)',
    emissor: IBM,
    tipo: 'selo',
    url: 'https://www.credly.com/org/ibm-skillsbuild/badge/data-literacy',
    nota: 'Concluir os módulos e passar nos quizzes com 80% ou mais. Cadastro gratuito no SkillsBuild.',
    links: [
      {
        titulo: 'Selo na Credly',
        url: 'https://www.credly.com/org/ibm-skillsbuild/badge/data-literacy',
      },
      CATALOGO_IBM,
    ],
  },
  'ibm-agile': {
    nome: 'Agile Explorer (7h)',
    emissor: IBM,
    tipo: 'selo',
    url: 'https://www.credly.com/org/ibm-skillsbuild/badge/agile-explorer',
    nota: '3 cursos com 80% ou mais. Disponível em português do Brasil.',
    links: [
      {
        titulo: 'Selo na Credly',
        url: 'https://www.credly.com/org/ibm-skillsbuild/badge/agile-explorer',
      },
      CATALOGO_IBM,
    ],
  },
  'dbx-analytics': {
    nome: 'Analytics Fundamentals (1h)',
    emissor: 'Databricks Academy',
    tipo: 'selo',
    url: 'https://www.databricks.com/learn/training/analytics-fundamentals-accreditation',
    nota: 'Curso de 1h e um teste curto para ganhar o selo.',
  },
  'hf-agents': {
    nome: 'AI Agents Course',
    emissor: 'Hugging Face',
    tipo: 'certificado',
    url: 'https://huggingface.co/learn/agents-course',
    nota: 'Certificado gratuito, com nota mínima no desafio final.',
  },
  'openlearn-pm': {
    nome: 'Project management: the start of the project journey',
    emissor: 'The Open University',
    tipo: 'declaracao',
    url: 'https://www.open.edu/openlearn/course/view.php?id=526',
    nota: 'Declaração de participação gratuita, não um certificado.',
  },
  'evg-gestao': {
    nome: 'Gerenciamento de Projetos na Prática (40h) ou Gestão de Riscos em Projetos de Transformação Digital (10h)',
    emissor: ESCOLA_VIRTUAL,
    tipo: 'certificado',
    url: 'https://www.escolavirtual.gov.br/curso/680',
    nota: 'Cursos gratuitos, com certificado. A regra de aproveitamento muda por curso: confira na página.',
    links: [
      {
        titulo: 'Gerenciamento de Projetos na Prática (40h)',
        url: 'https://www.escolavirtual.gov.br/curso/680',
      },
      {
        titulo: 'Gestão de Riscos em Projetos (10h)',
        url: 'https://www.escolavirtual.gov.br/programa/249/curso/724/governoal',
      },
    ],
  },
}
