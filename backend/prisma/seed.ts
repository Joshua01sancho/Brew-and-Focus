import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.ts';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error('DATABASE_URL must be set before seeding.');
if (process.env.NODE_ENV === 'production') throw new Error('The sample café seed cannot run in production.');

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

const menu = [
  { category: 'Coffee & Espresso', photos: [
    'images/Coffee_Splash/ante-samarzija-lsmu0rUhUOk-unsplash.jpg',
    'images/Coffee_Splash/jocelyn-morales-JJeb7OHQ7a8-unsplash.jpg',
    'images/Coffee_Splash/nameless-3791-5nYLHK68TLM-unsplash.jpg',
    'images/Coffee_Splash/nathan-dumlao-zUNs99PGDg0-unsplash.jpg',
    'images/Coffee_Splash/tabitha-turner-PSqT-lQAt7A-unsplash.jpg',
    'images/Coffee_Splash/zarak-khan-69ilqMz0p1s-unsplash.jpg',
  ], items: [
    ['Espresso', 'A short, rich shot with a smooth crema.', 2800, true],
    ['Double Espresso', 'Two shots for a fuller, longer finish.', 3500],
    ['Americano', 'Espresso softened with hot water.', 3200],
    ['Cappuccino', 'Espresso, steamed milk, and a soft cap of foam.', 3900, true],
    ['Flat White', 'Velvety microfoam folded into a double espresso.', 4200],
    ['Café Latte', 'A balanced espresso with silky steamed milk.', 4300],
    ['Café Mocha', 'Espresso, chocolate, and steamed milk.', 4800],
    ['Cortado', 'A bold espresso mellowed with warm milk.', 3600],
    ['Vanilla Latte', 'Espresso and steamed milk with a touch of vanilla.', 4800],
    ['Iced Latte', 'Chilled espresso and milk over ice.', 4700],
    ['Cold Brew', 'Slow-steeped coffee served chilled.', 5000],
  ] },
  { category: 'Tea & Other', photos: [
    'images/Tea_Splash/charlesdeluvio-alYWLBuIhTk-unsplash.jpg',
    'images/Tea_Splash/jay-huang-E0_DOo06c8U-unsplash.jpg',
    'images/Tea_Splash/jessica-mangano-AMphhfd-Nhk-unsplash.jpg',
    'images/Tea_Splash/joanna-kosinska-B43a-FPxYqU-unsplash.jpg',
    'images/Tea_Splash/nathan-dumlao-8yBQQqH3q8Q-unsplash.jpg',
    'images/Tea_Splash/sergey-n-0bSRG6z--6s-unsplash.jpg',
    'images/Tea_Splash/sergey-n-szmge3ABe94-unsplash.jpg',
    'images/Tea_Splash/svitlana-eXw6CPGWwcg-unsplash.jpg',
    'images/Tea_Splash/tang-don-PCn9Ofei36Y-unsplash.jpg',
  ], items: [
    ['Chai Latte', 'Black tea and warming spices with steamed milk.', 4400, true],
    ['Hot Chocolate', 'A cosy cup of rich chocolate and steamed milk.', 4200],
    ['Rooibos Tea', 'Naturally caffeine-free South African rooibos.', 2800],
    ['Earl Grey Tea', 'Black tea brightened with bergamot.', 3000],
  ] },
  { category: 'Bakery', photos: [
    'images/Patries_Splash/alexander-mils-aiIANaSK9DQ-unsplash.jpg',
    'images/Patries_Splash/brooke-lark-V4MBq8kue3U-unsplash.jpg',
    'images/Patries_Splash/christian-agbede-AXF6s3IvEFw-unsplash.jpg',
    'images/Patries_Splash/diliara-garifullina-Gx_vsiMRgzk-unsplash.jpg',
    'images/Patries_Splash/jr-r-90HdOlGbjck-unsplash.jpg',
    'images/Patries_Splash/montatip-lilitsanong-hU2ieCpAoDI-unsplash.jpg',
    'images/Patries_Splash/oliver-timm-haarmann-p6OLZPnq810-unsplash.jpg',
    'images/Patries_Splash/phil-hearing-iKExZ008Zh0-unsplash.jpg',
  ], items: [
    ['Butter Croissant', 'Flaky, golden layers baked until crisp.', 3600, true],
    ['Pain au Chocolat', 'Buttery pastry wrapped around dark chocolate.', 4200],
    ['Blueberry Muffin', 'A soft muffin dotted with blueberries.', 3500],
    ['Banana Bread', 'A tender slice of banana loaf.', 3800],
    ['Chocolate Brownie', 'A rich chocolate square with a soft centre.', 3900],
    ['Carrot Cake', 'Spiced carrot cake with a smooth cream cheese finish.', 4600],
    ['Cheesecake Slice', 'Creamy baked cheesecake on a biscuit base.', 5000],
  ] },
  { category: 'Light Bites', photos: [], items: [
    ['Chicken Pesto Toastie', 'Grilled chicken, basil pesto, and melted cheese.', 7900, true],
    ['Avocado Toast', 'Smashed avocado on toasted sourdough.', 7200],
    ['Ham & Cheese Croissant', 'A warm croissant with ham and melted cheese.', 6200],
  ] },
];

