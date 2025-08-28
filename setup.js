
#!/usr/bin/env node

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
  user: 'admin',
  password: 'Zx9K2mP8qL5nR7wT'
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
    execSync('which psql', { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

async function configurarBancoDados() {
  console.log('🗄️  Configurando banco de dados PostgreSQL...');
  
  if (!verificarPostgreSQL()) {
    console.log('Instalando PostgreSQL...');
    executarComando('sudo apt-get update');
    executarComando('sudo apt-get install -y postgresql postgresql-contrib');
  }

  // Iniciar serviço PostgreSQL
  console.log('Iniciando serviço PostgreSQL...');
  executarComando('sudo service postgresql start');

  // Verificar se usuário admin já existe
  try {
    const checkUser = `sudo -u postgres psql -tAc "SELECT 1 FROM pg_roles WHERE rolname='${DB_CONFIG.user}'"`;
    const userExists = execSync(checkUser, { encoding: 'utf8' }).trim();
    
    if (!userExists) {
      console.log('Criando usuário admin...');
      const createUser = `sudo -u postgres psql -c "CREATE USER ${DB_CONFIG.user} WITH PASSWORD '${DB_CONFIG.password}' CREATEDB SUPERUSER;"`;
      executarComando(createUser);
    } else {
      console.log('Usuário admin já existe, ignorando criação.');
    }
  } catch (error) {
    console.log('Criando usuário admin...');
    const createUser = `sudo -u postgres psql -c "CREATE USER ${DB_CONFIG.user} WITH PASSWORD '${DB_CONFIG.password}' CREATEDB SUPERUSER;"`;
    executarComando(createUser);
  }

  // Verificar se banco já existe
  try {
    const checkDB = `sudo -u postgres psql -tAc "SELECT 1 FROM pg_database WHERE datname='${DB_CONFIG.database}'"`;
    const dbExists = execSync(checkDB, { encoding: 'utf8' }).trim();
    
    if (!dbExists) {
      console.log('Criando banco de dados...');
      const createDB = `sudo -u postgres createdb ${DB_CONFIG.database} -O ${DB_CONFIG.user}`;
      executarComando(createDB);
    } else {
      console.log('Banco de dados já existe, ignorando criação.');
    }
  } catch (error) {
    console.log('Criando banco de dados...');
    const createDB = `sudo -u postgres createdb ${DB_CONFIG.database} -O ${DB_CONFIG.user}`;
    executarComando(createDB);
  }

  console.log('✅ Configuração do PostgreSQL concluída!\n');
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
    execSync('node -e "import(\\"./src/servicos/prisma.js\\").then(async ({prisma}) => { await prisma.$connect(); console.log(\\"✅ Conexão com banco OK!\\"); await prisma.$disconnect(); process.exit(0); }).catch(e => { console.error(\\"❌ Erro na conexão:\\", e.message); process.exit(1); })"', {
      cwd: backendPath,
      stdio: 'inherit'
    });
    return true;
  } catch (error) {
    console.error('❌ Falha na conexão com o banco');
    return false;
  }
}

function criarScriptStart() {
  console.log('📝 Criando script de inicialização...');
  
  const startScript = `#!/bin/bash
echo "🚀 Iniciando aplicação Sorteio Manual..."

# Iniciar PostgreSQL
sudo service postgresql start

# Iniciar backend
echo "🔧 Iniciando backend na porta 4000..."
cd backend && npm run dev &
BACKEND_PID=$!

# Aguardar um pouco para o backend inicializar
sleep 3

# Iniciar frontend
echo "🎨 Iniciando frontend na porta 5173..."
cd ../frontend && npm run dev &
FRONTEND_PID=$!

echo "✅ Aplicação iniciada!"
echo "📍 Frontend: http://localhost:5173"
echo "📍 Backend: http://localhost:4000"
echo ""
echo "Para parar a aplicação, pressione Ctrl+C"

# Aguardar interrupção
wait $BACKEND_PID $FRONTEND_PID
`;

  writeFileSync('start.sh', startScript);
  executarComando('chmod +x start.sh');
  console.log('✅ Script start.sh criado!\n');
}

async function main() {
  try {
    // 1. Configurar banco de dados
    await configurarBancoDados();

    // 2. Instalar dependências do backend
    if (!(await instalarDependenciasBackend())) {
      throw new Error('Falha na instalação das dependências do backend');
    }

    // 3. Instalar dependências do frontend
    if (!(await instalarDependenciasFrontend())) {
      throw new Error('Falha na instalação das dependências do frontend');
    }

    // 4. Configurar Prisma (gerar cliente e executar migrações)
    if (!(await configurarPrisma())) {
      throw new Error('Falha na configuração do Prisma');
    }

    // 5. Verificar conexão com banco
    if (!(await verificarConexaoBanco())) {
      throw new Error('Falha na conexão com o banco de dados');
    }

    // 6. Criar script de inicialização
    criarScriptStart();

    console.log('🎉 Setup concluído com sucesso!');
    console.log('\n📋 Resumo da configuração:');
    console.log(`   • Banco: ${DB_CONFIG.database}`);
    console.log(`   • Usuário: ${DB_CONFIG.user}`);
    console.log(`   • Host: ${DB_CONFIG.host}:${DB_CONFIG.port}`);
    console.log('\n🚀 Para iniciar a aplicação, execute:');
    console.log('   ./start.sh');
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
