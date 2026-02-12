const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const prisma = require('../lib/prisma')

const register = async (req, res) => {
	const { name, email, password } = req.body

	if (!password) return res.status(400).json({ error: 'Senha é obrigatória.' })

	try {
		const hashedPassword = await bcrypt.hash(password, 10)
		const user = await prisma.user.create({
			data: { name, email, password: hashedPassword },
		})

		return res.status(201).json({ id: user.id, email: user.email })
	} catch (error) {
		console.error('ERRO NO PRISMA:', error)
		return res.status(400).json({ error: 'Erro na operação', code: error.code, message: error.message })
	}
}

const login = async (req, res) => {
	const { email, password } = req.body

	try {
		const user = await prisma.user.findUnique({ where: { email } })
		if (!user) return res.status(401).json({ error: 'E-mail ou senha inválidos.' })

		const isPasswordValid = await bcrypt.compare(password, user.password)
		if (!isPasswordValid) return res.status(401).json({ error: 'E-mail ou senha inválidos.' })

		const token = jwt.sign({ userId: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '1h' })

		return res.json({ message: 'Login realizado com sucesso!', token })
	} catch (error) {
		console.error(error)
		return res.status(500).json({ error: 'Erro interno no servidor.' })
	}
}

module.exports = { register, login }
