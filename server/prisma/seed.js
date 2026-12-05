import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const CITIES = [
  {
    name: 'Caraguatatuba',
    slug: 'caraguatatuba',
    latitude: -23.6203,
    longitude: -45.4132,
    accent: '#0ea5e9',
    description:
      'Portal do Litoral Norte, com praias urbanas, enseadas abrigadas e trilhas na Serra do Mar.',
    beaches: [
      {
        name: 'Praia Martim de Sá',
        slug: 'martim-de-sa',
        latitude: -23.6464,
        longitude: -45.43,
        orientation: 'Mar aberto',
        bestFor: 'Banho e caminhada',
        description:
          'Faixa larga de areia perto do centro, com mar geralmente calmo e boa estrutura para famílias.',
      },
      {
        name: 'Praia do Massaguaçu',
        slug: 'massaguacu',
        latitude: -23.6206,
        longitude: -45.365,
        orientation: 'Ondas constantes',
        bestFor: 'Surf e banho',
        description:
          'Uma das praias mais procuradas por surfistas, com ondas frequentes e extensa faixa de areia.',
      },
      {
        name: 'Praia do Indaiá',
        slug: 'indaia-caraguatatuba',
        latitude: -23.651,
        longitude: -45.414,
        orientation: 'Enseada',
        bestFor: 'Banho em família',
        description:
          'Enseada de águas mais tranquilas, ideal para quem quer fugir do mar mais agitado.',
      },
    ],
  },
  {
    name: 'São Sebastião',
    slug: 'sao-sebastiao',
    latitude: -23.76,
    longitude: -45.4097,
    accent: '#0f9488',
    description:
      'Praias badaladas como Maresias e Juquehy, além de ilhas, cachoeiras e muita Mata Atlântica.',
    beaches: [
      {
        name: 'Maresias',
        slug: 'maresias',
        latitude: -23.7906,
        longitude: -45.5675,
        orientation: 'Mar aberto',
        bestFor: 'Surf e vida noturna',
        description:
          'Praia internacionalmente conhecida pelo surf, com ondas fortes e grande movimento no verão.',
      },
      {
        name: 'Juquehy',
        slug: 'juquehy',
        latitude: -23.7608,
        longitude: -45.705,
        orientation: 'Enseada',
        bestFor: 'Banho e gastronomia',
        description:
          'Areia clara, mar de tom esverdeado e uma orla movimentada por restaurantes e pousadas.',
      },
      {
        name: 'Camburi',
        slug: 'camburi',
        latitude: -23.6572,
        longitude: -45.63,
        orientation: 'Mar aberto',
        bestFor: 'Surf e natureza',
        description:
          'Praia cercada por vegetação, com mar limpo, cachoeira próxima e ondas que atraem surfistas.',
      },
    ],
  },
  {
    name: 'Ilhabela',
    slug: 'ilhabela',
    latitude: -23.7781,
    longitude: -45.3581,
    accent: '#6366f1',
    description:
      'Arquipélago com praias selvagens, cachoeiras, trilhas e um dos cenários mais bonitos do litoral paulista.',
    beaches: [
      {
        name: 'Praia do Curral',
        slug: 'curral',
        latitude: -23.8094,
        longitude: -45.3367,
        orientation: 'Enseada protegida',
        bestFor: 'Banho e flutuação',
        description:
          'Enseada de águas calmas e transparentes, muito procurada para banho e flutuação com snorkel.',
      },
      {
        name: 'Praia Grande de Ilhabela',
        slug: 'praia-grande-ilhabela',
        latitude: -23.8347,
        longitude: -45.3483,
        orientation: 'Mar aberto',
        bestFor: 'Surf e caminhada',
        description:
          'Extensa faixa de areia com mar aberto, ondas maiores e pousadas espalhadas pela orla.',
      },
      {
        name: 'Praia de Castelhanos',
        slug: 'castelhanos',
        latitude: -23.8333,
        longitude: -45.2667,
        orientation: 'Mar aberto preservado',
        bestFor: 'Aventura e natureza',
        description:
          'Acesso por trilha ou barco, areia dourada e mar cristalino em um dos cantos mais preservados da ilha.',
      },
    ],
  },
  {
    name: 'Ubatuba',
    slug: 'ubatuba',
    latitude: -23.4339,
    longitude: -45.0833,
    accent: '#f97316',
    description:
      'Capital da surfaria, com dezenas de praias, Mata Atlântica preservada e forte cultura caiçara.',
    beaches: [
      {
        name: 'Praia Grande de Ubatuba',
        slug: 'praia-grande-ubatuba',
        latitude: -23.4339,
        longitude: -45.0667,
        orientation: 'Mar aberto',
        bestFor: 'Surf e banho',
        description:
          'Praia urbana com boa estrutura, ondas constantes e fácil acesso a partir do centro.',
      },
      {
        name: 'Praia de Itamambuca',
        slug: 'itamambuca',
        latitude: -23.4056,
        longitude: -45.0139,
        orientation: 'Desembocadura de rio',
        bestFor: 'Surf e natureza',
        description:
          'Conhecida pelas ondas de qualidade e pela foz do rio, cercada por vegetação nativa.',
      },
      {
        name: 'Praia do Lázaro',
        slug: 'lazaro',
        latitude: -23.4911,
        longitude: -45.1267,
        orientation: 'Enseada',
        bestFor: 'Banho em família',
        description:
          'Enseada tranquila com águas claras, boa para banho e para caminhar em família.',
      },
    ],
  },
]

