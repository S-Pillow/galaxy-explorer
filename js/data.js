/* The site name and tagline. index.html repeats them for search engines and link previews. */
const SITE = { name: "Wandering Atlas", tag: "Don’t just learn about the universe. Explore it." };

/* Everything the visitor reads. Every number was checked against the linked NASA page on 24 December 2026.
   Items marked calc are worked out from NASA figures. */
const SRC = {
  mercury: 'https://science.nasa.gov/mercury/facts/',
  venus: 'https://science.nasa.gov/venus/venus-facts/',
  earth: 'https://science.nasa.gov/earth/facts/',
  mars: 'https://science.nasa.gov/mars/facts/',
  sunset: 'https://www.jpl.nasa.gov/news/nasas-curiosity-rover-views-serene-sundown-on-mars/',
  jupiter: 'https://science.nasa.gov/jupiter/jupiter-facts/',
  saturn: 'https://science.nasa.gov/saturn/facts/',
  uranus: 'https://science.nasa.gov/uranus/facts/',
  neptune: 'https://science.nasa.gov/neptune/neptune-facts/',
  pluto: 'https://science.nasa.gov/dwarf-planets/pluto/facts/',
  sheet: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/',
  sun: 'https://science.nasa.gov/sun/facts/',
  milky: 'https://science.nasa.gov/universe/stories/quick-reads/how-big-is-our-galaxy-the-milky-way/',
  sgr: 'https://www.jpl.nasa.gov/edu/resources/teachable-moment/telescopes-get-extraordinary-view-of-milky-ways-black-hole/',
  m42: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-42/',
  m1: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-1/',
  m16: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-16/',
  m31: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-31/'
};

/* The headline shown above each fact, in the same order as the facts. */
const HEADLINES = {
 "mercury": [ "A Sun three times wider", "One day, two years", "800° by day, −290° by night", "29 miles every second", "Ice, right next to the Sun", "A metal core with a thin coat of planet", "You could outride the sunset" ],
 "venus": [ "Hot enough to melt lead", "Hotter than Mercury", "93 times the pressure", "The Sun rises in the west", "One spin outlasts the year", "Clouds of acid", "Two hours, tops" ],
 "earth": [ "71% ocean", "Eight-minute-old sunlight", "30 Earths to the Moon", "The planet not named for a god", "The mountains nobody sees", "Moving at fingernail speed", "365 and a quarter" ],
 "mars": [ "Blue sunsets", "A planet gone rusty", "A volcano as wide as Arizona", "A canyon 2,400 miles long", "40 extra minutes a day", "Dust for months", "A moon on borrowed time" ],
 "jupiter": [ "There is no ground", "A storm wider than Earth", "The shortest day of all", "Outweighs everything else, twice", "A moon bigger than Mercury", "The most volcanic place we know", "An ocean under the ice" ],
 "saturn": [ "Enormous, and 30 feet thick", "From dust specks to mountains", "Lighter than water", "274 moons", "Lakes of methane", "A six-sided storm", "1,600 feet per second" ],
 "uranus": [ "Tipped on its side", "21 years of winter darkness", "−371°F", "Why it’s blue-green", "Moons out of Shakespeare", "Thirteen faint rings", "Almost named George" ],
 "neptune": [ "The fastest winds of any planet", "Found with math", "One year, 165 of yours", "900 times dimmer", "The moon that runs backward", "Geysers five miles high", "One visitor, ever" ],
 "pluto": [ "A heart you can see from space", "Named by an 11-year-old", "Demoted in 2006", "Still on its first lap", "A moon half its size", "6% of your weight", "Noon, at 1/900 power" ]
};

/* L, rate (degrees per century), longitude of perihelion, eccentricity: JPL approximate positions, table 1 (1800 to 2050).
   au: distance from the Sun. R, r: friendly orbit and planet sizes for the poster view. g: gravity, Earth = 1 (NASA fact sheet). */
