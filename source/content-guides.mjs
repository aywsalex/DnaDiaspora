// Guides. Facts limited to the cited sources; practical advice is written as advice, not as law.
// Checked 17 Dec 2026. Re-check sources before major edits.
const GOVUK = ['GOV.UK: Buying property in Morocco', 'https://www.gov.uk/guidance/buying-property-in-morocco'];
const NOS = ['NOS: Europese Marokkanen gekweld door "huizenmaffia" in Marokko', 'https://nos.nl/l/2285491'];
const TMHUB = ['Tanger Med: global logistics hub', 'https://www.tangermed.ma/?p=10896'];
const ZAEF = ['Tanger Med: ZAEF Fnideq brochure (PDF)', 'https://tangermed.ma/wp-content/uploads/2024/05/Brochure-ZAEF.pdf'];
const UPPLY = ['Upply: Tanger Med logistical and industrial free zones', 'https://market-insights.upply.com/en/tanger-med-logistical-and-industrial-free-zones'];
const TMTAC = ['Tanger Med: Tanger Automotive City', 'https://www.tangermed.ma/?p=11033'];
const ATAL = ['Atalayar: ZF Friedrichshafen locates in Tanger Automotive City', 'https://www.atalayar.com/en/articulo/economy-and-business/zf-friedrichshafen-locates-in-tanger-automotive-city/20240416190000198853.html'];
const WIKI = ['Wikipedia: Tanger Med', 'https://en.wikipedia.org/wiki/Tanger-Med'];

