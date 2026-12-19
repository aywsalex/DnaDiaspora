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

const TM_CLUSTERS = ['Tanger Med: industrial clusters (Tanger Med Zones)', 'https://www.tangermed.ma/en/industrial-clusters/'];
const OBG_TANGIER = ['Oxford Business Group: Tangiers-T\u00e9touan industrial network', 'https://oxfordbusinessgroup.com/reports/morocco/2014-report/economy/a-thriving-city-tangiers-tetouans-sprawling-industrial-network-sprang-up-in-a-decade'];
const MEDIAS_6712 = ['M\u00e9dias24: loi 67-12 sur les baux d\u2019habitation', 'https://medias24.com/2013/08/02/adoption-du-projet-de-loi-regissant-les-rapports-contractuels-entre-bailleurs-et-locataires/'];
const ADALA_0703 = ['Adala (minist\u00e8re de la Justice): loi 07-03 sur la r\u00e9vision du loyer (PDF)', 'https://adala.justice.gov.ma/api/uploads/2024/03/05/R%C3%A9vision%20du%20montant%20du%20loyer-1709645854228.pdf'];
const BLADI_DGI = ['Bladi.net: le guide fiscal 2026 de la DGI pour les MRE et les loyers', 'https://www.bladi.net/etes-mre-louez-maroc-change-loyers-janvier-2027,125472.html'];
const ABN_BOX3 = ['ABN AMRO: vakantiehuis in het buitenland en box 3', 'https://www.abnamro.nl/nl/prive/speciaal-voor/preferred-banking/vermogensvragen/vakantiehuis-belastingaangifte.html'];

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
  'manage-property-morocco-from-abroad': {
    service: ['diaspora', 'manage'], date: '2026-12-19',
    en: {
      title: 'Managing your property in Morocco from abroad | DnA Diaspora',
      desc: 'How to manage a home in Tangier or Northern Morocco while living in Europe: letting under Moroccan law, tax, empty homes, repairs and remote reporting.',
      h1: 'Managing your property in Morocco from abroad',
      intro: 'Many Moroccans living in Europe own a home in Morocco that stands empty most of the year or is let. Managing it at a distance works when three things are settled: a clear decision on how the home is used, contracts and taxes in order, and someone on the spot who really checks.',
      sections: [
        ['Decide first how the home will be used', ['Leaving it empty, letting it long term or using it yourself now and then each need a different set-up. A long-term let brings income but limits your own use. An empty home stays available but needs regular visits. Decide before you look for a tenant or buy furniture.']],
        ['Letting: a written lease and the three-year rule', ['Residential lettings in Morocco fall under Law 67-12. Landlord and tenant can agree how the rent is reviewed, but an increase is only possible three years after the lease starts or after the last court-ordered review, and the increase is capped by law. Put the rent, deposit, condition of the home (with photos) and who pays which costs in writing from the start.']],
        ['Tax in Morocco', ['Rent from a property in Morocco is taxable in Morocco. According to the tax guide of Morocco\u2019s tax authority (DGI) for Moroccans living abroad, rental income receives a 40% flat deduction before the progressive scale applies. Owners also have an annual filing obligation. The rules change regularly, so have your situation checked by a tax adviser.']],
        ['Tax where you live', ['Your country of residence may also require you to declare this income or the property. Tax treaties between Morocco and most European countries prevent double taxation, but how they apply depends on your situation: ask an adviser in your country.']],
        ['Empty homes: prevent damage and unwanted occupants', ['Dutch public broadcaster NOS has reported on empty homes of Moroccans in Europe being taken over by others. Practical measures that help:'], ['Regular inspections with photos and a short report', 'Water, gas and electricity switched off safely or checked', 'Locks, windows and roof checked after storms or heavy rain', 'Title deed and bills (water, electricity, taxes) in order and kept', 'One fixed local contact known to the neighbours and the building manager']],
        ['Repairs and payments at a distance', ['Approve repairs only after a quote with photos, pay by bank transfer and ask for proof that the work is finished. A monthly statement of income, costs and visits avoids surprises.']],
        ['How DnA helps', ['DnA Diaspora manages homes in Tangier and Northern Morocco for owners in Europe: finding tenants and drawing up leases, collecting rent, arranging and checking repairs, inspecting empty homes and sending a monthly report. For tax we work with your adviser; we do not give tax advice.']],
      ],
      sources: [MEDIAS_6712, ADALA_0703, BLADI_DGI, NOS], cta: 'Request a property management call',
    },
    nl: {
      title: 'Woning in Marokko beheren vanuit Nederland: zo doet u dat | DnA',
      desc: 'Uw huis of appartement in Marokko beheren vanuit Nederland of België: verhuren volgens de wet, belasting in Marokko en Nederland, leegstand en onderhoud.',
      h1: 'Uw woning in Marokko beheren vanuit Nederland of België',
      intro: 'Veel Marokkaanse Nederlanders en Belgen hebben een woning in Marokko die het grootste deel van het jaar leeg staat of verhuurd wordt. Beheer op afstand gaat goed als drie dingen geregeld zijn: een duidelijke keuze wat u met de woning doet, contracten en belastingen op orde, en iemand ter plaatse die echt controleert.',
      sections: [
        ['Kies eerst wat u met de woning wilt', ['Leeg laten, langdurig verhuren of af en toe zelf gebruiken vraagt elk iets anders. Langdurige verhuur levert inkomen op maar maakt uw eigen gebruik lastig. Leeg laten geeft vrijheid maar vraagt regelmatig toezicht. Beslis dit voordat u een huurder zoekt of meubels koopt.']],
        ['Verhuren: een schriftelijk contract en de driejaarsregel', ['Woninghuur in Marokko valt onder wet 67-12. Huurder en verhuurder kunnen afspraken maken over aanpassing van de huur, maar een verhoging kan pas drie jaar na het sluiten van het contract of na de laatste herziening door de rechter, en de verhoging is wettelijk begrensd. Leg daarom de huurprijs, de waarborgsom, de staat van de woning (met foto\u2019s) en wie welke kosten betaalt vanaf het begin schriftelijk vast.']],
        ['Belasting in Marokko', ['Huurinkomsten uit een woning in Marokko zijn in Marokko belast. Volgens de belastinggids van de Marokkaanse belastingdienst (DGI) voor Marokkanen in het buitenland geldt voor huurinkomsten een forfaitaire aftrek van 40% voordat het progressieve tarief wordt toegepast. Eigenaren hebben ook een jaarlijkse aangifteplicht. De regels veranderen regelmatig: laat uw situatie nakijken door een belastingadviseur.']],
        ['Belasting in Nederland', ['Woont u in Nederland, dan hoort een woning in het buitenland bij uw bezittingen in box 3. Nederland verleent een vermindering om dubbele belasting te voorkomen, omdat het land waar de woning staat het heffingsrecht heeft. Hoe die vermindering precies uitpakt hangt af van uw totale vermogen en van recente uitspraken over box 3; een fiscalist kan dit voor u doorrekenen.']],
        ['Leegstand: voorkom schade en ongewenste bewoners', ['De NOS berichtte over leegstaande huizen van Marokkanen in Europa die door anderen in bezit werden genomen. Praktische maatregelen die helpen:'], ['Regelmatige inspectie met foto\u2019s en een kort verslag', 'Water, gas en elektriciteit veilig afsluiten of controleren', 'Sloten, ramen en dak na storm of regen laten nakijken', 'Eigendomsdocumenten en rekeningen (water, elektriciteit, belastingen) op orde en bewaard', 'Een vaste contactpersoon die buren en syndicus kennen']],
        ['Onderhoud en betalingen op afstand', ['Laat reparaties pas uitvoeren na een offerte met foto\u2019s, betaal per bank en vraag na afloop om bewijs dat het werk klaar is. Een maandelijks overzicht van inkomsten, kosten en bezoeken voorkomt verrassingen.']],
        ['Hoe DnA helpt', ['DnA Diaspora beheert woningen in Tanger en Noord-Marokko voor eigenaren in Europa: huurders zoeken en contracten opstellen, huur innen, reparaties regelen en controleren, inspecties bij leegstand en een maandelijks verslag. Voor belastingen werken wij samen met uw adviseur; wij geven geen fiscaal advies.']],
      ],
      sources: [MEDIAS_6712, ADALA_0703, BLADI_DGI, ABN_BOX3, NOS], cta: 'Vraag een beheergesprek aan',
    },
    fr: {
      title: 'Gérer son bien au Maroc à distance depuis l’Europe | DnA',
      desc: 'Gérer votre appartement ou maison au Maroc depuis la France ou la Belgique : location selon la loi, impôts, logement vacant, entretien et suivi à distance.',
      h1: 'Gérer votre bien au Maroc à distance, depuis l’Europe',
      intro: 'Beaucoup de Marocains résidant en France, en Belgique ou ailleurs en Europe possèdent un bien au Maroc, vide une grande partie de l’année ou loué. La gestion à distance fonctionne quand trois choses sont réglées : un choix clair d’usage, des contrats et des impôts en ordre, et une personne sur place qui contrôle vraiment.',
      sections: [
        ['Choisir d’abord l’usage du bien', ['Laisser le bien vide, le louer à l’année ou l’occuper de temps en temps demande une organisation différente. La location à l’année rapporte un revenu mais limite votre propre usage. Un bien vide reste disponible mais exige des visites régulières. Décidez avant de chercher un locataire ou d’acheter des meubles.']],
        ['Louer : un bail écrit et la règle des trois ans', ['La location d’habitation au Maroc relève de la loi 67-12. Bailleur et locataire peuvent convenir des conditions de révision du loyer, mais une hausse n’est possible qu’après trois ans à compter du contrat ou de la dernière révision judiciaire, et elle est plafonnée par la loi. Fixez donc dès le départ par écrit le loyer, le dépôt de garantie, l’état des lieux (avec photos) et la répartition des charges.']],
        ['Les impôts au Maroc', ['Les loyers d’un bien situé au Maroc sont imposables au Maroc. Selon le guide fiscal de la DGI destiné aux Marocains résidant à l’étranger, les revenus fonciers bénéficient d’un abattement forfaitaire de 40 % avant application du barème progressif. Les propriétaires ont aussi une obligation de déclaration annuelle. Les règles évoluent : faites vérifier votre situation par un conseiller fiscal.']],
        ['Les impôts dans votre pays de résidence', ['Votre pays de résidence peut vous demander de déclarer aussi ces revenus ou ce patrimoine. Les conventions fiscales entre le Maroc et la plupart des pays européens évitent la double imposition, mais leur application dépend de votre situation : demandez conseil dans votre pays.']],
        ['Logement vacant : éviter les dégâts et les occupations', ['La presse néerlandaise (NOS) a décrit des maisons vides de Marocains d’Europe occupées par des tiers. Mesures utiles :'], ['Visites régulières avec photos et court compte rendu', 'Eau, gaz et électricité coupés ou contrôlés', 'Serrures, fenêtres et toiture vérifiées après une tempête ou de fortes pluies', 'Titre de propriété et factures (eau, électricité, taxes) en ordre et conservés', 'Un interlocuteur fixe connu des voisins et du syndic']],
        ['Entretien et paiements à distance', ['Faites réaliser les réparations après un devis avec photos, payez par virement et demandez la preuve que le travail est terminé. Un relevé mensuel des recettes, des dépenses et des visites évite les mauvaises surprises.']],
        ['Comment DnA vous aide', ['DnA Diaspora gère des biens à Tanger et dans le Nord du Maroc pour des propriétaires vivant en Europe : recherche de locataires et baux, encaissement des loyers, réparations organisées et contrôlées, visites des logements vacants et relevé mensuel. Pour la fiscalité, nous travaillons avec votre conseiller ; nous ne donnons pas de conseil fiscal.']],
      ],
      sources: [MEDIAS_6712, ADALA_0703, BLADI_DGI, NOS], cta: 'Demander un rendez-vous gestion',
    },
  },
  'northern-morocco-industrial-zones': {
    service: ['commercial', 'industrial'], date: '2026-12-19',
    en: {
      title: 'Northern Morocco industrial zones compared | DnA Commercial',
      desc: 'Tangier Free Zone, Tanger Automotive City, Tetouan Park, Tetouan Shore and the open market compared: who each zone suits and what to check before you lease.',
      h1: 'Industrial zones in Northern Morocco compared',
      intro: 'Companies setting up production or logistics around Tangier usually start by asking which zone to choose. The answer depends on your sector, your export share, where your staff live and how much you need to grow. This overview compares the main options so you can draw up a shortlist.',
      sections: [
        ['Who runs the zones', ['Tanger Med Zones, a subsidiary of the Tanger Med group, plans, develops and manages Tanger Free Zone, Tanger Automotive City, Tetouan Shore, Renault Tanger Med, Tetouan Park and the Fnideq economic activity zone. Land, buildings and the conditions of each zone are agreed with that operator.']],
        ['Tanger Free Zone', ['A general free zone of about 440 hectares south of Tangier, around 10 km from the airport and some 56 km from the Tanger Med port terminals. It hosts automotive, aeronautics, electronics, textile, logistics and service companies. It suits exporters that need an established site with many suppliers nearby.']],
        ['Tanger Automotive City', ['A free zone dedicated to the automotive industry, opened in 2013 close to the Renault Tanger Med plant. It suits suppliers to car makers. Area figures differ between official documents, so confirm the plots actually available with the operator.']],
        ['Tetouan Park', ['A general industrial and logistics park east of Tangier that mainly hosts activities aimed at the Moroccan market, with light manufacturing and logistics for small and medium companies. Analysts describe it as covering roughly 150 hectares.']],
        ['Tetouan Shore', ['A business services zone near Tetouan offering rental buildings and offices for offshoring companies such as IT and call centres. It is the option for service operations rather than production.']],
        ['Free zone or not', ['The free zones have their own legal and fiscal regimes, while some parks in the Tetouan region were set up as industrial zones without free-zone status. Which regime applies depends on your activity and export share; confirm it with the operator and your tax adviser before you sign.']],
        ['The open market', ['Outside the managed zones, factories, workshops and hangars are let privately in Tangier\u2019s industrial areas and on the roads around the Free Zone. Listings there often promise proximity to the Free Zone or the port; check zoning, permits, power supply and truck access yourself.']],
        ['Questions to answer before choosing', ['Write down:'], ['Share of production exported, and customs needs', 'Plot or building size now and in five years', 'Power, water and any special utilities', 'Where your workforce lives and how they travel', 'Distance and travel time to the port, the airport and your customers', 'Lease or purchase, and the length of commitment']],
        ['How DnA helps', ['DnA Commercial turns your requirements into a brief, compares managed zones and the open market, visits shortlisted sites with you and lays out the options side by side. We work alongside your legal, tax and customs advisers; we do not replace them.']],
      ],
      sources: [TM_CLUSTERS, TMTAC, UPPLY, OBG_TANGIER], cta: 'Find industrial premises',
    },
    fr: {
      title: 'Zones industrielles du Nord du Maroc comparées | DnA',
      desc: 'Zone Franche de Tanger, Tanger Automotive City, Tétouan Park, Tétouan Shore et marché libre comparés : à qui convient chaque zone et que vérifier avant de louer.',
      h1: 'Les zones industrielles du Nord du Maroc comparées',
      intro: 'Les entreprises qui s’implantent autour de Tanger pour produire ou stocker se demandent d’abord quelle zone choisir. La réponse dépend de votre secteur, de votre part d’export, du lieu de vie de vos équipes et de vos besoins de croissance. Ce panorama compare les principales options pour bâtir une liste restreinte.',
      sections: [
        ['Qui gère les zones', ['Tanger Med Zones, filiale du groupe Tanger Med, planifie, développe et gère la Zone Franche de Tanger, Tanger Automotive City, Tétouan Shore, Renault Tanger Med, Tétouan Park et la zone d’activité économique de Fnideq. Les terrains, bâtiments et conditions de chaque zone se négocient avec cet opérateur.']],
        ['Zone Franche de Tanger', ['Une zone franche généraliste d’environ 440 hectares au sud de Tanger, à une dizaine de kilomètres de l’aéroport et à quelque 56 km des terminaux du port de Tanger Med. Elle accueille l’automobile, l’aéronautique, l’électronique, le textile, la logistique et les services. Elle convient aux exportateurs qui veulent un site établi avec de nombreux fournisseurs à proximité.']],
        ['Tanger Automotive City', ['Une zone franche dédiée à l’industrie automobile, ouverte en 2013 près de l’usine Renault Tanger Med. Elle s’adresse aux fournisseurs des constructeurs. Les superficies diffèrent selon les documents officiels : confirmez auprès de l’opérateur les lots réellement disponibles.']],
        ['Tétouan Park', ['Un parc industriel et logistique généraliste qui accueille surtout des activités tournées vers le marché marocain, avec de l’industrie légère et de la logistique pour les PME. Les analystes l’estiment à environ 150 hectares.']],
        ['Tétouan Shore', ['Une zone de services près de Tétouan qui propose des bâtiments et bureaux en location pour les entreprises d’offshoring, comme l’informatique et les centres d’appels. C’est l’option des activités de services plutôt que de production.']],
        ['Zone franche ou non', ['Les zones franches ont leur propre régime juridique et fiscal, tandis que certains parcs de la région de Tétouan ont été créés comme zones industrielles sans statut franc. Le régime applicable dépend de votre activité et de votre part d’export : vérifiez-le avec l’opérateur et votre conseiller fiscal avant de signer.']],
        ['Le marché libre', ['Hors des zones gérées, usines, ateliers et hangars se louent de gré à gré dans les zones industrielles de Tanger et sur les axes autour de la Zone Franche. Les annonces y vantent souvent la proximité de la Zone Franche ou du port ; vérifiez vous-même le zonage, les autorisations, la puissance électrique et l’accès poids lourds.']],
        ['Questions à trancher avant de choisir', ['Notez :'], ['Part de la production exportée et besoins douaniers', 'Surface du terrain ou du bâtiment aujourd’hui et dans cinq ans', 'Électricité, eau et utilités particulières', 'Lieu de vie et trajets de vos équipes', 'Distance et temps de trajet jusqu’au port, à l’aéroport et à vos clients', 'Location ou achat, et durée d’engagement']],
        ['Comment DnA vous aide', ['DnA Commercial traduit vos besoins en cahier des charges, compare zones gérées et marché libre, visite avec vous les sites retenus et présente les options côte à côte. Nous travaillons avec vos conseillers juridiques, fiscaux et douaniers, sans les remplacer.']],
      ],
      sources: [TM_CLUSTERS, TMTAC, UPPLY, OBG_TANGIER], cta: 'Trouver un local industriel',
    },
  },
};

