import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Teto do ratchet (ADR-0028 regra 3): mora no .fhkit.json para que subir ou descer
// o número seja decisão de projeto, não edição de config de ferramenta.
const { cobertura } = JSON.parse(
  readFileSync(fileURLToPath(new URL('./.fhkit.json', import.meta.url)), 'utf8'),
)

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Espelha o alias "@/*" do tsconfig.json
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    // jsdom = ambiente de DOM para testar componentes React
    environment: 'jsdom',
    // describe / it / expect disponíveis sem import
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    // Considera testes os arquivos *.test.ts(x) e tudo dentro de __tests__
    // `scripts/` entra no runner mas não em coverage.include abaixo: o gate de
    // cobertura é ferramenta, e medi-lo junto com o produto distorceria o termômetro.
    include: [
      'src/**/*.{test,spec}.{ts,tsx}',
      'src/**/__tests__/**/*.{ts,tsx}',
      'scripts/**/*.test.mjs',
    ],
    coverage: {
      provider: 'v8',
      // 'lcov' gera coverage/lcov.info consumido pelo SonarQube
      // 'lcov' alimenta o SonarQube; 'json' alimenta o gate por arquivo novo
      reporter: ['text', 'html', 'lcov', 'json'],
      reportsDirectory: './coverage',
      include: ['src/**/*.{ts,tsx}'],
      // Lista no .fhkit.json: o gate por arquivo tocado lê a MESMA lista, senão ele
      // cobra teste de arquivo que a cobertura exclui de propósito (layout é casca).
      exclude: cobertura.excluir,
      // Piso de cobertura com TETO (ADR-0028).
      //
      // O ratchet do ADR-0006 subiu sozinho até 92,98% de statements e 100% de
      // branches — medindo um esqueleto de sete arquivos triviais. Herdado por um
      // projeto real, esse piso reprova no dia 1: basta um `else` sem teste.
      //
      // Por isso o piso global para no teto do `.fhkit.json` e `autoUpdate` fica
      // desligado: ele é termômetro, não gate. Quem cobra código novo é
      // `yarn test:cov:novos`, com o piso por arquivo tocado do mesmo `.fhkit.json`.
      thresholds: {
        ...cobertura.tetoGlobal,
        autoUpdate: false,
      },
    },
  },
})
