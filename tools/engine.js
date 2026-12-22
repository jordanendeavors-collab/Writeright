/* We Write Right grammar engine v2.9.0
   On-device, rule based, no network. Runs in the browser and in Node (for tests).
   tone: 0 = Casual (fix real mistakes, keep your slang)
         1 = Clean  (also spell out text-speak, end with punctuation)
         2 = Pro    (also drop gonna/wanna/yeah style words)            */
(function (root) {
  'use strict';

  var AP = "['’]"; // straight or curly apostrophe

  function matchCase(from, to) {
    if (!to) return to;
    var letters = from.replace(/[^A-Za-z]/g, '');
    if (letters.length > 1 && letters === letters.toUpperCase()) return to.toUpperCase();
    if (/^[A-Z]/.test(from)) return to.charAt(0).toUpperCase() + to.slice(1);
    return to;
  }

  // ---------- word lists ----------
  var CONTRACTIONS = {
    dont: "don't", cant: "can't", wont: "won't", didnt: "didn't", doesnt: "doesn't",
    isnt: "isn't", wasnt: "wasn't", werent: "weren't", wernt: "weren't", arent: "aren't",
    havent: "haven't", hasnt: "hasn't", hadnt: "hadn't", shouldnt: "shouldn't",
    couldnt: "couldn't", wouldnt: "wouldn't", mustnt: "mustn't", neednt: "needn't",
    im: "I'm", ive: "I've", youre: "you're", youve: "you've", youll: "you'll", youd: "you'd",
    theyre: "they're", theyve: "they've", theyll: "they'll", theyd: "they'd",
    weve: "we've", hes: "he's", thats: "that's", whats: "what's", wheres: "where's",
    whos: "who's", hows: "how's", theres: "there's", heres: "here's",
    wouldve: "would've", couldve: "could've", shouldve: "should've", mightve: "might've",
    yall: "y'all", dosent: "doesn't", dosnt: "doesn't", didint: "didn't", cuold: "could"
  };

  var SPELLING = {
    acheive: 'achieve', accomodate: 'accommodate', accross: 'across', adress: 'address',
    agressive: 'aggressive', aparent: 'apparent', apparantly: 'apparently', appearence: 'appearance',
    arguement: 'argument', athiest: 'atheist', awfull: 'awful', basicly: 'basically',
    becuase: 'because', becasue: 'because', beacuse: 'because', becuz: 'because', becouse: 'because',
    begining: 'beginning', beleive: 'believe', belive: 'believe', buisness: 'business',
    bussiness: 'business', calender: 'calendar', catagory: 'category', cemetary: 'cemetery',
    cheif: 'chief', collegue: 'colleague', comming: 'coming', commited: 'committed',
    concious: 'conscious', curiousity: 'curiosity', definately: 'definitely', definatly: 'definitely',
    defintely: 'definitely', definitly: 'definitely', definetly: 'definitely', desparate: 'desperate',
    diffrent: 'different', dissapoint: 'disappoint', dissapointed: 'disappointed', dissapear: 'disappear',
    embarass: 'embarrass', embarassing: 'embarrassing', enviroment: 'environment', existance: 'existence',
    experiance: 'experience', familar: 'familiar', finaly: 'finally', foriegn: 'foreign', fourty: 'forty',
    freind: 'friend', freinds: 'friends', frend: 'friend', frends: 'friends', fullfill: 'fulfill',
    gaurd: 'guard', goverment: 'government', grammer: 'grammar', gratefull: 'grateful',
    guarentee: 'guarantee', gaurantee: 'guarantee', happend: 'happened', harrass: 'harass',
    hieght: 'height', heighth: 'height', immediatly: 'immediately', independant: 'independent',
    intresting: 'interesting', intrested: 'interested', interupt: 'interrupt', knowlege: 'knowledge',
    liason: 'liaison', libary: 'library', lisence: 'license', liscense: 'license',
    maintainance: 'maintenance', maintenence: 'maintenance', millenium: 'millennium',
    minature: 'miniature', mischievious: 'mischievous', mispell: 'misspell', neccessary: 'necessary',
    necesary: 'necessary', neccesary: 'necessary', nieghbor: 'neighbor', neigbor: 'neighbor',
    noticable: 'noticeable', occassion: 'occasion', ocasion: 'occasion', occured: 'occurred',
    occurence: 'occurrence', offical: 'official', oppurtunity: 'opportunity', oppertunity: 'opportunity',
    paralel: 'parallel', peice: 'piece', persue: 'pursue', posession: 'possession', potatos: 'potatoes',
    prefered: 'preferred', presance: 'presence', probly: 'probably', probaly: 'probably',
    probally: 'probably', publically: 'publicly', realy: 'really', recieve: 'receive',
    recieved: 'received', reciept: 'receipt', recomend: 'recommend', reccomend: 'recommend',
    reccommend: 'recommend', refered: 'referred', relevent: 'relevant', religous: 'religious',
    remeber: 'remember', resistence: 'resistance', responsability: 'responsibility',
    restaraunt: 'restaurant', resturant: 'restaurant', rythm: 'rhythm', schedual: 'schedule',
    shedule: 'schedule', secratary: 'secretary', seperate: 'separate', seperately: 'separately',
    sargent: 'sergeant', similiar: 'similar', sincerly: 'sincerely', speach: 'speech',
    succesful: 'successful', successfull: 'successful', sucessful: 'successful', suprise: 'surprise',
    supprise: 'surprise', suprised: 'surprised', tatoo: 'tattoo', tendancy: 'tendency',
    threshhold: 'threshold', tomatos: 'tomatoes', tommorow: 'tomorrow', tommorrow: 'tomorrow',
    tomorow: 'tomorrow', tomorrw: 'tomorrow', tounge: 'tongue', truely: 'truly', truley: 'truly',
    twelth: 'twelfth', untill: 'until', usualy: 'usually', vaccum: 'vacuum', vacume: 'vacuum',
    vehical: 'vehicle', wierd: 'weird', whereever: 'wherever', wich: 'which', writting: 'writing',
    yesturday: 'yesterday', yesterady: 'yesterday', thier: 'their', theif: 'thief',
    accidently: 'accidentally', actualy: 'actually', aquire: 'acquire', arround: 'around',
    beautifull: 'beautiful', beatiful: 'beautiful', beutiful: 'beautiful', carefull: 'careful',
    cought: 'caught', decison: 'decision', excercise: 'exercise', exersize: 'exercise',
    explaination: 'explanation', hapen: 'happen', helpfull: 'helpful', hopefuly: 'hopefully',
    lenght: 'length', mabye: 'maybe', maybee: 'maybe', momment: 'moment', ninty: 'ninety',
    oppinion: 'opinion', outragous: 'outrageous', percieve: 'perceive', possable: 'possible',
    questionaire: 'questionnaire', sieze: 'seize', sinse: 'since', stoped: 'stopped',
    strenght: 'strength', thougth: 'thought', togeather: 'together', togather: 'together',
    totaly: 'totally', unfortunatly: 'unfortunately', unfortunetly: 'unfortunately',
    whent: 'went', wating: 'waiting', alright: null, anywho: null, ofcourse: 'of course',
    aswell: 'as well', infact: 'in fact', atleast: 'at least', incase: 'in case',
    eachother: 'each other', alittle: 'a little', noone: 'no one', thankyou: 'thank you',
    everytime: 'every time', alot: 'a lot', irregardless: 'regardless', tonite: null,
    appt: null, convo: null, pleez: null, recieving: 'receiving', comittee: 'committee',
    adn: 'and', teh: 'the', taht: 'that', hte: 'the', becaus: 'because', wnat: 'want',
    jsut: 'just', konw: 'know', knwo: 'know', thnk: 'think', abotu: 'about', yuor: 'your', wen: 'when', wat: 'what', wut: 'what', becuz: 'because', cuz: null, tomorow: 'tomorrow', tommorrow: 'tomorrow', tmrw: null, alright: null, definately: 'definitely', defiantly: null, seperate: 'separate', untill: 'until', wierd: 'weird', recieve: 'receive', beleive: 'believe', truely: 'truly', occured: 'occurred', neccessary: 'necessary', accross: 'across', basicly: 'basically', finaly: 'finally', realy: 'really', togther: 'together', wich: 'which', whith: 'with', whit: null
  };

  var PHRASES = [
    ['for all intensive purposes', 'for all intents and purposes'],
    ['nip it in the butt', 'nip it in the bud'],
    ['case and point', 'case in point'],
    ['one in the same', 'one and the same'],
    ['free reign', 'free rein'],
    ['deep seeded', 'deep-seated'],
    ['escape goat', 'scapegoat'],
    ['wreck havoc', 'wreak havoc'],
    ['peak my interest', 'pique my interest'],
    ['peaked my interest', 'piqued my interest'],
    ['sneak peak', 'sneak peek'],
    ['all of the sudden', 'all of a sudden'],
    ['make due', 'make do'],
    ['baited breath', 'bated breath'],
    ['first come first serve', 'first come, first served'],
    ['tow the line', 'toe the line'],
    ['hunger pains', 'hunger pangs'],
    ['by in large', 'by and large'],
    ['statue of limitations', 'statute of limitations'],
    ['mute point', 'moot point']
  ];

  var POSSESSABLE = 'phone|car|truck|mom|dad|mother|father|house|home|place|number|name|names|friend|friends|wife|husband|kids|kid|son|daughter|job|work|boss|order|account|address|email|stuff|fault|dog|cat|family|parents|brother|sister|money|keys|room|bag|birthday|team|own|turn|food|life|school|teacher|baby';
  var YOURE_NEXT = 'here|going|doing|coming|welcome|right|wrong|late|early|so|very|not|being|gonna|always|never|awesome|amazing|crazy|kidding|joking|sure|done|still|really|too|such|just|probably|getting|having|making|taking|looking|working|telling|saying|talking|trying|leaving|supposed|the|a|an|gonna|lucky|hilarious|funny|sweet|beautiful|right';
  var THEYRE_NEXT = 'going|coming|doing|getting|gonna|trying|leaving|making|having|saying|talking|working|looking|being|really|always|never|still|probably|supposed|not';
  var ITS_NEXT = 'a|an|the|not|been|going|gonna|so|very|too|ok|okay|fine|about|just|really|still|over|time|me|you|him|her|them|cold|hot|late|early|good|bad|great|fun|hard|easy|true|crazy|raining|getting|only|almost|like|all|my|your|our|their|his|important|possible|nice|cool|awesome|done|here|there|on|off|kinda';
  var TOO_NEXT = 'much|many|late|early|soon|hard|fast|long|short|bad|big|small|far|high|low|hot|cold|expensive|busy|tired|young|old|easy|loud|slow|sweet|funny';
  var COMPARATIVES = 'more|less|better|worse|rather|other|bigger|smaller|faster|slower|older|younger|higher|lower|greater|fewer|harder|easier|cheaper|longer|shorter|nicer|smarter|stronger|happier|larger|sooner|further|farther|taller|richer|worse';
  var DAYS = { monday: 'Monday', tuesday: 'Tuesday', wednesday: 'Wednesday', thursday: 'Thursday', friday: 'Friday', saturday: 'Saturday', sunday: 'Sunday', january: 'January', february: 'February', april: 'April', june: 'June', july: 'July', september: 'September', october: 'October', november: 'November', december: 'December', christmas: 'Christmas', thanksgiving: 'Thanksgiving', english: 'English', spanish: 'Spanish', american: 'American', mexican: 'Mexican', facebook: 'Facebook', google: 'Google', instagram: 'Instagram', iphone: 'iPhone', ipad: 'iPad', youtube: 'YouTube', wifi: 'Wi-Fi', tv: 'TV', easter: 'Easter', halloween: 'Halloween', hanukkah: 'Hanukkah', french: 'French', german: 'German', italian: 'Italian', chinese: 'Chinese', japanese: 'Japanese', korean: 'Korean', canadian: 'Canadian', british: 'British', european: 'European', african: 'African', asian: 'Asian', america: 'America', canada: 'Canada', mexico: 'Mexico', arizona: 'Arizona', texas: 'Texas', california: 'California', florida: 'Florida', colorado: 'Colorado', utah: 'Utah', nevada: 'Nevada', idaho: 'Idaho', montana: 'Montana', wyoming: 'Wyoming', phoenix: 'Phoenix', tucson: 'Tucson', amazon: 'Amazon', netflix: 'Netflix', tiktok: 'TikTok', whatsapp: 'WhatsApp', linkedin: 'LinkedIn', gmail: 'Gmail', android: 'Android', samsung: 'Samsung', microsoft: 'Microsoft', alexa: 'Alexa', siri: 'Siri', chatgpt: 'ChatGPT', paypal: 'PayPal', venmo: 'Venmo', walmart: 'Walmart', costco: 'Costco', bluetooth: 'Bluetooth' };

  // Text speak: [pattern word, replacement, minTone]
  var NUMROW = { '1': 'q', '2': 'w', '3': 'e', '4': 'r', '5': 't', '6': 'y', '7': 'u', '8': 'i', '9': 'o', '0': 'p' };
  var KEYNB = {};
  (function () { var rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'], pos = {}; rows.forEach(function (r, y) { for (var x = 0; x < r.length; x++) pos[r[x]] = [x + y * 0.5, y]; });
    Object.keys(pos).forEach(function (a) { KEYNB[a] = Object.keys(pos).filter(function (b) { return b !== a && Math.abs(pos[a][0] - pos[b][0]) <= 1.01 && Math.abs(pos[a][1] - pos[b][1]) <= 1; }).join(''); }); })();
  var SHORT_COMMON = {}; 'the you and how what are for was not but can get got had has her him his its may now our out see she too two use way who why yes yet all any did day let new one say put off own try ask big end few lot top buy pay ago is in it of on or to up us we me my no so an at be by do go he if am as'.split(' ').forEach(function (w) { SHORT_COMMON[w] = 1; });
  var SHORT_TYPO = { ia: 1, tou: 1, ot: 1, rhe: 1, tge: 1, yhe: 1, thw: 1 };
  var SHORT_OK = {}; 'hr hrs pm am ok tv id im ur ya yo uh um oh ah eh hm mm ha lol ip hd sd ad ok ex ya omg btw idk tbh irl brb fyi jr sr mr ms dr st rd th nd vs ie eg etc ft lb lbs oz mi km kg mg ml cm mm qt pt gb mb kb tb hp ac dc pc os io ui ux re cc bc ps pps aka asl kk ty np jk wtf smh rn imo ngl fr nm hbu wbu wyd gm gn gg ez xd pls plz thx tho ima'.split(' ').forEach(function (w) { SHORT_OK[w] = 1; });
  var SHORTHAND = {
    pls: 'please', plz: 'please', plez: 'please', thx: 'thanks', thnx: 'thanks', tnx: 'thanks',
    np: 'no problem', idk: "I don't know", imo: 'in my opinion', btw: 'by the way', rn: 'right now',
    tmrw: 'tomorrow', tmr: 'tomorrow', tmw: 'tomorrow', '2morrow': 'tomorrow', '2day': 'today',
    '2nite': 'tonight', tonite: 'tonight', nite: 'night', b4: 'before', cuz: 'because', bc: 'because',
    bcuz: 'because', ppl: 'people', msg: 'message', bday: 'birthday', omw: 'on my way',
    brb: 'be right back', wat: 'what', wut: 'what', luv: 'love', thru: 'through', tho: 'though',
    prolly: 'probably', abt: 'about', enuf: 'enough', sry: 'sorry', srry: 'sorry', rly: 'really',
    ty: 'thank you', ttyl: 'talk to you later', lmk: 'let me know', jk: 'just kidding',
    nvm: 'never mind', ik: 'I know', ofc: 'of course', def: 'definitely', obv: 'obviously',
    appt: 'appointment', convo: 'conversation', pic: 'picture', pics: 'pictures', min: null,
    asap: 'ASAP', ok: null, smh: null, ur: null, u: null, r: null, k: null, kk: null
  };
  var PRO_WORDS = {
    gonna: 'going to', wanna: 'want to', gotta: 'have to', kinda: 'kind of', sorta: 'sort of',
    lemme: 'let me', gimme: 'give me', dunno: "don't know", yeah: 'yes', yea: 'yes', ya: 'you',
    yep: 'yes', yup: 'yes', nope: 'no', cause: null, anyways: 'anyway', shoulda: 'should have',
    coulda: 'could have', woulda: 'would have', hafta: 'have to', outta: 'out of', alotta: 'a lot of',
    tryna: 'trying to', finna: 'about to', aint: null, kids: null, guys: null, stuff: null
  };

  // ---------- rules ----------
  // Each rule: re (global), to (string or fn(match, groups...) -> string|null), cat, title, why, tone (min)
  var R = [];
  /* Speed (2.8.1): a rule that opens with a long look back over the sentence, like (?<=when ... )\s+(?=I),
     used to run that look back at every space in the text, so a long run-on message got slow to check.
     quick() adds a look ahead for the rest of the rule in front of it: the cheap test runs first and the
     look back only runs where the rest already fits. Same matches, same groups, far less work. */
  function quick(re) {
    var src = re.source;
    if (src.indexOf('(?<=') !== 0) return re;
    var i = 4, depth = 1, inCls = false;
    for (; i < src.length && depth; i++) {
      var c = src[i];
      if (c === '\\') { i++; continue; }
      if (inCls) { if (c === ']') inCls = false; continue; }
      if (c === '[') inCls = true; else if (c === '(') depth++; else if (c === ')') depth--;
    }
    if (depth) return re;
    var look = src.slice(0, i), rest = src.slice(i);
    if (!rest || !/[*+{]/.test(look) || /\\[1-9]|\\k</.test(rest)) return re;
    var copy = '', cls = false;   // the rest again, with its groups made non-capturing so group numbers stay the same
    for (var j = 0; j < rest.length; j++) {
      var d = rest[j];
      if (d === '\\') { copy += d + (rest[j + 1] || ''); j++; continue; }
      if (cls) { if (d === ']') cls = false; copy += d; continue; }
      if (d === '[') { cls = true; copy += d; continue; }
      if (d === '(' && rest[j + 1] !== '?') { copy += '(?:'; continue; }
      if (d === '(' && rest[j + 1] === '?' && rest[j + 2] === '<' && rest[j + 3] !== '=' && rest[j + 3] !== '!') {
        var e = rest.indexOf('>', j); if (e < 0) return re; copy += '(?:'; j = e; continue;
      }
      copy += d;
    }
    try { return new RegExp('(?=' + copy + ')' + look + rest, re.flags); } catch (err) { return re; }
  }
  function rule(tone, cat, re, to, title, why) { R.push({ tone: tone, cat: cat, re: quick(re), to: to, title: title, why: why }); }
  function ruleFirst(tone, cat, re, to, title, why) { R.unshift({ tone: tone, cat: cat, re: quick(re), to: to, title: title, why: why }); } // wins over the plain contraction fix
  function wordRe(word, flags) { return new RegExp('(?<![\\w\'’])' + word + '(?![\\w\'’])', flags || 'gi'); }

  // Phrases first (highest priority)
  PHRASES.forEach(function (p) {
    rule(0, 'phrase', new RegExp('\\b' + p[0].replace(/ /g, '\\s+') + '\\b', 'gi'), p[1], 'Common phrase mix-up', 'The saying is "' + p[1] + '."');
  });

  // Verb agreement
  rule(0, 'grammar', /(?<=\b(?:he|she|it|He|She|It)\s+)(?:don't|dont|don’t)\b/g, function (m) { return /’/.test(m) ? 'doesn’t' : "doesn't"; }, 'Doesn\'t vs. don\'t', 'With he, she or it, use "doesn\'t."');
  rule(0, 'grammar', /(?<=\b(?:they|we|you|They|We|You)\s+)was\b/g, 'were', 'Were vs. was', 'With they, we or you, use "were."');
  rule(0, 'grammar', /(?<=\b(?:they|we|They|We)\s+)is\b/g, 'are', 'Are vs. is', 'With they or we, use "are."');
  rule(0, 'grammar', /(?<!\b(?:does|did|doesn't|didn't|will|would|can|could|should|might|may|must|let|make|made|help|helps|to|why|how|Does|Did|Will|Would|Can|Could|Should|Why|How)\s+(?:he|she|it)\s+)(?<=\b(?:he|she|it|He|She|It)\s+)have(?=\s+(?:to|a|an|the|no|any|some|been|it|that|this|my|your|his|her|their)\b)/g, 'has', 'Has vs. have', 'With he, she or it, use "has."');
  rule(0, 'grammar', /(?<=(?<![\w'’])(?:I|i|we|they|you|he|she|We|They|You|He|She)\s+)seen\b/g, 'saw', 'Saw vs. seen', '"Seen" needs a helper like "have." Otherwise use "saw."');
  rule(0, 'grammar', /(?<=(?<![\w'’])(?:I|i|we|they|you|he|she|We|They|You|He|She)\s+)done(?=\s+(?:it|that|this|the|my|your|his|her|our|their)\b)/g, 'did', 'Did vs. done', '"Done" needs a helper like "have." Otherwise use "did."');
  rule(0, 'grammar', /(?<![\w'’])(I|i|we|you|they|We|You|They)(?=\s+been\b)/g, function (m) { return (m === 'i' ? 'I' : m) + "'ve"; }, "I've been", 'Use "have been": "I\'ve been."');
  rule(0, 'grammar', /(?<=\b(?:am|is|are|was|were|be|been|I'm|you're|he's|she's|we're|they're|it's|im|youre|were)\s+)suppose(?=\s+to\b)/gi, 'supposed', 'Supposed to', 'It\'s "supposed to," with a d.');
  rule(0, 'grammar', /(?<=(?<![\w'’])(?:I|i|we|you|they|he|she|it|We|You|They|He|She|It)\s+)use(?=\s+to\b)/g, 'used', 'Used to', 'For the past, it\'s "used to," with a d.');
  rule(0, 'grammar', /(?<=(?<![\w'’])(?:I|i|we|you|they|he|she|already|just)\s+)payed\b/g, 'paid', 'Paid', 'The past of "pay" is "paid."');
  rule(0, 'grammar', /(?<![\w'’])could\s+care\s+less\b/gi, "couldn't care less", "Couldn't care less", 'If you care zero, you "couldn\'t care less."');

  // Contractions missing the apostrophe
  rule(0, 'apostrophe', new RegExp('(?<![\\w\'’])(' + Object.keys(CONTRACTIONS).join('|') + ')(?![\\w\'’])', 'gi'),
    function (m) { return CONTRACTIONS[m.toLowerCase()]; }, 'Missing apostrophe', 'Shortened words need an apostrophe where letters were dropped.');
  rule(0, 'apostrophe', /(?<![\w'’])ill(?=\s+(?:be|go|do|get|see|call|text|send|let|have|take|make|try|need|bring|pick|meet|check|tell|talk|come|leave|wait|look|ask|stop|grab|drop|run|head|swing|figure|probably|just|never|always)\b)/gi,
    "I'll", 'Missing apostrophe', '"I\'ll" means "I will." "Ill" means sick.');
  rule(0, 'apostrophe', /(?<![\w'’])id(?=\s+(?:like|love|rather|be|have|say|need|want|go|do|never|probably|think)\b)/g,
    "I'd", 'Missing apostrophe', '"I\'d" means "I would" or "I had."');

  // Lowercase i
  rule(0, 'capital', /(?<![\w.'’@#/-])i(?=['’](?:m|ll|ve|d)\b)/g, 'I', 'Capitalize "I"', '"I" is always a capital letter.');
  rule(0, 'capital', /(?<![\w.'’@#/-])i(?![\w'’@.-]|\.\w)/g, 'I', 'Capitalize "I"', '"I" is always a capital letter.');

  // your / you're
  rule(0, 'word', new RegExp('(?<![\\w\'’])your(?=\\s+(?:' + YOURE_NEXT + ')\\b)', 'gi'), "you're", "You're vs. your", '"You\'re" means "you are." "Your" means it belongs to you.');
  rule(0, 'word', new RegExp('(?<![\\w\'’])you' + AP + 're(?=\\s+(?:' + POSSESSABLE + ')\\b)', 'gi'), 'your', "Your vs. you're", '"Your" shows it belongs to you. "You\'re" means "you are."');

  // their / there / they're
  rule(0, 'word', /(?<![\w'’])their(?=\s+(?:is|are|was|were|isn't|aren't|wasn't|weren't|isnt|arent|wasnt|werent)\b)/gi, 'there', 'There vs. their', 'Use "there" for "there is" or "there are." "Their" means it belongs to them.');
  rule(0, 'word', new RegExp('(?<![\\w\'’])(?<!\\b(?:over|out|in|up|down|from|go|get|got|been|right|back|sitting|standing|stay|stayed|live|lives|lived|went|is|are|was|were|be|stuck|and)\\s+)(?:there|their)(?=\\s+(?:' + THEYRE_NEXT + ')\\b)', 'gi'), "they're", "They're vs. there", '"They\'re" means "they are."');
  rule(0, 'word', new RegExp('(?<![\\w\'’])(?:there|they' + AP + 're)(?=\\s+(?:' + POSSESSABLE + ')\\b)', 'gi'), 'their', "Their vs. there", '"Their" shows it belongs to them.');

  // its / it's
  rule(0, 'word', new RegExp('(?<![\\w\'’])its(?=\\s+(?:' + ITS_NEXT + ')\\b)', 'gi'), "it's", "It's vs. its", '"It\'s" means "it is" or "it has."');
  rule(0, 'word', new RegExp('(?<![\\w\'’])it' + AP + 's(?=\\s+own\\b)', 'gi'), 'its', "Its vs. it's", '"Its own" has no apostrophe. "It\'s" only means "it is."');
  rule(0, 'word', new RegExp('(?<![\\w\'’])it' + AP + 's\\s+self\\b', 'gi'), 'itself', 'One word', '"Itself" is one word.');

  // to / too
  rule(0, 'word', new RegExp('(?<![\\w\'’])to(?=\\s+(?:' + TOO_NEXT + ')(?:\\s*[.!?,]|\\s*$|\\s+(?:for|to|and|but|so|now|today|tonight)\\b))', 'gi'), 'too', 'Too vs. to', '"Too" means "also" or "more than enough."');
  rule(0, 'word', /(?<=\b(?:me|you|us|him|her|them|it|this|that)\s+)to(?=\s*(?:[.!?,]|$))/gi, 'too', 'Too vs. to', '"Too" at the end means "also."');
  rule(0, 'word', /(?<=\b(?:love|miss)\s+you\s+)to(?=\s+[a-z])/gi, 'too', 'Too vs. to', '"Too" means "also."');

  // then / than
  rule(0, 'word', new RegExp('(?<=\\b(?:' + COMPARATIVES + ')\\s+)then\\b', 'gi'), 'than', 'Than vs. then', 'Use "than" to compare. "Then" is about time.');

  // of -> have
  rule(0, 'grammar', /(?<=\b(?:should|could|would|must|might|may|shouldn't|couldn't|wouldn't)\s+)of\b/gi, 'have', 'Should HAVE, not of', 'It sounds like "of," but it\'s "have."');

  // a / an
  rule(0, 'grammar', /(?<![\w'’])(a|an|A|An)(?=\s+([A-Za-z][\w'’-]*))/g, function (m, art, next) {
    var w = next.toLowerCase();
    if (next.length > 1 && next === next.toUpperCase()) return null; // acronyms: leave
    var vowelSound = /^[aeiou]/.test(w) && !/^(uni|use|usu|uti|ure|uro|eu|ewe|one|once|ubi|uk|u\b|uber|ur\b|unanim)/.test(w);
    if (/^(hour|honest|honor|honour|heir|herb)/.test(w)) vowelSound = true;
    var want = vowelSound ? 'an' : 'a';
    if (art.toLowerCase() === want) return null;
    return /^A/.test(art) ? want.charAt(0).toUpperCase() + want.slice(1) : want;
  }, 'A vs. an', 'Use "an" before a vowel sound and "a" before a consonant sound.');


  // Talk-to-text and sound-alike slips (words that are real, but wrong here)
  var SUBJ = '(?:it|that|this|what|there|here|he|she|who|where|how|which|everything|nothing|something|everyone|everybody|nobody|traffic|dinner|lunch|it\\s+just|that\\s+just)';
  var AFTER_IS = '(?:the|a|an|not|going|gonna|so|very|too|it|this|that|my|your|his|her|our|their|here|there|on|in|at|ok|okay|fine|good|great|bad|done|ready|still|just|really|almost|about|over|open|closed|late|early|coming|running|getting|working|out|up|off|down|back|home|all|now|you|he|she|why|what|how|when|where)';
  rule(0, 'dictation', new RegExp('(?<![\\w\'’])(?:ISIS|Isis|isis)(?=\\s+' + AFTER_IS + '\\b)|(?<=\\b' + SUBJ + '\\s+)(?:ISIS|Isis|isis)\\b', 'gi'), function () {
    var a = arguments, idx = a[a.length - 2], str = a[a.length - 1];
    var start = !str.slice(0, idx).trim() || /[.!?]\s*$/.test(str.slice(0, idx));
    return start ? 'Is' : 'is';
  }, 'Talk-to-text slip', 'Voice typing heard "is" as "ISIS."');
  rule(0, 'word', /(?<=(?:^|[.!?]\s+))were(?=\s+(?:are|is|r|did|do|does|was|were|you|u|should|can|could|would|will)\b)/gi, function (m) { return /^W/.test(m) ? 'Where' : 'where'; }, 'Where vs. were', '"Where" asks about a place. "Were" is the past of "are."');
  rule(0, 'word', /(?<=(?<![\w'’])(?:we|they|you|We|They|You)\s+)where(?=\s+(?:going|gonna|coming|at|in|on|there|here|not|so|just|all|both|out|home|told|supposed|talking|trying|looking|waiting|getting|doing)\b)/g, 'were', 'Were vs. where', '"Were" is the past of "are." "Where" asks about a place.');
  rule(0, 'word', /(?<=(?<![\w'’])(?:I|i|you|we|they|don't|didn't|dont|didnt|to|you'd|ya|wanna|gotta|me)\s+)no(?=\s+(?:that|what|how|if|why|when|where|who|it|him|her|them|the|about|anyone|anybody|someone|somebody|my|your|his|their|this|yet)\b)/g, 'know', 'Know vs. no', '"Know" means to be aware. "No" is the opposite of yes.');
  rule(0, 'word', /(?<=(?<![\w'’])(?:to|can|cant|can't|could|couldn't|couldnt|did|didn't|didnt|will|i|I|you|we|they|wanna|gonna|cannot)\s+)here(?=\s+(?:you|me|him|her|them|that|it|from|about|back|anything|something|what|the|us)\b)/g, 'hear', 'Hear vs. here', '"Hear" is with your ears. "Here" is a place.');
  rule(0, 'word', /(?<=(?<![\w'’])(?:to|gonna|wanna|will|can|should|could|go|let's|lets|i'll|I'll|ill)\s+)by(?=\s+(?:a|an|some|it|this|that|these|those|me|you|him|her|them|us|more|new|one|two|tickets|food|groceries|gas|lunch|dinner|coffee|stuff|parts)\b)/g, 'buy', 'Buy vs. by', '"Buy" means to pay for something.');
  rule(0, 'word', /(?<=(?<![\w'’])(?:to|will|won't|wont|don't|dont|didn't|didnt|gonna|might|could|not|never|can't|cant)\s+)loose(?=\s+(?:my|your|his|her|it|the|weight|track|money|time|this|that|them|him|me|us|our|their|a|an|hope|sleep|focus|interest)\b)/gi, 'lose', 'Lose vs. loose', '"Lose" means to misplace or not win. "Loose" means not tight.');
  rule(0, 'word', /(?<![\w'’])whose(?=\s+(?:going|coming|gonna|ready|there|here|calling|that|this|on|in|up|next|driving|bringing|working|in\s+charge)\b)/gi, function (m) { return /^W/.test(m) ? "Who's" : "who's"; }, "Who's vs. whose", '"Who\'s" means "who is."');
  rule(0, 'word', /(?<![\w'’])our(?=\s+(?:you|we|they|u)\b)/gi, function (m) { return /^O/.test(m) ? 'Are' : 'are'; }, 'Are vs. our', '"Are" is the verb. "Our" means it belongs to us.');
  rule(0, 'word', /(?<=(?<![\w'’])(?:me|you|us|them|him|her)\s+)two(?=\s*(?:[.!?,]|$))/gi, 'too', 'Too vs. two', '"Too" means "also."');
  rule(0, 'word', /(?<![\w'’])(?<!\b(?:thanks|thank|due|according|close|next|similar|compared|go|went|talk|talked|spoke|speak|listen|listened|send|sent|give|gave|belong|belongs|refer|refers|apply|applies|mean|means|matter|matters|happen|happened|happens|tell|told|show|showed|known|open|available|welcome|introduce|introduced|sell|sold|reach|reached|explain|explained|related|relevant|important|useful|addressed|attention|access|exposure)\s+)(?<!\b[A-Za-z]+(?:ing|ed)\s+)to(?=\s+(?:much|many)\b)/gi, function (m) { return /^T/.test(m) ? 'Too' : 'too'; }, 'Too vs. to', '"Too much" and "too many" use "too."');
  rule(0, 'word', /(?<=(?<![\w'’])(?:to|gonna|wanna|will|can|please|i'll|I'll|ill|could|should|gotta)\s+)right(?=\s+(?:a|an|it|this|that|me|you|him|her|them|up|back|down)\b)(?!\s+(?:back|down|up)\s+(?:here|there|now)\b)(?!\s+(?:a|the|this|that|these|those|all)\s+wrongs?\b)(?!\s+(?:it|this|that)\s+(?:now|away)\b)/g, 'write', 'Write vs. right', '"Write" is putting words down. "Right" means correct or a direction.');
  rule(0, 'word', /(?<=(?<![\w'’])(?:be|been|get|got|go|going|over|out|up|stay|stayed|right|in|from)\s+)their(?=\s*(?:[.!?,]|$)|\s+(?:at|in|by|soon|around|tomorrow|today|tonight|now|early|late|for|before|after|on|until|till|first|yet|already|by|with)\b)/gi, function (m) { return /^T/.test(m) ? 'There' : 'there'; }, 'There vs. their', '"There" is a place. "Their" means it belongs to them.');
  rule(0, 'word', /(?<=(?:^|[.!?,;]\s*))were(?=\s+(?:all|going|gonna|good|ready|done|here|almost|still|just|heading|running|on\s+(?:it|our|the|my|our)|out\s+of|not\s+(?:going|gonna|sure|ready|done))\b)(?![^.!?\n]*\?)/gi, function (m) { return /^W/.test(m) ? "We're" : "we're"; }, "We're vs. were", '"We\'re" means "we are."');
  rule(0, 'phrase', /(?<![\w'’])weather\s+or\s+not\b/gi, function (m) { return m.replace(/eather/i, function (x) { return x[0] === 'E' ? 'Hether' : 'hether'; }); }, 'Whether vs. weather', '"Whether" is for choices. "Weather" is rain and sun.');

  // Repeated word ("the the")
  rule(0, 'grammar', /(?<![\w'’])([A-Za-z]+)(\s+)\1(?![\w'’])/gi, function (m, w) {
    if (/^(that|had|is|do|bye|ha|no|very|so|really|go|yes|now|hey|well)$/i.test(w)) return null;
    return w;
  }, 'Repeated word', 'The same word shows up twice in a row.');


  // ---------- 2.3: grammar, capitals and commas ----------
  // "is not catch" -> "does not catch" (a plain verb after is/are/was not)
  var BASE = 'catch|know|want|need|care|work|understand|remember|think|believe|see|hear|get|make|take|give|go|come|matter|happen|seem|agree|have|load|send|let|recognize|detect|exist|belong|sync|respond|connect|pick|fix|catch|notice|pay|accept|allow|support|count|include|apply|stay|reply|ring|beep|arm|disarm|trigger|report|record|play|print|scan|unlock|lock|install|download|upload|open';
  var BASE_SET = {}; BASE.split('|').forEach(function (w) { BASE_SET[w] = 1; });
  rule(0, 'grammar', new RegExp("(?<![\\w'’])(is|are|am|was|were)(\\s+not\\s+)(?=(?:" + BASE + ")\\b(?![\\w'’]))", 'gi'), function (m, be, mid) {
    var a = arguments, str = a[a.length - 1], after = str.slice(a[a.length - 2] + m.length);
    if (/^work\b/i.test(after) && !/^work\s+(?:on|with|right|anymore|any\s+more|for|in|at|again|well|properly|now|out|together)\b/i.test(after)) return null; // "this is not work" can be right
    var b = be.toLowerCase(), to = b === 'is' ? 'does' : (b === 'was' || b === 'were') ? 'did' : 'do';
    return matchCase(be, to) + mid;
  }, 'Does not, not is not', 'Before a plain action word, use "does not" or "do not."');
  ruleFirst(0, 'grammar', new RegExp("(?<![\\w'’])(isn['’]t|aren['’]t|wasn['’]t|weren['’]t|isnt|arent|wasnt|werent)(?=\\s+(?:" + BASE + ")\\b(?![\\w'’]))", 'gi'), function (m) {
    var b = m.toLowerCase().replace(/['’]/, ''), ap = /’/.test(m) ? '’' : "'";
    return matchCase(m, (b === 'isnt' ? 'doesn' : (b === 'wasnt' || b === 'werent') ? 'didn' : 'don') + ap + 't');
  }, "Doesn't, not isn't", 'Before a plain action word, use "doesn\'t" or "don\'t."');
  // "doesn't works" / "didn't went" -> plain verb
  var PAST = { went: 'go', came: 'come', saw: 'see', knew: 'know', got: 'get', made: 'make', took: 'take', gave: 'give', said: 'say', told: 'tell', thought: 'think', heard: 'hear', found: 'find', left: 'leave', brought: 'bring', bought: 'buy', caught: 'catch', sent: 'send', ate: 'eat', ran: 'run', wrote: 'write', had: 'have', understood: 'understand', paid: 'pay', did: 'do', felt: 'feel', kept: 'keep', meant: 'mean' };
  var MORE_BASE = 'like|look|feel|help|call|text|answer|check|start|stop|save|show|turn|charge|update|read|open|sound|fit|mean|say|tell|find|leave|bring|buy|eat|run|write|keep|do|go|try|use|live|love|hate|move|change|ask|wait|reach|plan|mind';
  MORE_BASE.split('|').forEach(function (w) { BASE_SET[w] = 1; });
  function plainVerb(w) {
    var l = w.toLowerCase();
    if (PAST[l]) return PAST[l];
    if (l === 'has') return 'have';
    if (l === 'goes') return 'go';
    if (l === 'does') return 'do';
    var tries = [];
    if (/ies$/.test(l)) tries.push(l.slice(0, -3) + 'y');
    if (/ied$/.test(l)) tries.push(l.slice(0, -3) + 'y');
    if (/es$/.test(l)) tries.push(l.slice(0, -2));
    if (/s$/.test(l)) tries.push(l.slice(0, -1));
    if (/ed$/.test(l)) { tries.push(l.slice(0, -2)); tries.push(l.slice(0, -1)); if (/([a-z])\1ed$/.test(l)) tries.push(l.slice(0, -3)); }
    for (var i = 0; i < tries.length; i++) if (BASE_SET[tries[i]]) return tries[i];
    return null;
  }
  rule(0, 'grammar', /(?<=(?<![\w'’])(?:doesn['’]t|don['’]t|didn['’]t|doesnt|dont|didnt|does\s+not|did\s+not|do\s+not|can['’]t|cant|can\s+not|cannot|won['’]t|wont|will\s+not)\s+)([a-z]+)(?![\w'’])/gi, function (m) {
    var v = plainVerb(m);
    return v && v !== m.toLowerCase() ? v : null;
  }, 'Plain verb after "don\'t"', 'After "don\'t," "didn\'t" or "can\'t," use the plain word: "didn\'t go," not "didn\'t went."');
  // "grammatically error" -> "grammatical error"
  rule(0, 'grammar', /(?<![\w'’])([A-Za-z]{3,}ic)ally(?=\s+(?:error|errors|mistake|mistakes|issue|issues|problem|problems|question|questions|term|terms|skill|skills|knowledge|rule|rules|fact|facts|reason|reasons|point|points|detail|details|change|changes|thing|things)\b)/g, function (m, stem) { return stem + 'al'; }, 'Describing word', 'Before a thing like "error," use "grammatical," not "grammatically."');
  // "a few error" -> "a few errors"
  rule(0, 'grammar', /(?<=(?<![\w'’])(?:a\s+few|few|several|many|both|these|those|two|three|four|five|six|seven|eight|nine|ten|multiple|couple\s+of)\s+)(error|mistake|word|comma|letter|day|week|month|year|hour|minute|thing|problem|issue|text|message|email|call|car|truck|job|camera|panel|sensor|customer|dealer|app|phone|file|page|spot|place|ticket|account|site|zone|door|window|tech|time)(?=\s*(?:[.!?,;:]|$)|\s+(?:and|or|but|in|on|at|for|to|from|with|like|that|which|ago|left|later|before|after|i|we|you|they|he|she|it|is|are|was|were|have|had|now|today|yet|here|there|so|too|in|already|this|last|each)\b)/gi, function (m) { return m + 's'; }, 'More than one', 'After "a few," "two" or "these," use the plural: "errors."');

  // Stray capital letters in the middle of a sentence ("went to The store")
  var MID_LOWER = 'the|a|an|and|or|but|so|to|of|in|on|at|for|with|from|is|are|was|were|it|this|that|my|your|our|their|his|her|we|they|you|he|she|me|him|them|us|not|be|have|has|had|do|does|did|can|would|should|could|just|very|really|all|some|any|every|each|up|down|out|off|over|if|when|where|what|why|how|who|which|then|than|there|here|now|today|tomorrow|tonight|get|got|go|going|come|make|need|want|like|know|see|call|text|send|letter|letters|capital|comma|commas|word|words|error|errors|spot|time|day|thing|things|work|job|home|store|phone|car|house|people|someone|something|anything|everything|nothing|always|never|still|too|also|again|because|about|after|before|into|only|other|more|most|much|many|good|great|new|old|big|small|little|right|left|way|back|well|even|first|last|next|please|thanks|thank|yesterday|bought|went|said|told|took|made|sent|left|came|saw|found|gave|called|asked|tried|used|wanted|needed|looked|worked|picked|fixed|checked';
  rule(0, 'capital', new RegExp("(?<=(?<![\\w'’])[a-z][a-z'’]*\\s+)(" + MID_LOWER.split('|').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join('|') + ")(?=\\s+[a-z])(?![\\w'’])", 'g'),
    function (m) { return m.toLowerCase(); }, 'No capital here', 'Only names and the start of a sentence get a capital letter.');
  // "capitol letter" -> "capital letter" (the Capitol is a building)
  rule(0, 'word', /(?<![\w'’])capitol(?=\s+(?:letter|letters|city|cities|gains?|one|punishment|investment|expenses?|budget|improvements?)\b)/gi, 'capital', 'Capital vs. capitol', '"Capitol" is the building. Everything else is "capital."');

  // Commas: replace the space with ", " so the words around it stay untouched
  var INTRO = 'however|actually|honestly|unfortunately|luckily|basically|meanwhile|otherwise|therefore|besides|finally|hopefully|lastly|overall|seriously|fortunately|obviously|apparently|sadly|personally|instead|also|plus|anyway|anyways|first|second|third|next|then|again|still|yet|so';
  var SUBJ_START = "(?:i|i'm|im|i'll|i've|i'd|we|we're|you|you're|they|they're|he|he's|she|she's|it|it's|its|that's|thats|there's|theres|the|a|an|this|that|there|my|your|our|their|his|her|nothing|everything|someone|everyone|nobody|no|if|when|let's|lets)";
  rule(0, 'comma', new RegExp("(?<=(?:^|[.!?]\\s+)(?:however|actually|honestly|unfortunately|luckily|basically|meanwhile|otherwise|therefore|besides|finally|hopefully|lastly|overall|seriously|fortunately|obviously|apparently|sadly|personally|instead))\\s+(?=" + SUBJ_START + "\\b(?![\\w'’]))", 'gi'), ', ', 'Comma after the opener', 'A word like "however" or "honestly" at the start gets a comma after it.');
  rule(1, 'comma', new RegExp("(?<=(?:^|[.!?]\\s+)(?:also|plus|anyway|anyways))\\s+(?=" + SUBJ_START + "\\b(?![\\w'’]))", 'gi'), ', ', 'Comma after the opener', 'A word like "anyway" at the start gets a comma after it.');
  rule(0, 'comma', /(?<=(?:^|[.!?]\s+)(?:yes|no|yeah|yep|nope|well|oh|ok|okay|sure|hey|hi|hello|sorry))\s+(?=(?:i|i'm|im|i'll|ill|i've|ive|we|you|they|he|she|it|it's|that's|thats|we're|you're|they're|let's|lets|thanks|thank|sounds|please)\b(?![\w'’]))/gi, ', ', 'Comma after yes or no', 'Put a comma after "yes," "no," "well" or "hey" when a sentence follows.');
  rule(0, 'comma', /(?<=(?:^|[.!?]\s+)(?:[Tt]hanks|[Tt]hank\s+you|[Hh]ey|[Hh]i|[Hh]ello|[Gg]ood\s+morning|[Gg]ood\s+night))\s+(?=[A-Z][a-z]+(?:\s*[.!?,]|\s*$))/g, function () {
    var a = arguments, m = a[0], idx = a[a.length - 2], str = a[a.length - 1];
    if (/^\s*,/.test(str.slice(idx + m.length).replace(/^[A-Z][a-z]+/, '')) && !/thank/i.test(str.slice(Math.max(0, idx - 9), idx))) return null; // "Hi Wayne," is already right
    return ', ';
  }, 'Comma before a name', 'Put a comma before the name of the person you are talking to.');
  rule(1, 'comma', /(?<=(?:^|[.!?]\s+)[^.!?,;\n]*?[A-Za-z'’]+\s+[A-Za-z'’]+\s+(?!all\b|nothing\b|anything\b|not\b)[A-Za-z'’]+)\s+(?=(?:but|so)\s+(?:i|i'm|im|i'll|we|we're|you|you're|they|they're|he|he's|she|she's|it|it's|there|there's)\b(?![\w'’]))/gi, ', ', 'Comma before "but" or "so"', 'When "but" or "so" starts a new thought, put a comma before it.');
  var WEEKDAY = 'monday|tuesday|wednesday|thursday|friday|saturday|sunday', MONTH = 'january|february|march|april|may|june|july|august|september|october|november|december';
  // more openers that take a comma (Clean and Pro)
  rule(1, 'comma', new RegExp("(?<=(?:^|[.!?]\\s+)(?:in\\s+fact|for\\s+example|for\\s+instance|on\\s+the\\s+other\\s+hand|as\\s+a\\s+result|after\\s+all(?!\\s+(?:that|this|those|these|the|my|your|our|his|her|their)(?![\\w'’]))|by\\s+the\\s+way|btw|of\\s+course|additionally|thankfully|ultimately|as\\s+always|either\\s+way|that\\s+said|in\\s+short|as\\s+(?:you|we)\\s+(?:know|can\\s+see|can\\s+tell|may\\s+know|discussed)|as\\s+i\\s+(?:said|mentioned)|as\\s+(?:discussed|mentioned|requested|promised)))\\s+(?=" + SUBJ_START + "\\b(?![\\w'’]))", 'gi'), ', ', 'Comma after the opener', 'A lead-in like "in fact" or "by the way" gets a comma after it.');
  // "however" in the middle joins two sentences: semicolon before, comma after
  rule(1, 'comma', new RegExp("(?<=[A-Za-z'’])\\s+however\\s+(?=" + SUBJ_START + "\\b(?![\\w'’]))", 'gi'), function (m) { return /^\s+H/.test(m) ? '; However, ' : '; however, '; }, 'However in the middle', 'When "however" joins two full thoughts, put a semicolon before it and a comma after.');
  // "as you can tell" and friends tucked in the middle get a comma on each side
  rule(1, 'comma', new RegExp("(?<![,;(]|\\bas\\s+[\\w'’]+|\\bas\\s+[\\w'’]+\\s+[\\w'’]+)\\s+(as\\s+(?:you|we|i|I)\\s+(?:can\\s+tell|can\\s+see|could\\s+tell|could\\s+see|know|may\\s+know|might\\s+know|already\\s+know|mentioned|said|asked|requested|discussed|noticed|saw))\\s+(?=" + SUBJ_START + "\\b(?![\\w'’]))", 'g'), function (m, g) { return ', ' + g.replace(/\bi\b/, 'I') + ', '; }, 'Commas around the aside', 'A side note like "as you can tell" gets a comma before and after it.');
  // "and" joining two full thoughts: comma before it
  rule(1, 'comma', /(?<=(?:^|[.!?]\s+)[^.!?,;\n]*?[A-Za-z'’]+\s+[A-Za-z'’]+\s+[A-Za-z'’]+\s+(?!between\b|with\b|and\b|or\b|both\b|me\b|you\b|him\b|her\b|us\b|them\b)[A-Za-z'’]+)\s+(?=and\s+(?:i'm|i'll|i've|we|we're|they|they're|he|he's|she|she's|it|it's|there's|that's)\s+[a-z'’]+\b)/gi, ', ', 'Comma before "and"', 'When "and" starts a new full thought, put a comma before it.');
  rule(0, 'comma', new RegExp('(?<=\\b(?:' + WEEKDAY + '))\\s+(?=(?:' + MONTH + ')\\s+\\d)', 'gi'), ', ', 'Comma in a date', 'Put a comma between the day of the week and the date.');
  rule(0, 'comma', new RegExp('(?<=\\b(?:' + MONTH + ')\\s+\\d{1,2}(?:st|nd|rd|th)?)\\s+(?=(?:19|20)\\d{2}\\b)', 'gi'), ', ', 'Comma in a date', 'Put a comma between the day and the year.');
  rule(0, 'comma', /(?<=(?<![\w'’])[A-Z][a-z]{2,})\s+(?=(?:AZ|CA|TX|NV|UT|CO|NM|FL|NY|WA|ID|MT|WY|NJ|GA|NC|SC|VA|IL|MI|MN|WI|MO|TN|KY|AL|MS|LA|AR|IA|KS|NE|SD|ND|AK|DC|PA|MA|CT|RI|NH|VT|MD|DE|WV|IN|OR)(?:\s+\d{5}\b|\s*[.!?,;]|\s*$))/g, function () {
    var a = arguments, idx = a[a.length - 2], str = a[a.length - 1];
    var city = (str.slice(0, idx).match(/[A-Z][a-z]+$/) || [''])[0];
    if (/^(?:Lives|Live|Living|Born|Moved|Move|Moving|Work|Works|Working|Back|Down|Up|Out|Over)$/.test(city)) return null;
    var st = str.slice(idx).trim().slice(0, 2);
    if ((st === 'IN' || st === 'OR') && !/^\s+(?:IN|OR)(?:\s+\d{5}|\s*$)/.test(str.slice(idx))) return null;
    return ', ';
  }, 'Comma between city and state', 'Put a comma between the city and the state.');

  // ---------- 2.6: more punctuation and commas ----------
  var NOT_NAME = 'I|How|What|When|Where|Why|Who|Which|Can|Could|Would|Will|Are|Is|Am|Do|Did|Does|Have|Has|Just|Hope|Thanks|Thank|So|Good|We|You|Please|Quick|Long|The|My|Our|It|This|That|Happy|Merry|Let|Hey|Hi|Hello|Yes|No|Ok|Okay|Sorry|Also|Again|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|May|June|July|August|September|October|November|December|Today|Tomorrow|Tonight|Everyone|Everybody|All|There|Here|Well|Oh|Now|Then|Sir|Ma';
  var NAME = "(?!(?:" + NOT_NAME + ")(?![\\w'’]))[A-Z][a-z'’]+";
  var GROUP = "(?:team|all|everyone|everybody|guys|folks|y'all|yall|there(?!\\s+(?:is|are|was|were|will|has|have|had|might|may|must|should|could)\\b))";
  var GREET = '(?:[Hh]i|[Hh]ey|[Hh]ello|[Dd]ear|[Gg]ood\\s+(?:morning|afternoon|evening)|[Mm]orning)';
  function upAt(str, i) { var ch = str.charAt(i); return ch >= 'A' && ch <= 'Z'; }
  // "Hi Wayne" on its own line (email or text greeting): comma after the name
  rule(0, 'comma', new RegExp("(?<=(?:^|\\n)[ \\t]*" + GREET + "\\s+)(?:" + NAME + "(?:\\s+" + NAME + ")?|" + GROUP + ")(?=[ \\t]*\\n)", 'g'), function (m) { return m + ','; }, 'Comma after the greeting', 'Put a comma after the name in a greeting: "Hi Wayne,"');
  // "Hey Wayne how are you": comma after the name when the sentence keeps going
  rule(0, 'comma', new RegExp("(?<=(?:^|[.!?]\\s+|\\n)[ \\t]*" + GREET + "[ \\t]+(?:" + NAME + "|" + GROUP + "))[ \\t]+(?=(?:[a-z]|I\\b|I['’]|How\\b|What\\b|When\\b|Where\\b|Why\\b|Can\\b|Could\\b|Would\\b|Will\\b|Are\\b|Is\\b|Do\\b|Did\\b|Just\\b|Hope\\b|Thanks\\b|Thank\\b|Quick\\b|Long\\b|We\\b|So\\b|Please\\b|Good\\b|Happy\\b|Hope\\b))", 'g'), ', ', 'Comma after the name', 'When you greet someone by name, put a comma after the name.');
  // "Thanks Wayne for the help": commas around the name
  rule(0, 'comma', new RegExp("(?<=(?:^|[.!?]\\s+|\\n)[ \\t]*(?:[Tt]hanks|[Tt]hank\\s+you))\\s+(" + NAME + ")\\s+(?=(?:for|so|again|very|a\\s+lot|i|we|that|this|it|both|guys)\\b(?![\\w'’]))", 'g'), function (m, name) { return ', ' + name + ', '; }, 'Commas around the name', 'Put commas around the name of the person you are talking to.');
  // "See you tomorrow Wayne": comma before the name at the end
  rule(0, 'comma', /(?<=\b(?:(?:nice|good|great|glad|pleased|happy)\s+to\s+(?:meet|see|hear\s+from|talk\s+to|work\s+with)\s+you|(?:nice|good|great)\s+(?:meeting|seeing|talking\s+to|working\s+with)\s+you|see\s+you(?:\s+(?:later|soon|tomorrow|tonight|then|there|guys))?|talk\s+(?:to\s+you\s+)?(?:later|soon|tomorrow)|love\s+you|miss\s+you|bye|goodbye|good\s?night|congrats|congratulations|happy\s+birthday|merry\s+christmas|happy\s+holidays|happy\s+new\s+year|you\s+too|me\s+too|got\s+it|sounds\s+good|will\s+do|no\s+problem|of\s+course|good\s+job|great\s+job|nice\s+work|good\s+work|great\s+work|thanks\s+again|thank\s+you\s+again|take\s+care|drive\s+safe|be\s+safe|welcome\s+back|good\s+luck|well\s+done|thank\s+you\s+so\s+much|thanks\s+so\s+much))\s+(?=[A-Za-z][a-z'’]+\s*(?:[.!?]|$|,[ \t]+(?:let|please|can|could|would|will|i|i'm|i’m|i'll|i’ll|we|we're|we’re|we'll|we’ll|call|text|send|give|hope|talk|just|what|how|when|it|it's|it’s|that|this|you|your|thanks|thank|looking|shoot|feel|tell|have|did|do|are|is|glad|so|my|our)\b))/gi, function () {
    var a = arguments, m = a[0], idx = a[a.length - 2], str = a[a.length - 1];
    var name = (str.slice(idx + m.length).match(/^[A-Za-z][a-z'’]+/) || [''])[0];
    if (!upAt(str, idx + m.length) || new RegExp('^(?:' + NOT_NAME + ')$').test(name)) return null;
    return ', ';
  }, 'Comma before the name', 'Put a comma before the name of the person you are talking to.');
  // "Nice to meet you, Sean, let me know...": the name closes the greeting, so a new sentence starts after it
  rule(0, 'punct', new RegExp("(?<=\\b(?:(?:nice|good|great|glad|pleased|happy)\\s+to\\s+(?:meet|see|hear\\s+from|talk\\s+to|work\\s+with)\\s+you|(?:nice|good|great)\\s+(?:meeting|seeing|talking\\s+to|working\\s+with)\\s+you|see\\s+you\\s+(?:later|soon|tomorrow|tonight)|thanks\\s+again|thank\\s+you\\s+(?:again|so\\s+much))[ \\t]*,?[ \\t]+" + NAME + ")[ \\t]*,[ \\t]+(" + "let|please|can|could|would|will|i|i'm|i’m|i'll|i’ll|we|we're|we’re|we'll|we’ll|call|text|send|give|hope|talk|just|what|how|when|it|it's|it’s|that|this|you|your|thanks|thank|looking|shoot|feel|tell|have|did|do|are|is|glad|so|my|our" + ")(?![\\w'’])", 'gi'), function (m, w) {
    var a = arguments, idx = a[a.length - 2], str = a[a.length - 1];
    var name = (str.slice(0, idx).match(/([A-Za-z][a-z'’]+)\s*$/) || ['', ''])[1];
    if (!/^[A-Z]/.test(name) || new RegExp('^(?:' + NOT_NAME + ')$').test(name)) return null;
    return '. ' + w.charAt(0).toUpperCase() + w.slice(1);
  }, 'New sentence', 'The greeting ends with the name. Start the next thought as its own sentence.');
  // "Yes that works", "No the door was locked", "Sure go ahead"
  rule(0, 'comma', /(?<=(?:^|[.!?]\s+)(?:yes|yeah|yep|yup|no|nope|nah|sure|ok|okay|alright))\s+(?=(?:the|that|this|it'll|we'll|you'll|they'll|he'll|she'll|i'd|we'd|you'd|we've|you've|they've|i've|sir|ma'am|maam|go|do|don't|dont|just|but|my|your|our|his|her|their|send|call|text|let|tomorrow|today|tonight|there|that's)\b(?![\w'’]))/gi, ', ', 'Comma after yes or no', 'Put a comma after "yes," "no," "sure" or "okay" when more of the sentence follows.');
  // "So I went", "Well the door", "Oh I see"
  rule(1, 'comma', new RegExp("(?<=(?:^|[.!?]\\s+)(?:well|oh|alright|all\\s+right))\\s+(?=" + SUBJ_START + "\\b(?![\\w'’]))", 'gi'), function () {
    var a = arguments, m = a[0], idx = a[a.length - 2], str = a[a.length - 1];
    if (/^so\s*$/i.test(str.slice(Math.max(0, idx - 2), idx)) && /^\s+that\b(?![\w'’])/i.test(str.slice(idx))) return null; // "So that we can" keeps going
    return ', ';
  }, 'Comma after the opener', 'A word like "so" or "well" at the start gets a comma after it.');
  // "Sounds good I'll be there" -> "Sounds good, I'll be there"
  rule(1, 'comma', /(?<=(?:^|[.!?]\s+|\n)[ \t]*(?:sounds\s+good|no\s+worries|no\s+problem|got\s+it|will\s+do|perfect|great|awesome|cool|thanks|thank\s+you|of\s+course|for\s+sure|absolutely|definitely|gotcha|understood|roger|good\s+call|makes\s+sense|all\s+good|no\s+rush))[ \t]+(?=(?:i|i'm|im|i'll|ill|i've|i'd|we|we'll|we're|we've|we'd|you|you're|you'll|they|they'll|they're|he|she|he'll|she'll|it's|let's|see\s+you|talk\s+to\s+you|talk\s+soon)(?![\w'’]))/gi, ', ', 'Comma after the opener', 'A short reply like "Sounds good" gets a comma before the rest of the sentence.');
  // "I tried but the door was locked": comma before "but" joining two thoughts
  rule(1, 'comma', /(?<=(?:^|[.!?]\s+)[^.!?,;\n]*?[A-Za-z'’]+\s+(?!all\b|nothing\b|anything\b|not\b|everything\b|everyone\b|last\b|anyone\b|none\b|no\b|one\b)[A-Za-z'’]+)\s+(?=but\s+(?:the|that|this|these|those|my|your|our|his|her|their|we've|i've|you've|they've|you'll|we'll|they'll|he'll|she'll|i'd|it'll|nothing|everything|now|then|when|if|i|i'm|im|i'll|we|we're|you|you're|they|they're|he|he's|she|she's|it|it's|there|there's|that's|thats)\b(?![\w'’]))/gi, function () {
    var a = arguments, idx = a[a.length - 2], str = a[a.length - 1];
    var s0 = Math.max(str.lastIndexOf('.', idx), str.lastIndexOf('!', idx), str.lastIndexOf('?', idx), str.lastIndexOf('\n', idx)) + 1;
    if (/\bnot\s+only\b/i.test(str.slice(s0, idx))) return null;
    return ', ';
  }, 'Comma before "but"', 'When "but" starts a new thought, put a comma before it.');
  // Lead-in clause: "When I got home, I called her." "If you need help, call me."
  var CLAUSE_OPEN = "(?:when|whenever|if|after|before|once|since|while|although|though|even\\s+though|until|unless|as\\s+soon\\s+as|now\\s+that)";
  var CLAUSE_BLOCK = /^(?:said|say|says|think|thought|know|knew|guess|hope|believe|feel|felt|mean|meant|wish|bet|promise|promised|told|tell|that|sure|realize|realized|forgot|forget|remember|heard|hear|noticed|notice|saw|see|so|and|or|but|than|as|what|where|when|how|why|if|whether|because|cause|cuz|until|unless|since|while|before|after|once|wonder|understand|figured|decided|show|shows|showed|means|find|found|glad|sorry|afraid|worried|like|whom|who|which|whatever|whenever|wherever|whoever|to|will|would|can|could|should|must|might|may|shall|can't|cannot|won't|wouldn't|couldn't|shouldn't|don't|didn't|doesn't|not|also|just|really|please|then|never|always|still|even|only|actually|probably|definitely|maybe|i|you|we|they|he|she|the|a|an|my|your|our|his|her|their|this|these|those|every|each|no|any|some|is|are|was|were|be|been|being|am|do|does|did|let|make|have|has|had|get|got)$/i;
  var clauseSeen = {};
  function clauseComma() {
    var a = arguments, m = a[0], idx = a[a.length - 2], str = a[a.length - 1];
    var s0 = Math.max(str.lastIndexOf('.', idx - 1), str.lastIndexOf('!', idx - 1), str.lastIndexOf('?', idx - 1), str.lastIndexOf('\n', idx - 1)) + 1;
    if (clauseSeen[s0]) return null;
    var head = str.slice(s0, idx).trim();
    var open = head.match(new RegExp('^' + CLAUSE_OPEN + '\\s+', 'i'));
    if (!open) return null;
    var words = head.slice(open[0].length).split(/\s+/).filter(Boolean);
    if (words.length < 2 || words.length > 12) return null;
    if (CLAUSE_BLOCK.test(words[words.length - 1].replace(/[’]/g, "'"))) return null;
    var rest = str.slice(idx + m.length);
    var re1 = rest.split(/[.!?\n]/)[0].replace(/^\S+/, '');
    if (/\b(?:i|we|they|he|she|you|it)(?:\s+(?:will|would|can|could|should|might|won't|is|was|are|were|had|have)|['’](?:ll|d|re|s))(?![\w'’])/i.test(re1)) return null; // two ways to read it: leave it
    clauseSeen[s0] = 1;
    return ', ';
  }
  var SUBJ2 = "(?:I|i|we|they|he|she|I'm|i'm|I'll|i'll|we'll|you'll|they'll|he'll|she'll|it'll|we're|you're|they're|it's|there's|that's|I've|i've|we've|you've|they've|I'd|i'd|we'd|you'd|they'd|let's|then|I’m|I’ll|we’ll|you’ll|they’ll|it’ll|we’re|you’re|they’re|it’s|there’s|that’s|I’ve|we’ve|you’ve)";
  var IMPER = '(?:make|call|let|please|text|send|check|give|tell|bring|grab|lock|turn|set|take|go|come|don\'t|dont|do|be|remember|try|stop|leave|keep|put|pick|shoot|email|reach|drop|swing|stay|use|ask|wait|hit|reply|look|see|meet|start|unplug|plug|reset|press|hold|open|close)';
  rule(1, 'comma', new RegExp("(?<=(?:^|[.!?]\\s+|\\n)[ \\t]*" + CLAUSE_OPEN + "\\s+[^.!?,;:\\n]*?[A-Za-z0-9'’]+)\\s+(?=" + SUBJ2 + "(?![\\w'’]))", 'gi'), clauseComma, 'Comma after the lead-in', 'A lead-in like "When I got home" or "If you need help" gets a comma before the main part.');
  rule(1, 'comma', new RegExp("(?<=(?:^|[.!?]\\s+|\\n)[ \\t]*" + CLAUSE_OPEN + "\\s+[^.!?,;:\\n]*?[A-Za-z0-9'’]+)\\s+(?=" + IMPER + "\\b(?![\\w'’]))", 'gi'), clauseComma, 'Comma after the lead-in', 'A lead-in like "When I got home" or "If you need help" gets a comma before the main part.');
  // set phrases at the start: "When you get a chance, call me."
  rule(1, 'comma', /(?<=(?:^|[.!?]\s+|\n)[ \t]*(?:when\s+you\s+get\s+a\s+chance|if\s+you\s+get\s+a\s+chance|when\s+you\s+can|if\s+you\s+can|if\s+possible|if\s+you\s+have\s+time|when\s+you\s+have\s+time|when\s+you\s+get\s+this|whenever\s+you\s+can|if\s+needed|if\s+so|if\s+not|by\s+the\s+way|just\s+so\s+you\s+know|either\s+way|in\s+the\s+meantime|for\s+now|to\s+be\s+honest|in\s+any\s+case|on\s+my\s+way\s+home|first\s+of\s+all|other\s+than\s+that|that\s+being\s+said|as\s+of\s+now|as\s+of\s+today|right\s+now|this\s+morning|last\s+night|this\s+weekend|next\s+week))\s+(?=[a-z]|I\b)/gi, function () {
    var a = arguments, m = a[0], idx = a[a.length - 2], str = a[a.length - 1];
    var lead = str.slice(0, idx).match(/(\S+\s+\S+)$/) || [''];
    var nxt = (str.slice(idx + m.length).match(/^[A-Za-z'’]+/) || [''])[0].toLowerCase();
    if (/^(?:right\s+now|this\s+morning|last\s+night|this\s+weekend|next\s+week|for\s+now)$/i.test(lead[0].trim()) && !/^(?:i|i'm|i'll|i've|we|we're|we'll|you|you're|they|they're|he|she|it|it's|there|the|my|our|let's|everything|nothing)$/.test(nxt)) return null;
    if (/^(?:and|or|but|to|then|that|is|was|will|would|works|work|sounds)$/.test(nxt)) return null;
    return ', ';
  }, 'Comma after the lead-in', 'A lead-in like "When you get a chance" gets a comma after it.');
  // "December 16, 2026, in Gilbert": comma after the year when the sentence keeps going
  rule(1, 'comma', new RegExp('(?<=\\b(?:' + MONTH + ')\\s+\\d{1,2}(?:st|nd|rd|th)?,?\\s+(?:19|20)\\d{2})\\s+(?=(?:in|at|on|for|and|to|is|was|will|we|i|the|from|with|when|so|but|because)\\b)', 'gi'), ', ', 'Comma after the year', 'In a full date, the year gets a comma after it when the sentence keeps going.');
  // Sign-off line: "Thanks" then a name on the next line
  rule(1, 'comma', /(?<=(?:^|\n)[ \t]*)(?:thanks|thank\s+you|thanks\s+again|thank\s+you\s+again|thanks\s+so\s+much|many\s+thanks|best|best\s+regards|regards|kind\s+regards|warm\s+regards|sincerely|cheers|respectfully|love|take\s+care|all\s+the\s+best|talk\s+soon|see\s+you\s+soon|v\/r|very\s+respectfully)(?=[ \t]*\n[ \t]*[A-Z][\w'’.-]*(?:[ \t]+[A-Z&][\w'’.-]*){0,3}[ \t]*(?:\n|$))/gi, function (m) { return m + ','; }, 'Comma after the sign-off', 'Put a comma after "Thanks" or "Best regards" when your name goes under it.');
  // Run-together openers: "How are you doing I wanted to ask" -> "How are you doing? I wanted to ask"
  rule(1, 'punct', /(?<=(?:^|[.!?,]\s+|\n|(?:hey|hi|hello|morning)\s+(?:[A-Z][a-z'’]+|there|team|all|guys|everyone),?\s+)[ \t]*)(how\s+are\s+(?:you|u|ya)(?:\s+doing)?(?:\s+today)?|how(?:'s|’s|s)\s+it\s+going|how\s+is\s+it\s+going|how\s+have\s+you\s+been|how(?:'s|’s|s|\s+was|\s+is)\s+your\s+(?:day|weekend|trip|night|morning|week|vacation|holiday|family)(?:\s+going)?|what(?:'s|’s|s)\s+up|hope\s+(?:you(?:'re|’re|\s+are)\s+(?:doing\s+)?(?:well|good|great)|all\s+is\s+well|you\s+had\s+a\s+(?:good|great|nice)\s+(?:day|weekend|trip|night|week|holiday))|thanks\s+(?:so\s+much|again|in\s+advance|for\s+(?:your|the|all\s+the|all\s+your)\s+help)|thank\s+you\s+(?:so\s+much|again|for\s+(?:your|the|all\s+the|all\s+your)\s+help))(\s+)(?=(?:i|i'm|i'll|i've|i'd|we|we're|we'll|just|my|so|can|could|did|do|are|is|let|quick|it|this|the|our|wanted|was)\b(?![\w'’]))/gi, function (m, phrase) {
    return phrase + (/^(?:how|what)/i.test(phrase) ? '?' : '.') + ' ';
  }, 'New sentence', 'This starts a new sentence, so it needs a period or question mark first.');

  // ---------- 2.9: commas in lists ----------
  // "I need eggs milk bread and butter" -> "I need eggs, milk, bread and butter" (no comma before "and", matching how lists are fixed elsewhere)
  var LIST_STOP = {};
  ('a an the my your our his her their its this that these those some any all both each every few many much more most less least other another such same own enough lot lots ' +
   'i me you he him she it we us they them who what which whose someone somebody something anyone anything everyone everything nothing nobody none ' +
   'and or but nor so yet for of to in on at by with from into onto over under about after before around through between without within off out up down away back home ' +
   'is are was were be been being am do does did done have has had having can could will would should shall may might must ' +
   'go goes went going come came get gets got make made take took see saw know knew think thought say said tell told give gave want need like ' +
   'now then here there today tomorrow tonight yesterday later soon again too also very really just only still even ever never always often sometimes maybe already together early late ' +
   'one two three four five six seven eight nine ten twenty hundred thousand first second third last next ' +
   'new old big small little large good bad great nice fine best better worse sure ready able real whole main top bottom extra spare front rear left right high low long short full empty open closed hot cold free fresh plain ' +
   'door window motion glass smoke heat fire cable zip cell panel power key wall light battery phone camera security smart wire wifi network garage alarm water ceiling floor roof gate lock entry flood carbon outdoor indoor video audio data patch junction mount mounting wood metal plastic paper kitchen bath bathroom bed bedroom living dining office car truck ice peanut chicken beef pork turkey ham apple orange lemon chocolate vanilla cream hot dog ' +
   'time day week month year night morning afternoon evening hour minute fun help work school stuff things thing way lunch dinner breakfast').split(' ').forEach(function (w) { if (w) LIST_STOP[w] = 1; });
  function listItemOk(w) {
    w = w.toLowerCase();
    return w.length >= 3 && !LIST_STOP[w] && !/(?:ly|ing|ed|'s|’s)$/.test(w);
  }
  function listCommas(items, seps) { // items: array of strings, seps: separators that came after each item (all but the last before "and")
    return items.map(function (it, i) { return i < seps.length ? it + ',' + seps[i].replace(/^,/, '') : it; });
  }
  var LIST_LEAD = '(?:need|needs|needed|grab|grabbed|bring|brought|buy|bought|get|got|pick[ \\t]+up|picked[ \\t]+up|order|ordered|want|wanted|like|likes|love|loves|including|include|includes|such[ \\t]+as|plus|have|has|had|sell|sells|sold|carry|carries|stock|stocks)';
  rule(1, 'comma', new RegExp('(?<=\\b' + LIST_LEAD + '[ \\t]+(?:some[ \\t]+|more[ \\t]+|extra[ \\t]+)?)(?!(?:some|more|extra)[ \\t])((?:[A-Za-z]+(?:,?[ \\t]+)){2,7})(and|or)[ \\t]+(?:(?:a|an|the|some)[ \\t]+)?([A-Za-z]{3,})(?![\\w\'’-])', 'gi'), function (m, run, conj, last) {
    var parts = run.match(/[A-Za-z]+,?[ \t]+/g), items = [], seps = [];
    for (var i = 0; i < parts.length; i++) { var mm = parts[i].match(/^([A-Za-z]+)(,?[ \t]+)$/); items.push(mm[1]); seps.push(mm[2]); }
    if (items.length < 2) return null;
    if (/,/.test(seps[seps.length - 1])) return null; // already has a comma before "and": their style, leave the rest to them
    var all = items.concat([last]);
    for (var j = 0; j < all.length; j++) if (!listItemOk(all[j]) || all[j] !== all[j].toLowerCase()) return null;
    var out = items.map(function (it, k) { return k < items.length - 1 ? it + ', ' : it + ' '; }).join('') + conj + m.slice(run.length + conj.length);
    return out === m ? null : out;
  }, 'Commas in a list', 'Items in a list get a comma between them. The last one is joined with "and" or "or".');
  // "grab the ladder the drill and the tape" -> "grab the ladder, the drill and the tape"
  var LIST_DET = '(?:the|a|an|my|your|our|his|her|their|some)';
  rule(1, 'comma', new RegExp('(?<![\\w\'’])((?:' + LIST_DET + '[ \\t]+[a-z]{3,},?[ \\t]+){2,6})(and|or)[ \\t]+(?:' + LIST_DET + '[ \\t]+)?([a-z]{3,})(?![\\w\'’-])', 'gi'), function () {
    var a = arguments, m = a[0], run = a[1], conj = a[2], last = a[3], idx = a[a.length - 2], str = a[a.length - 1];
    var parts = run.match(new RegExp(LIST_DET + '[ \\t]+[a-z]{3,},?[ \\t]+', 'gi'));
    if (!parts || parts.length < 2) return null;
    if (/,[ \t]+$/.test(parts[parts.length - 1])) return null;
    var nouns = parts.map(function (p) { return p.match(/[ \t]+([a-z]+),?[ \t]+$/i)[1]; }).concat([last]);
    var FUNC = /^(?:and|or|but|the|a|an|my|your|our|his|her|their|some|this|that|one|other|same|way|time|day|end|rest|first|last|next|best|most|only|whole)$/i;
    for (var j = 0; j < nouns.length; j++) if (FUNC.test(nouns[j]) || /(?:ly|ing)$/i.test(nouns[j]) || nouns[j] !== nouns[j].toLowerCase()) return null;
    // "give the dog the bone and the ball": with only two before "and", a giving verb can mean "to", so leave it
    var before = (str.slice(0, idx).match(/([A-Za-z'’]+)[ \t]+$/) || ['', ''])[1].toLowerCase();
    var PERSON = /^(?:kids?|guys?|customers?|clients?|techs?|tech|wife|husband|boss|team|man|woman|men|women|boys?|girls?|dogs?|cats?|baby|family|neighbors?|friends?|owners?|members?|homeowners?|mom|dad|son|daughter|crew|guy|lady|folks|people|class|teacher|students?|workers?)$/;
    if (parts.length === 2 && (/^(?:give|gave|giving|tell|told|show|showed|send|sent|hand|handed|teach|taught|offer|offered|owe|owed|pay|paid|lend|lent|ask|asked|pass|passed|feed|fed|call|called|named|name|cost|costs|promise|promised|throw|threw|toss|tossed|wish|wished)$/.test(before) ||
      (/^(?:bring|brought|buy|bought|get|got|make|made|cook|cooked|leave|left|read|sell|sold|write|wrote|find|found|save|saved|keep|kept)$/.test(before) && PERSON.test(nouns[0])))) return null;
    var out = parts.map(function (p, k) { var t = p.replace(/,?[ \t]+$/, ''); return k < parts.length - 1 ? t + ', ' : t + ' '; }).join('') + m.slice(run.length);
    return out === m ? null : out;
  }, 'Commas in a list', 'Items in a list get a comma between them. The last one is joined with "and" or "or".');

  // ---------- 2.7: typos that make real words ----------
  // "they ate taken" -> "they are taken": only when the next word can't follow "ate"
  rule(1, 'spelling', /(?<=\b(?:we|they|you|these|those|[a-z]{2,}s)[ \t]+)ate(?=[ \t]+(?:being|going|coming|getting|doing|working|running|looking|trying|taking|taken|done|gone|given|seen|known|ready|closed|available|booked|supposed|able|sure)\b)/gi,
    'are', 'Wrong word', 'Looks like "are" got typed as "ate".');
  // "taken ip" -> "taken up"
  rule(1, 'spelling', /(?<=\b(?:taken|take|takes|took|pick|picked|set|show|showed|shows|back|hang|give|shut|get|gets|got|come|came|end|ended|sign|signed|catch|caught|look|looked|call|called|fill|filled|clean|power|boot|start|pull|pulled|make|made|mess|messed|hook|hooked|mix|tie|step|fix|keep|open|load|pop|popped|lock|wrap|wrapped|sum|stand|stood|meet|go|went|turn|turned|stay|sit|speed|clear|charge|plug|plugged|lift|hold|build|it|them|him|her|me|us|this|that|what(?:'s|’s|s))[ \t]+)ip(?![\w'’])(?![ \t]+(?:address(?:es)?|cameras?|cams?|phones?|ranges?|scheme|conflicts?|config|settings|numbers?|ports?|blocks?|reservations?|allowlist|subnets?|lease|leases|scanner|addr)\b)/g,
    'up', 'Wrong word', 'Looks like "up" got typed as "ip".');
  // "mote spots" -> "more spots" (keep "a mote of dust")
  rule(1, 'spelling', /(?<!\b(?:a|the|of|each|every|single|tiny|little|dust|speck|this|that|no)[ \t]+)\bmote(?![\w'’])(?![ \t]+(?:of|in|and[ \t]+beam)\b)/g,
    'more', 'Wrong word', 'Looks like "more" got typed as "mote".');
  // "see if punctuation. Is being caught" -> "see if punctuation is being caught"
  rule(1, 'punct', /(?<=\b(?:if|whether|that|because|when|since|while|though|although|where|how|what|why)[ \t]+[A-Za-z][\w'’-]*)\.[ \t]+(Is|Are|Was|Were|Has|Have|Had|Will|Can|Could|Would|Should|Does|Do|Did)(?=[ \t]+(?:being|been|going|getting|coming|working|done|still|not|taken|already|actually|really|also)\b)/g,
    function (m, aux) { return ' ' + aux.toLowerCase(); }, 'Stray period', 'This period splits one sentence in two.');

  // Days, months, names that need capitals
  rule(0, 'capital', new RegExp('(?<![\\w\'’@#/.])(' + Object.keys(DAYS).join('|') + ')(?![\\w\'’@]|\\.\\w)', 'g'),
    function (m) { return DAYS[m] && DAYS[m] !== m ? DAYS[m] : null; }, 'Capital letter', 'Days, months, holidays and names start with a capital letter.');

  // Common misspellings
  rule(0, 'spelling', new RegExp('(?<![\\w\'’])(' + Object.keys(SPELLING).filter(function (k) { return SPELLING[k]; }).join('|') + ')(?![\\w\'’])', 'gi'),
    function (m) { return SPELLING[m.toLowerCase()]; }, 'Spelling', 'Common misspelling.');

  // Spacing and punctuation
  rule(0, 'spacing', /(?<=\S) {2,}(?=\S)/g, ' ', 'Extra space', 'One space between words is enough.');
  rule(0, 'spacing', /(?<=[A-Za-z]) +(?=[,.!?;:](?:\s|$))/g, '', 'Space before punctuation', 'No space before a comma or period.');
  rule(0, 'spacing', /(?<=[A-Za-z]),(?=[A-Za-z])/g, ', ', 'Space after comma', 'Put a space after a comma.');
  rule(0, 'spacing', /(?<=[a-z]{2})([.!?])([A-Za-z][\w'\u2019]*)/g, function () {
    var a = arguments, p = a[1], w = a[2], idx = a[a.length - 2], str = a[a.length - 1];
    var s0 = str.lastIndexOf(' ', idx) + 1, e0 = str.indexOf(' ', idx); if (e0 < 0) e0 = str.length;
    var tok = str.slice(s0, e0);
    if (/:\/\/|www\.|@|\.(com|net|org|io|app|gov|edu|us|co|ai|dev|me|info|biz|tv|html?)\b/i.test(tok)) return null;
    if (w.length < 2) return null;
    return p + ' ' + w.charAt(0).toUpperCase() + w.slice(1);
  }, 'Space after period', 'Put a space after the end of a sentence.');

  // Clean tone: text speak
  rule(1, 'textspeak', new RegExp('(?<![\\w\'’/@#.])(' + Object.keys(SHORTHAND).filter(function (k) { return SHORTHAND[k]; }).join('|') + ')(?![\\w\'’/@.])', 'gi'),
    function (m) { var t = SHORTHAND[m.toLowerCase()]; if (!t) return null; if (m.toLowerCase() === 'def' ) return null; return t; }, 'Spell it out', 'Text-speak is fine with friends. Spelled out reads clearer.');
  rule(1, 'textspeak', /(?<![\w'’@#.\-])u(?![\w'’@.\-])/g, 'you', 'Spell it out', '"U" reads clearer as "you."');
  rule(1, 'textspeak', /(?<![\w'’@#.\-])U(?![\w'’@.\-])(?=\s+[a-z])/g, 'You', 'Spell it out', '"U" reads clearer as "you."');
  rule(1, 'textspeak', /(?<=(?<![\w'’])(?:u|you|we|they|those|these|how|what|where|who|when|why|y)\s+)r(?=\s)|(?<=(?:^|[\s]))r(?=\s+(?:u|you|we|they|those|these)\b)/gi, 'are', 'Spell it out', '"R" reads clearer as "are."');
  rule(1, 'textspeak', /(?<=(?:^|[.!?]\s+))y(?=\s+(?:u|you|not|did|didn't|is|are|would|do|does|don't|cant|can't)\b)/gi, 'why', 'Spell it out', '"Y" reads clearer as "why."');
  rule(1, 'textspeak', /(?<=(?:^|[.!?]\s+))(?:k|kk)(?=\s*(?:[.!]|$))/gi, 'OK', 'Spell it out', '"K" can read short or annoyed. "OK" is friendlier.');

  // Pro tone
  rule(2, 'tone', new RegExp('(?<![\\w\'’])(' + Object.keys(PRO_WORDS).filter(function (k) { return PRO_WORDS[k]; }).join('|') + ')(?![\\w\'’])', 'gi'),
    function (m) { return PRO_WORDS[m.toLowerCase()]; }, 'More professional', 'Fine for friends. Spelled out reads more professional.');
  rule(2, 'tone', /([!?])\1+/g, function (m, c) { return c; }, 'Too many marks', 'One ! or ? reads more professional.');

  // "ur" -> "your" or "you're" (looks at the next word)
  rule(1, 'textspeak', /(?<![\w'\u2019@#.\-])ur(?![\w'\u2019@.\-])/g, function () {
    var a = arguments, idx = a[a.length - 2], str = a[a.length - 1];
    var next = (str.slice(idx + 2).match(/^\s+(\w+)/) || [])[1];
    var youre = next && new RegExp('^(?:' + YOURE_NEXT + ')$', 'i').test(next);
    return youre ? "you're" : 'your';
  }, 'Spell it out', '"Ur" reads clearer spelled out.');

  rule(0, 'spelling', /(?<![\w'’])world(?![\w'’])/gi, function (m) {
    var a = arguments, at = a[a.length - 2], text = a[a.length - 1];
    var near = text.slice(Math.max(0, at - 60), at) + ' ' + text.slice(at + m.length, at + m.length + 40);
    if (/\b(?:the|whole|entire|real|third|new|old|this|cup|series|war|tour|class|wide|record|champion|map|famous)\s*$/i.test(text.slice(Math.max(0, at - 20), at))) return null;
    if (!/\b(?:spell\w*|misspell\w*|typo\w*|typ(?:e|ed|ing)|wr(?:ite|ote|iting|itten)|letters?|dictionar\w*|sentences?|meaning|define[sd]?|definition|vocab\w*|autocorrect\w*|grammar|pronounc\w*)/i.test(near)) return null;
    return m[0] === 'W' ? 'Word' : 'word';
  }, 'Word vs. world', 'Looks like you meant "word."');

  // ---------- 3.1: split contractions, missing "am", common verb slips ----------
  // "that s" / "don t" / "we re": a space typed where the apostrophe goes
  function joinUp(m, a, b) { return a + "'" + b; }
  rule(0, 'apostrophe', /(?<![\w'’])(that|it|what|there|here|who|he|she|where|how|let|everyone|everything|nothing|something|someone|somebody|nobody|today|this|life|mom|dad)\s+(s)(?![\w'’])/gi, joinUp, 'Missing apostrophe', 'Looks like a space where the apostrophe goes.');
  rule(0, 'apostrophe', /(?<![\w'’])(don|doesn|didn|isn|aren|wasn|weren|hasn|haven|hadn|couldn|wouldn|shouldn|mustn|can|won|ain|needn)\s+(t)(?![\w'’])/gi, joinUp, 'Missing apostrophe', 'Looks like a space where the apostrophe goes.');
  rule(0, 'apostrophe', /(?<![\w'’])(I)\s+(m)(?![\w'’])/gi, joinUp, 'Missing apostrophe', 'Looks like a space where the apostrophe goes.');
  rule(0, 'apostrophe', /(?<![\w'’])(you|we|they|who|what)\s+(re)(?![\w'’])/gi, joinUp, 'Missing apostrophe', 'Looks like a space where the apostrophe goes.');
  rule(0, 'apostrophe', /(?<![\w'’])(I|you|we|they|who|would|could|should|might|must)\s+(ve)(?![\w'’])/gi, joinUp, 'Missing apostrophe', 'Looks like a space where the apostrophe goes.');
  rule(0, 'apostrophe', /(?<![\w'’])(I|you|we|they|he|she|it|that|there|who)\s+(ll)(?![\w'’])/gi, joinUp, 'Missing apostrophe', 'Looks like a space where the apostrophe goes.');
  rule(0, 'apostrophe', /(?<![\w'’])(I|you|we|they|he|she)\s+(d)(?![\w'’])/g, joinUp, 'Missing apostrophe', 'Looks like a space where the apostrophe goes.');

  // "I sure she was" / "I glad" / "I going": the "am" got left out
  function imOk(idx, text) { // not after a question word ("Am I going") or "you and I"
    var head = text.slice(Math.max(0, idx - 30), idx);
    return !/\b(?:am|was|were|did|do|does|can|could|would|should|will|shall|have|had|must|may|might|if|than)\s+$/i.test(head)
      && !/\b(?:you|he|she|they|we|me|him|her|them|us)\s+(?:and|or)\s+$/i.test(head);
  }
  function im() { var a = arguments; return imOk(a[a.length - 2], a[a.length - 1]) ? "I'm" : null; }
  var IM_ADJ = 'glad|happy|sorry|tired|ready|fine|afraid|excited|proud|grateful|thankful|busy|sick|bored|confused|lost|hungry|exhausted|good|okay|ok|interested|available|free|aware|scared|worried|nervous|upset|mad|angry|stuck|confident|positive|serious|kidding|joking|here|home|almost there|on my way|not sure|not going|so sorry';
  rule(0, 'grammar', new RegExp("(?<![\\w'’])[Ii](?=\\s+(?:so|really|very|just|still|always|not|pretty|super|kind of|a little)?\\s*(?:" + IM_ADJ + ")(?![\\w'’]))", 'g'), im, 'I’m', 'Looks like "am" is missing: "I’m".');
  rule(0, 'grammar', new RegExp("(?<![\\w'’])[Ii](?=\\s+sure(?:\\s+(?:she|he|they|it|you|we|that|the|this|there|everyone|everything|someone|nobody|about|of|glad)\\b|\\s*[.!?,]|\\s*$))", 'g'), im, 'I’m sure', 'Looks like "am" is missing: "I’m sure."');
  rule(0, 'grammar', new RegExp("(?<![\\w'’])[Ii](?=\\s+(?!(?:bring|sing|ring|string|swing|sting|cling|fling|thing|king|wing|spring|evening|morning|nothing|something|anything|everything|ceiling|being)\\b)[a-z]{2,}ing\\b)", 'g'), im, 'I’m', 'Looks like "am" is missing: "I’m".');
  rule(0, 'grammar', /(?<![\w'’])([Ii])\s+(has|is|are)(?![\w'’])/g, function (m, i, v) { return 'I ' + (v === 'has' ? 'have' : 'am'); }, 'Verb after I', '"I" takes "have" and "am."');

  // "Thanks for you help" -> your
  rule(0, 'grammar', /(?<=\bfor\s)you(?=\s+(?:help|time|support|patience|business|input|feedback|understanding|service|hard\s+work|kindness|call|email|message|reply|response|order|answer|advice|concern|cooperation|consideration|attention|interest|quick|prompt|generous|continued)\b)/gi, function (m) { return m === 'You' ? 'Your' : 'your'; }, 'Your vs. you', '"Thanks for your help" uses "your."');

  // "he go to work" -> goes
  var THIRD = { go: 'goes', 'do': 'does', try: 'tries', watch: 'watches', fix: 'fixes', miss: 'misses', wish: 'wishes', finish: 'finishes', teach: 'teaches', reach: 'reaches', push: 'pushes', cry: 'cries', carry: 'carries', worry: 'worries', reply: 'replies', apply: 'applies' };
  rule(0, 'grammar', /(?<!\b(?:does|did|do|will|would|can|could|should|must|may|might|let|make|makes|made|help|helps|helped|watch|saw|see|hear|heard|to|not|n't|have|has|had|get|got|insist|insisted|suggest|suggested|that|lest)\s+)(?<![\w'’])(he|she)\s+(go|do|want|need|know|like|think|say|work|come|make|take|get|try|look|feel|seem|live|call|tell|give|use|run|keep|play|move|pay|leave|mean|bring|show|hear|send|ask|eat|love|hate|drive|talk|walk|sleep|watch|wait|stay|buy|sell|own|fix|miss|wish|finish|teach|reach|push|cry|carry|worry|reply|apply|install|answer|charge|text|email|start|stop|help|plan|hope|read|write|sit|stand|put|cut|set)(?=\s+(?:to|the|a|an|my|his|her|our|your|their|it|me|him|them|us|home|out|in|on|up|down|over|back|every|all|there|here|this|that|so|really|too|well|fast|slow|now|later|today|tomorrow)\b)/gi, function (m, p, v) { var lv = v.toLowerCase(); var f = THIRD[lv] || lv + 's'; return p + ' ' + f; }, 'Verb ending', 'With "he" or "she," the verb ends in s.');

  // "lets meet" at the start -> let's
  rule(0, 'apostrophe', /(?<=^|[.!?]\s+|,\s*|\b(?:so|ok|okay|well|now|alright|sure)\s+)lets(?=\s+(?:go|meet|do|see|get|talk|try|eat|start|keep|make|plan|hope|not|just|all|be|chat|catch|grab|call|figure|find|move|wait|head|focus|discuss|review|set|schedule|connect|touch|say|pray|roll|hang|play|watch|take|have|look|work)\b)/gi, function (m) { return m.charAt(0) === 'L' ? "Let's" : "let's"; }, 'Let’s', '"Let’s" (let us) has an apostrophe.');

  // "and than I" -> then
  rule(0, 'word', /(?<=\band\s)than\b|(?<=,\s)than(?=\s+(?:I|we|he|she|they|you)\b)/g, 'then', 'Then vs. than', 'For "next" or "after that," use "then."');

  // Clean and Pro: "did good" -> did well, "less people" -> fewer
  rule(1, 'word', /\bdid good(?=\s+(?:on|at|in|today|yesterday|tonight|this|last|with)\b|\s*[.!?,]|\s*$)/gi, 'did well', 'Well vs. good', 'How someone did something is "well."');
  rule(1, 'word', /\bless(?=\s+(?:people|cars|calls|jobs|items|techs|technicians|customers|things|mistakes|errors|problems|issues|tickets|alarms|visits|accounts|days|steps|questions|options|words|employees|users|members|cameras|sensors|panels|homes|houses)\b)/gi, 'fewer', 'Fewer vs. less', 'Things you can count take "fewer."');

  // 2.5: dictation and quick-typing slips
  // "to seeing if" -> to see if (not "looking forward to seeing", "used to seeing")
  rule(0, 'grammar', /(?<!\b(?:forward|used|close|addition|key|committed|dedicated|look|looks|looking|open|object|objected|admit|admitted|resort)\s+to\s)(?<=\bto\s)(seeing|checking|finding|testing|making|getting|figuring)(?=\s+(?:if|whether|what|how|out)\b)/gi, function (m) { return { seeing: 'see', checking: 'check', finding: 'find', testing: 'test', making: 'make', getting: 'get', figuring: 'figure' }[m.toLowerCase()]; }, 'Verb after "to"', 'After "to," use the plain verb: "to see."');
  // "if will work" -> if it will
  rule(0, 'grammar', /(?<=\bif\s)will(?=\s+(?:work|be|help|fix|rewrite|write|show|go|do|make|take|run|load|change|happen|catch|still|ever|actually|really|even)\b)/gi, function (m) { return (m.charAt(0) === 'W' ? 'It' : 'it') + ' will'; }, 'Missing word', 'Looks like "it" is missing: "if it will."');
  // "rewrite me sentence" -> my sentence (not "send me money", "give me time")
  rule(0, 'grammar', /(?<!\b(?:give|gave|send|sent|show|showed|tell|told|bring|brought|get|got|buy|bought|text|call|email|pass|hand|lend|teach|cost|owe|owes|make|made|let|leave|left|save|find|found|pay|paid|offer|ask|asked|wish|call|called)\s+)(?<![\w'’])me(?=\s+(?:sentence|sentences|phone|car|truck|house|wife|husband|son|daughter|kids|dad|mom|brother|sister|keys|job|text|texts|message|messages|email|emails|name|number|account|app|stuff|friend|friends|boss|team|computer|laptop|dog|family|bag|wallet|grammar|spelling|writing|words|work|password|address)\b)/gi, 'my', 'My vs. me', 'For something that belongs to you, use "my."');
  // "right it down", "right in correctly" -> write it
  rule(0, 'word', /\bright\s+(?:in|it)(?=\s+(?:correctly|properly|right|wrong|down|out|up|again|for\s+me|better)\b)/gi, function (m) { return (m.charAt(0) === 'R' ? 'Write' : 'write') + ' it'; }, 'Write vs. right', 'To put words down is "write."');
  rule(0, 'word', /(?<=\b(?:will|can|could|would|should|must|gonna|to|I'll|we'll|you'll|it'll|please|pls)\s+)right(?=\s+(?:a|an|the|you|me|him|her|them|this|that|my|your|our|his|their|it)\s+(?:letter|email|note|review|book|story|report|paper|essay|check|text|message|sentence|song|reply|response|post|list|card|quote|proposal|bio|caption)s?\b|\s+(?:back\s+to|to\s+(?:you|me|him|her|them|us))\b)/gi, function (m) { return m.charAt(0) === 'R' ? 'Write' : 'write'; }, 'Write vs. right', 'To put words down is "write."');
  // "to right grammar" -> to the right grammar
  rule(0, 'grammar', /(?<=\bto\s)right(?=\s+(?:grammar|spelling|punctuation|answer|place|way|time|person|size|spot|word|words|one|amount)\b)/gi, function (m) { return (m.charAt(0) === 'R' ? 'The' : 'the') + ' right'; }, 'Missing word', 'Looks like "the" is missing: "the right."');

  ruleFirst(0, 'word', /\b(?:right|write)\s+(?:in|it)\s+(correctly|properly)\s+(grammar|spelling|english|punctuation)\b/gi, function (m, a, b) { return (m.charAt(0) === m.charAt(0).toUpperCase() ? 'Write' : 'write') + ' it in ' + (a.toLowerCase() === 'correctly' ? 'correct' : 'proper') + ' ' + b; }, 'Write it in correct grammar', 'To put words down is "write," and it reads "in correct grammar."');
  // "write it correctly grammar" -> write it in correct grammar
  rule(0, 'grammar', /(?<!\bin\s)\b(correctly|properly)\s+(grammar|spelling|english|English|punctuation)\b/gi, function (m, a, b) { return 'in ' + (a.toLowerCase() === 'correctly' ? 'correct' : 'proper') + ' ' + b; }, 'Missing word', 'Say "in correct grammar."');

  rule(0, 'grammar', /\b(work(?:s|ed|ing)?|run(?:s|ning)?|function(?:s|ing)?)\s+prop\b(?!\s+(?:up|open|it|them|the|a|an|this|that)\b)/gi, function (m, v) { return v + ' properly'; }, 'Word cut off', '"prop" here reads as "properly."');
  var CASE_CATS = { phrase: 1, apostrophe: 1, word: 1, grammar: 1, spelling: 1, textspeak: 1, tone: 1 };
  var ABBREV = /(?:^|\s)(?:e\.g|i\.e|etc|vs|mr|mrs|ms|dr|st|jr|sr|approx|no|inc|ltd|co|ave|blvd)\.$/i;

  // Is this sentence a question? Looks at how it starts (and a few tag endings), not just the first word.
  var Q_OPEN = /^(?:(?:hey|hi|hello|yo|so|and|but|well|ok|okay|also|oh|um|uh|anyway|btw|quick\s+question|sorry|plus|alright|real\s+quick|just\s+curious|question)[,\s]+)+/i;
  var Q_NAME = /^(?:hey|hi|hello|yo)\s+[A-Z][a-z'’]+[,\s]+/;
  var Q_SUBJ = "(?:i|you|u|we|they|he|she|it|that|this|there|these|those|y'all|yall|everyone|everybody|anyone|anybody|someone|somebody|the|a|an|my|your|our|their|his|her|its|we|any|all|each)";
  var Q_AUX = "(?:are|is|am|was|were|can|could|would|will|should|shall|may|might|must|do|does|did|have|has|had|aren't|isn't|wasn't|weren't|can't|couldn't|wouldn't|won't|shouldn't|don't|doesn't|didn't|haven't|hasn't|hadn't|arent|isnt|wasnt|werent|cant|couldnt|wouldnt|wont|shouldnt|dont|doesnt|didnt|havent|hasnt)";
  var Q_AUX_RE = new RegExp('^' + Q_AUX + "\\s+" + Q_SUBJ + "(?![\\w'’])", 'i');
  var Q_WH_RE = /^(?:what|when|where|why|how|which)(?:(?:'s|’s|'re|’re|'d|’d|'ll|’ll)(?![\w'’])|\s+(?:are|is|am|was|were|can|could|would|will|should|do|does|did|have|has|had|aren't|isn't|wasn't|don't|doesn't|didn't|won't|can't|about|else|much|many|long|far|often|soon|come|exactly)(?![\w'’]))|^(?:what|which)\s+(?:time|kind|type|day|days|one|ones|part|way|size|color|colour|model|number|address|room|floor|door|panel|zone|code|account|site|job|tech|techs|if|of|for|the|that|this|your|my|our|their|his|her|those|these)(?![\w'’])/i;
  var Q_WHY_RE = /^why\s+(?:not|so|on\s+earth|exactly)(?![\w'’])/i;
  var Q_WHO_RE = /^(?:who|whose|whom)(?![\w'’])(?!\s+(?:i|we|they|he|she)(?![\w'’]))/i;
  var Q_TAG_RE = /(?:,\s*right|\b(?:tonight|tomorrow|today|then|later|still|too|again|soon|now|yet)\s+right|,\s*(?:isn't|aren't|don't|didn't|won't|can't|wasn't|doesn't|haven't|hasn't|wouldn't|couldn't|shouldn't)\s+(?:it|you|we|they|he|she|there|i)|,\s*(?:yes|yeah|ok|okay)\s+or\s+no|\bor\s+not|\bright)\s*$/i;
  var Q_NOT = /^(?:how\s+(?:about\s+)?(?:nice|great|cool|awesome|funny|sweet|kind)\b|what\s+a\b|what\s+an\b|how\s+much\s+i\b)/i;
  function isQuestion(sent) {
    var s = String(sent || '').replace(/^[\s"'(\[]+/, '').replace(/[\s"')\]]+$/, '');
    s = s.replace(Q_NAME, '').replace(Q_OPEN, '');
    if (!s || s.split(/\s+/).length < 2) return false;
    if (Q_NOT.test(s)) return false;
    if (Q_AUX_RE.test(s) || Q_WH_RE.test(s) || Q_WHO_RE.test(s) || Q_WHY_RE.test(s)) {
      // "Do the dishes" "Have a good day" "Will do" "Can do" are not questions
      if (/^(?:do|have|has|had)\s+(?:the|a|an|my|your|our|their|his|her|that|this|these|those|it)(?![\w'’])/i.test(s)) return false;
      return true;
    }
    if (/^(?:any|anyone|anybody|someone|somebody)\s+(?:luck|update|updates|news|word|idea|ideas|chance|thoughts|questions|issues|problems|know|have|got|seen|heard|free|available|around|want|wanna|need)\b/i.test(s) && !/[,;]/.test(s)) return true;
    if (/^(?:you|u)\s+(?:coming|going|good|ok|okay|there|home|up|around|free|busy|still|sure|ready|done|awake|working|on\s+your\s+way|on\s+the\s+way|guys|want|wanna|need|got|have|think|know|see|hear|remember)\b/i.test(s) && s.split(/\s+/).length <= 8 && /\b(?:right|yet|still|today|tonight|tomorrow|now|later|too|guys|ok|okay)\s*$/i.test(s)) return true;
    return Q_TAG_RE.test(s);
  }

  function checkOnce(text, opts) {
    opts = opts || {};
    clauseSeen = {};
    var tone = opts.tone == null ? 0 : opts.tone;
    var ignore = opts.ignore || {};
    var custom = opts.custom || [];
    var cands = [];
    var pr = 0;

    // Personal fixes first (highest priority)
    custom.forEach(function (c) {
      if (!c || !c.from || !c.to) return;
      var esc = c.from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      var re = new RegExp('(?<![\\w\'’])' + esc + '(?![\\w\'’])', 'gi');
      var m;
      while ((m = re.exec(text))) {
        if (m[0] !== c.to) cands.push({ start: m.index, end: m.index + m[0].length, from: m[0], to: c.to, cat: 'mine', title: 'Your fix', why: 'From your own fixes list.', pr: pr });
        if (m[0].length === 0) re.lastIndex++;
      }
    });
    pr++;

    // Fixes pulled from the daily word-list update (signed data only: from, to, optional prev/next word lists)
    (opts.remote || []).forEach(function (c) {
      if (!c || typeof c.from !== 'string' || typeof c.to !== 'string' || !/[A-Za-z]/.test(c.from) || c.from.length > 40 || c.to.length > 60) return;
      var prevs = Array.isArray(c.prev) ? c.prev.map(function (w) { return String(w).toLowerCase(); }) : null;
      var nexts = Array.isArray(c.next) ? c.next.map(function (w) { return String(w).toLowerCase(); }) : null;
      var esc = c.from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      var re = new RegExp('(?<![\\w\'’])' + esc + '(?![\\w\'’])', 'gi');
      var m;
      while ((m = re.exec(text))) {
        if (m[0].length === 0) { re.lastIndex++; continue; }
        if (prevs) { var pm = text.slice(Math.max(0, m.index - 40), m.index).match(/([A-Za-z'’]+)\s+$/); if (!pm || prevs.indexOf(pm[1].toLowerCase().replace('’', "'")) < 0) continue; }
        if (nexts) { var nm = text.slice(m.index + m[0].length, m.index + m[0].length + 40).match(/^\s+([A-Za-z'’]+)/); if (!nm || nexts.indexOf(nm[1].toLowerCase().replace('’', "'")) < 0) continue; }
        var to = c.cat === 'dictation' ? c.to : matchCase(m[0], c.to);
        if (to !== m[0]) cands.push({ start: m.index, end: m.index + m[0].length, from: m[0], to: to, cat: c.cat === 'dictation' ? 'dictation' : 'spelling', title: c.title ? String(c.title).slice(0, 40) : 'Fix', why: c.why ? String(c.why).slice(0, 120) : 'From the latest word-list update.', pr: pr });
      }
    });
    pr++;

    R.forEach(function (r, idx) {
      if (r.tone > tone) return;
      r.re.lastIndex = 0;
      var m;
      while ((m = r.re.exec(text))) {
        if (m[0].length === 0) { r.re.lastIndex++; continue; }
        var to = typeof r.to === 'function' ? r.to.apply(null, m.concat([m.index, text])) : r.to;
        if (to == null || to === m[0]) continue;
        if (CASE_CATS[r.cat] && !(typeof r.to === 'function' && r.cat === 'grammar')) to = matchCase(m[0], to);
        if (to === m[0]) continue;
        cands.push({ start: m.index, end: m.index + m[0].length, from: m[0], to: to, cat: r.cat, title: r.title, why: r.why, pr: pr + idx });
      }
    });

    // Optional speller (the app passes one backed by its word list): words it does not know, with one clear fix
    var speller = opts.speller === false ? null : typeof opts.speller === 'function' ? opts.speller
      : (root.WWRSPELL && root.WWRSPELL.ready && root.WWRSPELL.ready() ? function (w) { return root.WWRSPELL.correct(w.toLowerCase()); } : null);
    if (speller) {
      var wre = /(?<![\w'’@#/.\-])[A-Za-z]{3,}(?![\w'’@/\-]|\.\w)/g, wm;
      while ((wm = wre.exec(text))) {
        var w = wm[0], lw = w.toLowerCase();
        if (w !== lw && w !== w.charAt(0) + w.slice(1).toLowerCase()) continue; // CAPS and mixed: leave
        if (w !== lw && !/(.)\1\1/i.test(w) && !/(?:^|[.!?]["')\]]*\s+|\n\s*)$/.test(text.slice(0, wm.index))) continue; // a capital mid-sentence is likely a name, unless a key was held (Grammmmar)
        if (SHORTHAND.hasOwnProperty(lw) || CONTRACTIONS.hasOwnProperty(lw) || SPELLING.hasOwnProperty(lw) || PRO_WORDS.hasOwnProperty(lw) || DAYS.hasOwnProperty(lw)) continue; // the rules own these
        var taken = cands.some(function (c) { return c.start < wm.index + w.length && c.end > wm.index; });
        if (taken) continue;
        var fix = null;
        try { fix = speller(w); } catch (e) { fix = null; }
        var midCap = w !== lw && !/(?:^|[.!?]["')\]]*\s+|\n\s*)$/.test(text.slice(0, wm.index)); // only a held key gets here
        if (fix && fix !== w) cands.push({ start: wm.index, end: wm.index + w.length, from: w, to: midCap ? fix : matchCase(w, fix), cat: 'spelling', title: 'Spelling', why: 'Not a word we know. Tap to skip it if it is a name.', pr: 900 });
      }
      var SP = root.WWRSPELL;
      if (SP && SP.rank && SP.known) {
        var overlaps = function (a, b) { return cands.some(function (c) { return c.start < b && c.end > a; }); };
        var atStart = function (i) { return /(?:^|[.!?]["')\]]*\s+|\n\s*)$/.test(text.slice(0, i)); };
        // A number-row slip inside a word: Nic3 -> Nice, y9u -> you (each digit sits right above its letter)
        var dre = /(?<![\w'’@#/.\-:$%+])[A-Za-z0-9]{3,24}(?![\w'’@/\-%]|\.\w|:\d)/g, dm;
        while ((dm = dre.exec(text))) {
          var tok = dm[0], letters = tok.replace(/[^A-Za-z]/g, '');
          if (!/\d/.test(tok) || letters.length < 2 || tok.replace(/[^0-9]/g, '').length > 2) continue;
          if (letters !== letters.toLowerCase() && tok.slice(1) !== tok.slice(1).toLowerCase()) continue; // CAPS codes, model numbers
          var ltok = tok.toLowerCase();
          if (SHORTHAND.hasOwnProperty(ltok) || ignore[ltok]) continue;
          var sw = ltok.replace(/\d/g, function (d) { return NUMROW[d]; });
          var good = function (x) { return SP.known(x) && SP.rank(x) && SP.rank(x) <= 30000; };
          var sw0 = ltok.replace(/\d/g, function (d) { return d === '0' ? 'o' : NUMROW[d]; }); // a zero for the letter o
          var hit = good(sw) ? sw : good(sw0) ? sw0 : null;
          if (!hit && /[a-z]\d+[a-z]/.test(ltok) && sw.length >= 4) { try { hit = SP.correct(sw); } catch (e) { hit = null; } if (hit && / /.test(hit)) hit = null; }
          if (!hit || overlaps(dm.index, dm.index + tok.length)) continue;
          cands.push({ start: dm.index, end: dm.index + tok.length, from: tok, to: matchCase(tok, hit), cat: 'spelling', title: 'Spelling', why: 'Looks like a number key got hit for the letter under it.', pr: 890 });
        }
        // Short words with one key slipped to its neighbour: thw -> the, yoi -> you, hpw -> how, ia -> is
        var sre = /(?<![\w'’@#/.\-])[A-Za-z]{2,3}(?![\w'’@/\-]|\.\w)/g, sm;
        while ((sm = sre.exec(text))) {
          var sw2 = sm[0], lw2 = sw2.toLowerCase();
          if (sw2 !== lw2 && !(sw2 === lw2.charAt(0).toUpperCase() + lw2.slice(1) && atStart(sm.index))) continue; // names, codes, states
          if (SHORTHAND.hasOwnProperty(lw2) || CONTRACTIONS.hasOwnProperty(lw2) || SPELLING.hasOwnProperty(lw2) || ignore[lw2] || SHORT_OK[lw2]) continue;
          if (SP.known(lw2) && !SHORT_TYPO[lw2]) continue; // a real word, even a rare one, stays
          if (overlaps(sm.index, sm.index + sw2.length)) continue;
          var found = [];
          for (var si = 0; si < lw2.length; si++) {
            var nb = KEYNB[lw2.charAt(si)] || '';
            for (var sj = 0; sj < nb.length; sj++) { var cw = lw2.slice(0, si) + nb.charAt(sj) + lw2.slice(si + 1); if (SHORT_COMMON[cw] && found.indexOf(cw) < 0) found.push(cw); }
          }
          if (found.length > 1) { found.sort(function (a, b) { return SP.rank(a) - SP.rank(b); }); if (SP.rank(found[1]) < SP.rank(found[0]) * 8) continue; }
          if (!found.length) continue;
          cands.push({ start: sm.index, end: sm.index + sw2.length, from: sw2, to: matchCase(sw2, found[0]), cat: 'spelling', title: 'Spelling', why: 'Looks like a finger hit the key next to it.', pr: 905 });
        }
      }
    }

    // personal "always allow" list
    cands = cands.filter(function (c) { return !ignore[c.from.toLowerCase()]; });

    cands.sort(function (a, b) { return a.start - b.start || a.pr - b.pr || (b.end - b.start) - (a.end - a.start); });
    var edits = [];
    var lastEnd = -1;
    cands.forEach(function (c) {
      if (c.start < lastEnd) return;
      if (c.start === lastEnd && c.start === c.end && edits.length && edits[edits.length - 1].end === c.start && edits[edits.length - 1].start === c.start) return;
      edits.push(c);
      lastEnd = c.end;
    });

    // Sentence-start capitals
    var starts = [];
    var re = /(^|[.!?]+["')\]]*\s+|\n+\s*)([a-z][\w'’]*)/g, m;
    while ((m = re.exec(text))) {
      var pos = m.index + m[1].length;
      var before = text.slice(0, m.index + (m[1].replace(/\s+$/, '').length));
      if (m[1] && /\.\.\.?$|…$/.test(m[1].trim())) continue; // ellipsis = keep going
      if (m[1] && /\.\s*$/.test(m[1]) && ABBREV.test(before)) continue;
      starts.push({ pos: pos, word: m[2] });
    }
    starts.forEach(function (s) {
      var w = s.word;
      if (/[A-Z]/.test(w.slice(1)) || /^(http|www)/i.test(w) || ignore[w.toLowerCase()]) return;
      var hit = null;
      for (var i = 0; i < edits.length; i++) {
        if (edits[i].start <= s.pos && edits[i].end > s.pos) { hit = edits[i]; break; }
      }
      if (hit) {
        if (hit.start === s.pos && /^[a-z]/.test(hit.to)) { hit.to = hit.to.charAt(0).toUpperCase() + hit.to.slice(1); }
        return;
      }
      var capEdit = { start: s.pos, end: s.pos + w.length, from: w, to: /^ok$/i.test(w) ? 'OK' : w.charAt(0).toUpperCase() + w.slice(1), cat: 'capital', title: 'Capital letter', why: 'Start each sentence with a capital letter.', pr: 0 };
      // insert sorted, make sure no overlap
      var ok = edits.every(function (e) { return e.end <= capEdit.start || e.start >= capEdit.end; });
      if (ok) edits.push(capEdit);
    });

    // Punctuation inside and at the end of the message (Clean and Pro)
    if (tone >= 1) {
      var free = function (a, b) { return edits.every(function (e) { return e.end <= a || e.start >= b || (e.start === e.end && (e.start === a || e.start === b) && a !== b); }) && edits.every(function (e) { return !(e.start === e.end && e.start === a && a === b); }); };
      // a period that closes a question: "Did you get my text. I sent it" -> "?"
      var qre = /(?<=^|[.!?]["')\]]*\s+|\n)([^.!?\n]+?)\.(?=["')\]]*(?:\s|$))/g, qm;
      while ((qm = qre.exec(text))) {
        var dot = qm.index + qm[0].length - 1;
        if (text.charAt(dot + 1) === '.' || text.charAt(dot - 1) === '.') continue;
        if (ABBREV.test(text.slice(0, dot + 1))) continue;
        if (!isQuestion(qm[1])) continue;
        if (!free(dot, dot + 1)) continue;
        edits.push({ start: dot, end: dot + 1, from: '.', to: '?', cat: 'punct', title: 'Question mark', why: 'This sentence asks something, so it ends with a question mark.', pr: 998 });
      }
      // lines with no end mark, followed by more lines
      var lines = text.split('\n'), off = 0;
      var GREET_LINE = /^\s*(?:hi|hey|hello|dear|good\s+(?:morning|afternoon|evening)|morning|thanks|thank\s+you|thanks\s+again|thank\s+you\s+again|many\s+thanks|best|best\s+regards|regards|kind\s+regards|warm\s+regards|sincerely|cheers|respectfully|love|take\s+care|all\s+the\s+best|talk\s+soon|see\s+you\s+soon|v\/r)\b/i;
      for (var li = 0; li < lines.length - 1; li++) {
        var ln = lines[li], lnT = ln.replace(/\s+$/, ''), lEnd = off + lnT.length;
        off += ln.length + 1;
        if (!/[A-Za-z0-9)]$/.test(lnT)) continue;
        if (!/\S/.test(lines.slice(li + 1).join(''))) continue;
        if (/^\s*(?:[-*•>#]|\d+[.)])/.test(lnT) || GREET_LINE.test(lnT)) continue;
        if (/(?:https?:|www\.|@)\S*$/i.test(lnT)) continue;
        var lastS = lnT.split(/[.!?]["')\]]*\s+/).pop();
        var nW = lastS.split(/\s+/).filter(Boolean).length;
        if (/^\s*(?:[A-Z][\w'’.&-]*\s*){1,4}$/.test(lnT) && nW <= 4) continue; // a name or heading line
        var mark = isQuestion(lastS) ? '?' : nW >= 4 ? '.' : '';
        if (!mark) continue;
        var pre = edits.filter(function (e) { return e.end === lEnd && /[.!?]$/.test(e.to); }).length;
        if (pre || !free(lEnd, lEnd)) continue;
        edits.push({ start: lEnd, end: lEnd, from: '', to: mark, cat: 'punct', title: mark === '?' ? 'Question mark' : 'End punctuation', why: mark === '?' ? 'This line asks something, so it ends with a question mark.' : 'End this sentence with a period.', pr: 999 });
      }
      // the very end
      var t = text.replace(/\s+$/, '');
      var words = t.split(/\s+/).filter(Boolean).length;
      if (words >= 3 && /[A-Za-z0-9)]$/.test(t)) {
        var endPos = t.length;
        var covered = edits.some(function (e) { return e.end === endPos && /[.!?]$/.test(e.to); });
        var lastWord = (t.match(/[^\s]+$/) || [''])[0];
        // where does the last sentence start? after the last end mark, line break, or a mark we just added
        var sStart = 0, bm, bre = /[.!?]["')\]]*\s+|\n/g;
        while ((bm = bre.exec(t))) sStart = bm.index + bm[0].length;
        edits.forEach(function (e) { if (e.start >= sStart && e.end < endPos && /[.!?]\s*$/.test(e.to) && e.cat === 'punct') sStart = e.end; });
        var lastSent = t.slice(sStart);
        var lastLine = t.slice(t.lastIndexOf('\n') + 1);
        var nameLine = t.indexOf('\n') >= 0 && /^\s*(?:[A-Z][\w'’.&-]*\s*){1,4}$/.test(lastLine);
        if (!covered && !nameLine && !/^(https?:|www\.)/i.test(lastWord) && !/@/.test(lastWord)) {
          edits.push({ start: endPos, end: endPos, from: '', to: isQuestion(lastSent) ? '?' : '.', cat: 'punct', title: 'End punctuation', why: 'End the message with a period or question mark.', pr: 999 });
        }
      }
      // capital letter after a sentence break we added in the middle
      edits.slice().forEach(function (e) {
        if (e.cat !== 'punct' || !/[.?!]\s+$/.test(e.to)) return;
        var nm2 = text.slice(e.end).match(/^[a-z][\w'’]*/);
        if (!nm2) return;
        var a = e.end, b = e.end + nm2[0].length;
        var hit = null;
        edits.forEach(function (x) { if (x !== e && x.start < b && x.end > a) hit = x; });
        if (hit) { if (hit.start === a && /^[a-z]/.test(hit.to)) hit.to = hit.to.charAt(0).toUpperCase() + hit.to.slice(1); return; }
        var w2 = nm2[0];
        edits.push({ start: a, end: b, from: w2, to: /^i$/.test(w2) ? 'I' : w2.charAt(0).toUpperCase() + w2.slice(1), cat: 'capital', title: 'Capital letter', why: 'Start each sentence with a capital letter.', pr: 0 });
      });
    }

    edits.sort(function (a, b) { return a.start - b.start || a.end - b.end; });
    edits.forEach(function (e) { e.id = e.start + ':' + e.end + ':' + e.to; delete e.pr; });

    return { edits: edits, score: scoreOf(text, edits) };
  }

  function scoreOf(text, edits) {
    var wordCount = Math.max(1, text.split(/\s+/).filter(Boolean).length);
    var weight = edits.reduce(function (s, e) { return s + (e.cat === 'tone' || e.cat === 'textspeak' ? 0.4 : e.cat === 'spacing' || e.cat === 'punct' ? 0.5 : 1); }, 0);
    return edits.length ? Math.max(0, Math.min(99, Math.round(100 - (weight / wordCount) * 120))) : 100;
  }

  // Two passes: fix the misspelled words first, then check again so the comma,
  // run-on and question rules can see the real words ("Nic3 to meet y9u Sean, let me know").
  function check(text, opts) {
    var r1 = checkOnce(text, opts);
    var base = r1.edits.filter(function (e) { return (e.cat === 'spelling' || e.cat === 'textspeak' || e.cat === 'mine') && e.end > e.start && e.to !== e.from; });
    if (!base.length) return r1;
    var t2 = apply(text, base), r2;
    try { r2 = checkOnce(t2, opts); } catch (err) { return r1; }
    var regs = [], d = 0;
    base.forEach(function (b) { var ns = b.start + d; d += b.to.length - (b.end - b.start); regs.push({ b: b, ns: ns, ne: ns + b.to.length, used: false }); });
    var orig = function (p) { var o = p; regs.forEach(function (r) { if (r.ne <= p) o -= r.b.to.length - (r.b.end - r.b.start); }); return o; };
    var out = [];
    r2.edits.forEach(function (e) {
      var hit = regs.filter(function (r) { return r.ns < Math.max(e.end, e.start + 1) && Math.min(e.start, e.end - 1) < r.ne && (e.end > e.start ? (r.ns < e.end && e.start < r.ne) : (r.ns < e.start && e.start < r.ne)); });
      if (!hit.length) { var a = orig(e.start), z = orig(e.end); var c = {}; for (var k in e) c[k] = e[k]; c.start = a; c.end = z; c.from = text.slice(a, z); out.push(c); return; }
      if (hit.some(function (r) { return r.used; })) return;
      var A = Math.min(e.start, hit[0].ns), B = Math.max(e.end, hit[hit.length - 1].ne);
      var oa = orig(A), ob = orig(B);
      var to = t2.slice(A, e.start) + e.to + t2.slice(e.end, B);
      var src = e.cat === 'capital' ? hit[0].b : e;
      hit.forEach(function (r) { r.used = true; });
      out.push({ start: oa, end: ob, from: text.slice(oa, ob), to: to, cat: src.cat, title: src.title, why: src.why });
    });
    regs.forEach(function (r) { if (!r.used) out.push(r.b); });
    out.sort(function (a, b) { return a.start - b.start || a.end - b.end; });
    var edits = [], lastEnd = -1;
    out.forEach(function (e) {
      if (e.start < lastEnd || (e.start === e.end && e.start === lastEnd && edits.length && edits[edits.length - 1].start === e.start && edits[edits.length - 1].end === e.start)) return;
      if (e.to === e.from) return;
      e.id = e.start + ':' + e.end + ':' + e.to; delete e.pr;
      edits.push(e); lastEnd = e.end;
    });
    return { edits: edits, score: scoreOf(text, edits) };
  }

  function apply(text, edits, skip) {
    skip = skip || {};
    var out = '', at = 0;
    edits.forEach(function (e) {
      if (skip[e.id]) return;
      out += text.slice(at, e.start) + e.to;
      at = e.end;
    });
    return out + text.slice(at);
  }

  var api = { check: check, apply: apply, version: '2.9.0', ruleCount: function () { return R.length + Object.keys(SPELLING).length + Object.keys(CONTRACTIONS).length; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.WWR = api;
})(this);