const PLANETS = [
  { id: 'mercury', name: 'Mercury', kind: 'Rocky planet', go: 'Land on Mercury', au: .387, L: 252.2503235, n: 149472.67411175, w: 77.45779628, e: .20563593,
    R: 58, r: 5.2, g: .38, km: 4879, tilt: 0, col: '#b9a896', wash: '#130e22',
    line: 'Closest to the Sun, smallest of the eight, and always in a hurry.',
    stats: [['Day', '176 Earth days'], ['Year', '88 Earth days'], ['Temperature', '800 to −290°F', '430 to −180°C'], ['Moons', 'None'], ['Sunlight takes', '3 minutes'], ['Width', '3,032 miles', '4,879 km']],
    cap: 'He packed SPF 5,000. It won’t be enough.',
    facts: [
      ['From here, the Sun looks more than three times as wide as it does from Earth.'],
      ['A year lasts 88 days, but one sunrise to the next takes 176. A single day here is two years long.'],
      ['Daytime can reach 800°F (430°C). At night it falls to −290°F (−180°C).'],
      ['This is the fastest planet. It covers nearly 29 miles (47 km) every second.'],
      ['There may be ice here. Some deep craters at the poles never see sunlight.'],
      ['Mercury is mostly core. Its metal center fills about 85% of the planet’s radius.'],
      ['You could outride the sunset. At the equator it creeps along at about 2.3 mph (3.6 km/h).', 'sheet', 1]],
    quiz: ['How long is one day on Mercury, sunrise to sunrise?', ['Two Mercury years', 'Twelve hours', 'One Earth week'], 0, 'Mercury spins slowly and orbits fast.'] },

  { id: 'venus', name: 'Venus', kind: 'Rocky planet', go: 'Land on Venus', au: .723, L: 181.9790995, n: 58517.81538729, w: 131.60246718, e: .00677672,
    R: 82, r: 8, g: .91, km: 12104, tilt: .05, col: '#efbe6e', wash: '#7a2b12',
    line: 'Nearly Earth’s twin in size. Nothing like it in hospitality.',
    stats: [['Day', '117 Earth days'], ['Year', '225 Earth days'], ['Temperature', '872°F', '467°C'], ['Moons', 'None'], ['Sunlight takes', '6 minutes'], ['Width', '7,521 miles', '12,104 km']],
    cap: 'The air presses down like deep ocean, so he dressed for it.',
    facts: [
      ['Venus is the hottest planet, at about 872°F (467°C). That’s hot enough to melt lead.'],
      ['It beats Mercury, which is closer to the Sun, because its thick air traps heat.'],
      ['The air pushes 93 times harder than Earth’s. That’s like being 3,000 feet (930 m) underwater.'],
      ['Venus spins backward. The Sun rises in the west and sets in the east.'],
      ['One full spin takes 243 Earth days. A whole year takes only 225.'],
      ['The clouds are made of sulfuric acid. An umbrella would not help.'],
      ['Ten Soviet probes made it to the surface. The longest survivor lasted about two hours.']],
    quiz: ['Where does the Sun rise on Venus?', ['In the east', 'In the west', 'It never rises'], 1, 'Venus spins the opposite way to Earth.'] },

  { id: 'earth', name: 'Earth', kind: 'Rocky planet', go: 'Land on Earth', au: 1, L: 100.46457166, n: 35999.37244981, w: 102.93768193, e: .01671123,
    R: 110, r: 8.6, g: 1, km: 12756, tilt: .41, col: '#4d9bd9', wash: '#58c2e8',
    line: 'You are here. Reviews are mostly positive.',
    stats: [['Day', '24 hours'], ['Year', '365.25 days'], ['Temperature', '59°F average', '15°C'], ['Moons', '1'], ['Sunlight takes', '8 minutes'], ['Width', '7,926 miles', '12,756 km']],
    cap: 'The only stop where a bike helmet is all he needs.',
    facts: [
      ['Oceans cover about 71% of the surface and hold 97% of Earth’s water.'],
      ['The sunlight on your face left the Sun about eight minutes ago.'],
      ['About 30 Earths could fit in the gap between here and the Moon.'],
      ['Every other planet is named after a Greek or Roman god. “Earth” just means “the ground.”'],
      ['The longest mountain range is underwater. It’s four times longer than the Andes, Rockies and Himalayas combined.'],
      ['North America is drifting west at about the speed your fingernails grow.'],
      ['A year is really 365 and a quarter days. Leap day is how we use up the quarters.']],
    quiz: ['How many Earths could fit between Earth and the Moon?', ['About 3', 'About 30', 'About 300'], 1, 'It’s farther than most drawings show.'] },

  { id: 'mars', name: 'Mars', kind: 'Rocky planet', go: 'Land on Mars', au: 1.524, L: -4.55343205, n: 19140.30268499, w: -23.94362959, e: .0933941,
    R: 140, r: 6.6, g: .38, km: 6792, tilt: .44, col: '#d9643a', wash: '#4a2f3a',
    line: 'Cold, dusty and rusty, with the best sunset in the solar system.',
    stats: [['Day', '24 h 40 min'], ['Year', '687 Earth days'], ['Temperature', '70 to −225°F', '20 to −153°C'], ['Moons', '2'], ['Sunlight takes', '13 minutes'], ['Width', '4,220 miles', '6,792 km']],
    cap: 'New planet, new hat.',
    facts: [
      ['Sunsets here are blue. Fine dust lets blue light through and keeps it close to the Sun.', 'sunset'],
      ['Mars is red because it’s rusty. The iron in its rocks and dust has oxidized.'],
      ['Olympus Mons is the largest volcano in the solar system. Its base would cover Arizona.'],
      ['Valles Marineris is a canyon system 2,400 miles (3,870 km) long, over ten times longer than the Grand Canyon.'],
      ['A day here lasts about 24 hours and 40 minutes. You’d get an extra snooze every morning.', 'sheet'],
      ['Some dust storms grow until they cover much of the planet. The dust can take months to settle.'],
      ['Its moon Phobos is slowly falling. In about 50 million years it will hit Mars or break apart.']],
    quiz: ['What color is a sunset on Mars?', ['Red', 'Green', 'Blue'], 2, 'It’s the reverse of Earth: reddish days, cool-colored evenings.'] },

  { id: 'jupiter', name: 'Jupiter', kind: 'Gas giant', go: 'Dive into Jupiter', au: 5.2, L: 34.39644051, n: 3034.74612775, w: 14.72847983, e: .04838624,
    R: 200, r: 23, g: 2.36, km: 142984, tilt: .05, col: '#e2a878', wash: '#3a2040',
    line: 'No ground, endless storms, and more moons than anyone can name at parties.',
    stats: [['Day', '9.9 hours'], ['Year', '12 Earth years'], ['Temperature', '−166°F average', '−110°C'], ['Moons', '115'], ['Sunlight takes', '43 minutes'], ['Width', '88,846 miles', '142,984 km']],
    cap: 'There’s nothing to ride on, so he brought a rocket.',
    facts: [
      ['Jupiter has no true surface. Fall in and you’d be crushed and melted long before you landed.'],
      ['The Great Red Spot is a storm wider than Earth. People have watched it for more than 300 years.'],
      ['The biggest planet has the shortest day. It spins once in about 9.9 hours.'],
      ['Put everything else that orbits the Sun together, then double it. Jupiter still has more in it.'],
      ['Its moon Ganymede is the largest in the solar system. It’s bigger than Mercury.'],
      ['Another moon, Io, is the most volcanically active place in the solar system.'],
      ['Io’s neighbor Europa likely hides an ocean of liquid water under its icy crust.']],
    quiz: ['What would you stand on if you landed on Jupiter?', ['Frozen gas', 'Solid rock', 'Nothing at all'], 2, 'It’s a gas giant, all the way down to a fuzzy core.'] },

  { id: 'saturn', name: 'Saturn', kind: 'Gas giant', go: 'Sail to Saturn', au: 9.58, L: 49.95424423, n: 1222.49362201, w: 92.59887831, e: .05386179,
    R: 272, r: 19, g: .92, km: 120536, tilt: .3, col: '#ecc887', wash: '#170f2e',
    line: 'Billions of pieces of ice, arranged very nicely.',
    stats: [['Day', '10.7 hours'], ['Year', '29 Earth years'], ['Temperature', '−220°F average', '−140°C'], ['Moons', '274'], ['Sunlight takes', '80 minutes'], ['Width', '74,898 miles', '120,536 km']],
    cap: 'Captain’s orders: keep off the ice.',
    facts: [
      ['The rings reach 175,000 miles (282,000 km) from the planet, yet the main ones are typically about 30 feet (10 m) thick.'],
      ['Ring pieces run from specks of dust to chunks as big as a house. A few are as big as mountains.'],
      ['Saturn is the only planet less dense than water.'],
      ['It has 274 confirmed moons, more than any other planet.', 'sheet'],
      ['Titan, one of those moons, has a hazy sky and lakes. They’re filled with methane, not water.'],
      ['At the north pole, the winds form a hexagon about 20,000 miles (30,000 km) across.'],
      ['High winds near the equator hit 1,600 feet (500 m) per second. Earth’s worst hurricanes manage about 360 feet.']],
    quiz: ['How thick are Saturn’s main rings, typically?', ['About 30 feet', 'About 30 miles', 'About 3,000 miles'], 0, 'They’re enormous across, but very thin.'] },

  { id: 'uranus', name: 'Uranus', kind: 'Ice giant', go: 'Hover over Uranus', au: 19.2, L: 313.23810451, n: 428.48202785, w: 170.9542763, e: .04725744,
    R: 338, r: 13.5, g: .89, km: 51118, tilt: 1.71, col: '#9fe0dd', wash: '#0e3b52',
    line: 'Fell over at some point and decided to stay that way.',
    stats: [['Day', '17 hours'], ['Year', '84 Earth years'], ['Coldest', '−371°F', '−224°C'], ['Moons', '28'], ['Sunlight takes', '2 h 40 min'], ['Width', '31,763 miles', '51,118 km']],
    cap: 'It’s the coldest stop on the line. Coat on.',
    facts: [
      ['Uranus is tipped over by almost 98 degrees. It circles the Sun lying on its side.'],
      ['That tilt gives it extreme seasons. Half the planet spends winter in the dark for 21 years.'],
      ['Its air drops to −371°F (−224°C). Parts of it get colder than Neptune, which is farther out.'],
      ['Methane in the air soaks up red light. What bounces back to you is blue-green.'],
      ['Its moons are named after characters from Shakespeare and Alexander Pope, not Greek and Roman myths.'],
      ['Saturn isn’t the only one with rings. Uranus has 13 faint ones.'],
      ['It was the first planet found with a telescope, in 1781. William Herschel wanted to name it after King George III.']],
    quiz: ['What’s unusual about how Uranus spins?', ['It doesn’t spin', 'It lies on its side', 'It flips every day'], 1, 'Its tilt is almost 98 degrees. Earth’s is about 23.'] },

  { id: 'neptune', name: 'Neptune', kind: 'Ice giant', go: 'Dive into Neptune', au: 30.07, L: -55.12002969, n: 218.45945325, w: 44.96476227, e: .00859048,
    R: 400, r: 13, g: 1.12, km: 49528, tilt: .49, col: '#4a7de0', wash: '#070b34',
    line: 'Dark, freezing and very windy. The last planet on the line.',
    stats: [['Day', '16 hours'], ['Year', '165 Earth years'], ['Temperature', '−330°F average', '−200°C'], ['Moons', '16'], ['Sunlight takes', '4 hours'], ['Width', '30,775 miles', '49,528 km']],
    cap: 'It’s named for the god of the sea. He took that literally.',
    facts: [
      ['These are the fastest winds of any planet. They pass 1,200 mph (2,000 km/h).'],
      ['Neptune was found with math first. Astronomers predicted where it had to be, then looked.'],
      ['One year takes 165 Earth years. In 2011 it finished its first lap since we discovered it in 1846.'],
      ['Sunlight takes about four hours to get here. It’s roughly 900 times dimmer than on Earth.'],
      ['Its largest moon, Triton, orbits backward, against the planet’s spin.'],
      ['Triton has geysers. Voyager 2 saw them shoot material more than 5 miles (8 km) high.'],
      ['Only one spacecraft has ever visited. Voyager 2 flew past in 1989 and kept going.']],
    quiz: ['How was Neptune discovered?', ['By math', 'By a crash landing', 'By a sailor'], 0, 'Its gravity was nudging Uranus.'] },

  { id: 'pluto', name: 'Pluto', kind: 'Dwarf planet', go: 'Land on Pluto', secret: 1, au: 39.5, L: 238.92903833, n: 145.20780515, w: 224.06891629, e: .2488273,
    R: 452, r: 4.2, g: .06, km: 2376, tilt: .9, col: '#d9b797', wash: '#0d0b1e',
    line: 'The line officially ends at Neptune. The driver kept going.',
    stats: [['Day', '153 hours'], ['Year', '248 Earth years'], ['Temperature', '−387°F average', '−232°C'], ['Moons', '5'], ['Sunlight takes', '5.5 hours'], ['Width', '1,477 miles', '2,377 km']],
    cap: 'He has some thoughts about 2006.',
    facts: [
      ['Pluto wears a giant heart. New Horizons photographed the pale patch on its way in, in July 2015.'],
      ['An 11-year-old named it. Venetia Burney of Oxford, England, suggested Pluto to her grandfather.'],
      ['It was discovered in 1930 and reclassified as a dwarf planet in 2006.'],
      ['One lap of the Sun takes 248 years. It won’t finish its first since discovery until 2178.', 'pluto', 1],
      ['Its moon Charon is about half as wide as Pluto itself.'],
      ['Gravity here is about 6% of Earth’s. Go on, hop.'],
      ['At noon the Sun is about 1/900 as bright as on Earth. That’s still 300 times brighter than a full moon.']],
    quiz: ['Who suggested the name Pluto?', ['An 11-year-old', 'A king', 'Its owner’s dog'], 0, 'She told her grandfather, and it stuck.'] }
];

