import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { randomBytes } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const serverDir = path.join(rootDir, 'server')
const clientDir = path.join(rootDir, 'client')
const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm'

function run(args, cwd = rootDir) {
  const result = spawnSync(npmCommand, args, {
    cwd,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  })

  if (result.status !== 0) {
    console.error(`\n✖ Falhou: npm ${args.join(' ')}`)
    process.exit(result.status ?? 1)
  }
}

function ensureEnvFile() {
  const envPath = path.join(serverDir, '.env')
  const examplePath = path.join(serverDir, '.env.example')

  if (fs.existsSync(envPath)) {
    console.log('• server/.env já existe.')
    return false
  }

  let template = fs.readFileSync(examplePath, 'utf8')
  template = template.replace(
    /^JWT_SECRET=.*$/m,
    `JWT_SECRET="${randomBytes(48).toString('hex')}"`,
  )
  fs.writeFileSync(envPath, template)
  console.log('• server/.env criado a partir de .env.example.')
  return true
}

function readDatabaseUrl() {
  const envPath = path.join(serverDir, '.env')
  const content = fs.readFileSync(envPath, 'utf8')
  const match = content.match(/^DATABASE_URL=(?:"|')?(.+?)(?:"|')?$/m)

  if (!match) {
    throw new Error('DATABASE_URL não encontrada em server/.env.')
  }

  return match[1]
}

async function ensureDatabase() {
  const url = new URL(readDatabaseUrl())
  const database = url.pathname.replace(/^\//, '')

  if (!database) {
    throw new Error('A DATABASE_URL precisa informar o nome do banco.')
  }

  const requireFromServer = createRequire(path.join(serverDir, 'package.json'))
  const mysql = requireFromServer('mysql2/promise')

  const connection = await mysql.createConnection({
    host: url.hostname,
    port: url.port ? Number(url.port) : 3306,
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    multipleStatements: false,
  })

  try {
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${database.replaceAll('`', '')}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    )
    console.log(`• Banco "${database}" disponível.`)
  } finally {
    await connection.end()
  }
}

async function main() {
  console.log('\n🌊 Litoral Norte Weather — preparando o ambiente\n')

  const createdEnv = ensureEnvFile()

  console.log('\n▸ Instalando dependências da raiz, API e interface...')
  run(['install'])
  run(['install'], serverDir)
  run(['install'], clientDir)

  if (createdEnv) {
    console.warn(
      '\n⚠ O arquivo server/.env acabou de ser criado. Confira a DATABASE_URL e rode "npm run setup" novamente.',
    )
  }

  try {
    console.log('\n▸ Verificando banco de dados...')
    await ensureDatabase()
  } catch (error) {
    console.error(`\n✖ Não foi possível preparar o MySQL: ${error.message}`)
    console.error('  Ajuste DATABASE_URL em server/.env e execute novamente: npm run setup')
    process.exit(1)
  }

  console.log('\n▸ Aplicando migrations...')
  run(['exec', 'prisma', 'migrate', 'deploy'], serverDir)

  console.log('\n▸ Gerando Prisma Client...')
  run(['exec', 'prisma', 'generate'], serverDir)

  console.log('\n▸ Populando o banco com dados de exemplo...')
  run(['run', 'db:seed'], serverDir)

  console.log('\n✓ Ambiente pronto. Inicie com: npm run dev')
  console.log('  Acesse: http://localhost:5173')
  console.log('  Login: teste@exemplo.com / 123456\n')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
