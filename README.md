🚀 Node.js Auth API (Prisma 7 + PostgreSQL)
Esta é uma API REST robusta desenvolvida para fins de estudo e prática de backend, focada em autenticação segura, persistência de dados e as novas arquiteturas do Prisma ORM v7.

🛠 Tecnologias Utilizadas
Node.js & Express - Framework base e roteamento.
Prisma 7 - ORM moderno para interação com o banco de dados.
PostgreSQL - Banco de dados relacional.
JWT (JSON Web Tokens) - Autenticação e autorização de rotas.
Bcrypt.js - Hashing de senhas para segurança.
Postman - Testes e automação de requisições.

Funcionalidades
[x] Cadastro de usuários com senha criptografada.
[x] Login com geração de Token JWT.
[x] Middleware de proteção de rotas (Authorization).
[x] CRUD completo de usuários.
[x] Configuração programática para Prisma 7.

⚙️ Como rodar o projeto
1. Pré-requisitos
Node.js instalado (v18 ou superior).
PostgreSQL rodando localmente ou em container.

# Clone o repositório
git clone https://github.com/seu-usuario/minha-api-prisma.git

# Entre na pasta
cd minha-api-prisma

# Instale as dependências
npm install

3. Configuração do Ambiente (.env)
Crie um arquivo .env na raiz do projeto e preencha conforme o modelo abaixo:

Snippet de código
DATABASE_URL="postgresql://USUARIO:SENHA@localhost:5432/NOME_DO_BANCO?schema=public"
JWT_SECRET="sua_chave_secreta_aqui"
PORT=3000

4. Banco de Dados e Prisma
Como este projeto utiliza a versão 7 do Prisma, siga estes comandos:

Bash
# Sincronizar o banco de dados
npx prisma migrate dev --name init_db

# Gerar o Prisma Client (necessário após qualquer mudança no schema)
npx prisma generate

5. Execução
Bash
# Rodar em modo de desenvolvimento
npm run dev

<img width="635" height="366" alt="image" src="https://github.com/user-attachments/assets/a3cec788-7f48-4795-bb81-4687fe34f949" />

🔒 Segurança (Cybersecurity Notes)
Implementamos práticas recomendadas para garantir a integridade dos dados:

Zero Plain Text: Senhas nunca são salvas de forma legível, utilizamos o algoritmo Bcrypt com 10 salt rounds.

Stateless Auth: Uso de JWT para evitar armazenamento de sessões no servidor.

Env Isolation: Chaves sensíveis e URLs de banco protegidas por variáveis de ambiente.

⚠️ Notas de Migração: Prisma 6 para Prisma 7
Este projeto utiliza o Prisma 7, que introduziu mudanças significativas na forma como o ORM se conecta ao banco de dados e gera o cliente. Abaixo estão as principais adaptações realizadas para garantir o funcionamento:

1. Configuração Programática (prisma.config.ts)
Diferente das versões anteriores, o Prisma 7 removeu o suporte para a propriedade url diretamente no bloco datasource do schema.prisma.

Mudança: A URL de conexão foi movida para o arquivo prisma.config.ts.

Benefício: Permite uma configuração mais flexível e segura, essencial para ambientes de Edge Computing.

2. Uso de Database Adapters
O Prisma 7 exige o uso explícito de adaptadores para drivers de banco de dados específicos (como o PostgreSQL).

Pacotes Adicionais: Instalamos @prisma/adapter-pg e pg.

Instanciação: No index.js, o PrismaClient é instanciado recebendo um adapter vinculado a um Pool de conexões do driver nativo.

3. Caminho de Saída Customizado (output)
Para evitar erros de permissão e conflitos de cache no Windows e em ambientes de CI/CD, o generator client foi configurado manualmente:

Snippet de código
generator client {
  provider = "prisma-client-js"
  output   = "../node_modules/.prisma/client"
}
Isso garante que o comando require('@prisma/client') aponte corretamente para os arquivos gerados, evitando o erro de Unknown argument password que ocorre quando o cache do Client não é atualizado.

4. Gerenciamento de Tipos e Ambiente
Devido ao uso de arquivos de configuração em TypeScript (.ts), adicionamos as definições de tipo do Node (@types/node) e garantimos o carregamento absoluto do arquivo .env via path e dotenv dentro da configuração do Prisma.
