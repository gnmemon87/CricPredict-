import { Player } from '../types';

export const HISTORICAL_PLAYERS: Player[] = [
  {
    id: 'p1',
    name: 'Virat Kohli',
    country: 'India',
    role: 'Batter',
    price: 11.5,
    team: 'IND',
    stats: {
      matches: 295,
      runs: 13848,
      avg: 58.67,
      sr: 93.5,
      wickets: 5,
      econ: 6.2,
      fifties: 72,
      catches: 142
    },
    bio: 'Widely regarded as one of the greatest batsmen in the history of the sport. Known for his chasing ability, incredible work ethic, and peerless cover drives.'
  },
  {
    id: 'p2',
    name: 'Jasprit Bumrah',
    country: 'India',
    role: 'Bowler',
    price: 11.0,
    team: 'IND',
    stats: {
      matches: 89,
      runs: 124,
      avg: 7.29,
      sr: 54.1,
      wickets: 157,
      econ: 4.59,
      fifties: 0,
      catches: 25
    },
    bio: 'A master of death-overs bowling. Possesses a unique, highly unorthodox bowling action with a hyperextended elbow and devastating lethal yorkers.'
  },
  {
    id: 'p3',
    name: 'Steve Smith',
    country: 'Australia',
    role: 'Batter',
    price: 10.5,
    team: 'AUS',
    stats: {
      matches: 155,
      runs: 5434,
      avg: 43.82,
      sr: 87.2,
      wickets: 28,
      econ: 5.4,
      fifties: 33,
      catches: 85
    },
    bio: 'An eccentric batting genius known for his unusual shuffling trigger movement and high cricket intelligence. Excelled across all formats, particularly Test cricket.'
  },
  {
    id: 'p4',
    name: 'Glenn Maxwell',
    country: 'Australia',
    role: 'All-Rounder',
    price: 10.0,
    team: 'AUS',
    stats: {
      matches: 142,
      runs: 3895,
      avg: 35.41,
      sr: 145.8,
      wickets: 74,
      econ: 5.62,
      fifties: 24,
      catches: 71
    },
    bio: 'Nicknamed "The Big Show", Maxwell is an explosive batsman capable of playing unbelievable 360-degree shots and delivering crucial off-spin wickets.'
  },
  {
    id: 'p5',
    name: 'Ben Stokes',
    country: 'England',
    role: 'All-Rounder',
    price: 10.5,
    team: 'ENG',
    stats: {
      matches: 114,
      runs: 3463,
      avg: 38.91,
      sr: 95.4,
      wickets: 74,
      econ: 5.98,
      fifties: 22,
      catches: 49
    },
    bio: 'A fierce competitor and talismanic English all-rounder. Single-handedly won the 2019 World Cup Final and the Headingley Test with historic heroics.'
  },
  {
    id: 'p6',
    name: 'Jos Buttler',
    country: 'England',
    role: 'Wicketkeeper',
    price: 11.0,
    team: 'ENG',
    stats: {
      matches: 181,
      runs: 5122,
      avg: 39.7,
      sr: 117.1,
      wickets: 0,
      econ: 0,
      fifties: 28,
      catches: 215
    },
    bio: 'One of the most dangerous white-ball wicketkeeper-batsmen in cricket history. Features a devastating scoop shot and incredible timing.'
  },
  {
    id: 'p7',
    name: 'Babar Azam',
    country: 'Pakistan',
    role: 'Batter',
    price: 11.0,
    team: 'PAK',
    stats: {
      matches: 117,
      runs: 5729,
      avg: 56.72,
      sr: 89.1,
      wickets: 0,
      econ: 0,
      fifties: 32,
      catches: 51
    },
    bio: 'Renowned for his aesthetic batting style, textbook cover drives, and consistency in building long innings. A premier modern-day cricket anchor.'
  },
  {
    id: 'p8',
    name: 'Shaheen Afridi',
    country: 'Pakistan',
    role: 'Bowler',
    price: 10.5,
    team: 'PAK',
    stats: {
      matches: 53,
      runs: 198,
      avg: 11.0,
      sr: 84.5,
      wickets: 104,
      econ: 5.43,
      fifties: 0,
      catches: 12
    },
    bio: 'An elite left-arm fast bowler who generates devastating swing at high speeds during the initial powerplay. Known for his dramatic trademark celebrations.'
  },
  {
    id: 'p9',
    name: 'Rashid Khan',
    country: 'Afghanistan',
    role: 'Bowler',
    price: 10.0,
    team: 'AFG',
    stats: {
      matches: 103,
      runs: 1290,
      avg: 19.84,
      sr: 112.5,
      wickets: 183,
      econ: 4.18,
      fifties: 5,
      catches: 38
    },
    bio: 'The undisputed spin wizard of modern T20 and ODI cricket. Bowls with immense speed and a lethal googly that leaves batsmen completely bewildered.'
  },
  {
    id: 'p10',
    name: 'Kane Williamson',
    country: 'New Zealand',
    role: 'Batter',
    price: 10.0,
    team: 'NZ',
    stats: {
      matches: 165,
      runs: 6810,
      avg: 48.29,
      sr: 81.2,
      wickets: 37,
      econ: 5.25,
      fifties: 43,
      catches: 74
    },
    bio: 'A highly composed, technically perfect, and universally respected batsman and captain. Known for his soft hands and outstanding leadership.'
  },
  {
    id: 'p11',
    name: 'Trent Boult',
    country: 'New Zealand',
    role: 'Bowler',
    price: 10.0,
    team: 'NZ',
    stats: {
      matches: 114,
      runs: 184,
      avg: 8.36,
      sr: 68.1,
      wickets: 211,
      econ: 4.93,
      fifties: 0,
      catches: 41
    },
    bio: 'An exceptionally dangerous swing bowler with a lethal capability to tear through top-orders using dynamic late inswing.'
  },
  {
    id: 'p12',
    name: 'Heinrich Klaasen',
    country: 'South Africa',
    role: 'Wicketkeeper',
    price: 9.5,
    team: 'SA',
    stats: {
      matches: 54,
      runs: 1723,
      avg: 41.02,
      sr: 141.4,
      wickets: 0,
      econ: 0,
      fifties: 8,
      catches: 48
    },
    bio: 'A formidable clean striker of the ball, Klaasen is considered one of the best players of spin in world cricket today. Powers through boundaries with massive leverage.'
  },
  {
    id: 'p13',
    name: 'Quinton de Kock',
    country: 'South Africa',
    role: 'Wicketkeeper',
    price: 10.0,
    team: 'SA',
    stats: {
      matches: 155,
      runs: 6720,
      avg: 45.4,
      sr: 96.8,
      wickets: 0,
      econ: 0,
      fifties: 30,
      catches: 212
    },
    bio: 'A highly aggressive opening batsman who scores rapidly in powerplays. A reliable and lightning-fast wicketkeeper.'
  },
  {
    id: 'p14',
    name: 'Hardik Pandya',
    country: 'India',
    role: 'All-Rounder',
    price: 9.5,
    team: 'IND',
    stats: {
      matches: 86,
      runs: 1769,
      avg: 33.37,
      sr: 110.4,
      wickets: 84,
      econ: 5.56,
      fifties: 11,
      catches: 39
    },
    bio: 'A high-impact seam-bowling all-rounder who can hit the ball a long way in death overs and provide key wicket-taking overs.'
  },
  {
    id: 'p15',
    name: 'Travis Head',
    country: 'Australia',
    role: 'Batter',
    price: 9.5,
    team: 'AUS',
    stats: {
      matches: 65,
      runs: 2452,
      avg: 42.27,
      sr: 105.6,
      wickets: 18,
      econ: 5.85,
      fifties: 16,
      catches: 28
    },
    bio: 'An fearless opening batsman who targets bowlers immediately in powerplays. Played multiple match-winning innings in ICC finals.'
  },
  {
    id: 'p16',
    name: 'Mitchell Starc',
    country: 'Australia',
    role: 'Bowler',
    price: 10.0,
    team: 'AUS',
    stats: {
      matches: 121,
      runs: 546,
      avg: 12.41,
      sr: 81.3,
      wickets: 236,
      econ: 5.12,
      fifties: 0,
      catches: 34
    },
    bio: 'A formidable left-arm fast bowler known for generating extreme pace, swing, and unplayable toe-crushing yorkers in white-ball cricket.'
  },
  {
    id: 'p17',
    name: 'Shakib Al Hasan',
    country: 'Bangladesh',
    role: 'All-Rounder',
    price: 9.5,
    team: 'BAN',
    stats: {
      matches: 247,
      runs: 7570,
      avg: 37.29,
      sr: 82.8,
      wickets: 317,
      econ: 4.45,
      fifties: 56,
      catches: 62
    },
    bio: 'One of the greatest all-rounders in ODI history. Offers unmatched consistency with his accurate left-arm orthodox spin and reliable middle-order batting.'
  },
  {
    id: 'p18',
    name: 'Nicholas Pooran',
    country: 'West Indies',
    role: 'Wicketkeeper',
    price: 9.5,
    team: 'WI',
    stats: {
      matches: 61,
      runs: 1983,
      avg: 39.66,
      sr: 101.4,
      wickets: 0,
      econ: 0,
      fifties: 11,
      catches: 34
    },
    bio: 'An incredibly gifted Caribbean batsman known for clean, effortless swing and spectacular, raw six-hitting power against pace and spin.'
  },
  {
    id: 'p19',
    name: 'Rachin Ravindra',
    country: 'New Zealand',
    role: 'All-Rounder',
    price: 9.0,
    team: 'NZ',
    stats: {
      matches: 25,
      runs: 940,
      avg: 44.76,
      sr: 108.2,
      wickets: 18,
      econ: 5.92,
      fifties: 3,
      catches: 11
    },
    bio: 'An exciting young batting sensation who took the 2023 World Cup by storm, hitting three centuries. Provides valuable left-arm spin.'
  },
  {
    id: 'p20',
    name: 'Jofra Archer',
    country: 'England',
    role: 'Bowler',
    price: 9.0,
    team: 'ENG',
    stats: {
      matches: 21,
      runs: 54,
      avg: 9.0,
      sr: 71.2,
      wickets: 42,
      econ: 4.88,
      fifties: 0,
      catches: 7
    },
    bio: 'An elite express-pace bowler who bowls with effortless, smooth strides. Delivered the crucial Super Over in England\'s 2019 World Cup victory.'
  }
];
