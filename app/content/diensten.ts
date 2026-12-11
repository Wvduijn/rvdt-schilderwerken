import type { Dienst } from '~/types/content'

export const diensten: Dienst[] = [
  {
    id: 'renovlies',
    title: 'Renovlies behangen',
    description:
      'Glasvlies op wanden en plafonds, daarna geschilderd. Sterk, glad en het werkt scheuren niet door.',
    solves:
      'De oplossing voor scheuren en oneffen wanden en plafonds in oudere woningen. Een strak resultaat dat lang mooi blijft.',
    swatch: 'surface-swatch-warm',
    lead: true,
    image: {
      src: '/img/dienst-renovlies.jpg',
      alt: 'Naad van renovlies wordt glad gestreken; het glasvliesweefsel is zichtbaar in strijklicht',
      width: 1280,
      height: 1600,
    },
  },
  {
    id: 'buitenschilderwerk',
    title: 'Buitenschilderwerk',
    description:
      'Kozijnen, deuren, boeidelen en gevels. Goed schuren, gronden en twee lagen afwerken tegen het zeeklimaat.',
    swatch: 'surface-swatch-sand',
  },
  {
    id: 'binnenschilderwerk',
    title: 'Binnenschilderwerk',
    description:
      'Wanden, plafonds, deuren en trappen. Netjes afgeplakt en elke avond een opgeruimde werkplek.',
    swatch: 'surface-swatch-dust',
  },
  {
    id: 'houtrot',
    title: 'Houtrot herstellen',
    description:
      'Rot hout eruit, aanvullen met tweecomponentenvuller of een nieuw stuk hout, en daarna weer dicht in de verf.',
    swatch: 'surface-swatch-sand',
  },
  {
    id: 'sauswerk',
    title: 'Sauswerk en wandafwerking',
    description:
      'Muurverf of latex op wanden en plafonds. Gelijkmatig gerold, zonder banen of aanzetten.',
    swatch: 'surface-swatch-warm',
  },
  {
    id: 'behang',
    title: 'Behang en beglazing',
    description:
      'Klassiek behang naadloos aangebracht. Nieuw glas en kitwerk bij kozijnen die toch al open moeten.',
    swatch: 'surface-swatch-dust',
  },
]
