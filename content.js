/*
  CONTENT FOR THIS GATHERING
  --------------------------
  Everything the family will want to change lives in this one file.
  To reuse the site for another gathering, copy the whole folder and edit this file only.

  Photos: put image files in the "images" folder and write their names below, e.g. "images/portrait.jpg".
  (The two portraits now in the folder were cut from the announcement flyer. Swap in the original photos if the family has them.)
*/
window.BOOK = {
  // Where visitors and condolence messages are saved (see HOW-TO-SETUP.md). Leave "" to run in preview mode.
  saveUrl: "https://script.google.com/macros/s/AKfycby1AzOq90k0SZd3FFy7KJF59xI88o5NQCyRz4D4THV9FAJ1Vr5tbEK0P1WR17uZSTfbOg/exec",

  // Colours. Leave "" for red and black, or choose: "white" (white and gold), "navy" (navy and silver)
  look: "white",

  // Background. Leave "" for plain, or "colour" for a slow, soft moving colour wash
  background: "colour",

  // Music. Leave "" for soft music played by the browser, put an audio file to play that instead
  // (e.g. "music/hymn.mp3", saved in a "music" folder), or false for no music at all.
  music: "",

  sample: false, // set to true to show a "sample content" note

  // The people the gathering is for. One person, or several in a list like this.
  deceased: [
    {
      title: "Madam",
      name: "Vida Nyerley Oku",
      born: "25 August 1941",
      died: "3 December 2026",
      age: 85,
      words: "She has done what she could",
      portrait: "images/vida-oku.jpg",
    },
    {
      title: "",
      name: "Patience Sackey",
      born: "15 January 1975",
      died: "12 December 2026",
      age: 51,
      words: "Psalm 27:1 · Rest in Perfect Peace",
      portrait: "images/patience-sackey.jpg",
    },
  ],

  // The gathering itself
  funeral: {
    heading: "Family Sitting",
    subheading: "Gone to be with the Lord",
    dates: "Thursday 17 & Friday 18 December 2026, 4:00 pm – 7:00 pm daily",
    venue: "The Qodesh, Kaneshie, Accra",
  },

  // Words on the sign-in screen
  welcome:
    "Welcome. Please sign the guest book before you enter. The family would like to thank everyone personally after the sitting.",
  gateTitle: "Sign the guest book",
  gateButton: "Enter",

  // The gathering page
  intro: [
    "Kindly join the family as we receive friends, relatives and sympathisers for the Family Sitting in honour of the late Madam Vida Nyerley Oku and Patience Sackey.",
  ],
  // Leave [] to hide the programme
  programme: [
    ["Thu 17 Dec", "4:00 pm – 7:00 pm: Family Sitting"],
    ["Fri 18 Dec", "4:00 pm – 7:00 pm: Family Sitting"],
  ],
  // Extra lines, e.g. ["Dress code", "Black and white"], ["Contact", "Name, 024 000 0000"]. Leave [] to hide.
  details: [],
  // A Google Maps link for the venue. Leave "" to hide the "Directions" button.
  mapLink: "https://www.google.com/maps/search/?api=1&query=The+Qodesh+Kaneshie+Accra",

  // Condolences page
  condolences: {
    title: "Book of condolences",
    lead: "Write a message of comfort to the family, or share a memory of Madam Vida Nyerley Oku or Patience Sackey. Your message will be shown on this page for everyone to read.",
    maxLength: 1200,
    samples: [], // example messages shown in preview mode only
  },
};