export const GUIDES = {
  'buying-property-morocco-from-abroad': {
    service: ['diaspora', 'acquire'], date: '2026-12-17',
    en: {
      title: 'Buying property in Morocco from abroad: the checks that protect you',
      desc: 'A practical checklist for buying a home in Tangier or Northern Morocco while living in Europe: title, ownership, land use, payments and what to sign.',
      h1: 'Buying property in Morocco from abroad: the checks that protect you',
      intro: 'Buying a home in Morocco while you live in the Netherlands, Belgium or elsewhere in Europe is very possible. The risk is not the market itself but buying at a distance, through intermediaries, with documents you cannot easily check. These are the checks to insist on before you pay anything.',
      sections: [
        ['Why buyers abroad get caught out', ['Dutch public broadcaster NOS has reported on Moroccans in Europe who paid deposits for homes that were never delivered, and on forged documents used to claim family property. The common thread is distance: decisions made on trust, with nobody independent checking the papers on the ground.']],
        ['1. Make sure you can get the title deeds', ['UK government guidance for buyers in Morocco is blunt: without the title deeds you do not officially own the property. Ask early whether the property is registered at the land registry, and whose name is on the title.']],
        ['2. Avoid properties with strings attached', ['The same guidance advises against buying property that is mortgaged, under a long-term lease, subject to seizure or to expropriation, and against undivided property (shared between several heirs or owners). Each of these can stop or reverse a sale.']],
        ['3. Check the land use', ['Check that the property is registered for non-agricultural use and lies within an urban area. This matters especially for land and houses outside the city.']],
        ['4. Pay through the bank and the notary', ['Pay by bank transfer, not in cash. Buyers from abroad usually need a convertible bank account; the notary will advise on this. Never agree to buy in someone else\u2019s name.']],
        ['5. Do not sign what you do not understand', ['Ask for a translation of every document. Use a notary to complete the purchase and, where useful, an independent lawyer to check the documents.']],
        ['Buying off-plan', ['If you buy before the building is finished, ask to see the building permit, the developer\u2019s other completed projects, and a contract that links each payment to a stage of construction. This is practical advice, not a legal requirement.']],
        ['How DnA helps', ['DnA Diaspora works for the buyer. We search the market, visit properties by video with you, coordinate the checks above with the notary and an independent lawyer where needed, and explain the results in plain language before you sign.']],
      ],
      sources: [GOVUK, NOS], cta: 'Request a property consultation',
    },
    nl: {
      title: 'Huis kopen in Marokko vanuit Nederland: controles die u beschermen',
      desc: 'Praktische checklist voor het kopen van een woning in Tanger of Noord-Marokko vanuit Europa: eigendomstitel, eigenaar, bestemming, betalingen en wat u tekent.',
      h1: 'Een huis kopen in Marokko vanuit Nederland: de controles die u beschermen',
      intro: 'Een woning kopen in Marokko terwijl u in Nederland of België woont kan prima. Het risico zit niet in de markt zelf, maar in kopen op afstand, via tussenpersonen, met documenten die u niet makkelijk kunt controleren. Dit zijn de controles waar u op moet staan voordat u iets betaalt.',
      sections: [
        ['Waarom kopers in het buitenland in de problemen komen', ['De NOS berichtte over Marokkanen in Europa die een aanbetaling deden voor woningen die nooit werden opgeleverd, en over vervalste documenten waarmee familiebezit werd opgeëist. De rode draad is afstand: beslissingen op vertrouwen, zonder iemand ter plaatse die onafhankelijk de papieren controleert.']],
        ['1. Zorg dat u de eigendomstitel kunt krijgen', ['De Britse overheid zegt het in haar advies aan kopers in Marokko duidelijk: zonder eigendomsakte bent u officieel geen eigenaar. Vraag vroeg of de woning is ingeschreven bij het kadaster en op wiens naam de titel staat.']],
        ['2. Vermijd panden met lasten', ['Hetzelfde advies raadt af om panden te kopen met een hypotheek, een langlopende huur, beslag of onteigening, en onverdeeld eigendom (gedeeld door meerdere erfgenamen of eigenaren). Elk daarvan kan een verkoop blokkeren of terugdraaien.']],
        ['3. Controleer de bestemming', ['Controleer of de woning geregistreerd is voor niet-agrarisch gebruik en binnen de bebouwde kom ligt. Dat is vooral belangrijk bij grond en huizen buiten de stad.']],
        ['4. Betaal via de bank en de notaris', ['Betaal per bankoverschrijving, niet contant. Kopers uit het buitenland hebben meestal een converteerbare rekening nodig; de notaris adviseert u hierover. Koop nooit op naam van iemand anders.']],
        ['5. Teken niets wat u niet begrijpt', ['Vraag om een vertaling van elk document. Laat de aankoop afronden door een notaris en laat waar nodig een onafhankelijke advocaat de documenten controleren.']],
        ['Kopen op plan', ['Koopt u voordat het gebouw af is? Vraag dan naar de bouwvergunning, eerder opgeleverde projecten van de ontwikkelaar en een contract dat elke betaling koppelt aan een bouwfase. Dit is praktisch advies, geen wettelijke eis.']],
        ['Hoe DnA helpt', ['DnA Diaspora werkt voor de koper. Wij zoeken in de markt, bezichtigen samen met u via video, stemmen de controles hierboven af met de notaris en waar nodig een onafhankelijke advocaat, en leggen de uitkomst in gewone taal uit voordat u tekent.']],
      ],
      sources: [GOVUK, NOS], cta: 'Vraag een vastgoedgesprek aan',
    },
  },
  'warehouse-near-tanger-med': {
    service: ['commercial', 'warehouses'], date: '2026-12-17',
    en: {
      title: 'Warehouse near Tanger Med: what to check before you lease | DnA',
      desc: 'How to choose warehouse space near Tanger Med and Tangier: technical brief, official logistics zones versus the open market, and a comparison checklist.',
      h1: 'Finding a warehouse near Tanger Med: what to check before you lease',
      intro: 'Tanger Med is the port complex on the Strait of Gibraltar, east of Tangier. Companies that import, export or serve the region often want storage close to it. The right site depends less on the asking price than on how well the building fits your operation.',
      sections: [
        ['Start from your operation, not from the listing', ['Write down the numbers that decide whether a building works:'], ['Clear height and racking plan', 'Floor load (tonnes per m\u00b2)', 'Number of dock levellers and doors', 'Truck access, turning space and trailer parking', 'Fire safety, sprinklers and insurance requirements', 'Electrical capacity, especially for cold storage or automation']],
        ['Option 1: the Tanger Med logistics hub', ['Tanger Med describes its logistics hub as a projected 200-hectare area next to the port complex, with Class A and B warehouses and services such as groupage, distribution, picking, packaging and labelling. It targets logistics providers, distributors and manufacturers. Terms are agreed with the operator directly.']],
        ['Option 2: smaller units in the Fnideq zone (ZAEF)', ['For smaller volumes, the Fnideq economic activity zone (ZAEF) promoted by Tanger Med offers warehouses of 200 to 400 m\u00b2 with 6 m clear height and a 5 t/m\u00b2 floor load, about 20 km from the port complex. The brochure states clearance and delivery in under 24 hours from the port; treat that as the operator\u2019s claim and check it for your goods.']],
        ['Option 3: the open market around Tangier', ['Many warehouses and hangars are let privately in Tangier\u2019s industrial areas and near the Free Zone. Here the checks matter most: confirm the zoning allows storage, that the building matches its permits, and who pays for repairs to roof, floor and docks.']],
        ['Compare like for like', ['Put every shortlisted site in one table against your brief: rent and charges per m\u00b2, clear height, floor load, docks, distance and travel time to the port and to your customers, customs status, power, and lease length and break options. The cheapest rent rarely wins once handling and transport are counted.']],
        ['How DnA helps', ['DnA Commercial turns your operation into a technical brief, searches the zones and the open market, visits and measures shortlisted sites, and gives you a side-by-side comparison. We do not handle customs; we work alongside your customs or logistics adviser.']],
      ],
      sources: [TMHUB, ZAEF, WIKI], cta: 'Find a warehouse',
    },
    fr: {
      title: 'Entrepôt près de Tanger Med : que vérifier avant de louer | DnA',
      desc: 'Choisir un entrepôt près de Tanger Med et de Tanger : cahier des charges technique, zones logistiques officielles ou marché libre, et grille de comparaison.',
      h1: 'Trouver un entrepôt près de Tanger Med : que vérifier avant de louer',
      intro: 'Tanger Med est le complexe portuaire du détroit de Gibraltar, à l’est de Tanger. Les entreprises qui importent, exportent ou desservent la région cherchent souvent un stockage à proximité. Le bon site dépend moins du loyer affiché que de son adéquation avec votre activité.',
      sections: [
        ['Partir de votre activité, pas de l’annonce', ['Notez les chiffres qui décident si un bâtiment convient :'], ['Hauteur libre et plan de stockage', 'Charge au sol (tonnes par m²)', 'Nombre de quais niveleurs et de portes', 'Accès poids lourds, aire de manœuvre et stationnement des semi-remorques', 'Sécurité incendie, sprinklage et exigences d’assurance', 'Puissance électrique, surtout pour le froid ou l’automatisation']],
        ['Option 1 : le hub logistique de Tanger Med', ['Tanger Med présente son hub logistique comme une zone projetée de 200 hectares à côté du complexe portuaire, avec des entrepôts de classe A et B et des services comme le groupage, la distribution, la préparation de commandes, l’emballage et l’étiquetage. Il s’adresse aux logisticiens, distributeurs et industriels. Les conditions se négocient directement avec l’opérateur.']],
        ['Option 2 : des cellules plus petites à Fnideq (ZAEF)', ['Pour des volumes plus réduits, la Zone d’Activité Économique de Fnideq (ZAEF), promue par Tanger Med, propose des entrepôts de 200 à 400 m² avec 6 m de hauteur libre et une charge au sol de 5 t/m², à environ 20 km du complexe portuaire. La brochure annonce un dédouanement et une livraison en moins de 24 heures depuis le port ; considérez-le comme une affirmation de l’opérateur et vérifiez-le pour vos marchandises.']],
        ['Option 3 : le marché libre autour de Tanger', ['De nombreux entrepôts et hangars se louent de gré à gré dans les zones industrielles de Tanger et près de la Zone Franche. C’est là que les vérifications comptent le plus : confirmer que le zonage autorise le stockage, que le bâtiment correspond à ses autorisations, et qui paie les réparations de toiture, de dalle et de quais.']],
        ['Comparer à périmètre égal', ['Placez chaque site retenu dans un même tableau face à votre cahier des charges : loyer et charges au m², hauteur libre, charge au sol, quais, distance et temps de trajet jusqu’au port et à vos clients, statut douanier, puissance électrique, durée du bail et options de sortie. Le loyer le plus bas gagne rarement une fois la manutention et le transport comptés.']],
        ['Comment DnA vous aide', ['DnA Commercial traduit votre activité en cahier des charges technique, cherche dans les zones et sur le marché libre, visite et mesure les sites retenus et vous remet une comparaison côte à côte. Nous ne traitons pas la douane ; nous travaillons avec votre conseiller douane ou logistique.']],
      ],
      sources: [TMHUB, ZAEF, WIKI], cta: 'Trouver un entrepôt',
    },
  },
  'housing-project-team-tangier': {
    service: ['corporate', 'expat-housing'], date: '2026-12-17',
    en: {
      title: 'Housing a project team in Tangier: a practical guide for HR | DnA',
      desc: 'How to house engineers, managers and project teams in Tangier: choosing areas by commute, furnished standards, lease terms and one point of contact.',
      h1: 'Housing a project team in Tangier: a practical guide for HR',
      intro: 'When a company sends engineers or managers to Tangier, the homes chosen in the first weeks decide how quickly people settle and start working. Most problems come from three things: a long commute, unclear furnished standards, and nobody to call when something breaks.',
      sections: [
        ['Choose the area by commute first', ['Map where people will work before looking at homes. The Tangier Free Zone lies south of the city, around 10 km from the airport. Tanger Med is on the Strait of Gibraltar, east of the city. Tanger Automotive City sits 2 km from the Renault plant at Melloussa, about 22 km from Tanger Med. Test the drive at the hours people will actually travel.']],
        ['Agree what \u201cfurnished\u201d means', ['Write a short standard and apply it to every home:'], ['Beds, linen and kitchen equipment for the number of occupants', 'Washing machine, heating or air conditioning', 'Internet speed measured, not promised', 'Parking or a secure garage where cars are provided', 'An inventory with photos signed at handover']],
        ['Match the lease to the assignment', ['Align the lease length with the assignment and include early-exit terms in case a project ends sooner. Agree in writing who pays the building charges and utilities, and whether the lease is in the company\u2019s or the employee\u2019s name.']],
        ['Several people at once', ['For a team, homes in the same area or building make transport, support and social life easier. Start the search early: suitable furnished homes for several people rarely appear in the same week.']],
        ['One point of contact', ['Decide who the employee calls when the boiler fails or the internet drops, and who checks that repairs are done. Without that, small problems reach HR.']],
        ['How DnA helps', ['DnA Corporate searches for furnished homes matched to your budget and commute, checks them against your standard, prepares the handover and stays the local contact for repairs. We coordinate with the advisers who handle visas and work permits; we do not handle these ourselves.']],
      ],
      sources: [UPPLY, TMTAC, ATAL, WIKI], cta: 'Request corporate accommodation',
    },
    fr: {
      title: 'Loger une équipe projet à Tanger : guide pratique pour les RH | DnA',
      desc: 'Comment loger ingénieurs, cadres et équipes projet à Tanger : choisir le quartier selon le trajet, standard d’équipement, conditions du bail et interlocuteur unique.',
      h1: 'Loger une équipe projet à Tanger : guide pratique pour les RH',
      intro: 'Quand une entreprise envoie des ingénieurs ou des cadres à Tanger, les logements choisis les premières semaines déterminent la rapidité de leur installation. La plupart des problèmes viennent de trois choses : un trajet trop long, un standard d’équipement flou et personne à appeler en cas de panne.',
      sections: [
        ['Choisir le quartier selon le trajet', ['Repérez le lieu de travail avant de chercher les logements. La Zone Franche de Tanger se trouve au sud de la ville, à une dizaine de kilomètres de l’aéroport. Tanger Med est sur le détroit de Gibraltar, à l’est de la ville. Tanger Automotive City est à 2 km de l’usine Renault de Melloussa, à environ 22 km de Tanger Med. Testez le trajet aux heures réelles de déplacement.']],
        ['Définir ce que « meublé » veut dire', ['Rédigez un court standard et appliquez-le à chaque logement :'], ['Lits, linge et équipement de cuisine pour le nombre d’occupants', 'Lave-linge, chauffage ou climatisation', 'Débit internet mesuré, pas promis', 'Stationnement ou garage sécurisé si des véhicules sont fournis', 'Un inventaire avec photos signé à la remise des clés']],
        ['Adapter le bail à la mission', ['Alignez la durée du bail sur la mission et prévoyez une clause de sortie anticipée si le projet se termine plus tôt. Fixez par écrit qui paie les charges de copropriété et les consommations, et si le bail est au nom de l’entreprise ou du collaborateur.']],
        ['Plusieurs personnes à la fois', ['Pour une équipe, des logements dans le même quartier ou le même immeuble simplifient le transport, le suivi et la vie sociale. Commencez tôt : les logements meublés adaptés à plusieurs personnes apparaissent rarement la même semaine.']],
        ['Un seul interlocuteur', ['Décidez qui le collaborateur appelle quand la chaudière tombe en panne ou que l’internet coupe, et qui vérifie que la réparation est faite. Sinon, les petits problèmes remontent aux RH.']],
        ['Comment DnA vous aide', ['DnA Corporate cherche des logements meublés adaptés à votre budget et aux trajets, les vérifie selon votre standard, prépare la remise des clés et reste l’interlocuteur local pour les réparations. Nous travaillons avec les conseillers qui gèrent les visas et permis de travail ; nous ne les gérons pas nous-mêmes.']],
      ],
      sources: [UPPLY, TMTAC, ATAL, WIKI], cta: 'Demander un logement pour mes collaborateurs',
    },
  },
};

