const path = require('path');
const W = require(path.join(__dirname, 'engine.js'));
const cases = [
  // [input, tone, expected]
  ["Testing updated app to seeing if it wikk right in correctly grammar.", 0, "Testing updated app to see if it wikk write it in correct grammar."],
  ["Testing updated app to seeing if will rewrite me sentence to right grammar.", 0, "Testing updated app to see if it will rewrite my sentence to the right grammar."],
  ["I'm looking forward to seeing if it works.", 0, "I'm looking forward to seeing if it works."],
  ["I need to right this wrong.", 0, "I need to right this wrong."],
  ["Please use proper grammar.", 0, "Please use proper grammar."],
  ["Testing whether or not it is working prop as well as punctuation", 0, "Testing whether or not it is working properly as well as punctuation"],
  ["The crew was working prop up the mast.", 0, "The crew was working prop up the mast."],
  ["It writes correctly grammar every time.", 0, "It writes in correct grammar every time."],
  ["Send me money tomorrow.", 0, "Send me money tomorrow."],
  ["I'll be right back.", 0, "I'll be right back."],
  ["Can you right it down for me?", 0, "Can you write it down for me?"],
  ["The tech left early and they never called back.", 1, "The tech left early, and they never called back."],
  ["I fixed the panel however it still beeps.", 1, "I fixed the panel; however, it still beeps."],
  ["In fact we never got it.", 1, "In fact, we never got it."],
  ["It missed a word and as you can tell it kept going.", 1, "It missed a word and, as you can tell, it kept going."],
  ["We travel the world.", 1, "We travel the world."],
  ["Wow that s a long time and I sure she was happy to get it over quickly after that.", 1, "Wow that's a long time and I'm sure she was happy to get it over quickly after that."],
  ["I don t know and we re late", 0, "I don't know and we're late"],
  ["I going to the store", 0, "I'm going to the store"],
  ["Am I going to see you later?", 0, "Am I going to see you later?"],
  ["I sure hope it works.", 0, "I sure hope it works."],
  ["Thanks for you help.", 0, "Thanks for your help."],
  ["he go to work every day.", 0, "He goes to work every day."],
  ["Does he go to work?", 0, "Does he go to work?"],
  ["She lets go of the rope.", 0, "She lets go of the rope."],
  ["lets meet at 3 and than we eat.", 0, "Let's meet at 3 and then we eat."],
  ["your going to love it", 0, "You're going to love it"],
  ["i seen him yesterday and he dont care", 0, "I saw him yesterday and he doesn't care"],
  ["their going to the store", 0, "They're going to the store"],
  ["their is a problem with there car", 0, "There is a problem with their car"],
  ["its a nice day and the dog wagged it's own tail", 0, "It's a nice day and the dog wagged its own tail"],
  ["i should of known better then that", 0, "I should have known better than that"],
  ["we was waiting for alot of people", 0, "We were waiting for a lot of people"],
  ["im sorry i cant make it, ill call you tomorow", 0, "I'm sorry I can't make it, I'll call you tomorrow"],
  ["thats to bad. i love you to", 0, "That's too bad. I love you too"],
  ["i need a apple and an banana", 0, "I need an apple and a banana"],
  ["it is a hour away and a honest mistake", 0, "It is an hour away and an honest mistake"],
  ["the the meeting is on monday", 0, "The meeting is on Monday"],
  ["hey.how are you", 0, "Hey. How are you"],
  ["u r late again, ur boss called. pls call back", 1, "You are late again, your boss called. Please call back."],
  ["ur welcome", 1, "You're welcome"],
  ["idk if i can make it tmrw", 1, "I don't know if I can make it tomorrow."],
  ["yeah im gonna be there, we gotta finish it!!!", 2, "Yes, I'm going to be there, we have to finish it!"],
  ["I definately recieved it", 0, "I definitely received it"],
  ["for all intensive purposes it works", 0, "For all intents and purposes it works"],
  ["he have to go. i been busy", 0, "He has to go. I've been busy"],
  ["we was suppose to go", 0, "We were supposed to go"],
  ["does he have a car", 0, "Does he have a car"],
  ["Check https://example.com/i.html and e.g. stuff", 0, "Check https://example.com/i.html and e.g. stuff"],
  ["I use to live there", 0, "I used to live there"],
  ["what time r u coming", 1, "What time are you coming?"],
  ["I know that that is true", 0, "I know that that is true"],
  ["an FBI agent and a MRI", 0, "An FBI agent and a MRI"],
  ["call me at 5. thanks", 0, "Call me at 5. Thanks"],
  ["ok... see you soon", 0, "OK... see you soon"],
  ["DONT do that", 0, "DON'T do that"],
  ["i.e. this is fine", 0, "I.e. this is fine"],
  ["I'm a university student, a one-time thing, a European trip", 0, "I'm a university student, a one-time thing, a European trip"],
];
let pass = 0, fail = 0;
for (const [inp, tone, exp] of cases) {
  const r = W.check(inp, { tone });
  const out = W.apply(inp, r.edits);
  if (out === exp) pass++; else { fail++; console.log('FAIL', JSON.stringify(inp), '\n  got ', JSON.stringify(out), '\n  want', JSON.stringify(exp)); }
}
// skip test
const t = "your going";
const r = W.check(t, {});
const skip = {}; skip[r.edits[0].id] = true;
console.log('skip ->', JSON.stringify(W.apply(t, r.edits, skip)));
// ignore + custom
const r2 = W.check("call alarm.com about the dmp panel", { custom: [{ from: 'alarm.com', to: 'Alarm.com' }, { from: 'dmp', to: 'DMP' }] });
console.log('custom ->', W.apply("call alarm.com about the dmp panel", r2.edits));
console.log(`${pass} passed, ${fail} failed`);
const extra = [
  ["the kids are over there going crazy", 0, "The kids are over there going crazy"],
  ["Their house is big and there is room", 0, "Their house is big and there is room"],
  ["is there not a better way", 0, "Is there not a better way"],
  ["I'll be there at 5", 0, "I'll be there at 5"],
  ["I got to go", 0, "I got to go"],
  ["Send it to me", 0, "Send it to me"],
  ["I am ill today", 0, "I am ill today"],
  ["my user id is 42", 0, "My user id is 42"],
];
let p2=0; for (const [inp,tone,exp] of extra){const r=W.check(inp,{tone});const o=W.apply(inp,r.edits); if(o===exp)p2++; else console.log('FAIL2',inp,'->',o);} console.log('extra',p2,'/',extra.length);
