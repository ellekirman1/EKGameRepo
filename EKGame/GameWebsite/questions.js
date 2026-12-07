(() => {
  const nflTeams = [
    ['Arizona Cardinals', 'Cardinals'], ['Atlanta Falcons', 'Falcons'], ['Baltimore Ravens', 'Ravens'],
    ['Buffalo Bills', 'Bills'], ['Carolina Panthers', 'Panthers'], ['Chicago Bears', 'Bears'],
    ['Cincinnati Bengals', 'Bengals'], ['Cleveland Browns', 'Browns'], ['Dallas Cowboys', 'Cowboys'],
    ['Denver Broncos', 'Broncos'], ['Detroit Lions', 'Lions'], ['Green Bay Packers', 'Packers'],
    ['Houston Texans', 'Texans'], ['Indianapolis Colts', 'Colts'], ['Jacksonville Jaguars', 'Jaguars', 'Jags'],
    ['Kansas City Chiefs', 'Chiefs'], ['Las Vegas Raiders', 'Raiders'], ['Los Angeles Chargers', 'LA Chargers', 'Chargers'],
    ['Los Angeles Rams', 'LA Rams', 'Rams'], ['Miami Dolphins', 'Dolphins'], ['Minnesota Vikings', 'Vikings'],
    ['New England Patriots', 'Patriots', 'Pats'], ['New Orleans Saints', 'Saints'], ['New York Giants', 'NY Giants', 'Giants'],
    ['New York Jets', 'NY Jets', 'Jets'], ['Philadelphia Eagles', 'Eagles'], ['Pittsburgh Steelers', 'Steelers'],
    ['San Francisco 49ers', '49ers', 'Niners'], ['Seattle Seahawks', 'Seahawks'],
    ['Tampa Bay Buccaneers', 'Buccaneers', 'Bucs'], ['Tennessee Titans', 'Titans'], ['Washington Commanders', 'Commanders']
  ].flat();
  const europeanCountries = [
    'Albania', 'Andorra', 'Armenia', 'Austria', 'Azerbaijan', 'Belarus', 'Belgium',
    'Bosnia and Herzegovina', 'Bosnia', 'Bulgaria', 'Croatia', 'Cyprus', 'Czechia', 'Czech Republic',
    'Denmark', 'Estonia', 'Finland', 'France', 'Georgia', 'Germany', 'Greece', 'Hungary', 'Iceland',
    'Ireland', 'Republic of Ireland', 'Italy', 'Kazakhstan', 'Kosovo', 'Latvia', 'Liechtenstein',
    'Lithuania', 'Luxembourg', 'Malta', 'Moldova', 'Monaco', 'Montenegro', 'Netherlands', 'Holland',
    'North Macedonia', 'Norway', 'Poland', 'Portugal', 'Romania', 'Russia', 'San Marino', 'Serbia',
    'Slovakia', 'Slovenia', 'Spain', 'Sweden', 'Switzerland', 'Turkey', 'Türkiye', 'Ukraine',
    'United Kingdom', 'UK', 'Great Britain', 'Britain', 'England', 'Scotland', 'Wales', 'Northern Ireland',
    'Vatican City', 'Vatican', 'Holy See'
  ];
  // Offline answer bank. Add cities here to expand accepted answers for each letter.
  const cities = {
    A: 'Amsterdam|Athens|Atlanta|Austin|Adelaide|Ankara|Abu Dhabi|Alexandria|Auckland|Antwerp|Aberdeen|Albuquerque|Anaheim|Anchorage',
    B: 'Berlin|Boston|Barcelona|Beijing|Bangkok|Brussels|Budapest|Birmingham|Bristol|Belfast|Baltimore|Brisbane|Bogota|Buenos Aires|Bordeaux|Bucharest|Bath|Bonn',
    C: 'Chicago|Cairo|Copenhagen|Canberra|Calgary|Cardiff|Charlotte|Columbus|Cincinnati|Cleveland|Chennai|Cape Town|Caracas|Cambridge|Coventry|Cologne|Chengdu',
    D: 'Dallas|Denver|Detroit|Dublin|Dubai|Delhi|Dhaka|Doha|Dresden|Durban|Dundee|Dusseldorf|Düsseldorf|Damascus|Dakar',
    E: 'Edinburgh|Edmonton|Exeter|Essen|El Paso|Eindhoven|Erie|Eugene|Evansville',
    F: 'Florence|Frankfurt|Fresno|Fukuoka|Fort Worth|Fort Lauderdale|Fargo|Fes|Fez|Freetown',
    G: 'Glasgow|Geneva|Genoa|Guangzhou|Gothenburg|Galway|Gdansk|Gdańsk|Guadalajara|Greensboro|Grand Rapids',
    H: 'Houston|Hanoi|Hamburg|Helsinki|Hong Kong|Honolulu|Havana|Hyderabad|Harare|Hobart|Hamilton|Hiroshima',
    I: 'Istanbul|Indianapolis|Islamabad|Innsbruck|Izmir|Irvine|Ipswich|Inverness|Indore',
    J: 'Jakarta|Johannesburg|Jacksonville|Jaipur|Jerusalem|Jeddah|Jersey City|Juneau|Jackson',
    K: 'Kyoto|Kyiv|Kiev|Karachi|Kabul|Kansas City|Kingston|Kuala Lumpur|Krakow|Kraków|Kathmandu|Kigali|Kobe',
    L: 'London|Los Angeles|Lisbon|Lima|Liverpool|Leeds|Lyon|Lagos|Lahore|Las Vegas|Leicester|Lincoln|Louisville|Lusaka|Luxembourg',
    M: 'Madrid|Miami|Milan|Melbourne|Montreal|Montréal|Manchester|Mumbai|Moscow|Munich|Mexico City|Manila|Memphis|Minneapolis|Milwaukee|Marseille|Mecca|Minsk',
    N: 'New York|New York City|NYC|New Orleans|Nairobi|Naples|Nashville|Newcastle|Newcastle upon Tyne|Nottingham|Norwich|Nanjing|Nice|New Delhi|Newark',
    O: 'Oslo|Osaka|Ottawa|Orlando|Oxford|Oakland|Omaha|Oklahoma City|Odessa|Odesa|Oporto',
    P: 'Paris|Prague|Perth|Philadelphia|Phoenix|Portland|Pittsburgh|Pune|Porto|Pretoria|Palermo|Panama City|Plymouth|Portsmouth',
    Q: 'Quebec|Quebec City|Québec|Québec City|Quito|Qingdao|Quanzhou|Quetta|Queenstown|Quincy',
    R: 'Rome|Rio de Janeiro|Riyadh|Rotterdam|Riga|Raleigh|Richmond|Reno|Reykjavik|Reykjavík|Rochester|Reading|Rabat',
    S: 'Seattle|Sydney|Singapore|Seoul|Shanghai|Stockholm|San Francisco|San Diego|San Jose|San José|San Antonio|Santiago|Sao Paulo|São Paulo|Seville|Sheffield|Southampton|Sacramento|Salt Lake City|St Louis|St. Louis|Saint Louis',
    T: 'Tokyo|Toronto|Taipei|Tehran|Tampa|Toulouse|Turin|Tallinn|Tunis|Tulsa|Toledo|Tucson|Trenton|Tbilisi',
    U: 'Utrecht|Ulaanbaatar|Uppsala|Udaipur|Ulsan|Urumqi|Ürümqi|Utica|Ulm',
    V: 'Vienna|Venice|Vancouver|Valencia|Vilnius|Verona|Victoria|Valletta|Virginia Beach|Vaduz',
    W: 'Washington|Washington DC|Washington D.C.|Warsaw|Wellington|Winnipeg|Wuhan|Wichita|Wolverhampton|Worcester|Windsor|Wollongong',
    X: "Xi'an|Xian|Xi’an|Xiamen|Xining|Xuzhou|Xalapa|Xiangyang",
    Y: 'York|Yokohama|Yerevan|Yangon|Yogyakarta|Yuma|Yonkers|Yellowknife|Yantai',
    Z: 'Zurich|Zürich|Zagreb|Zaragoza|Zanzibar City|Zhengzhou|Zhuhai|Zibo|Zaria'
  };
  const celebrityQuestions = [
    { prompt: 'Which singer is known for the Eras Tour?', answers: ['Taylor Swift', 'Taylor', 'Swift'] },
    { prompt: 'Who sings “Espresso”?', answers: ['Sabrina Carpenter', 'Sabrina', 'Carpenter'] },
    { prompt: 'Who plays Wednesday Addams in Netflix’s Wednesday?', answers: ['Jenna Ortega', 'Jenna', 'Ortega'] },
    { prompt: 'Which singer released the album Cowboy Carter?', answers: ['Beyoncé', 'Beyonce', 'Beyoncé Knowles', 'Beyonce Knowles'] },
    { prompt: 'Which actor is nicknamed “The Rock”?', answers: ['Dwayne Johnson', 'Dwayne', 'Johnson'] },
    { prompt: 'Who sings “bad guy”?', answers: ['Billie Eilish', 'Billie', 'Eilish'] },
    { prompt: 'Who plays Spider-Man in Spider-Man: No Way Home?', answers: ['Tom Holland', 'Holland'] },
    { prompt: 'Which singer founded Fenty Beauty?', answers: ['Rihanna', 'Robyn Rihanna Fenty'] }
  ];
  // Manually curated current-events bank, checked 2026-11-20; not a live news feed.
  // Keep dates in prompts so their answers remain unambiguous after the event.
  const currentEventsQuestions = [
    { prompt: 'Name one host country of the 2026 FIFA World Cup.',
      answers: ['Canada', 'Mexico', 'USA', 'US', 'U.S.', 'U.S.A.', 'United States', 'United States of America', 'America'],
      source: 'https://inside.fifa.com/tournament-organisation/fifa-world-cup-2026-by-the-numbers/host-cities' },
    { prompt: 'Which country hosted the Milano Cortina 2026 Winter Olympics?', answers: ['Italy', 'Italia'],
      source: 'https://www.olympedia.org/editions/72' },
    { prompt: 'NASA’s Artemis II flew around which celestial body in 2026?', answers: ['Moon', 'The Moon', 'Earth’s Moon', "Earth's Moon"],
      source: 'https://www.nasa.gov/mission/artemis-ii/' },
    { prompt: 'Which space agency led the Artemis II mission in 2026?', answers: ['NASA', 'National Aeronautics and Space Administration'],
      source: 'https://www.nasa.gov/mission/artemis-ii/' },
    { prompt: 'How many astronauts flew on Artemis II in 2026?', answers: ['4', 'four'],
      source: 'https://www.nasa.gov/mission/artemis-ii/' }
  ];
  // Game-defined rarity tiers, not measured popularity. Each matching answer
  // earns its tier in growth; aliases share a tier. Expand these offline banks here.
  const namingAnswers = {
    tool: [
      'hammer|screwdriver|saw|drill|wrench|spanner|pliers|scissors|shovel|rake|axe|ax|tape measure|measuring tape|ladder|knife|mallet|sander|file|level|spirit level',
      'chisel|hacksaw|handsaw|hand saw|jigsaw|circular saw|socket wrench|ratchet|allen key|hex key|crowbar|pry bar|clamp|vise|vice|trowel|hoe|pickaxe|bolt cutters|wire cutters|wire stripper|utility knife|box cutter|staple gun|glue gun|soldering iron|multimeter|chainsaw',
      'caliper|calipers|vernier caliper|torque wrench|router|lathe|hand plane|block plane|bench plane|angle grinder|oscillating tool|rivet gun|pop riveter|tin snips|deburring tool|center punch|centre punch|tap and die|pipe wrench|bearing puller|micrometer|drawknife|spokeshave',
      'adze|froe|scorp|travisher|gouge|mortise chisel|firmer chisel|plumb bob|marking gauge|mortise gauge|dovetail saw|dovetail marker|reamer|broach|scratch awl|bradawl|card scraper|cabinet scraper|biscuit joiner|nibbler'
    ],
    food: [
      'pizza|burger|hamburger|cheeseburger|pasta|spaghetti|rice|bread|toast|sandwich|chicken|steak|fish|egg|eggs|apple|banana|orange|grapes|potato|potatoes|fries|french fries|chips|cheese|soup|salad|cake|cookie|cookies|chocolate|ice cream|cereal|bacon|hot dog|pancake|pancakes|waffle|waffles|carrot|broccoli|tomato|strawberry|yogurt|yoghurt',
      'sushi|ramen|taco|tacos|burrito|quesadilla|nachos|curry|dumpling|dumplings|noodles|lasagna|lasagne|risotto|ravioli|salmon|tuna|shrimp|prawn|prawns|tofu|falafel|hummus|hummous|guacamole|avocado|mango|pineapple|croissant|bagel|brownie|cheesecake|churros|kebab|paella|couscous|quinoa|lentils|chickpeas|oatmeal|porridge',
      'gnocchi|bibimbap|bulgogi|kimchi|pho|banh mi|bao|bao bun|gyoza|takoyaki|okonomiyaki|mochi|miso soup|shakshuka|pierogi|borscht|ceviche|empanada|empanadas|arepa|arepas|poutine|laksa|rendang|satay|samosa|samosas|dosa|idli|biryani|paneer|dal|injera|tagine|ratatouille|baklava|tiramisu|halloumi|tempeh|polenta',
      'koshari|kushari|khachapuri|khinkali|lahmacun|ful medames|foul medames|muhammara|fesenjan|ghormeh sabzi|tahdig|cuy|huitlacoche|chapulines|escamoles|natto|ume boshi|umeboshi|shirako|ankimo|hakarl|hákarl|lutefisk|surstromming|surströmming|cullen skink|stargazy pie|fufu|egusi|jollof rice|bobotie|bunny chow|kiviak|salmiakki|cendol|klepon'
    ]
  };
  namingAnswers.singer = [
    'Taylor Swift|Beyoncé|Beyonce|Rihanna|Ariana Grande|Adele|Ed Sheeran|Justin Bieber|Billie Eilish|Lady Gaga|Bruno Mars|The Weeknd|Abel Tesfaye|Drake|Michael Jackson|Elvis Presley|Elvis|Madonna|Mariah Carey|Whitney Houston|Harry Styles|Dua Lipa|Sabrina Carpenter|Olivia Rodrigo|Selena Gomez|Miley Cyrus|Katy Perry|Shakira|Beyonce Knowles|Beyoncé Knowles',
    'SZA|Solana Rowe|Lana Del Rey|Chappell Roan|Doja Cat|Demi Lovato|Shawn Mendes|Sam Smith|Hozier|Lorde|Halsey|Charlie Puth|Troye Sivan|Tate McRae|Benson Boone|Teddy Swims|Lewis Capaldi|Frank Ocean|Usher|Alicia Keys|John Legend|Sia|Pink|P!nk|Kelly Clarkson|Avril Lavigne|Celine Dion|Céline Dion|Stevie Wonder|Dolly Parton|Elton John|Freddie Mercury|David Bowie|Prince|Bob Dylan|Paul McCartney|John Lennon|Aretha Franklin|Amy Winehouse|Cyndi Lauper|Janet Jackson|Jungkook|Jung Kook|Bad Bunny|Rosalia|Rosalía|Karol G|Arijit Singh|Shreya Ghoshal',
    'Mitski|FKA Twigs|FKA twigs|Weyes Blood|Natalie Mering|Caroline Polachek|Ethel Cain|Adrianne Lenker|Phoebe Bridgers|Lucy Dacus|Julien Baker|Angel Olsen|Japanese Breakfast|Michelle Zauner|Joanna Newsom|Sufjan Stevens|Jeff Buckley|Nick Drake|Björk|Bjork|Fiona Apple|Regina Spektor|Laura Marling|AURORA|Aurora Aksnes|Rina Sawayama|Raveena|Raveena Aurora|Yola|Sampha|Moses Sumney|Arlo Parks|Laufey|Nina Simone|Joni Mitchell|Kate Bush',
    'Vashti Bunyan|Judee Sill|Linda Perhacs|Ichiko Aoba|Sibylle Baier|Connie Converse|Jessica Pratt|Julie Byrne|Aldous Harding|Grouper|Liz Harris|Radie Peat|Lisa O’Neill|Lisa O\'Neill|Ian Lynch|Beverly Glenn-Copeland|Beverly Glenn Copeland|Labi Siffre|Nana Vasconcelos|Naná Vasconcelos|Susanne Sundfør|Susanne Sundfor|Anais Mitchell|Anaïs Mitchell|Arooj Aftab|Nusrat Fateh Ali Khan|Nusrat Fateh Ali|Ustad Nusrat Fateh Ali Khan'
  ];
  // Keep all previously accepted cities, then assign game rarity consistently to aliases.
  const commonCities = 'London|Paris|New York|New York City|NYC|Los Angeles|Tokyo|Rome|Berlin|Madrid|Sydney|Dubai|Beijing|Shanghai|Chicago|Miami|Las Vegas|San Francisco|Boston|Toronto|Moscow|Mumbai|Delhi|New Delhi|Hong Kong|Singapore|Seoul|Bangkok|Cairo|Barcelona|Amsterdam|Athens|Washington|Washington DC|Washington D.C.';
  const uncommonCities = 'Aberdeen|Bonn|Coventry|Dundee|Eindhoven|Erie|Eugene|Evansville|Fargo|Fes|Fez|Freetown|Gdansk|Gdańsk|Inverness|Innsbruck|Izmir|Juneau|Kigali|Kaunas|Lusaka|Nicosia|Odesa|Odessa|Quanzhou|Quetta|Quincy|Reykjavik|Reykjavík|Uppsala|Udaipur|Ulsan|Urumqi|Ürümqi|Utica|Ulm|Vaduz|Valletta|Wollongong|Xining|Xuzhou|Xalapa|Xiangyang|Yogyakarta|Yantai|Yellowknife|Zibo|Zaria';
  const nicheCities = 'Asmara|Dushanbe|Paramaribo|Yamoussoukro|Ouagadougou|Bujumbura|Gjirokastër|Gjirokaster|Thimphu|Tórshavn|Torshavn|Sucre|Nukus|Khujand|Dunedin|Invercargill|Palikir|Melekeok|Chisinau|Chișinău';
  const specialCities = new Set([commonCities, uncommonCities, nicheCities].join('|').split('|'));
  namingAnswers.openCity = [commonCities,
    [...new Set(Object.values(cities).flatMap(names => names.split('|')))].filter(name => !specialCities.has(name)).join('|'),
    uncommonCities, nicheCities];
  const namingLabels = { tool: ['Tools', 'tool'], food: ['Foods', 'food'],
    openCity: ['Cities · rarity bonus', 'city'], singer: ['Singers', 'singer'] };
  const namingTiers = Object.fromEntries(Object.entries(namingAnswers).map(([type, tiers]) =>
    [type, tiers.map(answers => answers.split('|'))]));
  // Math starts at 60%; exhausted categories are removed from the draw.
  const questionWeights = [
    ['addition', 15], ['subtraction', 15], ['multiplication', 15], ['division', 15],
    ['nfl', 4], ['country', 4], ['city', 4], ['celebrity', 4], ['events', 4],
    ['tool', 5], ['food', 5], ['openCity', 5], ['singer', 5]
  ];
  const pools = Object.fromEntries(questionWeights.map(([type]) => [type, []]));
  function addMath(type, first, symbol, second, answer) {
    pools[type].push({ title: type[0].toUpperCase() + type.slice(1),
      prompt: `${first} ${symbol} ${second} = ?`, answer, numeric: true,
      duration: type === 'addition' ? 3000 : 5000 });
  }
  // Canonical operand order also avoids reversed addition/multiplication repeats.
  for (let first = 1; first <= 20; first++) {
    for (let second = first; second <= 20; second++) {
      addMath('addition', first, '+', second, first + second);
      addMath('subtraction', second, '−', first, second - first);
    }
  }
  for (let first = 1; first <= 12; first++) {
    for (let second = 1; second <= 12; second++) {
      if (first <= second) addMath('multiplication', first, '×', second, first * second);
      addMath('division', first * second, '÷', first, second);
    }
  }
  function addText(type, title, prompt, answers, extra = {}) {
    pools[type].push({ title, prompt, answers, numeric: false, duration: 5000, ...extra });
  }
  for (const [type, tiers] of Object.entries(namingTiers)) {
    const [title, topic] = namingLabels[type];
    addText(type, title, `Name a ${topic}.`, tiers.flat(), { tiers,
      hint: 'Rarity bonus: common answers earn 1 box + 1 point; niche answers earn up to 4 of each.' });
  }
  addText('nfl', 'NFL teams', 'Name an NFL team.', nflTeams);
  addText('country', 'European countries', 'Name a country in Europe.', europeanCountries);
  for (const [letter, answers] of Object.entries(cities)) {
    addText('city', 'Cities', `Name a city that starts with ${letter}.`, answers.split('|'));
  }
  for (const [type, title, entries] of [
    ['celebrity', 'Celebrities', celebrityQuestions], ['events', 'Current events · 2026', currentEventsQuestions]
  ]) {
    for (const entry of entries) addText(type, title, entry.prompt, entry.answers, entry);
  }
  let extraAddition = 21;
  const normalize = value => value.normalize('NFKD').replace(/\p{M}/gu, '').trim().toLocaleLowerCase().replace(/\s+/g, ' ');
  window.GuessitQuestions = {
    create(language, additionTitle) {
      // Remove each prompt when shown, including across Play again rounds.
      let available = questionWeights.filter(([type]) => pools[type].length);
      if (!available.length) {
        addMath('addition', 1, '+', extraAddition, 1 + extraAddition);
        extraAddition++;
        available = [['addition', 1]];
      }
      let roll = Math.random() * available.reduce((sum, [, weight]) => sum + weight, 0);
      let type = available[available.length - 1][0];
      for (const [candidate, weight] of available) {
        roll -= weight;
        if (roll < 0) { type = candidate; break; }
      }
      const pool = pools[type];
      const [question] = pool.splice(Math.floor(Math.random() * pool.length), 1);
      if (type === 'addition') question.title = additionTitle || question.title;
      return question;
    },
    growth(question, value) {
      if (!this.accepts(question, value)) return 0;
      if (!question.tiers) return 1;
      return question.tiers.findIndex(tier => tier.some(word => normalize(word) === normalize(value))) + 1;
    },
    accepts(question, value) {
      const answer = normalize(value);
      if (!answer) return false;
      return question.numeric ? Number(answer) === question.answer : question.answers.some(word => normalize(word) === answer);
    }
  };
})();
