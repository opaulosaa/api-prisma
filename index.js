const express = require('express')
const { PrismaClient } = require('@prisma/client')
const { PrismaPg } = require('@prisma/adapter-pg')
const { Pool } = require('pg')
const jwt = require('jsonwebtoken');

//middleware de autenticação
const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization']

    //token no formato bearer token
    const token = authHeader && authHeader.split(' ')[1]

    if(!token) return res.status(401).json({error: "Acesso negado. Token não enviado"})
    
    try {
    // Valida o token usando a chave secreta do seu .env
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified; // Adiciona os dados do usuário na requisição
    next(); // Vai para a rota
  } catch (error) {
    res.status(403).json({ error: "Token inválido ou expirado." });
  }
};

require('dotenv').config()

const app = express()
app.use(express.json())

//Config de conexão. obrigatória para o prisma 7
const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

//config de autenticação e autorização
const bcrypt = require('bcryptjs');

//Criar Usuário - POST
app.post('/users', async(req, res) => {
    const{ name, email } = req.body
    try {
        const user = await prisma.user.create({
            data:{ name, email },
        })
        res.status(201).json(user)
    } catch (error) {
        res.status(400).json({ error: "Erro ao criar usuário. E-mail já pode existir"})
    }
})

//Listar todos os usuários - GET (rota protegida)
app.get('/users', verifyToken, async (req, res) => {
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true }
  });
  res.json(users);
});

//Listar usuarios por id - GET
app.get('/users/:id', async (req, res) => {
    const { id } = req.params
    const user = await prisma.user.findUnique({
        where: { id: Number(id) }
    })
    user ? res.json(user) : res.status(404).json({ error: "Usuário não encontrado"})
})

//Atualizar usuario - PUT
app.put('/users/:id', async (req, res) => {
    const {id} = req.params
    const {name, email} = req.body
    try {
        const updateUser = await prisma.user.update({
            where: {id: Number(id)},
            data: {name, email},
        })
        res.json(updateUser)
    } catch (error) {
        res.status(404).json({ error: "Usuário não encontrado"})
    }
})


app.delete('/users/:id', async(req, res) => {
    const {id} = req.params
    try {
        await prisma.user.delete({
            where: {id: Number(id)},
        })
        res.status(204).send()
    } catch (error) {
        res.status(404).json({ error: "Erro ao excluir usuário"})
    }
})

// Rota de Cadastro
app.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  if (!password) return res.status(400).json({ error: "Senha é obrigatória." });

  // Criando o hash da senha
  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword },
    });
    
    // Nunca retorne a senha, nem o hash!
    res.status(201).json({ id: user.id, email: user.email });
  } catch (error) {
    console.error("ERRO NO PRISMA:", error);
    res.status(400).json({ error: "Erro na operação",
        code: error.code,
        message: error.message
     });
  }
}); 

app.post('/login', async (req, res) => {
    const {email, password} = req.body

    try {
    // 1. Verificar se o usuário existe
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return res.status(401).json({ error: "E-mail ou senha inválidos." });
    }

    // 2. Comparar a senha enviada com o hash do banco
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ error: "E-mail ou senha inválidos." });
    }

    // 3. Gerar o Token JWT
    // O payload (conteúdo) contém o ID do usuário
    const token = jwt.sign(
      { userId: user.id, email: user.email }, 
      process.env.JWT_SECRET, 
      { expiresIn: '1h' } // O token expira em 1 hora por segurança
    );

    // 4. Retornar o token para o cliente
    res.json({ 
      message: "Login realizado com sucesso!",
      token: token 
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro interno no servidor." });
  }
})


const PORT = process.env.PORT
app.listen(PORT, () => {
    console.log(`API rodando na porta ${PORT}`)
})