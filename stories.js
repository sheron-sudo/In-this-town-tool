/* Built-in story bank for "In this town…" videos — works without any key or internet. */
(function () {
  const PLACES = ['street', 'square', 'forest', 'school', 'shop', 'park', 'bedroom', 'library', 'bridge', 'bakery'];
  const TIMES = ['day', 'sunset', 'night'];
  const COMMON_TAGS = ['#inittown', '#roblox', '#robloxstyle', '#storytime', '#weirdrules', '#shorts', '#tiktok', '#fyp', '#viral', '#aivideo', '#youtubeshorts', '#trending'];

  const BASE_PROMPT = 'blocky roblox-style 3D game screenshot, chunky cube characters, bright saturated colors, vertical 9:16, no text, no watermark, cinematic lighting';

  const STORIES = [
    {
      id: 'spoon', rule: 'In this town, you must always carry a spoon at midnight.',
      title: 'In this town, you must carry a spoon at midnight 🥄',
      description: 'In this town every rule is weird and everyone follows it. The clock just hit 12 and you forgot the most important rule.',
      tags: ['#inittown', '#roblox', '#storytime', '#weirdrules', '#spoon', '#midnight', '#shorts', '#fyp', '#viral', '#aivideo', '#shortsfeeds', '#trending'],
      scenes: [
        { text: 'Welcome to this town.', spec: { place: 'street', time: 'sunset', prop: '🥄', chars: 1 }, prompt: 'small blocky town main street at sunset, cube houses, a smiling blocky character arriving with a backpack' },
        { text: 'The clock strikes twelve.', spec: { place: 'square', time: 'night', prop: '🕛', chars: 1 }, prompt: 'night town square with a big blocky clock tower showing midnight, glow around the clock' },
        { text: 'Everyone pulls out a spoon.', spec: { place: 'square', time: 'night', prop: '🥄', chars: 3 }, prompt: 'three blocky characters in a night square holding shiny spoons up in the air' },
        { text: 'You forgot yours.', spec: { place: 'street', time: 'night', prop: '😱', chars: 1 }, prompt: 'shocked cube character on a dark street, empty pockets, glowing windows around' },
        { text: 'Every door locks without a spoon.', spec: { place: 'shop', time: 'night', prop: '🔒', chars: 1 }, prompt: 'blocky character in front of a locked shop door with a big padlock, night street' },
        { text: 'Then you see a giant spoon.', spec: { place: 'square', time: 'night', prop: '🥄', chars: 1 }, prompt: 'enormous spoon statue glowing in the middle of a night town square, tiny blocky character looking up' },
        { text: 'You grab it. Just in time.', spec: { place: 'street', time: 'night', prop: '🥄', chars: 2 }, prompt: 'happy blocky character holding a giant glowing spoon on a night street, another character cheering' }
      ]
    },
    {
      id: 'clock', rule: 'In this town, never look at the clock after 9 PM.',
      title: 'In this town, never look at the clock after 9 PM 🕰️',
      description: 'Everyone in this town looks away at 8:59. You looked once. Now time has stopped.',
      tags: ['#inittown', '#roblox', '#storytime', '#weirdrules', '#clock', '#time', '#shorts', '#fyp', '#viral', '#aivideo', '#mystery', '#trending'],
      scenes: [
        { text: 'In this town, the clock is watching.', spec: { place: 'square', time: 'sunset', prop: '🕰️', chars: 1 }, prompt: 'blocky town square with a huge old clock tower, sunset sky, one small character looking up' },
        { text: 'At 8:59 everyone looks away.', spec: { place: 'street', time: 'sunset', prop: '🙈', chars: 3 }, prompt: 'three blocky characters covering their eyes on a sunset street, big clock in the background' },
        { text: 'You take one quick look.', spec: { place: 'square', time: 'night', prop: '👀', chars: 1 }, prompt: 'blocky character peeking at a giant clock at night, eyes wide, blue moonlight' },
        { text: 'Time stops.', spec: { place: 'square', time: 'night', prop: '⏱️', chars: 2 }, prompt: 'frozen night town square, clock hands stopped, floating sparkling particles, two still cube characters' },
        { text: 'Everyone freezes too.', spec: { place: 'street', time: 'night', prop: '🧍', chars: 3 }, prompt: 'three blocky characters frozen mid-step on a night street, blue glow, eerie atmosphere' },
        { text: 'The clock grows a face.', spec: { place: 'square', time: 'night', prop: '👁️', chars: 1 }, prompt: 'giant clock tower with a huge glowing eye and a smiling face, night square, tiny character below' },
        { text: 'Run. Never look again.', spec: { place: 'street', time: 'sunset', prop: '🏃', chars: 1 }, prompt: 'blocky character running fast down a sunset street away from a clock tower, dust behind' }
      ]
    },
    {
      id: 'pancake', rule: 'In this town, always say "pancake" before you open a door.',
      title: 'In this town, you must say "pancake" before every door 🥞',
      description: 'First day at the new school and every door needs a password. You forgot it at the worst moment.',
      tags: ['#inittown', '#roblox', '#storytime', '#funny', '#weirdrules', '#pancake', '#shorts', '#fyp', '#viral', '#aivideo', '#school', '#trending'],
      scenes: [
        { text: 'First day at the new school.', spec: { place: 'school', time: 'day', prop: '🏫', chars: 1 }, prompt: 'big blocky school building with a clock, sunny day, small cube student walking in with a backpack' },
        { text: 'The teacher says: pancake.', spec: { place: 'school', time: 'day', prop: '🥞', chars: 2 }, prompt: 'blocky teacher and student in front of a classroom door, giant pancake poster on the wall, sunny day' },
        { text: 'Every door answers to that word.', spec: { place: 'street', time: 'day', prop: '🚪', chars: 1 }, prompt: 'row of colorful blocky doors along a sunny street, one character testing a door' },
        { text: 'You forget the word.', spec: { place: 'school', time: 'day', prop: '😶', chars: 1 }, prompt: 'confused blocky student standing at a school door, question marks above the head, sunny day' },
        { text: 'The door will not open.', spec: { place: 'school', time: 'day', prop: '🔒', chars: 1 }, prompt: 'blocky student pushing a locked school door, big padlock, sunny day' },
        { text: 'A kid whispers: PANCAKE!', spec: { place: 'school', time: 'day', prop: '🥞', chars: 3 }, prompt: 'three blocky kids whispering together at a school door, one cupping hands, sunny day' },
        { text: 'The door opens. You are in.', spec: { place: 'school', time: 'day', prop: '🎒', chars: 1 }, prompt: 'blocky student stepping through a glowing open school door, happy, sunny day' }
      ]
    },
    {
      id: 'redshoes', rule: 'In this town, never wear red shoes.',
      title: 'In this town, red shoes are forbidden 👠',
      description: 'The shoes were on sale. Now the whole town is watching your feet. Was the swap fast enough?',
      tags: ['#inittown', '#roblox', '#storytime', '#weirdrules', '#shoes', '#fashion', '#shorts', '#fyp', '#viral', '#aivideo', '#mystery', '#trending'],
      scenes: [
        { text: 'Red shoes are forbidden here.', spec: { place: 'shop', time: 'day', prop: '👠', chars: 1 }, prompt: 'blocky shoe shop with a glowing red sneaker in the window and a warning sign, sunny day' },
        { text: 'But they look so good.', spec: { place: 'shop', time: 'day', prop: '👠', chars: 1 }, prompt: 'blocky character holding up shiny red sneakers in a shoe shop, sparkles, sunny day' },
        { text: 'You put them on.', spec: { place: 'street', time: 'sunset', prop: '👠', chars: 1 }, prompt: 'blocky character walking proudly in bright red sneakers down a sunset street' },
        { text: 'Birds start following you.', spec: { place: 'park', time: 'day', prop: '🐦', chars: 1 }, prompt: 'flock of blocky birds flying behind a cube character in red shoes through a sunny park' },
        { text: 'The mayor appears.', spec: { place: 'square', time: 'sunset', prop: '🎩', chars: 2 }, prompt: 'blocky mayor with a top hat pointing at red sneakers in a sunset town square, serious face' },
        { text: 'Take them off. Now.', spec: { place: 'square', time: 'sunset', prop: '👠', chars: 1 }, prompt: 'blocky character quickly pulling off red sneakers in a sunset town square, mayor watching' },
        { text: 'You swap them for socks.', spec: { place: 'street', time: 'day', prop: '🧦', chars: 1 }, prompt: 'happy blocky character in striped socks holding red shoes far away, sunny street' }
      ]
    },
    {
      id: 'forest', rule: 'In this town, never enter the forest without a flashlight.',
      title: 'In this town, never enter the forest without a flashlight 🔦',
      description: 'You went in without one. Something tiny was waiting for you in the dark.',
      tags: ['#inittown', '#roblox', '#storytime', '#weirdrules', '#forest', '#mystery', '#shorts', '#fyp', '#viral', '#aivideo', '#lore', '#trending'],
      scenes: [
        { text: 'The forest has one rule.', spec: { place: 'forest', time: 'day', prop: '🌲', chars: 1 }, prompt: 'blocky forest entrance with tall cube trees and a wooden warning sign, sunny day' },
        { text: 'Never enter without a flashlight.', spec: { place: 'forest', time: 'sunset', prop: '🔦', chars: 1 }, prompt: 'blocky character at forest edge at sunset holding a flashlight, orange sky' },
        { text: 'You have no flashlight.', spec: { place: 'forest', time: 'sunset', prop: '😬', chars: 1 }, prompt: 'nervous blocky character stepping into a darkening blocky forest, empty hands, sunset light behind' },
        { text: 'Something is following you.', spec: { place: 'forest', time: 'night', prop: '👀', chars: 1 }, prompt: 'blocky character walking in a night forest, glowing eyes between cube trees, blue moonlight' },
        { text: 'A tiny voice says hello.', spec: { place: 'forest', time: 'night', prop: '🧚', chars: 1 }, prompt: 'tiny glowing blocky fairy floating in front of a cube character in a night forest' },
        { text: 'It gives you a glowing flashlight.', spec: { place: 'forest', time: 'night', prop: '🔦', chars: 2 }, prompt: 'tiny fairy handing a glowing flashlight to a blocky character in a dark forest, warm light beam' },
        { text: 'The forest says thank you.', spec: { place: 'forest', time: 'night', prop: '✨', chars: 1 }, prompt: 'blocky character holding a flashlight in a magical night forest full of fireflies and glowing mushrooms' }
      ]
    },
    {
      id: 'umbrella', rule: 'In this town, always carry an umbrella, even in the sun.',
      title: 'In this town, everyone carries an umbrella in the sun ☂️',
      description: 'Everyone looked silly until the sky changed. Then the whole town hid under one giant umbrella.',
      tags: ['#inittown', '#roblox', '#storytime', '#weirdrules', '#umbrella', '#weather', '#shorts', '#fyp', '#viral', '#aivideo', '#funny', '#trending'],
      scenes: [
        { text: 'Sunny day. Everyone has an umbrella.', spec: { place: 'street', time: 'day', prop: '☂️', chars: 3 }, prompt: 'three blocky characters holding open umbrellas on a bright sunny street, cube houses' },
        { text: 'You laugh at them.', spec: { place: 'park', time: 'day', prop: '😆', chars: 1 }, prompt: 'laughing blocky character in a sunny park, other cube characters with umbrellas behind' },
        { text: 'Then the sky turns gray.', spec: { place: 'park', time: 'day', prop: '🌩️', chars: 1 }, prompt: 'dark storm clouds rolling over a blocky park, one character looking up worried' },
        { text: 'It starts raining... ducks?', spec: { place: 'park', time: 'day', prop: '🦆', chars: 2 }, prompt: 'yellow rubber ducks falling from the sky in a blocky park, two cube characters surprised, stormy sky' },
        { text: 'Above the town: a giant clock.', spec: { place: 'square', time: 'sunset', prop: '🕰️', chars: 1 }, prompt: 'enormous clock floating in the sky above a blocky town square, glowing, sunset clouds' },
        { text: 'The mayor has one huge umbrella.', spec: { place: 'square', time: 'sunset', prop: '☂️', chars: 2 }, prompt: 'blocky mayor holding a giant umbrella over the whole town square, sunset light, people underneath' },
        { text: 'You finally open yours.', spec: { place: 'street', time: 'day', prop: '☂️', chars: 1 }, prompt: 'blocky character opening a bright blue umbrella on a sunny street, smiling, rainbow in the sky' }
      ]
    },
    {
      id: 'button', rule: 'In this town, never press the big red button.',
      title: 'In this town, there is a button you must not press 🔴',
      description: 'The sign said DO NOT PRESS. Everyone was watching. You pressed it anyway.',
      tags: ['#inittown', '#roblox', '#storytime', '#weirdrules', '#button', '#funny', '#shorts', '#fyp', '#viral', '#aivideo', '#twist', '#trending'],
      scenes: [
        { text: 'In the middle of the square...', spec: { place: 'square', time: 'day', prop: '🔴', chars: 1 }, prompt: 'blocky town square with a giant red button on a pedestal in the center, sunny day' },
        { text: 'There is a big red button.', spec: { place: 'square', time: 'day', prop: '🔴', chars: 1 }, prompt: 'blocky character staring curiously at a huge glowing red button on a pedestal, sunny square' },
        { text: 'The sign says: DO NOT PRESS.', spec: { place: 'square', time: 'day', prop: '🚫', chars: 1 }, prompt: 'warning sign next to a big red button in a blocky town square, character reading it, sunny day' },
        { text: 'You press it.', spec: { place: 'square', time: 'night', prop: '🔴', chars: 1 }, prompt: 'blocky character pressing a glowing red button, bright flash, night square turning dark' },
        { text: 'The whole town flips.', spec: { place: 'square', time: 'night', prop: '🙃', chars: 3 }, prompt: 'upside-down blocky town square at night, characters floating, houses on the ceiling, purple lights' },
        { text: 'Everyone is just playing.', spec: { place: 'square', time: 'night', prop: '🎮', chars: 3 }, prompt: 'blocky characters playing a giant video game together in an upside-down night square, neon lights' },
        { text: 'Okay. Maybe press it again.', spec: { place: 'square', time: 'day', prop: '🔴', chars: 1 }, prompt: 'blocky character reaching for the red button again in a normal sunny square, cheeky smile' }
      ]
    },
    {
      id: 'pigeon', rule: 'In this town, you must always feed the pigeon king at noon.',
      title: 'In this town, the pigeon king demands bread at noon 👑',
      description: 'Every day at noon the pigeons line up for their king. Today you had no bread left.',
      tags: ['#inittown', '#roblox', '#storytime', '#weirdrules', '#pigeon', '#funny', '#shorts', '#fyp', '#viral', '#aivideo', '#birds', '#trending'],
      scenes: [
        { text: 'Every noon the pigeons gather.', spec: { place: 'park', time: 'day', prop: '🐦', chars: 2 }, prompt: 'many blocky pigeons lined up in a sunny park, two cube characters watching' },
        { text: 'Their king wears a tiny crown.', spec: { place: 'park', time: 'day', prop: '👑', chars: 1 }, prompt: 'big blocky pigeon wearing a golden crown sitting on a park bench, sunny day, other pigeons behind' },
        { text: 'He wants your bread.', spec: { place: 'park', time: 'day', prop: '🍞', chars: 1 }, prompt: 'pigeon king looking at a blocky character holding a loaf of bread, sunny park' },
        { text: 'But you ate it all.', spec: { place: 'park', time: 'day', prop: '😬', chars: 1 }, prompt: 'blocky character with empty crumb-covered hands and a worried face, angry pigeon king in front, sunny park' },
        { text: 'Run to the bakery!', spec: { place: 'bakery', time: 'day', prop: '🥖', chars: 1 }, prompt: 'blocky bakery storefront with golden bread in the window, a cube character running inside, sunny day' },
        { text: 'Back to the park!', spec: { place: 'park', time: 'day', prop: '🍞', chars: 1 }, prompt: 'blocky character running with a bag of bread through a sunny park, pigeons flying behind' },
        { text: 'The pigeon king bows to you.', spec: { place: 'park', time: 'sunset', prop: '👑', chars: 3 }, prompt: 'pigeon king bowing to a happy blocky character in a sunset park, pigeons cheering around' }
      ]
    },
    {
      id: 'library', rule: 'In this town, never say "pizza" in the library.',
      title: 'In this town, never say "pizza" in the library 🍕',
      description: 'You whispered one word and every book in the library flew up. Then the librarian smiled.',
      tags: ['#inittown', '#roblox', '#storytime', '#weirdrules', '#library', '#pizza', '#shorts', '#fyp', '#viral', '#aivideo', '#funny', '#trending'],
      scenes: [
        { text: 'Never say PIZZA in the library.', spec: { place: 'library', time: 'day', prop: '📚', chars: 1 }, prompt: 'blocky library with tall colorful bookshelves, a cube character near a warning sign, warm light' },
        { text: 'You whisper it to a friend.', spec: { place: 'library', time: 'day', prop: '🍕', chars: 2 }, prompt: 'two blocky characters whispering to each other in a library, one giggling, bookshelves behind' },
        { text: 'Every book flies up.', spec: { place: 'library', time: 'day', prop: '📖', chars: 1 }, prompt: 'dozens of books floating in the air in a blocky library, one surprised cube character in the middle' },
        { text: 'The librarian turns around.', spec: { place: 'library', time: 'day', prop: '🧓', chars: 1 }, prompt: 'strict blocky librarian with glasses turning around in a library, floating books around, dramatic' },
        { text: 'She points at a hidden shelf.', spec: { place: 'library', time: 'day', prop: '🚪', chars: 2 }, prompt: 'blocky librarian pointing at a hidden door behind a bookshelf in a library, character watching' },
        { text: 'Behind it: a pizza kitchen.', spec: { place: 'library', time: 'day', prop: '🍕', chars: 1 }, prompt: 'secret glowing pizza kitchen hidden behind a bookshelf in a blocky library, pizza oven, character amazed' },
        { text: 'You are now the pizza keeper.', spec: { place: 'library', time: 'day', prop: '🍕', chars: 1 }, prompt: 'happy blocky character wearing a chef hat holding a pizza in a cozy library kitchen' }
      ]
    },
    {
      id: 'yellowtaxi', rule: 'In this town, always wave at the yellow taxi.',
      title: 'In this town, always wave at the yellow taxi 🚕',
      description: 'Every kid waves when the yellow taxi drives by. You did not. It stopped right next to you.',
      tags: ['#inittown', '#roblox', '#storytime', '#weirdrules', '#taxi', '#mystery', '#shorts', '#fyp', '#viral', '#aivideo', '#mayor', '#trending'],
      scenes: [
        { text: 'Always wave at the yellow taxi.', spec: { place: 'street', time: 'day', prop: '🚕', chars: 1 }, prompt: 'yellow blocky taxi driving down a sunny blocky town street, cube houses and trees' },
        { text: 'Every kid waves. You do not.', spec: { place: 'street', time: 'day', prop: '😎', chars: 3 }, prompt: 'three blocky kids waving on a sidewalk, one cool cube character with arms crossed, yellow taxi driving by' },
        { text: 'The taxi stops.', spec: { place: 'street', time: 'day', prop: '🛑', chars: 1 }, prompt: 'yellow blocky taxi stopped on a sunny street, a cube character standing alone next to it, tense moment' },
        { text: 'The window rolls down.', spec: { place: 'street', time: 'day', prop: '🪟', chars: 1 }, prompt: 'blocky car window rolling down, a small character peeking in, sunny street, close view' },
        { text: 'The driver is the mayor.', spec: { place: 'street', time: 'day', prop: '🎩', chars: 2 }, prompt: 'blocky mayor with a top hat smiling from inside a yellow taxi, character outside surprised, sunny street' },
        { text: 'He hands you a golden ticket.', spec: { place: 'street', time: 'day', prop: '🎫', chars: 2 }, prompt: 'blocky mayor giving a glowing golden ticket to a cube character through a car window, sunny street' },
        { text: 'Now you wave at every taxi.', spec: { place: 'street', time: 'day', prop: '👋', chars: 1 }, prompt: 'happy blocky character waving at every passing yellow taxi on a sunny blocky town street' }
      ]
    },
    {
      id: 'sunrise', rule: 'In this town, never sleep past sunrise.',
      title: 'In this town, nobody is allowed to sleep past sunrise ☀️',
      description: 'Your alarm rang at 6:00. You hit snooze. When you woke up, the whole town was silent.',
      tags: ['#inittown', '#roblox', '#storytime', '#weirdrules', '#sunrise', '#morning', '#shorts', '#fyp', '#viral', '#aivideo', '#lazy', '#trending'],
      scenes: [
        { text: 'Never miss the sunrise here.', spec: { place: 'bedroom', time: 'day', prop: '🌅', chars: 1 }, prompt: 'cozy blocky bedroom with a window showing a bright sunrise, a cube character stretching in bed' },
        { text: 'Your alarm rings at six.', spec: { place: 'bedroom', time: 'day', prop: '⏰', chars: 1 }, prompt: 'blocky bedroom, loud alarm clock on a nightstand, cube character covering ears with a pillow' },
        { text: 'You hit snooze.', spec: { place: 'bedroom', time: 'day', prop: '😴', chars: 1 }, prompt: 'blocky character asleep again in bed, hand on alarm clock, sunny window' },
        { text: 'The town is completely empty.', spec: { place: 'street', time: 'sunset', prop: '☀️', chars: 1 }, prompt: 'empty blocky town street in warm morning light, nobody around, one cube character looking confused' },
        { text: 'Everyone is still sleeping.', spec: { place: 'square', time: 'day', prop: '💤', chars: 3 }, prompt: 'blocky characters sleeping on benches and on the ground in a sunny town square, Zzz above them' },
        { text: 'You ring the town bell.', spec: { place: 'square', time: 'day', prop: '🔔', chars: 1 }, prompt: 'blocky character pulling a huge bell rope in a town square, giant golden bell, sunny day' },
        { text: 'The sun comes out to say thanks.', spec: { place: 'square', time: 'day', prop: '☀️', chars: 3 }, prompt: 'sunny blocky town square with a smiling sun in the sky, three cube characters cheering' }
      ]
    },
    {
      id: 'bridge', rule: 'In this town, always bring a flower to the wooden bridge.',
      title: 'In this town, the bridge demands flowers 🌸',
      description: 'The old wooden bridge only lets you pass if you bring a flower. One was not enough.',
      tags: ['#inittown', '#roblox', '#storytime', '#weirdrules', '#bridge', '#flowers', '#shorts', '#fyp', '#viral', '#aivideo', '#magic', '#trending'],
      scenes: [
        { text: 'The wooden bridge loves flowers.', spec: { place: 'bridge', time: 'day', prop: '🌉', chars: 1 }, prompt: 'old wooden blocky bridge over a sparkling river, flowers growing on the rails, sunny day, cube character approaching' },
        { text: 'Bring one, or you cannot pass.', spec: { place: 'bridge', time: 'day', prop: '🌸', chars: 1 }, prompt: 'wooden bridge with a small warning sign, blocky character holding a single pink flower, sunny day' },
        { text: 'You pick a daisy.', spec: { place: 'forest', time: 'day', prop: '🌼', chars: 1 }, prompt: 'blocky character kneeling in a sunny blocky meadow picking a white daisy, cube trees behind' },
        { text: 'The bridge starts talking.', spec: { place: 'bridge', time: 'day', prop: '🗣️', chars: 1 }, prompt: 'wooden blocky bridge with a big friendly face shape in the planks, character surprised, sunny river' },
        { text: 'One flower is not enough.', spec: { place: 'bridge', time: 'day', prop: '😮', chars: 1 }, prompt: 'blocky bridge shaking slightly, character holding one flower looking worried, sunny day' },
        { text: 'You bring three. It smiles.', spec: { place: 'bridge', time: 'day', prop: '🌸', chars: 1 }, prompt: 'happy blocky character holding a bouquet of three flowers on a smiling wooden bridge, sunny day' },
        { text: 'The bridge turns into a rainbow.', spec: { place: 'bridge', time: 'sunset', prop: '🌈', chars: 1 }, prompt: 'magical rainbow-colored blocky bridge over a glowing river at sunset, character walking across happily' }
      ]
    },
    {
      id: 'icecream', rule: 'In this town, never spill ice cream in the square.',
      title: 'In this town, never spill ice cream in the square 🍦',
      description: 'One scoop dropped on the ground. Three seconds later the ants carried you away.',
      tags: ['#inittown', '#roblox', '#storytime', '#weirdrules', '#icecream', '#ants', '#shorts', '#fyp', '#viral', '#aivideo', '#funny', '#trending'],
      scenes: [
        { text: 'Never spill ice cream here.', spec: { place: 'square', time: 'day', prop: '🍦', chars: 1 }, prompt: 'blocky character holding a big ice cream cone in a sunny town square, warning sign nearby' },
        { text: 'You take one big lick.', spec: { place: 'square', time: 'day', prop: '🍦', chars: 1 }, prompt: 'blocky character taking a huge lick of ice cream in a sunny square, happy face, plaza fountain behind' },
        { text: 'Oops. One scoop drops.', spec: { place: 'square', time: 'day', prop: '🍦', chars: 1 }, prompt: 'ice cream scoop falling and splatting on the ground in a blocky sunny town square, character shocked' },
        { text: 'Ants come out fast.', spec: { place: 'square', time: 'day', prop: '🐜', chars: 1 }, prompt: 'a line of giant blocky ants marching toward spilled ice cream in a sunny town square' },
        { text: 'They lift you up.', spec: { place: 'square', time: 'day', prop: '🐜', chars: 2 }, prompt: 'giant blocky ants carrying a cube character above their heads in a sunny square' },
        { text: 'The ant queen wants a snack.', spec: { place: 'square', time: 'day', prop: '👑', chars: 1 }, prompt: 'giant ant queen wearing a crown on a throne made of blocks, in the middle of a sunny square' },
        { text: 'You buy her a cone instead.', spec: { place: 'shop', time: 'day', prop: '🍦', chars: 2 }, prompt: 'blocky character handing a giant ice cream cone to a happy ant queen in front of an ice cream shop, sunny day' }
      ]
    },
    {
      id: 'stairs', rule: 'In this town, always count the yellow stairs out loud.',
      title: 'In this town, never lose count on the yellow stairs 🟨',
      description: 'One, two, three... at seven you lost count. The stairs started over. Then there was one extra.',
      tags: ['#inittown', '#roblox', '#storytime', '#weirdrules', '#stairs', '#school', '#shorts', '#fyp', '#viral', '#aivideo', '#secret', '#trending'],
      scenes: [
        { text: 'Count the yellow stairs out loud.', spec: { place: 'school', time: 'day', prop: '🟨', chars: 1 }, prompt: 'wide yellow blocky staircase in a school hallway, cube character standing at the bottom, sunny' },
        { text: 'Always. Out loud.', spec: { place: 'school', time: 'day', prop: '🗣️', chars: 1 }, prompt: 'blocky character speaking and pointing at yellow stairs in a school hallway, speech bubble shape' },
        { text: 'One, two, three...', spec: { place: 'school', time: 'day', prop: '1️⃣', chars: 1 }, prompt: 'blocky character climbing bright yellow stairs counting steps, school hallway, sunny windows' },
        { text: 'You lose count at seven.', spec: { place: 'school', time: 'day', prop: '😵', chars: 1 }, prompt: 'dizzy blocky character sitting on yellow stairs with swirl eyes, school hallway' },
        { text: 'The stairs start over.', spec: { place: 'school', time: 'day', prop: '🔄', chars: 1 }, prompt: 'yellow blocky stairs glowing and looping back down like an endless loop, character confused, school hallway' },
        { text: 'Ten. Then one extra step.', spec: { place: 'school', time: 'day', prop: '🟨', chars: 1 }, prompt: 'blocky character at the top of yellow stairs looking at one strange glowing extra step, school hallway' },
        { text: 'A secret door opens.', spec: { place: 'school', time: 'day', prop: '🚪', chars: 1 }, prompt: 'secret glowing door opening at the top of yellow stairs in a blocky school, character stepping through' }
      ]
    }
  ];

  // ---------- helpers ----------
  function shuffle(arr, rnd = Math.random) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function cloneStory(story, seedSalt) {
    return {
      id: story.id + ':' + (seedSalt || ''),
      rule: story.rule,
      title: story.title,
      description: story.description,
      hashtags: story.tags.slice(),
      source: 'builtin',
      scenes: story.scenes.map(s => ({ text: s.text, prompt: s.prompt, spec: Object.assign({}, s.spec) }))
    };
  }

  const BAG_KEY = 'itt_story_bag_v1';
  function loadBag() {
    try {
      const raw = localStorage.getItem(BAG_KEY);
      if (raw) { const b = JSON.parse(raw); if (Array.isArray(b) && b.length) return b; }
    } catch (e) { /* file:// privacy mode etc. */ }
    return null;
  }
  function saveBag(bag) { try { localStorage.setItem(BAG_KEY, JSON.stringify(bag)); } catch (e) {} }

  /** Returns 3 distinct built-in stories, cycling through the whole bank before repeating. */
  function pickThree() {
    let bag = loadBag();
    if (!bag) bag = shuffle(STORIES.map(s => s.id));
    const picked = [];
    while (picked.length < 3) {
      if (bag.length === 0) bag = shuffle(STORIES.map(s => s.id));
      const id = bag.shift();
      if (!picked.includes(id)) picked.push(id);
    }
    saveBag(bag);
    const salt = String(Date.now() % 100000);
    const out = picked.map(id => cloneStory(STORIES.find(s => s.id === id), salt));
    // small variation on the palette / seed per click
    out.forEach((st, i) => st.variant = (Date.now() + i * 17) % 9973);
    return out;
  }

  window.InThisTownStories = {
    STORIES, PLACES, TIMES, COMMON_TAGS, BASE_PROMPT,
    pickThree, cloneStory, shuffle
  };
})();
