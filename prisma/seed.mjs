import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({});

async function main() {
  // Create an admin user
  const user = await prisma.user.upsert({
    where: { email: 'admin@chronos.local' },
    update: {},
    create: {
      email: 'admin@chronos.local',
      role: 'ADMIN',
    },
  });

  // Create a default project
  const project = await prisma.project.create({
    data: {
      id: 'demo-project-id',
      name: 'Default Project',
      ownerId: user.id,
    }
  });

  console.log('Seed completed successfully. Project ID:', project.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