export const GUIDE_LABELS = {
  en: { index: 'Guides', indexTitle: 'Guides · DnA Properties', indexDesc: 'Practical guides on buying, managing and leasing property in Tangier and Northern Morocco.', indexH1: 'Practical guides', indexIntro: 'Short, practical guides for owners abroad, businesses and international companies. Each one links to the service that can help.', sources: 'Sources', updated: 'Updated', related: 'Guide', next: 'Need help with this?', read: 'Read the guide' },
  nl: { index: 'Gidsen', indexTitle: 'Gidsen · DnA Properties', indexDesc: 'Praktische gidsen over kopen, beheren en huren van vastgoed in Tanger en Noord-Marokko.', indexH1: 'Praktische gidsen', indexIntro: 'Korte, praktische gidsen voor eigenaren in het buitenland, bedrijven en internationale ondernemingen. Elke gids verwijst naar de dienst die u kan helpen.', sources: 'Bronnen', updated: 'Bijgewerkt', related: 'Gids', next: 'Hulp nodig hierbij?', read: 'Lees de gids' },
  fr: { index: 'Guides', indexTitle: 'Guides pratiques · DnA Properties', indexDesc: 'Guides pratiques pour acheter, gérer et louer un bien à Tanger et dans le Nord du Maroc.', indexH1: 'Guides pratiques', indexIntro: 'Des guides courts et pratiques pour les propriétaires à l’étranger, les entreprises et les sociétés internationales. Chacun renvoie au service qui peut vous aider.', sources: 'Sources', updated: 'Mis à jour', related: 'Guide', next: 'Besoin d’aide ?', read: 'Lire le guide' },
};
