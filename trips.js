// Coordinates are [longitude, latitude]. Shift values move labels clear of nearby stops.
const stop = (slug, name, time, type, photo, at, shift, query, description, tip, extra={}) =>
  ({ slug, name, time, type, photo, at, shift, query, description, tip, ...extra })

const ragusa = [14.703,36.926], ibla = [14.7423,36.9255], naxos = [15.266,37.817]
const hotel = 'Aurienzia Rooms, Ragusa', beach = 'Hellenia Yachting Hotel, Giardini Naxos'
const walk = 'Duomo di San Giorgio, Ragusa Ibla'
export const trips = {
  ragusa: {
    title:'Ragusa', photo:'ragusa', hotel:'Aurienzia Rooms', url:'https://www.aurienzia.it/en/',
    days:[
      {
        title:'Agrigento & the countdown', date:'Dec 31', full:'Thursday, December 31, 2026',
        drive:'2 hr 30 min each way', roads:['south','town','east'],
        points:[
          stop('departure','Depart Ragusa','07:00','hotel','dome',ragusa,[-61,-91],hotel,
            'Leave Aurienzia Rooms early for the drive west along the south coast. Allow about two and a half hours to reach the Valley of the Temples, plus parking.',
            'Arrange an early breakfast and book tonight’s dinner and return taxi before you leave.',{label:'Ragusa'}),
          stop('temples','Valley of the Temples','10:00–13:00','landmark','temples',[13.592,37.29],[47,-85],'Valle dei Templi, Ingresso Giunone, Agrigento',
            'Start at the Temple of Juno and follow the Via Sacra to the Temple of Concordia. Leave time for the columns of Heracles and the olive groves below the ridge.',
            'Allow three hours including the walk back to the car. Check the park’s holiday hours before setting off.',{url:'https://parchiarcheologici.regione.sicilia.it/valle-templi/orari/',link:'Park hours'}),
          stop('lunch','Lunch in Agrigento','13:00–14:00','utensils','seafood',[13.58,37.311],[-60,72],'Via Atenea, Agrigento',
            'Pick a trattoria near Via Atenea for caponata, pasta with sardines or grilled fish. If parking takes too long, stay near the archaeological park for lunch.',
            'Aim to be on the road again by 14:00. Allow extra time if you add a coastal stop.',{label:'Agrigento'}),
          stop('ibla','Ragusa Ibla','17:00–19:00','camera','ibla',ibla,[73,-62],walk,
            'Start in Piazza Duomo, look up the steps of San Giorgio and wander the illuminated lanes towards Piazza Pola. Settle in for a reserved New Year’s Eve dinner, the cenone.',
            'Check when dinner ends and arrange a ride to Piazza Libertà in the upper town.'),
          stop('countdown','Piazza Libertà','22:30–02:00','party-popper','night',[14.72678,36.92207],[-12,83],'Piazza Libertà, Ragusa',
            'Ring in 2027 in the upper town. The free outdoor celebration opens with a DJ set, followed by Dargen D’Amico live and more music after midnight.',
            'Agree on a pickup spot away from the square with your taxi driver in advance.',{url:'https://www.comune.ragusa.it/it/eventi/concerto-di-capodanno-dargen-d-amico',link:'Event details'})
        ],
        optional:[
          stop('gela','Gela','Optional break','coffee','gela',[14.244,37.066],[24,-46],'Lungomare Federico II di Svevia, Gela',
            'If you’re ahead of schedule, leave the through road for a coffee and a stretch on Gela’s seafront. Look back along the bay before continuing west.',
            'Skip the detour if you’re running late for the temples.'),
          stop('licata','Licata','Optional break','waves','licata',[13.945,37.108],[-9,54],'Marina di Cala del Sole, Licata',
            'On the way back from Agrigento, take a brief walk along the marina for a view of the San Giacomo lighthouse.',
            'Choose one coastal break if you want to be back in time for dinner. The lighthouse is best seen from outside.')
        ]
      },
      {
        title:'The Baroque towns', date:'Jan 1', full:'Friday, January 1, 2027',
        drive:'About 1 hr 10 min driving', roads:['baroque'],
        points:[
          stop('start','Depart Ragusa','10:30','hotel','dome',ragusa,[-36,-67],hotel,
            'Start slowly at Aurienzia Rooms after the countdown. Leave for Modica late in the morning and allow about half an hour for the drive and parking.',
            'January 1 is a holiday. Call ahead for lunch and plan around outdoor sights.',{label:'Ragusa'}),
          stop('modica','Modica','11:00–13:30','landmark','modica',[14.76,36.864],[39,-41],'Duomo di San Giorgio, Modica',
            'Follow Corso Umberto through the lower town, then climb towards San Giorgio for views across the valley. Taste a square of Modica’s grainy chocolate after lunch.',
            'Try Taverna Nicastro if it’s open. Allow about 20 minutes to drive on to Scicli.'),
          stop('scicli','Scicli','14:00–16:30','camera','scicli',[14.708,36.794],[-16,-42],'Via Francesco Mormino Penna, Scicli',
            'Walk Via Francesco Mormino Penna. Look for the carved masks and balconies at Palazzo Beneventano, then pause in Piazza Italia beneath the hill of San Matteo.',
            'Allow around 30 minutes for the drive back to Ragusa.'),
          stop('evening','Ragusa Ibla','17:00 onward','moon','night',ibla,[47,-43],walk,
            'Return to Ibla for a final stroll around Piazza Duomo. Walk towards the Iblean Gardens or find a warm table for ravioli with pork ragù.',
            'Confirm dinner service for New Year’s Day and plan the ride back to Aurienzia Rooms.')
        ]
      }
    ]
  },
  naxos: {
    title:'Giardini Naxos', photo:'naxos', hotel:'Hellenia Yachting Hotel', url:'https://www.hotelhellenia.com/en/',
    days:[
      {
        title:'Etna & Catania', date:'Etna', full:'Mount Etna & Catania', drive:'About 2 hr 40 min driving', roads:['etna'],
        points:[
          stop('departure','Giardini Naxos','08:00','hotel','naxos',naxos,[18,-53],beach,
            'Stay in Hellenia Yachting Hotel in Giardini Naxos. From Recanati, allow at least an hour to drive to Rifugio Sapienza on Etna’s southern flank.',
            'Check road conditions before heading up. In poor weather, spend the day in Catania instead.'),
          stop('etna','Mount Etna','09:00–13:00','mountain','etna',[14.999,37.699],[-35,-53],'Rifugio Sapienza, Etna',
            'Explore the Silvestri Craters near Rifugio Sapienza if the trails are open. For higher elevations, check the cable car and guided excursions at the base.',
            'Bring warm layers, gloves and sturdy shoes. Follow local closures and guide instructions. Wind and snow can change plans quickly.',{url:'https://www.funiviaetna.com/',link:'Cable car'}),
          stop('lunch','Nicolosi','14:00 · Optional lunch','utensils','nicolosi',[15.026,37.615],[-56,27],'Piazza Vittorio Emanuele, Nicolosi',
            'Take the south road down to Nicolosi for a mountain lunch. Look for wild mushrooms, local cheeses and chestnuts. Zafferana Etnea is an alternative on the eastern flank.',
            'If you spent longer on the mountain, continue directly to Catania for an early dinner.'),
          stop('catania','Catania','17:00 onward','landmark','catania',[15.087,37.503],[37,-25],'Piazza del Duomo, Catania',
            'Find the lava-stone elephant in Piazza del Duomo, walk Via Crociferi and return through Piazza Università. Order pasta alla Norma or seafood before returning to Giardini Naxos.',
            'Allow about an hour for the return to the hotel. The fish market is a morning stop.')
        ]
      },
      {
        title:'Taormina & the coast', date:'Taormina', full:'Taormina & the Ionian coast', drive:'About 45 min driving', roads:['taormina'],
        points:[
          stop('start','Giardini Naxos','08:30','hotel','shore',naxos,[55,-21],beach,
            'From Hellenia Yachting Hotel, take a local bus or taxi up to Taormina. If driving, leave the car outside the pedestrian centre.',
            'Ask reception for the return bus timetable before leaving Recanati.'),
          stop('theatre','Taormina','10:00–13:00','landmark','taormina',[15.2925,37.8523],[-44,-58],'Teatro Antico di Taormina',
            'Begin with the ancient theatre. On a clear morning the view stretches across the sea to Etna. Follow Corso Umberto to the terrace in Piazza IX Aprile.',
            'Check winter opening times for the theatre. Leave time for lunch in town.'),
          stop('isola','Isola Bella','13:00–15:00','waves','isola',[15.3,37.851],[47,49],'Belvedere di Isola Bella, Taormina',
            'After lunch, admire the island from the coastal viewpoint. If conditions allow, head down towards the bay for a walk by the water.',
            'Check winter cable-car service before descending. Stay in town for an almond pastry if the weather turns.'),
          stop('waterfront','Naxos waterfront','17:00 onward','moon','naxos',[15.265,37.826],[-55,-57],'Lungomare Tysandros, Giardini Naxos',
            'End the afternoon along the Giardini Naxos waterfront. Look across the bay towards Taormina, then return to Recanati for dinner.',
            'Book your airport transfer in advance if flying early from Catania.')
        ]
      }
    ]
  }
}

