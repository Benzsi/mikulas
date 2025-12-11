import { PrismaClient } from "../generated/prisma/client";
import { faker } from '@faker-js/faker';
import * as dotenv from 'dotenv';

dotenv.config();
console.log('Seeding...');
const prisma = new PrismaClient();

async function main() {
  await prisma.$transaction(async tx => {
    const toyIds: number[] = [];
    const userIds: number[] = [];

    for (let i = 0; i < 10; i++) {
      const toy = await tx.toy.create({
        data: {
          name: faker.commerce.productName(),
          material: faker.helpers.arrayElement(['wood', 'metal', 'plastic', 'other']),
          weight: faker.number.float({ min: 0.5, max: 5 })
        }
      })
      toyIds.push(toy.id);
    }

    for (let i = 0; i < 10; i++) {
      const user = await tx.user.create({
        data: {
          name: faker.person.fullName(),
          location: faker.location.city(),
          badgood: faker.helpers.arrayElement(['good', 'bad'])
        }
      })
      userIds.push(user.id);
    }

    for (const userId of userIds) {
      const randomToyCount = faker.number.int({ min: 1, max: 3 });
      const randomToyIds = faker.helpers.arrayElements(toyIds, randomToyCount);
      
      await tx.user.update({
        where: { id: userId },
        data: {
          gifts: {
            connect: randomToyIds.map(id => ({ id }))
          }
        }
      });
    }
  })
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
