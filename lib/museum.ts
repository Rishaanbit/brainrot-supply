// These are highlights, not a single worldwide chart. The visitor can open
// the ranking or background article behind each selection.
type Entry = readonly [name: string, caption: string, source: string];
type Exhibit = readonly [year: number, first: Entry, second?: Entry];

const archive = (year: number) => `https://www.memearchive.online/year/${year}`;
const google = (year: number) => `https://trends.withgoogle.com/year-in-search/${year}/us/`;
const kym = "https://knowyourmeme.com/editorials/";
const youtube = "https://blog.youtube/culture-and-trends/double-rainbows-annoying-oranges-and/";
const charts = (year: number) => `https://meme.com/meme-of-the-year/${year}`;

export const museum: readonly Exhibit[] = [
  [2010,
    ["Bed Intruder Song", "A local news interview got the Auto-Tune treatment and took over YouTube.", youtube],
    ["Double Rainbow", "One guy saw two rainbows over Yosemite. Millions of us watched him process it.", youtube]],
  [2011,
    ["Nyan Cat", "A pixel cat with a pastry body flew through space. Some say the song is still playing.", archive(2011)],
    ["Rage Comics", "Four panels and a badly drawn face were all you needed to explain your worst day.", archive(2011)]],
  [2012,
    ["Gangnam Style", "PSY got a billion views and taught every school dance the same horse trot.", archive(2012)],
    ["Lenny Face", "A handful of keyboard characters made every innocent comment look suspicious. ( ͡° ͜ʖ ͡°)", kym+"meme-review/best-memes-of-2012-community-choices"]],
  [2013,
    ["Doge", "A Shiba Inu gave us side-eye in Comic Sans. Such judgment. Very wow.", archive(2013)],
    ["Zerg Rush", "Google sent a swarm of little O’s to eat your search results. Clicking became a sport.", google(2013)]],
  [2014,
    ["Tim Howard saves", "After his World Cup saves, the internet put Tim Howard in charge of stopping everything.", google(2014)],
    ["Kermit sipping tea", "Kermit had a lot to say for someone who claimed it was none of his business.", google(2014)]],
  [2015,
    ["The Dress", "Blue and black or white and gold? Friendships hung by a thread.", archive(2015)],
    ["John Cena", "Just when a video seemed safe, the trumpets kicked in and a wrestler took over.", kym+"meme-review/vote-now-your-favorite-meme-of-2015"]],
  [2016,
    ["Harambe", "The internet turned a zoo gorilla into a write-in candidate for president.", google(2016)],
    ["Damn Daniel", "One friend hyped up another’s white Vans so hard they ended up on TV.", google(2016)]],
  [2017,
    ["Distracted Boyfriend", "One stock photo captured me, my homework and a new browser tab.", archive(2017)],
    ["Virgin vs. Chad", "Two very different walks settled debates nobody knew we were having.", kym+"meme-review/vote-now-your-favorite-meme-of-2017"]],
  [2018,
    ["Steamed Hams", "A kitchen fire, a fast-food lunch and the northern lights, all in one kitchen.", kym+"meme-review/vote-now-your-favorite-meme-of-2018"],
    ["Bowsette", "One fan comic gave Bowser a magic crown. Artists cleared their calendars.", kym+"meme-review/vote-now-your-favorite-meme-of-2018"]],
  [2019,
    ["Me and the Boys", "Four grinning cartoon villains became the group chat five minutes before a bad idea.", kym+"poll/the-2019-meme-of-the-year-award"],
    ["Woman yelling at a cat", "Two unrelated photos became one very tense dinner.", archive(2019)]],
  [2020,
    ["Among Us", "Red walked past a vent and suddenly everyone had a law degree.", archive(2020)],
    ["Coffin Dance", "The moment a skateboard trick went wrong, six Ghanaian pallbearers took it from there.", kym+"meme-review/kym-review-the-top-10-memes-of-2020"]],
  [2021,
    ["Bernie’s mittens", "One folding chair appeared at every event imaginable.", google(2021)],
    ["Amogus", "Once you saw a crewmate in a trash can, no household object was safe.", kym+"meme-review/kym-review-the-top-10-memes-of-2021"]],
  [2022,
    ["It’s Morbin’ Time", "The most famous line from Morbius never actually appeared in the movie.", kym+"poll/kym-review-the-top-10-memes-of-2022"],
    ["Wordle", "Every morning, your friends sent a grid of colored squares instead of saying hello.", archive(2022)]],
  [2023,
    ["Skibidi Toilet", "You blinked during a singing toilet video and missed three seasons of lore.", archive(2023)],
    ["Grimace Shake", "One sip, a hard cut, and suddenly you’re face down in a parking lot covered in purple goo.", "https://knowyourmeme.com/memes/grimace-shake-trend"]],
  [2024,
    ["Moo Deng", "A tiny hippo became the internet’s favorite ankle biter.", archive(2024)],
    ["Low taper fade", "One guy sang about Ninja getting a haircut. Good luck reading that without the melody.", "https://knowyourmeme.com/memes/imagine-if-ninja-got-a-low-taper-fade"]],
  [2025,
    ["6–7", "Two numbers, a hand gesture and a whole lot of confused math teachers.", charts(2025)],
    ["Italian Brainrot", "A shark in sneakers and a crocodile plane somehow needed a shared universe.", charts(2025)]],
  [2026,
    ["Malfoid", "Fan artists reimagined Draco Malfoy as a girl. The platinum hair and the smirk survived.", charts(2026)],
    ["Punch the Monkey", "A little macaque dragged his plush orangutan everywhere and took the internet with him.", kym+"meme-review/see-the-winner-of-february-2026s-meme-of-the-month"]]
];