export const food = {
  ragusa:[
    ['Ragusa Ibla','Duomo','seafood','Contemporary Sicilian cooking by Ciccio Sultano. Choose the tasting menu for a special dinner built around local seafood, lamb and seasonal vegetables.'],
    ['Ragusa Ibla','A’ Rusticana or Cucina Sincera','arancini','For traditional Ragusan food, look for local cheese, scacce (stuffed flatbreads), ricotta ravioli and slow-cooked pork ragù.'],
    ['Agrigento','A coastal lunch','seafood','Pick a trattoria near Via Atenea for anchovy pasta, caponata or grilled fish. Leave room for almond sweets.'],
    ['Modica','Taverna Nicastro','chocolate','Try hearty Modican cooking with ricotta and pork, then stop at a chocolatier for the town’s distinctively grainy chocolate.'],
    ['Scicli','Ùmmara or Noka Gastro Bistrot','norma','Seasonal Sicilian cooking, handmade pasta and local fish. Ask about the daily specials and natural wines.']
  ],
  naxos:[
    ['Catania','Pasta alla Norma','norma','Tomato, fried aubergine, basil and salted ricotta make this Catania classic. For a quick street snack, look for arancini.'],
    ['Nicolosi & Zafferana','From Etna’s slopes','arancini','Look for local mushrooms, chestnuts, pistachios, cheeses and honey. Take home a bottle of Etna wine.'],
    ['Taormina','A sweet pause','cannoli','Try cannoli, almond pastries or granita with a soft brioche. Pick a terrace off Corso Umberto for the view.'],
    ['Giardini Naxos','Seafood by the bay','seafood','Ask what came in that morning. Try spaghetti with clams, grilled fish and a simple citrus salad.']
  ]
}
