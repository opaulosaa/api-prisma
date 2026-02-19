const prisma = require('../src/lib/prisma')
const bcrypt = require('bcryptjs')

async function main() {
  // Cria/atualiza duas pessoas de exemplo
  const alice = await prisma.person.upsert({
    where: { email: 'alice@example.com' },
    update: {},
    create: {
      fullName: 'Alice Silva',
      email: 'alice@example.com',
      phone: '11999999999',
      description: 'Desenvolvedora full-stack',
      password: await bcrypt.hash('alice123', 10),
    },
  })

  const bob = await prisma.person.upsert({
    where: { email: 'bob@example.com' },
    update: {},
    create: {
      fullName: 'Bob Santos',
      email: 'bob@example.com',
      phone: '11988888888',
      description: 'Designer UX/UI',
      password: await bcrypt.hash('bob123', 10),
    },
  })

  // Conhecimentos de exemplo vinculados às pessoas
  const examples = [
    { title: 'Node.js', description: 'API development with Express and Node.js', category: 'Backend', level: 'Advanced', personId: alice.id },
    { title: 'Prisma ORM', description: 'Database modeling and migrations using Prisma', category: 'Database', level: 'Intermediate', personId: alice.id },
    { title: 'React', description: 'Frontend development with React', category: 'Frontend', level: 'Advanced', personId: bob.id },
    { title: 'UI Design', description: 'Designing interfaces and prototypes', category: 'Design', level: 'Intermediate', personId: bob.id },
  ]

  let inserted = 0
  for (const ex of examples) {
    const exists = await prisma.knowledge.findFirst({ where: { title: ex.title, personId: ex.personId } })
    if (!exists) {
      await prisma.knowledge.create({ data: ex })
      inserted++
    }
  }

  console.log(`Seed concluído. Pessoas: ${alice.email}, ${bob.email}. Conhecimentos inseridos: ${inserted}`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
