// Grammar regression check: every slip fixed on Dec 9 (1.0.18-1.0.21), Dec 15 (1.0.36) and Dec 17 (1.01), run with the speller loaded like the app.
// Usage: node tools/regress.js            (repo engine)
//        node tools/regress.js <assetsDir> (engine inlined in an APK's box.html and kb.html)
const vm = require("vm"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const CASES = [
  ["Testing updated app to seeing if it wikk right in correctly grammar.", "Testing updated app to see if it will write it in correct grammar."],
  ["Testing updated app to seeing if will rewrite me sentence to right grammar.", "Testing updated app to see if it will rewrite my sentence to the right grammar."],
  ["Testing whether or not it is working prop as well as punctuation.", "Testing whether or not it is working properly as well as punctuation."],
  ["It writes correctly grammar every time.", "It writes in correct grammar every time."],
  ["Wow that s a long time and I sure she was happy to get it over quickly after that.", "Wow that's a long time and I'm sure she was happy to get it over quickly after that."],
  ["I don t know if we re ready.", "I don't know if we're ready."],
  ["I going to the store later.", "I'm going to the store later."],
  ["Testing the grammmmer checker today.", "Testing the grammar checker today."],
  ["Checking the Grammmmar here too.", "Checking the grammar here too."],
  ["Grammmmar is the whole point.", "Grammar is the whole point."],
  ["It fixes my puncitation now.", "It fixes my punctuation now."],
  ["I think thisis working better.", "I think this is working better."],
  ["Your going to love it.", "You're going to love it."],
  // Dec 15 (1.0.36): missing punctuation and commas
  ["Hey Wayne how are you doing I wanted to ask about the job tomorrow", "Hey Wayne, how are you doing? I wanted to ask about the job tomorrow."],
  ["Hi Wayne\nCan you send me the report by Friday\nThanks\nRonda", "Hi Wayne,\nCan you send me the report by Friday?\nThanks,\nRonda"],
  ["When I got home I called her", "When I got home, I called her."],
  ["If you need help I can come over after work", "If you need help, I can come over after work."],
  ["When you get a chance call me", "When you get a chance, call me."],
  ["Before you leave the site make sure the panel is armed", "Before you leave the site, make sure the panel is armed."],
  ["Yes that works for me", "Yes, that works for me."],
  ["No the door was locked", "No, the door was locked."],
  ["Sure go ahead and send it", "Sure, go ahead and send it."],
  ["Sounds good I'll be there at 9", "Sounds good, I'll be there at 9."],
  ["I tried but the door was locked", "I tried, but the door was locked."],
  ["Thanks Wayne for all the help", "Thanks, Wayne, for all the help."],
  ["See you tomorrow Wayne", "See you tomorrow, Wayne."],
  ["I love you Mom", "I love you, Mom."],
  ["Did you get my text. I sent it this morning.", "Did you get my text? I sent it this morning."],
  ["Hope you're doing well I wanted to follow up on the quote", "Hope you're doing well. I wanted to follow up on the quote."],
  ["How was your weekend we went to the lake", "How was your weekend? We went to the lake."],
  ["Why not just call them", "Why not just call them?"],
  ["You're coming tonight right", "You're coming tonight right?"],
  ["The meeting is on Tuesday December 16 2026 in Gilbert AZ", "The meeting is on Tuesday, December 16, 2026, in Gilbert, AZ."],
  ["Got there at 8. Customer wasn't home so I left a door tag. Will go back tomorrow", "Got there at 8. Customer wasn't home, so I left a door tag. Will go back tomorrow."],
  ["After all that we still lost.", null],
  ["Hi Wayne, how are you?", null],
  ["What I mean is that we need more techs.", null],
  ["I know when you get home you will be tired.", null],
  ["She said that if it rains we cancel.", null],
  ["The door was open but nobody was home.", null],
  ["All but one of the zones passed.", null],
  ["Hi there is a problem with the panel.", null],
  ["Have a good day.", null],
  ["Do the dishes.", null],
  ["So I guess we wait.", null],
  ["What a day.", null],
  ["I told Wayne about it.", null],
  // must stay as typed
  ["The crew was working prop up the mast.", null],
  ["I sure hope it works.", null],
  ["We travel the world.", null],
  ["Please use proper grammar.", null],
  ["I'm looking forward to seeing if it works.", null],
  ["Dan said the DMP panel is fine.", null],
  // Dec 16 (1.0.37): cut-off words, stray period, typos that make real words
  ["Okay, let's see if punctio. Is being caught and if mote spots ate taken ip or not?", "Okay, let's see if punctuation is being caught and if more spots are taken up or not?"],
  ["They ate out last night.", null],
  ["We ate all the pizza.", null],
  ["There was a mote of dust on the lens.", null],
  ["Check my ip address first.", null],
  ["The IP camera is offline.", null],
  ["We'll see what happens. Has anyone called?", null],
  ["The spots ate taken already.", "The spots are taken already."],
  ["Can you pick it ip after work?", "Can you pick it up after work?"],
  ["We need mote time.", "We need more time."],
  // Dec 17 (1.01): typing slips that the mic never makes
  ["Nic3 to meet y9u Sean, let me know what you were thinking. I know we were going to try to hit up a movie tomorrow or this", "Nice to meet you, Sean. Let me know what you were thinking. I know we were going to try to hit up a movie tomorrow or this."],
  ["Th3 panel is 0ffline but the d00r is fine.", "The panel is offline, but the door is fine."],
  ["Hpw are you doing", "How are you doing?"],
  ["Thw movie starts at 3pm.", "The movie starts at 3pm."],
  ["Did yoi get the codes?", "Did you get the codes?"],
  ["Nice to meet you Sean.", "Nice to meet you, Sean."],
  ["Good to see you Mike, it was a great time.", "Good to see you, Mike. It was a great time."],
  ["Nice to meet you guys, let me know.", null],
  ["Grab the mp3 and the ps5 at 3pm on the 2nd.", null],
  ["Code abc123 opens the 4x4 gate after covid19 rules.", null],
  // Dec 22 (1.10): commas in lists
  ["I need eggs milk bread and butter", "I need eggs, milk, bread and butter."],
  ["Can you grab the ladder the drill and the tape", "Can you grab the ladder, the drill and the tape?"],
  ["Bring some chips salsa and soda", "Bring some chips, salsa and soda."],
  ["We sold cameras doorbells and locks today.", "We sold cameras, doorbells and locks today."],
  ["I had a burger a shake and fries.", "I had a burger, a shake and fries."],
  ["We need cables, keypads and sensors for the job.", null],
  ["I need door contacts and motion sensors.", null],
  ["I need new tires and brakes.", null],
  ["I need help moving and packing.", null],
  ["Give the dog the bone and the ball.", null],
  ["I have work tomorrow and school.", null],
  ["We have three trucks and two vans.", null],
];
function engineFrom(file) {
  const h = fs.readFileSync(file, "utf8"), i = h.indexOf("/* We Write Right grammar engine");
  if (i < 0) throw new Error("no engine in " + file);
  return h.slice(i, h.indexOf("</script>", i));
}
function run(label, engineSrc, dir) {
  const ctx = vm.createContext({});
  for (const f of ["spellwords.js", "spell.js"]) vm.runInContext(fs.readFileSync(path.join(dir, f), "utf8"), ctx, { filename: f });
  vm.runInContext(engineSrc, ctx, { filename: label });
  let fail = 0;
  for (const [inp, want] of CASES) {
    const got = vm.runInContext(`(function(s){var r=WWR.check(s,{tone:1});return WWR.apply(s,r.edits)})(${JSON.stringify(inp)})`, ctx);
    const exp = want === null ? inp : want;
    if (got !== exp) { fail++; console.log(`FAIL [${label}] ${inp}\n   got  ${got}\n   want ${exp}`); }
  }
  console.log(`${label}: engine ${vm.runInContext("WWR.version", ctx)}, ${CASES.length - fail}/${CASES.length} passed`);
  return fail;
}
const arg = process.argv[2];
let fails = 0;
if (!arg) fails += run("repo", fs.readFileSync(path.join(root, "tools/engine.js"), "utf8"), path.join(root, "spell"));
else for (const f of ["box.html", "kb.html"]) fails += run(f, engineFrom(path.join(arg, f)), arg);
process.exit(fails ? 1 : 0);
