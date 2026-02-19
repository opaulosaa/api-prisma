require('dotenv').config()
const express = require('express')
const prisma = require('./src/lib/prisma')
const verifyToken = require('./src/middlewares/auth')
const { register, login } = require('./src/controller/authController')
const bcrypt = require('bcryptjs');


const app = express()
app.use(express.json())


//Criar Usuário - POST
app.post('/persons', async (req, res) =>{
  const { fullName, email, phone, description, password } = req.body

  if (!fullName || !email || !password) {
    return res.status(400).json({ error: 'Campos obrigatórios: fullName, email, password' })
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10)
    const person = await prisma.person.create({
      data: {
        fullName,
        email,
        phone,
        description,
        password: hashedPassword,
      },
    })
    return res.status(201).json(person)
  } catch (error) {
    console.error('Erro ao cadastrar pessoa:', error)
    // Prisma unique constraint error (email already exists)
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'E-mail já cadastrado.' })
    }
    return res.status(500).json({ error: 'Erro ao cadastrar pessoa.' })
  }
})

app.post('/knowledges', async (req, res) => {
  const { title, description, category, level, personId } = req.body;

  try {
    const knowledge = await prisma.knowledge.create({
      data: {
        title,       // titulo no banco
        description, // descricao no banco
        category,    // categoria no banco
        level,       // nivel no banco
        personId     // pessoa_id no banco
      }
    });
    res.status(201).json(knowledge);
  } catch (error) {
    res.status(400).json({ error: "Erro ao cadastrar conhecimento. Verifique o personId." });
  }
});

//Listar todos as pessoas - GET (rota protegida)
app.get('/persons', verifyToken, async (req, res) => {
  const persons = await prisma.person.findMany({
  select: { id: true, fullName: true, email: true }
  });
  res.json(persons);
});

//Listar pessoa por id - GET
app.get('/persons/:id', async (req, res) => {
  const { id } = req.params
  const person = await prisma.person.findUnique({
    where: { id }
  })
  person ? res.json(person) : res.status(404).json({ error: "Pessoa não encontrada"})
})

//Atualizar pessoa - PUT
app.put('/persons/:id', async (req, res) => {
  const {id} = req.params
  const {name, fullName, email, phone, description} = req.body
  const finalName = fullName || name
  try {
    const updatePerson = await prisma.person.update({
      where: { id },
      data: { fullName: finalName, email, phone, description },
    })
    res.json(updatePerson)
  } catch (error) {
    res.status(404).json({ error: "Pessoa não encontrada"})
  }
})

app.delete('/persons/:id', async(req, res) => {
  const {id} = req.params
  try {
    await prisma.person.delete({
      where: { id },
    })
    res.status(204).send()
  } catch (error) {
    res.status(404).json({ error: "Erro ao excluir pessoa"})
  }
})

// Rota de Cadastro e Login: delegadas para controller
app.post('/register', register)
app.post('/login', login)

const PORT = process.env.PORT
app.listen(PORT, () => {
    console.log(`API rodando na porta ${PORT}`)
})