require('dotenv').config()
const express = require('express')
const prisma = require('./src/lib/prisma')
const verifyToken = require('./src/middlewares/auth')
const { register, login } = require('./src/controller/authController')


const app = express()
app.use(express.json())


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

// Rota de Cadastro e Login: delegadas para controller
app.post('/register', register)
app.post('/login', login)

const PORT = process.env.PORT
app.listen(PORT, () => {
    console.log(`API rodando na porta ${PORT}`)
})