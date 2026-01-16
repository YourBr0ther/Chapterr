import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Create default settings
  const settings = await prisma.settings.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      autoApprove: false,
      maxRequestsPerUser: 10,
    },
  })

  console.log('Created default settings:', settings.id)

  // Create admin user if no users exist
  const userCount = await prisma.user.count()

  if (userCount === 0) {
    const hashedPassword = await bcrypt.hash('admin123', 12)

    const admin = await prisma.user.create({
      data: {
        email: 'admin@chapterr.local',
        username: 'admin',
        password: hashedPassword,
        displayName: 'Administrator',
        role: 'ADMIN',
      },
    })

    console.log('Created admin user:', admin.email)
    console.log('Default password: admin123')
    console.log('IMPORTANT: Change this password after first login!')
  }

  console.log('Seeding complete!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
