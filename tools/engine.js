/* We Write Right grammar engine v2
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
    jsut: 'just', konw: 'know', knwo: 'know', thnk: 'think', abotu: 'about', yuor: 'your'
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
  var YOURE_NEXT = 'going|doing|coming|welcome|right|wrong|late|early|so|very|not|being|gonna|always|never|awesome|amazing|crazy|kidding|joking|sure|done|still|really|too|such|just|probably|getting|having|making|taking|looking|working|telling|saying|talking|trying|leaving|supposed|the|a|an|gonna|lucky|hilarious|funny|sweet|beautiful|right';
  var THEYRE_NEXT = 'going|coming|doing|getting|gonna|trying|leaving|making|having|saying|talking|working|looking|being|really|always|never|still|probably|supposed|not';
  var ITS_NEXT = 'a|an|the|not|been|going|gonna|so|very|too|ok|okay|fine|about|just|really|still|over|time|me|you|him|her|them|cold|hot|late|early|good|bad|great|fun|hard|easy|true|crazy|raining|getting|only|almost|like|all|my|your|our|their|his|important|possible|nice|cool|awesome|done|here|there|on|off|kinda';
  var TOO_NEXT = 'much|many|late|early|soon|hard|fast|long|short|bad|big|small|far|high|low|hot|cold|expensive|busy|tired|young|old|easy|loud|slow|sweet|funny';
  var COMPARATIVES = 'more|less|better|worse|rather|other|bigger|smaller|faster|slower|older|younger|higher|lower|greater|fewer|harder|easier|cheaper|longer|shorter|nicer|smarter|stronger|happier|larger|sooner|further|farther|taller|richer|worse';
  var DAYS = { monday: 'Monday', tuesday: 'Tuesday', wednesday: 'Wednesday', thursday: 'Thursday', friday: 'Friday', saturday: 'Saturday', sunday: 'Sunday', january: 'January', february: 'February', april: 'April', june: 'June', july: 'July', september: 'September', october: 'October', november: 'November', december: 'December', christmas: 'Christmas', thanksgiving: 'Thanksgiving', english: 'English', spanish: 'Spanish', american: 'American', mexican: 'Mexican', facebook: 'Facebook', google: 'Google', instagram: 'Instagram', iphone: 'iPhone', ipad: 'iPad', youtube: 'YouTube', wifi: 'Wi-Fi', tv: 'TV' };

  // Text speak: [pattern word, replacement, minTone]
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
  function rule(tone, cat, re, to, title, why) { R.push({ tone: tone, cat: cat, re: re, to: to, title: title, why: why }); }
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

  // Repeated word ("the the")
  rule(0, 'grammar', /(?<![\w'’])([A-Za-z]+)(\s+)\1(?![\w'’])/gi, function (m, w) {
    if (/^(that|had|is|do|bye|ha|no|very|so|really|go|yes|now|hey|well)$/i.test(w)) return null;
    return w;
  }, 'Repeated word', 'The same word shows up twice in a row.');

  // Days, months, names that need capitals
  rule(0, 'capital', new RegExp('(?<![\\w\'’@#/.])(' + Object.keys(DAYS).join('|') + ')(?![\\w\'’@.])', 'g'),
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

  var CASE_CATS = { phrase: 1, apostrophe: 1, word: 1, grammar: 1, spelling: 1, textspeak: 1, tone: 1 };
  var ABBREV = /(?:^|\s)(?:e\.g|i\.e|etc|vs|mr|mrs|ms|dr|st|jr|sr|approx|no|inc|ltd|co|ave|blvd)\.$/i;

  function check(text, opts) {
    opts = opts || {};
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

    // End punctuation (Clean and Pro)
    if (tone >= 1) {
      var t = text.replace(/\s+$/, '');
      var words = t.split(/\s+/).filter(Boolean).length;
      if (words >= 3 && /[A-Za-z0-9)]$/.test(t)) {
        var endPos = t.length;
        var covered = edits.some(function (e) { return e.end === endPos && /[.!?]$/.test(e.to); });
        var lastWord = (t.match(/[^\s]+$/) || [''])[0];
        if (!covered && !/^(https?:|www\.)/i.test(lastWord) && !/@/.test(lastWord)) {
          edits.push({ start: endPos, end: endPos, from: '', to: /^(who|what|when|where|why|how|are|is|do|does|did|can|could|would|will|should)\b/i.test(t.split(/[.!?]\s+/).pop()) ? '?' : '.', cat: 'punct', title: 'End punctuation', why: 'End the message with a period or question mark.', pr: 999 });
        }
      }
    }

    edits.sort(function (a, b) { return a.start - b.start || a.end - b.end; });
    edits.forEach(function (e) { e.id = e.start + ':' + e.end + ':' + e.to; delete e.pr; });

    var wordCount = Math.max(1, text.split(/\s+/).filter(Boolean).length);
    var weight = edits.reduce(function (s, e) { return s + (e.cat === 'tone' || e.cat === 'textspeak' ? 0.4 : e.cat === 'spacing' || e.cat === 'punct' ? 0.5 : 1); }, 0);
    var score = edits.length ? Math.max(0, Math.min(99, Math.round(100 - (weight / wordCount) * 120))) : 100;
    return { edits: edits, score: score };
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

  var api = { check: check, apply: apply, version: '2.0.0', ruleCount: function () { return R.length + Object.keys(SPELLING).length + Object.keys(CONTRACTIONS).length; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.WWR = api;
})(this);