const workspaces = [
  { name: 'Window Workbench', description: 'A bright counter for solo work or a focused coffee break.', capacity: 2, areaSquareMeters: 5, hourlyRateMinorUnits: 5500 },
  { name: 'Quiet Nook', description: 'A tucked-away corner for one-to-one catch-ups and quiet work.', capacity: 3, areaSquareMeters: 7, hourlyRateMinorUnits: 7000 },
  { name: 'Focus Booth', description: 'A private-feeling booth for a small pair or solo deep work.', capacity: 2, areaSquareMeters: 4, hourlyRateMinorUnits: 6500 },
  { name: 'Team Table', description: 'A shared table with room for a small project team.', capacity: 6, areaSquareMeters: 12, hourlyRateMinorUnits: 12500 },
  { name: 'Meeting Room', description: 'A quieter room for team meetings and client conversations.', capacity: 8, areaSquareMeters: 18, hourlyRateMinorUnits: 18000 },
  { name: 'Workshop Suite', description: 'Our largest bookable space for group sessions and workshops.', capacity: 14, areaSquareMeters: 32, hourlyRateMinorUnits: 28000 },
];

try {
  for (const name of ['CUSTOMER', 'STAFF', 'ADMINISTRATOR']) {
    await prisma.role.upsert({ where: { name }, update: {}, create: { name } });
  }

  for (const group of menu) {
    const category = await prisma.category.upsert({
      where: { name: group.category },
      update: {},
      create: { name: group.category },
    });
    for (const [itemIndex, [name, description, priceMinorUnits, isFeatured = false]] of group.items.entries()) {
      const existing = await prisma.product.findFirst({ where: { categoryId: category.id, name } });
      const data = { categoryId: category.id, name, description, priceMinorUnits, currencyCode: 'ZMW', isAvailable: true, isFeatured, isArchived: false };
      const product = existing
        ? await prisma.product.update({ where: { id: existing.id }, data: { currencyCode: 'ZMW' } })
        : await prisma.product.create({ data });
      await prisma.productImage.deleteMany({
        where: { productId: product.id, altText: { endsWith: 'menu category photograph' } },
      });
      const photo = group.photos?.length ? group.photos[itemIndex % group.photos.length] : undefined;
      if (photo) {
        await prisma.productImage.create({
          data: { productId: product.id, storageKey: photo, altText: `${name}, menu category photograph`, sortOrder: 0 },
        });
      }
    }
  }

  for (const workspace of workspaces) {
    await prisma.workspace.upsert({ where: { name: workspace.name }, update: { currencyCode: 'ZMW' }, create: { ...workspace, currencyCode: 'ZMW' } });
  }

  console.log(`Seeded roles, ${menu.reduce((count, group) => count + group.items.length, 0)} café menu items, and ${workspaces.length} workspaces.`);
} finally {
  await prisma.$disconnect();
}
