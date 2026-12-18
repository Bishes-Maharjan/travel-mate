import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function futureDate(daysFromNow) {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + daysFromNow);
  return date;
}

async function main() {
  console.log('Seeding TravelMate database...');

  // Clean in reverse dependency order for idempotent re-seeding
  await prisma.booking.deleteMany();
  await prisma.itineraryItem.deleteMany();
  await prisma.itinerary.deleteMany();
  await prisma.departure.deleteMany();
  await prisma.package.deleteMany();
  await prisma.destination.deleteMany();
  await prisma.preference.deleteMany();
  await prisma.user.deleteMany();

  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
  const demoPasswordHash = await bcrypt.hash('Demo@1234', 10);

  const admin = await prisma.user.create({
    data: {
      name: 'TravelMate Admin',
      email: 'admin@travelmate.com',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
      isActive: true,
    },
  });

  const demoUser = await prisma.user.create({
    data: {
      name: 'Aarav Shrestha',
      email: 'demo@travelmate.com',
      passwordHash: demoPasswordHash,
      role: 'TRAVELER',
      isActive: true,
      preference: {
        create: {
          budgetMin: 15000,
          budgetMax: 55000,
          durationDays: 5,
          interests: ['Mountain Views', 'Culture & Heritage', 'Trekking'],
          activities: ['Hiking', 'Sunrise Viewing', 'Boating'],
          travelStyle: 'STANDARD',
          preferredMonth: 10,
        },
      },
    },
  });

  const destinationsData = [
    {
      name: 'Pokhara',
      description:
        'Lakeside adventure hub framed by the Annapurna massif and serene Phewa Lake.',
      category: 'NATURE',
      region: 'Gandaki',
      activities: ['Boating', 'Paragliding', 'Sunrise Viewing', 'Hiking', 'Cycling'],
      imageUrl: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80',
    },
    {
      name: 'Chitwan',
      description:
        'Subtropical national park famous for one-horned rhinos, jungle safaris, and Tharu culture.',
      category: 'NATURE',
      region: 'Bagmati',
      activities: ['Jungle Safari', 'Boating', 'Photography Walk', 'Village Homestay'],
      imageUrl: 'https://images.unsplash.com/photo-1585016495481-91613a3ab1bc?auto=format&fit=crop&w=1200&q=80',
    },
    {
      name: 'Lumbini',
      description:
        'UNESCO World Heritage birthplace of Siddhartha Gautama, peaceful monastic zone and Maya Devi Temple.',
      category: 'RELIGIOUS',
      region: 'Lumbini',
      activities: ['Temple Tour', 'Cycling', 'Photography Walk'],
      imageUrl: 'https://images.unsplash.com/photo-1609766857041-ed402ea8069a?auto=format&fit=crop&w=1200&q=80',
    },
    {
      name: 'Kathmandu',
      description:
        'Vibrant capital blending ancient Durbar Squares, Boudhanath Stupa, and bustling Thamel alleys.',
      category: 'CITY',
      region: 'Bagmati',
      activities: ['Temple Tour', 'Photography Walk', 'Mountain Flight'],
      imageUrl: 'https://images.unsplash.com/photo-1558799401-1dcba79834c2?auto=format&fit=crop&w=1200&q=80',
    },
    {
      name: 'Bhaktapur',
      description:
        'Preserved medieval Newar city known for Nyatapola Temple, pottery squares, and juju dhau.',
      category: 'CULTURE',
      region: 'Bagmati',
      activities: ['Temple Tour', 'Photography Walk', 'Village Homestay'],
      imageUrl: 'https://images.unsplash.com/photo-1582650625119-3a31f8fa2699?auto=format&fit=crop&w=1200&q=80',
    },
    {
      name: 'Nagarkot',
      description:
        'Hilltop ridge east of Kathmandu offering panoramic Himalayan sunrise views.',
      category: 'NATURE',
      region: 'Bagmati',
      activities: ['Sunrise Viewing', 'Hiking', 'Photography Walk'],
      imageUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80',
    },
    {
      name: 'Bandipur',
      description:
        'Car-free Newari hilltop town with cobbled streets, heritage architecture, and valley vistas.',
      category: 'CULTURE',
      region: 'Gandaki',
      activities: ['Village Homestay', 'Hiking', 'Sunrise Viewing', 'Photography Walk'],
      imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80',
    },
    {
      name: 'Annapurna Base Camp',
      description:
        'Classic high-alpine amphitheater trek through rhododendron forests and Gurung villages.',
      category: 'ADVENTURE',
      region: 'Gandaki',
      activities: ['Hiking', 'Sunrise Viewing', 'Photography Walk'],
      imageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
    },
    {
      name: 'Everest Base Camp',
      description:
        'Iconic Khumbu trek passing Namche Bazaar, Tengboche Monastery, and Kala Patthar.',
      category: 'ADVENTURE',
      region: 'Koshi',
      activities: ['Hiking', 'Mountain Flight', 'Sunrise Viewing', 'Temple Tour'],
      imageUrl: 'https://images.unsplash.com/photo-1516302752625-fcc3c50ae61f?auto=format&fit=crop&w=1200&q=80',
    },
    {
      name: 'Rara Lake',
      description:
        'Nepal’s largest alpine lake set in remote Mugu amid pine forests and snow-dusted peaks.',
      category: 'NATURE',
      region: 'Karnali',
      activities: ['Boating', 'Hiking', 'Photography Walk'],
      imageUrl: 'https://images.unsplash.com/photo-1439066615861-d1af74d74000?auto=format&fit=crop&w=1200&q=80',
    },
    {
      name: 'Mustang',
      description:
        'Trans-Himalayan rain-shadow desert of red cliffs, cave monasteries, and Tibetan heritage.',
      category: 'CULTURE',
      region: 'Gandaki',
      activities: ['Cycling', 'Temple Tour', 'Hiking', 'Photography Walk'],
      imageUrl: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80',
    },
    {
      name: 'Ilam',
      description:
        'Rolling emerald tea estates, misty viewpoints at Antu Danda, and eastern hill hospitality.',
      category: 'NATURE',
      region: 'Koshi',
      activities: ['Tea Garden Tour', 'Sunrise Viewing', 'Village Homestay'],
      imageUrl: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&w=1200&q=80',
    },
  ];

  const destinationMap = {};
  for (const dest of destinationsData) {
    const created = await prisma.destination.create({ data: dest });
    destinationMap[dest.name] = created.id;
  }

  const packagesData = [
    {
      destination: 'Pokhara',
      title: 'Pokhara Lakeside & Sarangkot Escape',
      description: '3-day scenic retreat with Phewa Lake boating, Peace Pagoda hike, and Sarangkot sunrise.',
      pricePerPerson: 18500,
      durationDays: 3,
      inclusions: ['2 nights Lakeside hotel', 'Breakfast', 'Sarangkot sunrise transfer', 'Phewa boat ride'],
      interests: ['Mountain Views', 'Photography', 'Wellness & Yoga'],
      activities: ['Boating', 'Sunrise Viewing', 'Hiking'],
      travelStyle: 'STANDARD',
      seasonMonths: [3, 4, 5, 9, 10, 11, 12],
    },
    {
      destination: 'Pokhara',
      title: 'Pokhara Adventure & Paragliding Weekender',
      description: 'Adrenaline-filled weekend with tandem paragliding, Seti rafting, and lakeside cycling.',
      pricePerPerson: 26000,
      durationDays: 3,
      inclusions: ['Tandem paragliding flight', 'Rafting gear & guide', 'Boutique stay', 'Airport pickup'],
      interests: ['Adventure Sports', 'Mountain Views', 'Photography'],
      activities: ['Paragliding', 'Rafting', 'Cycling'],
      travelStyle: 'STANDARD',
      seasonMonths: [2, 3, 4, 5, 10, 11],
    },
    {
      destination: 'Chitwan',
      title: 'Chitwan Jungle Safari Budget Explorer',
      description: 'Affordable 3-day wildlife tour with jeep safari, Rapti canoe ride, and Tharu cultural evening.',
      pricePerPerson: 14500,
      durationDays: 3,
      inclusions: ['2 nights Sauraha lodge', 'All meals', 'Jeep safari permit', 'Tharu cultural show'],
      interests: ['Wildlife & Safari', 'Culture & Heritage', 'Photography'],
      activities: ['Jungle Safari', 'Boating', 'Photography Walk'],
      travelStyle: 'BUDGET',
      seasonMonths: [1, 2, 3, 10, 11, 12],
    },
    {
      destination: 'Chitwan',
      title: 'Chitwan Luxury Riverfront Retreat',
      description: 'Private naturalist-led safaris, sunset river sundowners, and luxury eco-resort stay.',
      pricePerPerson: 48000,
      durationDays: 4,
      inclusions: ['Luxury riverfront villa', 'Private naturalist guide', 'All gourmet meals', 'Park permits'],
      interests: ['Wildlife & Safari', 'Wellness & Yoga', 'Photography'],
      activities: ['Jungle Safari', 'Boating', 'Photography Walk'],
      travelStyle: 'LUXURY',
      seasonMonths: [1, 2, 3, 4, 10, 11, 12],
    },
    {
      destination: 'Lumbini',
      title: 'Lumbini Sacred Peace Pilgrimage',
      description: 'Reflective 2-day spiritual journey across the Sacred Garden, Maya Devi Temple, and monasteries.',
      pricePerPerson: 12000,
      durationDays: 2,
      inclusions: ['Heritage hotel stay', 'Guided monastic tour', 'E-rickshaw transfers', 'Breakfast'],
      interests: ['Pilgrimage & Spiritual', 'Culture & Heritage'],
      activities: ['Temple Tour', 'Cycling', 'Photography Walk'],
      travelStyle: 'BUDGET',
      seasonMonths: [1, 2, 3, 10, 11, 12],
    },
    {
      destination: 'Kathmandu',
      title: 'Kathmandu Valley Heritage & Everest Flight',
      description: 'Explore UNESCO Durbar Squares, Swayambhunath, and take a morning Everest mountain flight.',
      pricePerPerson: 42000,
      durationDays: 4,
      inclusions: ['Everest mountain flight ticket', '4-star heritage hotel', 'Private AC vehicle', 'Licensed guide'],
      interests: ['Culture & Heritage', 'Mountain Views', 'City & Shopping'],
      activities: ['Mountain Flight', 'Temple Tour', 'Photography Walk'],
      travelStyle: 'LUXURY',
      seasonMonths: [3, 4, 5, 9, 10, 11, 12],
    },
    {
      destination: 'Kathmandu',
      title: 'Kathmandu Street Food & Temple Walk',
      description: 'Full-day guided immersion into Ason spice markets, courtyards, and local Newari flavors.',
      pricePerPerson: 8000,
      durationDays: 1,
      inclusions: ['Local food tastings', 'Heritage monument entries', 'Expert cultural guide'],
      interests: ['Food & Tea', 'Culture & Heritage', 'City & Shopping'],
      activities: ['Temple Tour', 'Photography Walk'],
      travelStyle: 'BUDGET',
      seasonMonths: [1, 2, 3, 4, 5, 9, 10, 11, 12],
    },
    {
      destination: 'Bhaktapur',
      title: 'Bhaktapur Artisans & Pottery Immersion',
      description: 'Two-day cultural stay in Bhaktapur with pottery workshop, woodcarving walk, and Newari feast.',
      pricePerPerson: 16500,
      durationDays: 2,
      inclusions: ['Traditional boutique guesthouse', 'Pottery workshop', 'Newari dinner', 'Heritage entry'],
      interests: ['Culture & Heritage', 'Photography', 'Food & Tea'],
      activities: ['Temple Tour', 'Photography Walk', 'Village Homestay'],
      travelStyle: 'STANDARD',
      seasonMonths: [2, 3, 4, 5, 9, 10, 11, 12],
    },
    {
      destination: 'Nagarkot',
      title: 'Nagarkot Sunrise & Dhulikhel Ridge Hike',
      description: '2-day ridge-line trek from Nagarkot to Dhulikhel with golden Himalayan sunrise views.',
      pricePerPerson: 13500,
      durationDays: 2,
      inclusions: ['Hilltop resort stay', 'Breakfast & dinner', 'Trekking guide', 'Kathmandu transfers'],
      interests: ['Mountain Views', 'Trekking', 'Wellness & Yoga'],
      activities: ['Sunrise Viewing', 'Hiking', 'Photography Walk'],
      travelStyle: 'STANDARD',
      seasonMonths: [1, 2, 3, 4, 10, 11, 12],
    },
    {
      destination: 'Bandipur',
      title: 'Bandipur Heritage Homestay & Hill Walk',
      description: 'Slow-travel 3-day escape to Bandipur with village homestay, Siddha Cave hike, and sunset views.',
      pricePerPerson: 15000,
      durationDays: 3,
      inclusions: ['Community homestay', 'Home-cooked meals', 'Local guide', 'Cave entry'],
      interests: ['Culture & Heritage', 'Mountain Views', 'Wellness & Yoga'],
      activities: ['Village Homestay', 'Hiking', 'Sunrise Viewing'],
      travelStyle: 'BUDGET',
      seasonMonths: [2, 3, 4, 5, 9, 10, 11, 12],
    },
    {
      destination: 'Annapurna Base Camp',
      title: 'Annapurna Base Camp Classic Trek',
      description: '9-day guided trek from Pokhara through Poon Hill, Chhomrong, and Machapuchare Base Camp.',
      pricePerPerson: 52000,
      durationDays: 9,
      inclusions: ['ACAP & TIMS permits', 'Teahouse accommodation', 'All trail meals', 'Licensed trek guide & porter'],
      interests: ['Trekking', 'Mountain Views', 'Adventure Sports'],
      activities: ['Hiking', 'Sunrise Viewing', 'Photography Walk'],
      travelStyle: 'STANDARD',
      seasonMonths: [3, 4, 5, 10, 11],
    },
    {
      destination: 'Annapurna Base Camp',
      title: 'Annapurna Sanctuary Comfort Trek',
      description: '10-day upgraded sanctuary trek with best-available lodges, private transfers, and down gear.',
      pricePerPerson: 85000,
      durationDays: 10,
      inclusions: ['Upgraded lodges', 'Private Pokhara transfers', 'All permits & meals', 'Senior guide'],
      interests: ['Trekking', 'Mountain Views', 'Photography'],
      activities: ['Hiking', 'Sunrise Viewing', 'Photography Walk'],
      travelStyle: 'LUXURY',
      seasonMonths: [3, 4, 5, 10, 11],
    },
    {
      destination: 'Everest Base Camp',
      title: 'Everest Base Camp & Kala Patthar Expedition',
      description: '14-day bucket-list Khumbu trek including Lukla flights, Namche acclimatization, and Kala Patthar.',
      pricePerPerson: 118000,
      durationDays: 14,
      inclusions: ['Lukla roundtrip flights', 'Sagarmatha permits', 'Teahouse stays & meals', 'Experienced Sherpa guide'],
      interests: ['Trekking', 'Mountain Views', 'Adventure Sports', 'Pilgrimage & Spiritual'],
      activities: ['Hiking', 'Mountain Flight', 'Sunrise Viewing', 'Temple Tour'],
      travelStyle: 'STANDARD',
      seasonMonths: [3, 4, 5, 10, 11],
    },
    {
      destination: 'Rara Lake',
      title: 'Rara Lake Fly-In Wilderness Tour',
      description: '6-day western Nepal expedition with Talcha flight, lakeside boating, and Murma Top hike.',
      pricePerPerson: 68000,
      durationDays: 6,
      inclusions: ['Domestic Nepalgunj-Talcha flights', 'Lakeside camp/lodge', 'Park permit', 'Boating & guide'],
      interests: ['Wildlife & Safari', 'Mountain Views', 'Photography', 'Trekking'],
      activities: ['Boating', 'Hiking', 'Photography Walk'],
      travelStyle: 'STANDARD',
      seasonMonths: [4, 5, 6, 9, 10, 11],
    },
    {
      destination: 'Mustang',
      title: 'Lower Mustang & Muktinath Overland Tour',
      description: '5-day jeep and cycling-friendly journey through Jomsom, Kagbeni, and sacred Muktinath.',
      pricePerPerson: 39000,
      durationDays: 5,
      inclusions: ['4WD Scorpio transport', 'ACAP permit', 'Boutique Mustang stays', 'Breakfast & dinner'],
      interests: ['Culture & Heritage', 'Pilgrimage & Spiritual', 'Mountain Views'],
      activities: ['Temple Tour', 'Cycling', 'Photography Walk'],
      travelStyle: 'STANDARD',
      seasonMonths: [3, 4, 5, 6, 9, 10, 11],
    },
    {
      destination: 'Ilam',
      title: 'Ilam Tea Gardens & Antu Danda Retreat',
      description: '4-day eastern hills getaway with Kanyam tea estate walks, organic tea tasting, and Antu sunrise.',
      pricePerPerson: 22000,
      durationDays: 4,
      inclusions: ['Tea-estate cottage stay', 'Tea factory & tasting tour', 'Antu Danda sunrise', 'Meals'],
      interests: ['Food & Tea', 'Wellness & Yoga', 'Photography'],
      activities: ['Tea Garden Tour', 'Sunrise Viewing', 'Village Homestay'],
      travelStyle: 'STANDARD',
      seasonMonths: [2, 3, 4, 5, 10, 11, 12],
    },
  ];

  const createdPackages = [];
  for (const pkg of packagesData) {
    const { destination, ...rest } = pkg;
    const created = await prisma.package.create({
      data: {
        ...rest,
        destinationId: destinationMap[destination],
      },
    });
    createdPackages.push(created);
  }

  // Create 2-4 future departures per package; include nearly-full and fully-booked examples
  const departuresToCreate = [];
  createdPackages.forEach((pkg, idx) => {
    const count = idx % 2 === 0 ? 3 : 2;
    for (let i = 0; i < count; i++) {
      const daysAhead = 10 + idx * 3 + i * 18;
      let capacity = 8 + ((idx + i) % 13); // 8..20
      let booked = (idx + i) % 4; // 0..3

      // Make first package's first departure nearly full (2 seats left)
      if (idx === 0 && i === 0) {
        capacity = 10;
        booked = 8;
      }
      // Make first package's second departure fully booked (0 seats left)
      if (idx === 0 && i === 1) {
        capacity = 6;
        booked = 6;
      }
      // Make second package's first departure have only 1 seat left
      if (idx === 1 && i === 0) {
        capacity = 4;
        booked = 3;
      }

      departuresToCreate.push({
        packageId: pkg.id,
        startDate: futureDate(daysAhead),
        capacity,
        booked,
      });
    }
  });

  await prisma.departure.createMany({ data: departuresToCreate });

  // Seed 1 sample itinerary and 1 sample booking for demo traveler
  const pokharaPkg = createdPackages[0];
  const pokharaDeparture = await prisma.departure.findFirst({
    where: { packageId: pokharaPkg.id, booked: { lt: 10 } },
    orderBy: { startDate: 'asc' },
  });

  const sampleItinerary = await prisma.itinerary.create({
    data: {
      userId: demoUser.id,
      packageId: pokharaPkg.id,
      title: 'My Pokhara Autumn Plan',
      items: {
        create: [
          { dayNumber: 1, title: 'Arrive in Pokhara & Lakeside Stroll', notes: 'Check in near Hallan Chowk', sortOrder: 1 },
          { dayNumber: 1, title: 'Evening Boating on Phewa Lake', notes: 'Visit Tal Barahi Temple', sortOrder: 2 },
          { dayNumber: 2, title: 'Sarangkot Sunrise', notes: 'Depart at 5:00 AM', sortOrder: 1 },
          { dayNumber: 3, title: 'World Peace Pagoda Hike', notes: 'Return by afternoon', sortOrder: 1 },
        ],
      },
    },
  });

  if (pokharaDeparture) {
    await prisma.booking.create({
      data: {
        userId: demoUser.id,
        departureId: pokharaDeparture.id,
        itineraryId: sampleItinerary.id,
        travelers: 2,
        totalPrice: pokharaPkg.pricePerPerson * 2,
        status: 'CONFIRMED',
        contactPhone: '9841234567',
        notes: 'Window seats preferred on sunrise transfer',
      },
    });
  }

  console.log(
    `Seeded: admin (${admin.email}), demo (${demoUser.email}), ${destinationsData.length} destinations, ${createdPackages.length} packages, ${departuresToCreate.length} departures.`
  );
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