async function main() {
  const passwordHash = await bcrypt.hash('123456', 12)

  const user = await prisma.user.upsert({
    where: { email: 'teste@exemplo.com' },
    update: {
      name: 'Marina Costa',
      password: passwordHash,
      temperatureUnit: 'celsius',
      windUnit: 'kmh',
    },
    create: {
      name: 'Marina Costa',
      email: 'teste@exemplo.com',
      password: passwordHash,
    },
  })

  const cityBySlug = {}
  const beachBySlug = {}

  for (const { beaches, ...cityData } of CITIES) {
    const city = await prisma.city.upsert({
      where: { slug: cityData.slug },
      update: cityData,
      create: cityData,
    })
    cityBySlug[city.slug] = city

    for (const beachData of beaches) {
      const beach = await prisma.beach.upsert({
        where: { slug: beachData.slug },
        update: { ...beachData, cityId: city.id },
        create: { ...beachData, cityId: city.id },
      })
      beachBySlug[beach.slug] = beach
    }
  }

  await prisma.favorite.deleteMany({ where: { userId: user.id } })
  await prisma.alert.deleteMany({ where: { userId: user.id } })
  await prisma.searchHistory.deleteMany({ where: { userId: user.id } })

  await prisma.favorite.createMany({
    data: [
      { userId: user.id, cityId: cityBySlug['caraguatatuba'].id },
      { userId: user.id, cityId: cityBySlug['ilhabela'].id },
      { userId: user.id, beachId: beachBySlug['maresias'].id },
      { userId: user.id, beachId: beachBySlug['itamambuca'].id },
    ],
  })

  await prisma.alert.createMany({
    data: [
      {
        userId: user.id,
        cityId: cityBySlug['caraguatatuba'].id,
        name: 'Chuva forte em Caraguatatuba',
        rainProbability: 70,
        windSpeed: 30,
        active: true,
      },
      {
        userId: user.id,
        cityId: cityBySlug['ilhabela'].id,
        name: 'Mar agitado em Ilhabela',
        waveHeight: 1.5,
        windSpeed: 25,
        active: true,
      },
      {
        userId: user.id,
        cityId: cityBySlug['ubatuba'].id,
        name: 'Vento forte em Ubatuba',
        windSpeed: 35,
        rainProbability: 50,
        active: false,
      },
    ],
  })

  await prisma.searchHistory.createMany({
    data: [
      { userId: user.id, cityId: cityBySlug['ilhabela'].id, query: 'Ilhabela' },
      { userId: user.id, cityId: cityBySlug['sao-sebastiao'].id, query: 'Maresias' },
      { userId: user.id, cityId: cityBySlug['caraguatatuba'].id, query: 'Caraguatatuba' },
    ],
  })

  console.log('✓ Seed concluído.')
  console.log('  Usuário: teste@exemplo.com')
  console.log('  Senha:   123456')
  console.log('  4 cidades, 12 praias, 4 favoritos e 3 alertas de exemplo.')
}

main()
  .catch((error) => {
    console.error('✖ Falha no seed:', error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