export const GUIDE_LABELS = {
  en: { index: 'Guides', indexTitle: 'Guides · DnA Properties', indexDesc: 'Practical guides on buying, managing and leasing property in Tangier and Northern Morocco.', indexH1: 'Practical guides', indexIntro: 'Short, practical guides for owners abroad, businesses and international companies. Each one links to the service that can help.', sources: 'Sources', updated: 'Updated', related: 'Guide', next: 'Need help with this?', read: 'Read the guide' },
  nl: { index: 'Gidsen', indexTitle: 'Gidsen · DnA Properties', indexDesc: 'Praktische gidsen over kopen, beheren en huren van vastgoed in Tanger en Noord-Marokko.', indexH1: 'Praktische gidsen', indexIntro: 'Korte, praktische gidsen voor eigenaren in het buitenland, bedrijven en internationale ondernemingen. Elke gids verwijst naar de dienst die u kan helpen.', sources: 'Bronnen', updated: 'Bijgewerkt', related: 'Gids', next: 'Hulp nodig hierbij?', read: 'Lees de gids' },
  fr: { index: 'Guides', indexTitle: 'Guides pratiques · DnA Properties', indexDesc: 'Guides pratiques pour acheter, gérer et louer un bien à Tanger et dans le Nord du Maroc.', indexH1: 'Guides pratiques', indexIntro: 'Des guides courts et pratiques pour les propriétaires à l’étranger, les entreprises et les sociétés internationales. Chacun renvoie au service qui peut vous aider.', sources: 'Sources', updated: 'Mis à jour', related: 'Guide', next: 'Besoin d’aide ?', read: 'Lire le guide' },
};
