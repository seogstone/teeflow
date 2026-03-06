import { PrismaClient, ResourceType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const tenant = await prisma.tenant.upsert({
    where: { id: 'tenant_demo' },
    update: {},
    create: { id: 'tenant_demo', name: 'TeeFlow Demo Tenant' }
  });

  const venue = await prisma.venue.upsert({
    where: { id: 'venue_demo' },
    update: {},
    create: {
      id: 'venue_demo',
      tenantId: tenant.id,
      name: 'TeeFlow Indoor Club',
      timezone: 'Europe/London',
      currency: 'GBP',
      vatNumber: 'GB123456789'
    }
  });

  const adminRole = await prisma.role.upsert({
    where: { tenantId_key: { tenantId: tenant.id, key: 'admin' } },
    update: {},
    create: {
      tenantId: tenant.id,
      key: 'admin',
      name: 'Admin'
    }
  });

  const staffRole = await prisma.role.upsert({
    where: { tenantId_key: { tenantId: tenant.id, key: 'staff' } },
    update: {},
    create: {
      tenantId: tenant.id,
      key: 'staff',
      name: 'Staff'
    }
  });

  const permissionKeys = [
    'bookings.read',
    'bookings.write',
    'payments.write',
    'reports.read',
    'audit.read',
    'integrations.write'
  ];

  for (const role of [adminRole, staffRole]) {
    for (const key of permissionKeys) {
      await prisma.permission.upsert({
        where: { roleId_key: { roleId: role.id, key } },
        update: {},
        create: {
          tenantId: tenant.id,
          roleId: role.id,
          key
        }
      });
    }
  }

  await prisma.resource.upsert({
    where: { id: 'resource_bay_1' },
    update: {},
    create: {
      id: 'resource_bay_1',
      tenantId: tenant.id,
      venueId: venue.id,
      name: 'Simulator Bay 1',
      type: ResourceType.simulator_bay
    }
  });

  await prisma.resource.upsert({
    where: { id: 'resource_tee_1' },
    update: {},
    create: {
      id: 'resource_tee_1',
      tenantId: tenant.id,
      venueId: venue.id,
      name: 'Tee Time Grid',
      type: ResourceType.tee_time
    }
  });

  await prisma.membershipPlan.upsert({
    where: { id: 'plan_standard' },
    update: {},
    create: {
      id: 'plan_standard',
      tenantId: tenant.id,
      venueId: venue.id,
      name: 'Standard Monthly',
      monthlyMinor: 7900
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
