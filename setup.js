
import { execSync, spawn } from 'child_process';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Configurações do banco
const DB_CONFIG = {
  host: 'localhost',
  port: 5432,
  database: 'sorteio_db',
  user: 'postgres',
  password: 'admin'
};

console.log('🚀 Iniciando setup do ambiente...\n');

function executarComando(comando, cwd = process.cwd()) {
  try {
    console.log(`Executando: ${comando}`);
    execSync(comando, { stdio: 'inherit', cwd });
    return true;
  } catch (error) {
    console.error(`Erro ao executar: ${comando}`);
    console.error(error.message);
    return false;
  }
}

function verificarPostgreSQL() {
  try {
    execSync('psql --version', { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

async function configurarBancoDados() {
  console.log('🗄️  Configurando banco de dados PostgreSQL...');
  
  if (!verificarPostgreSQL()) {
    console.log('❌ PostgreSQL não encontrado. Por favor, instale o PostgreSQL com senha "admin" para o usuário postgres.');
    console.log('Download: https://www.postgresql.org/download/');
    process.exit(1);
  }

  // Verificar se banco já existe
  try {
    const checkDB = `psql -U postgres -h localhost -lqt | cut -d \\| -f 1 | grep -qw ${DB_CONFIG.database}`;
    execSync(checkDB, { env: { ...process.env, PGPASSWORD: DB_CONFIG.password } });
    console.log('Banco de dados já existe, ignorando criação.');
  } catch (error) {
    console.log('Criando banco de dados...');
    const createDB = `createdb -U postgres -h localhost ${DB_CONFIG.database}`;
    try {
      execSync(createDB, { 
        env: { ...process.env, PGPASSWORD: DB_CONFIG.password },
        stdio: 'inherit'
      });
    } catch (createError) {
      console.log('Tentando criar banco via psql...');
      const createDBSQL = `psql -U postgres -h localhost -c "CREATE DATABASE ${DB_CONFIG.database};"`;
      executarComando(createDBSQL, process.cwd(), { PGPASSWORD: DB_CONFIG.password });
    }
  }

  console.log('✅ Configuração do PostgreSQL concluída!\n');
}

async function atualizarEnvBackend() {
  console.log('📝 Atualizando arquivo .env do backend...');
  const backendEnvPath = join(__dirname, 'backend', '.env');
  
  const envContent = `DATABASE_URL="postgresql://${DB_CONFIG.user}:${DB_CONFIG.password}@${DB_CONFIG.host}:${DB_CONFIG.port}/${DB_CONFIG.database}?schema=public"
PORT=4000
DB_HOST=${DB_CONFIG.host}
DB_PORT=${DB_CONFIG.port}
DB_NAME=${DB_CONFIG.database}
DB_USER=${DB_CONFIG.user}
DB_PASSWORD=${DB_CONFIG.password}
`;

  writeFileSync(backendEnvPath, envContent);
  console.log('✅ Arquivo .env atualizado!\n');
}

async function instalarDependenciasBackend() {
  console.log('📦 Instalando dependências do backend...');
  const backendPath = join(__dirname, 'backend');
  
  if (!existsSync(join(backendPath, 'package.json'))) {
    console.error('❌ package.json não encontrado no backend');
    return false;
  }

  return executarComando('npm install', backendPath);
}

async function instalarDependenciasFrontend() {
  console.log('📦 Instalando dependências do frontend...');
  const frontendPath = join(__dirname, 'frontend');
  
  if (!existsSync(join(frontendPath, 'package.json'))) {
    console.error('❌ package.json não encontrado no frontend');
    return false;
  }

  return executarComando('npm install', frontendPath);
}

async function configurarPrisma() {
  console.log('🔧 Configurando Prisma...');
  const backendPath = join(__dirname, 'backend');
  
  // Gerar cliente Prisma
  if (!executarComando('npx prisma generate', backendPath)) {
    return false;
  }

  // Verificar se já existem migrações
  const migrationsPath = join(backendPath, 'prisma', 'migrations');
  
  if (!existsSync(migrationsPath)) {
    console.log('Criando migração inicial...');
    if (!executarComando('npx prisma migrate dev --name init', backendPath)) {
      return false;
    }
  } else {
    console.log('Migrações já existem, aplicando...');
    if (!executarComando('npx prisma migrate deploy', backendPath)) {
      return false;
    }
  }

  console.log('✅ Prisma configurado com sucesso!\n');
  return true;
}

async function verificarConexaoBanco() {
  console.log('🔍 Verificando conexão com o banco...');
  const backendPath = join(__dirname, 'backend');
  
  try {
    const testScript = `
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
await prisma.$connect();
console.log('✅ Conexão com banco OK!');
await prisma.$disconnect();
process.exit(0);
`;
    
    writeFileSync(join(backendPath, 'test-connection.mjs'), testScript);
    execSync('node test-connection.mjs', {
      cwd: backendPath,
      stdio: 'inherit'
    });
    
    // Limpar arquivo temporário
    execSync('del test-connection.mjs', { cwd: backendPath, stdio: 'ignore' });
    return true;
  } catch (error) {
    console.error('❌ Falha na conexão com o banco');
    return false;
  }
}

function criarScriptStart() {
  console.log('📝 Criando script de inicialização...');
  
  const startScript = `@echo off
echo 🚀 Iniciando aplicação Sorteio Manual...

echo 🔧 Iniciando backend na porta 4000...
start "Backend" cmd /k "cd backend && npm run dev"

timeout /t 3 /nobreak >nul

echo 🎨 Iniciando frontend na porta 5173...
start "Frontend" cmd /k "cd frontend && npm run dev"

echo ✅ Aplicação iniciada!
echo 📍 Frontend: http://localhost:5173
echo 📍 Backend: http://localhost:4000
echo.
echo Para parar a aplicação, feche as janelas do terminal.
pause
`;

  writeFileSync('start.bat', startScript);
  console.log('✅ Script start.bat criado!\n');
}

async function main() {
  try {
    // 1. Atualizar .env do backend
    await atualizarEnvBackend();

    // 2. Configurar banco de dados
    await configurarBancoDados();

    // 3. Instalar dependências do backend
    if (!(await instalarDependenciasBackend())) {
      throw new Error('Falha na instalação das dependências do backend');
    }

    // 4. Instalar dependências do frontend
    if (!(await instalarDependenciasFrontend())) {
      throw new Error('Falha na instalação das dependências do frontend');
    }

    // 5. Configurar Prisma (gerar cliente e executar migrações)
    if (!(await configurarPrisma())) {
      throw new Error('Falha na configuração do Prisma');
    }

    // 6. Verificar conexão com banco
    if (!(await verificarConexaoBanco())) {
      console.log('⚠️  Não foi possível verificar a conexão, mas continuando...');
    }

    // 7. Criar script de inicialização
    criarScriptStart();

    console.log('🎉 Setup concluído com sucesso!');
    console.log('\n📋 Resumo da configuração:');
    console.log(`   • Banco: ${DB_CONFIG.database}`);
    console.log(`   • Usuário: ${DB_CONFIG.user}`);
    console.log(`   • Senha: ${DB_CONFIG.password}`);
    console.log(`   • Host: ${DB_CONFIG.host}:${DB_CONFIG.port}`);
    console.log('\n🚀 Para iniciar a aplicação, execute:');
    console.log('   start.bat');
    console.log('\n📍 URLs da aplicação:');
    console.log('   Frontend: http://localhost:5173');
    console.log('   Backend: http://localhost:4000');

  } catch (error) {
    console.error('\n❌ Erro durante o setup:', error.message);
    process.exit(1);
  }
}

// Executar setup
main();
