import type { Edition, Resident, TownConfig } from '../engine/types';

export const TOWN: TownConfig = {
  id: 'sikkel-aan-de-vaart',
  name: 'Sikkel aan de Vaart',
  newspaper: 'The Polder Post',
  motto: 'Bent by water, straight in the back.',
  tagline:
    "A made-up polder town on a sickle-shaped bend of the Vaart Canal. A polder is low farmland won back from the water and kept dry by dikes and pumps. Population: 212 people, one newspaper, and an eel called Carl.",
  intro:
    "Sikkel aan de Vaart (roughly 'Sickle-on-the-Canal') is a small, invented polder town: low land won back from the water and kept dry by a ring of dikes (raised earthen banks). It has a lock that opens when Grace says so, a crooked windmill, a café that stays open too late, and a weekly paper that prints every edition whether the town is ready or not. Prices are still counted in guilders, an old coin the town refuses to give up. You write one rule. Eight neighbours take it completely seriously. The consequences arrive in tomorrow's paper.",
  region: 'Sikkel Polder, Municipality of New Sikkel',
  residents: [
    {
      id: 'grace',
      name: 'Grace Atwater',
      shortName: 'Grace',
      role: 'Lock keeper at Sikkel Lock',
      place: 'Sikkel Lock',
      character:
        "Patient, exact and quietly amused by other people's hurry. Keeps a ledger of every boat, every fine and every grudge.",
      secret:
        'She has named the lock gates after her ex-husbands. The favourite gate gets extra grease.',
      voice: 'Clipped polder wisdom, numbers and sailing metaphors. Never wastes a word.',
      wants: 'An orderly lock and a town that respects the timetable.',
      glyph: 'lock',
      tone: 1,
      map: { x: 54, y: 22 },
    },
    {
      id: 'derek',
      name: 'Derek Sickle',
      shortName: 'Derek',
      role: 'Editor-printer at The Polder Post',
      place: 'Polder Post Press',
      character:
        "Dry, tidy and in love with deadlines. Claims the paper is neutral, then writes the weather forecast before looking out of the window.",
      secret:
        "He keeps a locked drawer marked 'Not Fit to Print' full of true stories about the town council.",
      voice: 'Newspaper cadence: short sentences, restrained puns, a weakness for a good headline.',
      wants: 'A front page that sells, a quiet week, and the truth in the drawer to stay there.',
      glyph: 'press',
      tone: 2,
      map: { x: 63, y: 38 },
    },
    {
      id: 'bram',
      name: 'Bram Highthorn',
      shortName: 'Bram',
      role: 'Baker at The Crooked Crust Bakery',
      place: 'The Crooked Crust Bakery',
      character:
        'Warm, boastful and allergic to a plain loaf. Believes every rule is an invitation to invent a new filling.',
      secret:
        "His famous polder cake (a local spiced griddle cake) is a reheated recipe from a rival bakery in the next town. The recipe is hidden in a flour sack marked 'NOT THE RECIPE'.",
      voice: 'Enthusiastic, buttery, fond of sudden business ideas and the occasional exclamation mark.',
      wants: 'To sell more bread than anyone and be remembered as a genius.',
      glyph: 'bread',
      tone: 3,
      map: { x: 74, y: 48 },
    },
    {
      id: 'willa',
      name: 'Willa Banks',
      shortName: 'Willa',
      role: 'Pastor at Lantern Church',
      place: 'Lantern Church',
      character:
        'Curious, stern and kind under the collar. Treats every rule as a moral puzzle with at least one interesting loophole.',
      secret:
        "She writes poison-pen letters to the newspaper as 'A Concerned Stork' and keeps the church bell a quarter-tone flat to annoy the mayor.",
      voice: 'Measured and wry, with sudden sharp questions.',
      wants: 'A congregation that thinks for itself and a mayor who loses a little sleep.',
      glyph: 'church',
      tone: 4,
      map: { x: 56, y: 52 },
    },
    {
      id: 'lottie',
      name: 'Lottie Fisher',
      shortName: 'Lottie',
      role: 'Fishmonger at The Silver Scale',
      place: 'The Silver Scale',
      character:
        'Quick-tongued, superstitious and generous when nobody is watching. Gives everyone a nickname within one minute.',
      secret:
        "She feeds the town's legendary giant eel, Carl, from her own stock and believes he brings her luck. Her 'imported' eel is very local.",
      voice: 'Fast, salty, full of nicknames and superstition.',
      wants: 'A full till and for Carl to stay a legend, not a menu item.',
      glyph: 'fish',
      tone: 5,
      map: { x: 52, y: 73 },
    },
    {
      id: 'henry',
      name: 'Henry Miller',
      shortName: 'Henry',
      role: 'Miller at The Crooked Sickle Mill',
      place: 'The Crooked Sickle Mill',
      character:
        'Dreamy, stubborn and allergic to signs. Talks to the wind and takes any rule as a personal challenge to the imagination.',
      secret:
        'He has never actually ground wheat. He buys flour from Bram and swaps sacks at night. The mill sails mostly send romantic messages across the polder.',
      voice: 'Slow, poetic, oddly literal, then suddenly sly.',
      wants: 'The mill to keep turning and his sweetheart in the next polder to read the sails.',
      glyph: 'mill',
      tone: 6,
      map: { x: 88, y: 63 },
    },
    {
      id: 'priya',
      name: 'Priya Raman',
      shortName: 'Priya',
      role: 'Owner of The Seventh Lock Café',
      place: 'The Seventh Lock Café',
      character:
        "Sharp, observant and dryly funny. Moved from the city three years ago and still refuses to call the polder 'quiet'.",
      secret:
        'She is a former city traffic planner, and runs a secret betting pool on which rule the town will work around first. The odds board is under the coffee grinder.',
      voice: 'Deadpan, contemporary, notices systems and loopholes; kind in spite of herself.',
      wants: "Good gossip, a full café and to stay out of the town's official committees.",
      glyph: 'cup',
      tone: 7,
      map: { x: 65, y: 66 },
    },
    {
      id: 'charlie',
      name: 'Charlie White',
      shortName: 'Charlie',
      role: 'Retired dike warden and town archivist at Dike House',
      place: 'Dike House',
      character:
        'Suspicious of change, meticulous and a little theatrical. Speaks of the town as if it were a patient with a history of poor decisions.',
      secret:
        'He edits old polder board minutes at night to make his ancestors look taller, and himself right.',
      voice: 'Formal, long-winded and dramatic, with abrupt practical details.',
      wants: 'For the town to admit that the old ways were better, or at least better documented.',
      glyph: 'book',
      tone: 8,
      map: { x: 83, y: 39 },
    },
  ],
};

