const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const prisma = require('../lib/prisma')

const register = async (req, res) => {
	const { name, fullName, email, password } = req.body
	const finalName = fullName || name

	if (!password) return res.status(400).json({ error: 'Senha é obrigatória.' })
	if (!finalName || !email) return res.status(400).json({ error: 'Campos obrigatórios: fullName/name, email, password' })

	try {
		const hashedPassword = await bcrypt.hash(password, 10)
		const person = await prisma.person.create({
			data: { fullName: finalName, email, password: hashedPassword },
		})

		return res.status(201).json({ id: person.id, email: person.email })
	} catch (error) {
		console.error('ERRO NO PRISMA:', error)
		return res.status(400).json({ error: 'Erro na operação', code: error.code, message: error.message })
	}
}

const login = async (req, res) => {
	const { email, password } = req.body

	try {
		const person = await prisma.person.findUnique({ where: { email } })
		if (!person) return res.status(401).json({ error: 'E-mail ou senha inválidos.' })

		const isPasswordValid = await bcrypt.compare(password, person.password)
		if (!isPasswordValid) return res.status(401).json({ error: 'E-mail ou senha inválidos.' })

		const token = jwt.sign({ userId: person.id, email: person.email }, process.env.JWT_SECRET, { expiresIn: '1h' })

		return res.json({ message: 'Login realizado com sucesso!', token })
	} catch (error) {
		console.error(error)
		return res.status(500).json({ error: 'Erro interno no servidor.' })
	}
}

module.exports = { register, login }
