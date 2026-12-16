import { gerarHashDeSenha, TAMANHO_MINIMO_SENHA } from '@/server/auth/senha'

import { prisma } from '../prisma'

// Cria o primeiro admin, que depois cadastra as demais pessoas pela tela de admin.
// E-mail e senha vêm de variável de ambiente no momento do seed: nada de credencial no
// repositório. A senha é temporária (trocaObrigatoria) e só é gravada na primeira vez;
// rodar o seed de novo não sobrescreve a senha de quem já existe.
export async function seedPrimeiroAdmin(): Promise<void> {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase()
  const senha = process.env.SEED_ADMIN_SENHA
  const nome = process.env.SEED_ADMIN_NOME?.trim() || 'Administrador'

  if (!email || !senha) {
    console.log('  ↳ usuarios.seeder: SEED_ADMIN_EMAIL/SEED_ADMIN_SENHA ausentes, admin não criado')
    return
  }
  if (senha.length < TAMANHO_MINIMO_SENHA) {
    throw new Error(`SEED_ADMIN_SENHA precisa de ao menos ${TAMANHO_MINIMO_SENHA} caracteres`)
  }

  const existente = await prisma.usuario.findUnique({ where: { email } })
  if (existente) {
    console.log(`  ↳ usuarios.seeder: ${email} já existe, nada alterado`)
    return
  }

  await prisma.usuario.create({
    data: {
      email,
      nome,
      papel: 'admin',
      credencial: { create: { senhaHash: await gerarHashDeSenha(senha), trocaObrigatoria: true } },
    },
  })
  console.log(`  ↳ usuarios.seeder: admin ${email} criado com senha temporária`)
}