export const CAST: Resident[] = TOWN.residents;

export function getResident(id: string): Resident | undefined {
  return TOWN.residents.find((resident) => resident.id === id);
}

export function placeByGlyph(glyph: Resident['glyph']): Resident | undefined {
  return TOWN.residents.find((resident) => resident.glyph === glyph);
}

export const RULE_IDEAS = [
  'Every Tuesday, all bread must be baked in the shape of the sluice gate.',
  'No walking backwards on the dike on Sundays.',
  'The café chairs must face the water after noon.',
  'Ring the church bell whenever the town clock is wrong.',
  'Keep one window open for the town eel.',
  'Learn the name of one neighbour’s bicycle.',
];

export const SPECIMEN_EDITION: Edition = {
  id: 'specimen-1',
  day: 1,
  action: 'enact',
  engine: 'specimen',
  usage: null,
  createdAt: '2026-12-23T08:00:00.000Z',
  pulse: 'Sunny, well fed, and one loaf short of a traffic incident.',
  previousRule: null,
  rule: {
    id: 'specimen-rule-1',
    title: 'Article 1: The Tuesday Sluice Loaf',
    summary:
      'On every Tuesday, all bread sold in Sikkel must be baked in the shape of the sluice gate.',
    enforcement:
      'Grace Atwater checks each loaf against the gate before it may pass the bridge. Unseaworthy loaves pay a fine of one guilder coin or two hours of sweeping the quay.',
    raw: 'Every Tuesday, all bread must be baked in the shape of the sluice gate.',
    sinceDay: 1,
  },
  paper: {
    headline: 'A Sluice in Every Oven',
    deck: 'Sikkel obeys the Tuesday bread rule with unexpected enthusiasm, a small traffic jam and one very determined crust.',
    stamp: 'UNEVEN',
    stampNote: 'The bread obeyed. The canal did not.',
    stories: [
      {
        headline: 'The Tuesday Loaf Takes the Town',
        body: "By seven o'clock, fourteen sluice-shaped loaves stood on the counter at The Crooked Crust, each with a tiny hinge of crust. Bram Highthorn says he has sold out twice and has already ordered a larger bread tin shaped like the other lock gate. At Sikkel Lock, Grace Atwater has begun checking crust thickness as if it were a draft.",
      },
      {
        headline: 'Queue at the Lock, Lunch at the Café',
        body: "The lock queue became a bread queue, then a coffee queue. Priya Raman served forty-three toasted sluices before noon and opened a book on which shop would bend the rule next. By one o'clock, Lottie Fisher was already selling herrings with a warning that they were not lock-shaped.",
      },
      {
        headline: 'Flour, Wind and a Stowaway Crust',
        body: "One loaf blew into the mill race and stopped the wheel for an hour. Henry Miller rescued it, named it 'The Little Mill' and refused to hand it back. Meanwhile, the church raised a modest fund for the lock keeper and Charlie White measured the hinges of history, finding them wanting.",
      },
    ],
  },
  reactions: [
    {
      id: 'grace',
      mood: 'proud',
      noticed: 'Fourteen sluice-shaped loaves arrived at the lock before seven, each one technically a boat.',
      attempt: "She measured every loaf against the gate and refused the two smallest as 'unseaworthy'.",
      invention: "She now sells 'gate clearance certificates' for a guilder coin, stamped with her own initials.",
      quote: "If it wants to pass, it can wait its turn like everybody else.",
    },
    {
      id: 'derek',
      mood: 'amused',
      noticed: 'The Polder Post received nine letters about bread before lunch, seven of them from the same concerned stork.',
      attempt: 'He sent a reporter to the bakery and discovered the reporter was already there, buying lunch.',
      invention: 'He printed a bread supplement with a pull-out lock diagram and charged extra for it.',
      quote: 'If bread is news, I want the exclusive on crumbs.',
    },
    {
      id: 'bram',
      mood: 'proud',
      noticed: 'The bakery sold out by eight, mostly to people who came to laugh and stayed to eat.',
      attempt: 'He baked sixty loaves in the shape of the lock, then forty more in the shape of the other lock gate.',
      invention:
        "He added a cheese 'lock gate' that opens when you pull the crust and put it on the menu as Bram's Lock.",
      quote: 'A plain loaf is just bread that has given up.',
    },
    {
      id: 'willa',
      mood: 'delighted',
      noticed: 'The church collection plate held three sluice-shaped rolls and one very sincere note.',
      attempt: 'She blessed the loaves from the pulpit and reminded the town that gluttony is still a sin on Tuesdays.',
      invention: "She started a 'loaves for the lock keeper' fund, which is mostly an excuse to visit the bakery.",
      quote: 'The Lord multiplied loaves. He did not say they had to be round.',
    },
    {
      id: 'lottie',
      mood: 'scheming',
      noticed: "Her fish stall faced a new competitor: bread. By ten o'clock she had sold one herring to a man who wanted something that was not a sluice.",
      attempt: "She hung a sign reading 'At least our fish is not shaped like a lock' and waited.",
      invention: "She began selling 'eel-shaped rolls' from Bram next door and took a cut of every one.",
      quote: "You can't eat a sluice gate, dear, but you can sell one.",
    },
    {
      id: 'henry',
      mood: 'amused',
      noticed: "A loaf blew off Bram's cart and landed in the mill race, where it jammed the wheel for an hour.",
      attempt: "He fished it out with a rake, declared it a 'ship of the polder' and refused to return it.",
      invention: "He set the sails to spell 'MORE CHEESE', which caused three bakers in the next polder to look up.",
      quote: 'The wind does not care for your rules. The wind has its own bread.',
    },
    {
      id: 'priya',
      mood: 'delighted',
      noticed: "The café's lunch trade tripled when the lock queue discovered coffee and sympathetic company.",
      attempt: "She toasted every sluice loaf and served it with a small cup of canal-water gravy that she insists is 'a joke, mostly'.",
      invention: 'She opened a betting book on which shop would shape something illegal by Friday. The smart money was on the fish.',
      quote: 'A town that queues for bread is a town that tips.',
    },
    {
      id: 'charlie',
      mood: 'grim',
      noticed: "The first sluice-shaped loaf was entered into the town archive as a 'structural specimen', against his better judgment.",
      attempt: 'He inspected the loaf for historical accuracy and found the hinge on the wrong side.',
      invention: "He began issuing 'authentic Sikkel loaf certificates', which nobody asked for and Bram now frames as proof of quality.",
      quote: 'The old lock had three hinges. Three! This is a biscuit with opinions.',
    },
  ],
};
