import { PrismaClient, UserRole } from '@prisma/client';
import { hashPassword } from '../utils/auth';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  try {
    // Clear existing data
    await prisma.user.deleteMany();
    await prisma.team.deleteMany();
    await prisma.group.deleteMany();

    console.log('🧹 Cleared existing data');

    // Create admin user
    const adminPassword = await hashPassword('Admin123!');
    await prisma.user.create({
      data: {
        email: 'admin@backoffice.com',
        name: 'System Administrator',
        password: adminPassword,
        role: UserRole.ADMIN,
      },
    });

    console.log('👤 Created admin user');

    // Create managers
    const manager1Password = await hashPassword('Manager123!');
    const manager1 = await prisma.user.create({
      data: {
        email: 'manager1@backoffice.com',
        name: 'John Manager',
        password: manager1Password,
        role: UserRole.MANAGER,
      },
    });

    const manager2Password = await hashPassword('Manager123!');
    const manager2 = await prisma.user.create({
      data: {
        email: 'manager2@backoffice.com',
        name: 'Sarah Manager',
        password: manager2Password,
        role: UserRole.MANAGER,
      },
    });

    console.log('👤 Created managers');

    // Create groups
    const group1 = await prisma.group.create({
      data: {
        name: 'Engineering',
        manager_id: manager1.id,
      },
    });

    const group2 = await prisma.group.create({
      data: {
        name: 'Marketing',
        manager_id: manager2.id,
      },
    });

    // Update managers' group_id
    await prisma.user.update({
      where: { id: manager1.id },
      data: { group_id: group1.id },
    });

    await prisma.user.update({
      where: { id: manager2.id },
      data: { group_id: group2.id },
    });

    console.log('🏢 Created groups');

    // Create supervisors
    const supervisor1Password = await hashPassword('Supervisor123!');
    const supervisor1 = await prisma.user.create({
      data: {
        email: 'supervisor1@backoffice.com',
        name: 'Mike Supervisor',
        password: supervisor1Password,
        role: UserRole.SUPERVISOR,
        group_id: group1.id,
      },
    });

    const supervisor2Password = await hashPassword('Supervisor123!');
    const supervisor2 = await prisma.user.create({
      data: {
        email: 'supervisor2@backoffice.com',
        name: 'Lisa Supervisor',
        password: supervisor2Password,
        role: UserRole.SUPERVISOR,
        group_id: group1.id,
      },
    });

    const supervisor3Password = await hashPassword('Supervisor123!');
    const supervisor3 = await prisma.user.create({
      data: {
        email: 'supervisor3@backoffice.com',
        name: 'Tom Supervisor',
        password: supervisor3Password,
        role: UserRole.SUPERVISOR,
        group_id: group2.id,
      },
    });

    console.log('👤 Created supervisors');

    // Create teams
    const team1 = await prisma.team.create({
      data: {
        name: 'Frontend Development',
        group_id: group1.id,
        supervisor_id: supervisor1.id,
      },
    });

    const team2 = await prisma.team.create({
      data: {
        name: 'Backend Development',
        group_id: group1.id,
        supervisor_id: supervisor2.id,
      },
    });

    const team3 = await prisma.team.create({
      data: {
        name: 'Digital Marketing',
        group_id: group2.id,
        supervisor_id: supervisor3.id,
      },
    });

    // Update supervisors' team_id
    await prisma.user.update({
      where: { id: supervisor1.id },
      data: { team_id: team1.id },
    });

    await prisma.user.update({
      where: { id: supervisor2.id },
      data: { team_id: team2.id },
    });

    await prisma.user.update({
      where: { id: supervisor3.id },
      data: { team_id: team3.id },
    });

    console.log('👥 Created teams');

    // Create regular users
    const users = [
      { name: 'Alice Developer', email: 'alice@backoffice.com', team: team1 },
      { name: 'Bob Developer', email: 'bob@backoffice.com', team: team1 },
      { name: 'Charlie Backend', email: 'charlie@backoffice.com', team: team2 },
      { name: 'Diana Backend', email: 'diana@backoffice.com', team: team2 },
      { name: 'Eve Marketer', email: 'eve@backoffice.com', team: team3 },
      { name: 'Frank Marketer', email: 'frank@backoffice.com', team: team3 },
    ];

    for (const userData of users) {
      const userPassword = await hashPassword('User123!');
      await prisma.user.create({
        data: {
          email: userData.email,
          name: userData.name,
          password: userPassword,
          role: UserRole.USER,
          group_id: userData.team.group_id,
          team_id: userData.team.id,
        },
      });
    }

    console.log('👤 Created regular users');

    console.log('✅ Database seeded successfully!');
    console.log('\n📋 Sample credentials:');
    console.log('Admin: admin@backoffice.com / Admin123!');
    console.log('Manager: manager1@backoffice.com / Manager123!');
    console.log('Supervisor: supervisor1@backoffice.com / Supervisor123!');
    console.log('User: alice@backoffice.com / User123!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
