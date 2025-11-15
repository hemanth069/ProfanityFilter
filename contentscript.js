const obsceneWords = [
  "69",
  "anal",
  "fucking",
  "asslick",
  "anus",
  "ballsack",
  "blowjob",
  "blow job",
  "boner",
  "clitoris",
  "cock",
  "cunt",
  "dick",
  "dildo",
  "dyke",
  "fag",
  "fuck",
  "jizz",
  "labia",
  "muff",
  "nigger",
  "nigga",
  "porn",
  "penis",
  "piss",
  "nude",
  "Nudity",
  "pussy",
  "scrotum",
  "sex",
  "shit",
  "slut",
  "smegma",
  "spunk",
  "twat",
  "vagina",
  "wank",
  "whore",
  "@55",
  "@ssfcker",
  "@ssfucker",
  "@ssfvcker",
  "@sshole",
  "0ral seks",
  "0ral sex",
  "0rg@sm",
  "0rgasms",
  "3jakulating",
  "4r5e",
  "4r5ed",
  "4r5es",
  "4skin",
  "5h17",
  "pornhat",
  "porno",
  "pornhub",
  "xxx",
  "xhamster",
  "superporn",
  "5h1t",
  "5kank",
  "a_s_s",
  "abbie",
  "abeed",
  "aboe",
  "anal hole",
  "anal hore",
  "anal pirate",
  "analingus",
  "analplug",
  "analplugs",
  "anilingus",
  "animal fucker",
  "anus plug",
  "ape shit",
  "ape shite",
  "apeshit",
  "apeshite",
  "ar5e",
  "ar5ehole",
  "arse",
  "arse gobbler",
  "arse hole",
  "arse-bandit",
  "arse-bandits",
  "arse-fucker",
  "arse-fuckers",
  "arse-hole",
  "arse-shagger",
  "arsefuck",
  "arsefucker",
  "arsehole",
  "arseshit",
  "arsewipe",
  "ashole",
  "ass",
  "ass bandit",
  "ass eating boiolas",
  "ass eating nob jokeys",
  "ass fecker",
  "ass fuck",
  "ass fucker",
  "ass fucking boiolas",
  "ass fucking nob jokeys",
  "ass hole",
  "ass kisser",
  "ass licking",
  "ass muncher",
  "ass-bandit",
  "ass-fucker",
  "ass-fuckers",
  "ass-hole",
  "asses",
  "assface",
  "assfck",
  "assfcker",
  "assfk",
  "assfkcer",
  "assfker",
  "assfkr",
  "assfook",
  "assfuccer",
  "assfuck",
  "assfuck3r",
  "assfucker",
  "assfuckers",
  "assfuckerz",
  "assfukah",
  "assfukka",
  "assfukker",
  "assfukkerz",
  "assfvck3r",
  "assfvcker",
  "asshat",
  "asshol3",
  "asshole",
  "asshole fucker",
  "assholes",
  "assmunch",
  "assmuncher",
  "asswhole",
  "asswipe",
  "axe wound",
  "azz",
  "azzhole",
];

function escapeRegex(string) {
  return string.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");
}

function filterPageContent() {
  const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_TEXT,
    null,
    false
  );

  let foundWords = new Set();

  while (walker.nextNode()) {
    const node = walker.currentNode;
    const parentTag = node.parentNode?.tagName?.toLowerCase();

    if (["script", "style", "svg", "path"].includes(parentTag)) continue;

    let originalText = node.nodeValue;
    let modifiedText = originalText;

    obsceneWords.forEach((word) => {
      const regex = new RegExp(`\\b${escapeRegex(word)}\\b`, "gi");
      if (regex.test(modifiedText)) {
        foundWords.add(word);
        modifiedText = modifiedText.replace(regex, "⚠️".repeat(word.length));
      }
    });

    if (originalText !== modifiedText) {
      node.nodeValue = modifiedText;
    }
  }

  // Send results back to background
  if (foundWords.size > 0) {
    chrome.runtime.sendMessage({
      action: "logWords",
      obsceneWords: Array.from(foundWords),
    });
  }
}

chrome.runtime.sendMessage({ action: "getFilterStatus" }, (response) => {
  if (response?.filterEnabled) {
    filterPageContent();
  }
});
