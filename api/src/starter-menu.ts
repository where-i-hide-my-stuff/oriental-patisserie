// Fills an empty menu with samples made from the shop's photos. Prices are examples, not confirmed by the shop
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { PrismaService } from './database/prisma.service';
import type { ItemCategory } from '@prisma/client';

type Sample = {
  name: string;
  nameAr: string;
  category: ItemCategory;
  dollars: number;
  description?: string;
  descriptionAr?: string;
  photo?: string;
};

const samples: Sample[] = [
  {
    name: 'Chocolate almond cake',
    nameAr: 'كيك شوكولا باللوز',
    description: 'Chocolate glaze, almonds, chocolate curls and a strawberry.',
    descriptionAr: 'غلاف شوكولا مع لوز ولفائف شوكولا وحبة فراولة.',
    category: 'CAKE',
    dollars: 28,
    photo: 'chocolate-cake.jpg',
  },
  {
    name: 'Cortina',
    nameAr: 'كورتينا',
    description: 'Chocolate cake with strawberries and chopped nuts.',
    descriptionAr: 'كيك شوكولا مع فراولة ومكسّرات مجروشة.',
    category: 'CAKE',
    dollars: 35,
    photo: 'cortina.jpg',
  },
  {
    name: 'Chocolate roll',
    nameAr: 'رول شوكولا',
    description: 'Rolled sponge cake with cream, covered in chocolate.',
    descriptionAr: 'كيك إسفنجي ملفوف بالكريما ومغطى بالشوكولا.',
    category: 'CAKE',
    dollars: 22,
    photo: 'chocolate-roll.jpg',
  },
  {
    name: 'Almond roll',
    nameAr: 'رول باللوز',
    description: 'Rolled sponge cake with cream and almonds.',
    descriptionAr: 'كيك إسفنجي ملفوف بالكريما واللوز.',
    category: 'CAKE',
    dollars: 20,
    photo: 'almond-roll.jpg',
  },
  { name: 'Croissant', nameAr: 'كرواسون', category: 'CROISSANT', dollars: 2, photo: 'croissant.jpg' },
  {
    name: 'Croissant with black seeds',
    nameAr: 'كرواسون بالحبوب السوداء',
    category: 'CROISSANT',
    dollars: 2.5,
    photo: 'black-seed-croissant.jpg',
  },
  { name: 'Petit four', nameAr: 'بيتي فور', category: 'PETIT_FOUR', dollars: 15 },
];

async function fill() {
  const db = new PrismaService();
  try {
    if (await db.item.count()) {
      console.log('The menu already has items. Nothing was changed.');
      return;
    }
    // All or nothing, in the order above
    await db.$transaction(async (tx) => {
      for (const { photo, dollars, ...item } of samples) {
        const data = photo && (await readFile(join(__dirname, '../starter-menu', photo)));
        await tx.item.create({
          data: {
            ...item,
            priceCents: Math.round(dollars * 100),
            ...(data && { image: { create: { type: 'image/jpeg', data } } }),
          },
        });
      }
    });
    console.log(`Added ${samples.length} sample items.`);
  } finally {
    await db.$disconnect();
  }
}
fill().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
