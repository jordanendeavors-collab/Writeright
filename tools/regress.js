// Grammar regression check: every slip fixed on Dec 9 (1.0.18-1.0.21), run with the speller loaded like the app.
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
  // must stay as typed
  ["The crew was working prop up the mast.", null],
  ["I sure hope it works.", null],
  ["We travel the world.", null],
  ["Please use proper grammar.", null],
  ["I'm looking forward to seeing if it works.", null],
  ["Dan said the DMP panel is fine.", null],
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