const SUN = { id: 'sun', name: 'The Sun', kind: 'Star', line: 'Everything on this line exists because of it.',
  stats: [['Surface', '10,000°F', '5,500°C'], ['Core', '27 million °F', '15 million °C'], ['Width', '865,000 miles', '1.4 million km'], ['Share of all mass here', '99.8%']],
  more: 'About 1.3 million Earths would fit inside. It takes the whole solar system on a trip around the Milky Way every 230 million years.', src: 'sun' };

/* Distances along the line from the Sun, as a share of the galaxy's radius. Directions are simplified. */
const LANDMARKS = [
  { id: 'home', name: 'You are here', x: -.52, y: 0, up: 1, dist: 'Home', text: 'Our whole solar system is inside this dot. The Milky Way is about 100,000 light-years across and holds 100 to 400 billion stars.', src: 'milky', art: 'home' },
  { id: 'orion', name: 'Orion Nebula', x: -.55, y: .012, up: -1, dist: '1,500 light-years away', text: 'A huge cloud where new stars are being made. It’s the closest large star factory to Earth, and you can see it without a telescope.', src: 'm42', art: 'orion' },
  { id: 'crab', name: 'Crab Nebula', x: -.65, y: -.02, up: 1, dist: '6,500 light-years away', text: 'The wreck of a star that exploded. Chinese astronomers saw it in 1054, when it was bright enough to show in daytime for nearly a month.', src: 'm1', art: 'crab' },
  { id: 'eagle', name: 'Pillars of Creation', x: -.385, y: .05, up: -1, dist: '7,000 light-years away', text: 'Towers of gas and dust 4 to 5 light-years tall. They’re only a small part of the Eagle Nebula, where stars are being born.', src: 'm16', art: 'pillars' },
  { id: 'center', name: 'Sagittarius A*', x: 0, y: 0, up: 1, dist: '26,000 light-years away', text: 'The black hole in the middle of our galaxy. It has the mass of about four million Suns. Best admired from a distance.', src: 'sgr', art: 'sgra' },
  { id: 'andromeda', name: 'Andromeda', x: 1.08, y: -.62, up: -1, dist: '2.5 million light-years away', text: 'Another galaxy entirely, far off this map. On a dark night you can see it with nothing but your eyes.', src: 'm31', art: 'andromeda' }
];
