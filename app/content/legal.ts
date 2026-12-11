import type { LegalDoc } from '~/types/content'
import { site } from './site'

/**
 * Legal texts for the footer dialogs.
 * TODO: fill all [BRACKETED] items and have the final text checked before going live.
 */
const contact = `${site.address.street}, ${site.address.postalCode} ${site.address.city} · ${site.phone.display} · ${site.email} · KvK ${site.kvk}`

export const legal: LegalDoc[] = [
  {
    id: 'privacy',
    title: 'Privacyverklaring',
    updated: '[DATUM]',
    sections: [
      {
        heading: 'Wie is verantwoordelijk?',
        body: [
          'RT Schilderwerken, eenmanszaak van René van der Tuijn, is verantwoordelijk voor de verwerking van uw persoonsgegevens. Wij houden ons aan de Algemene verordening gegevensbescherming (AVG).',
          contact,
          `Heeft u een vraag over uw gegevens? Mail naar ${site.email}. U spreekt dan direct met René.`,
        ],
      },
      {
        heading: 'Welke gegevens verwerken wij?',
        body: [
          "Als u het offerteformulier invult: naam, telefoonnummer, e-mailadres, plaats, het soort werk en de gewenste periode, uw omschrijving van het werk en eventueel foto's die u meestuurt. Stuur alleen foto's van het werk dat wij moeten bekijken. Personen of persoonlijke spullen hoeven er niet op.",
          'Als u belt of mailt: de gegevens die u zelf deelt.',
          'Als u klant wordt: daarnaast het adres waar wij werken, uw factuuradres en de afspraken over werk, planning en betaling.',
          'Als u de website bezoekt: onze hostingpartij houdt technische gegevens bij, zoals uw IP-adres, browser en tijdstip. Dat is nodig om de website veilig en bereikbaar te houden. Wij volgen u niet en maken geen profiel van u.',
          'Wij vragen niet om bijzondere persoonsgegevens, zoals gegevens over gezondheid of geloof. Deel die ook niet in het formulier.',
        ],
      },
      {
        heading: 'Waarom gebruiken wij uw gegevens?',
        body: [
          'Om uw aanvraag te beantwoorden en een offerte te maken (nodig om op uw verzoek een overeenkomst voor te bereiden).',
          'Om het werk in te plannen en uit te voeren (uitvoering van de overeenkomst).',
          'Om facturen te maken en de administratie bij te houden (wettelijke verplichting).',
          'Om de website veilig en bereikbaar te houden (gerechtvaardigd belang).',
          'Wij gebruiken uw gegevens niet voor nieuwsbrieven of reclame. Wij verkopen uw gegevens niet.',
        ],
      },
      {
        heading: 'Hoe lang bewaren wij uw gegevens?',
        body: [
          "Offerteaanvraag zonder opdracht: wij verwijderen uw gegevens en foto's [12] maanden na het laatste contact.",
          'Klantgegevens, offertes en facturen: 7 jaar, omdat de wet dat verplicht.',
          'Technische gegevens van websitebezoek: maximaal [30] dagen bij de hostingpartij.',
        ],
      },
      {
        heading: 'Met wie delen wij uw gegevens?',
        body: [
          "Alleen met partijen die nodig zijn om ons werk te doen: [HOSTINGPARTIJ] (website en formulier), [MAILPROVIDER] (e-mail), [OPSLAG VOOR FOTO'S], [BOEKHOUDPAKKET] en [BOEKHOUDER]. Met hen hebben wij een verwerkersovereenkomst.",
          'Wij geven uw gegevens alleen aan anderen als de wet dat verplicht, bijvoorbeeld aan de Belastingdienst.',
        ],
      },
      {
        heading: 'Cookies',
        body: [
          'Deze website gebruikt geen tracking-cookies en geen advertentie-cookies.',
          'Uw browser onthoudt tijdens uw bezoek alleen of de openingsanimatie al is getoond. Dat staat alleen in uw eigen browser en verdwijnt als u het tabblad sluit.',
        ],
      },
      {
        heading: 'Instagram',
        body: [
          'Op de website staat een link naar ons Instagram-account. Instagram is van Meta en heeft een eigen privacybeleid. Wij laden geen Instagram-inhoud op deze website.',
        ],
      },
      {
        heading: 'Beveiliging',
        body: [
          'Wij nemen passende maatregelen tegen verlies, misbruik en toegang door onbevoegden. De website gebruikt een beveiligde verbinding (HTTPS). Alleen René heeft toegang tot uw gegevens.',
        ],
      },
      {
        heading: 'Uw rechten',
        body: [
          'U mag uw gegevens inzien, laten verbeteren of verwijderen, de verwerking laten beperken, bezwaar maken en uw gegevens in een gangbaar bestand ontvangen.',
          `Stuur uw verzoek naar ${site.email}. Wij reageren binnen een maand. Stuur nooit een kopie van uw identiteitsbewijs mee.`,
          'Wij nemen geen besluiten over u die alleen door een computer worden genomen.',
        ],
      },
      {
        heading: 'Een klacht indienen',
        body: [
          'Niet tevreden over hoe wij met uw gegevens omgaan? Laat het ons eerst weten. U kunt ook altijd een klacht indienen bij de Autoriteit Persoonsgegevens (autoriteitpersoonsgegevens.nl).',
        ],
      },
    ],
  },
  {
    id: 'voorwaarden',
    title: 'Algemene voorwaarden',
    updated: '[DATUM]',
    sections: [
      {
        heading: 'Offerte',
        body: [
          'Een offerte is vrijblijvend en 30 dagen geldig. De prijs in de offerte is een vaste prijs, tenzij anders vermeld. Meerwerk gebeurt alleen na overleg en wordt vooraf geprijsd.',
        ],
      },
      {
        heading: 'Uitvoering',
        body: [
          'Het werk wordt vakkundig uitgevoerd, met materialen die passen bij de ondergrond. Buitenwerk gebeurt alleen bij droog weer en temperaturen boven 5 °C; door het weer kan de planning schuiven.',
          'U zorgt dat de werkplek bereikbaar is en dat er water en stroom beschikbaar zijn.',
        ],
      },
      {
        heading: 'Betaling',
        body: [
          'Betaling binnen 14 dagen na factuurdatum. Bij grotere klussen kan een aanbetaling voor materiaal worden gevraagd; dat staat dan in de offerte.',
        ],
      },
      {
        heading: 'Garantie',
        body: [
          '2 jaar garantie op buitenschilderwerk en 5 jaar op binnenschilderwerk, tegen afbladderen en loslaten. De garantie geldt niet bij schade door houtrot die niet in de opdracht zat, vocht van buitenaf, mechanische beschadiging of verkeerd onderhoud.',
        ],
      },
      {
        heading: 'Aansprakelijkheid',
        body: [
          'RT Schilderwerken is verzekerd voor bedrijfsaansprakelijkheid. Aansprakelijkheid is beperkt tot het bedrag dat de verzekering uitkeert. [Laat deze tekst controleren of vervang door de voorwaarden van uw branchevereniging.]',
        ],
      },
    ],
  },
]
