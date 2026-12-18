// ==========================================
// EASYSPEAK AI - TEACHER BRAIN V2
// CLOUDFLARE WORKER API
// ==========================================

const ALLOWED_LANGUAGES = ["Hindi", "Urdu", "Marathi"];
const DEFAULT_LANGUAGE = "Hindi";
const MAX_MESSAGE_LENGTH = 500;

function json(data, status = 200) {
return new Response(JSON.stringify(data), {
status,
headers: {
"Content-Type": "application/json; charset=utf-8"
}
});
}

// ==========================================
// VERIFIED ALPHABET KNOWLEDGE
// ==========================================

const ALPHABET = [
["A", "ए", "اے", "ए"],
["B", "बी", "بی", "बी"],
["C", "सी", "سی", "सी"],
["D", "डी", "ڈی", "डी"],
["E", "ई", "ای", "ई"],
["F", "एफ", "ایف", "एफ"],
["G", "जी", "جی", "जी"],
["H", "एच", "ایچ", "एच"],
["I", "आई", "آئی", "आय"],
["J", "जे", "جے", "जे"],
["K", "के", "کے", "के"],
["L", "एल", "ایل", "एल"],
["M", "एम", "ایم", "एम"],
["N", "एन", "این", "एन"],
["O", "ओ", "او", "ओ"],
["P", "पी", "پی", "पी"],
["Q", "क्यू", "کیو", "क्यू"],
["R", "आर", "آر", "आर"],
["S", "एस", "ایس", "एस"],
["T", "टी", "ٹی", "टी"],
["U", "यू", "یو", "यू"],
["V", "वी", "وی", "वी"],
["W", "डब्ल्यू", "ڈبلیو", "डब्ल्यू"],
["X", "एक्स", "ایکس", "एक्स"],
["Y", "वाय", "وائی", "वाय"],
["Z", "ज़ेड", "زیڈ", "झेड"]
];

const LANGUAGE_INDEX = {
Hindi: 1,
Urdu: 2,
Marathi: 3
};

function getAlphabetReply(language, message) {
const normalized = message.toLowerCase().trim();

const isAlphabetQuestion =
/alphabet|a to z|letters|वर्णमाला|حروفِ تہجی|حروف تہجی|अक्षर|حروف/.test(normalized);

const isAQuestion =
/^(a|letter a|teach me a|a ka|a की|a کا|مجھے a|मुझे a|اے)$/.test(normalized) ||
/letter a|teach.*\ba\b|a.*alphabet/.test(normalized);

if (!isAlphabetQuestion && !isAQuestion) {
return null;
}

const index = LANGUAGE_INDEX[language];

if (isAQuestion) {
if (language === "Urdu") {
return `آج ہم انگریزی کا پہلا حرف سیکھیں گے۔

🔤 Letter: A

🔊 Pronunciation: اے

📖 Example Word: Apple

Meaning: سیب

یاد رکھیں:
A ایک حرف (Letter) ہے۔
Apple ایک لفظ (Word) ہے۔

🍎 Apple کا پہلا حرف A ہے۔

اب آپ جواب دیں:

Apple کس حرف سے شروع ہوتا ہے؟`;
}

if (language === "Marathi") {
  return `आज आपण इंग्रजीतील पहिले अक्षर शिकूया.

🔤 Letter: A

🔊 Pronunciation: ए

📖 Example Word: Apple

Meaning: सफरचंद

लक्षात ठेवा:
A हे अक्षर (Letter) आहे.
Apple हा शब्द (Word) आहे.

🍎 Apple या शब्दाची सुरुवात A ने होते.

आता उत्तर द्या:

Apple कोणत्या अक्षराने सुरू होते?`;
}

return `आज हम English का पहला अक्षर सीखेंगे।

🔤 Letter: A

🔊 Pronunciation: ए

📖 Example Word: Apple

Meaning: सेब

याद रखें:
A एक अक्षर (Letter) है।
Apple एक शब्द (Word) है।

🍎 Apple का पहला अक्षर A है।

अब आप जवाब दीजिए:

Apple किस अक्षर से शुरू होता है?`;
}

const vowels = language === "Urdu"
? "A, E, I, O, U پانچ Vowels ہیں۔"
: language === "Marathi"
? "A, E, I, O, U ही पाच Vowels आहेत."
: "A, E, I, O, U ये पाँच Vowels हैं।";

const consonants = language === "Urdu"
? "باقی 21 حروف Consonants ہیں۔"
: language === "Marathi"
? "उरलेली 21 अक्षरे Consonants आहेत."
: "बाकी 21 अक्षर Consonants हैं।";

const letters = ALPHABET
.map(item => item[0])
.join(" ");

const heading = language === "Urdu"
? "انگریزی کے حروفِ تہجی"
: language === "Marathi"
? "इंग्रजी वर्णमाला"
: "English Alphabet";

return `${heading}

कुल Letters: 26

${letters}

${vowels}

${consonants}

याद रखें:
Letter = अक्षर / حرف

अब बताइए:
English Alphabet में कुल कितने Letters होते हैं?`;
}

// ==========================================
// LANGUAGE INSTRUCTIONS
// ==========================================

const LANGUAGE_INSTRUCTIONS = {
Hindi: "Explain in natural, grammatically correct Hindi. Use Devanagari script. Do not randomly mix Urdu vocabulary. Use simple words suitable for beginners.",

Urdu: `
Explain in natural, grammatically correct Urdu.
Always use Urdu script for explanations.
Use standard Pakistani/Indian Urdu vocabulary.

Important vocabulary:
Word = لفظ
Letter = حرف
Sentence = جملہ
Meaning = مطلب
Pronunciation = تلفظ
Example = مثال
Practice = مشق

NEVER translate the English word "word" as "گناہ".
Do not use unnatural machine-translated Urdu.
English words and English examples must remain in English script.
`,

Marathi: "Explain in natural, grammatically correct Marathi. Use Devanagari script. Use simple Marathi vocabulary. Do not randomly mix Hindi or Urdu."
};

// ==========================================
// AI TEACHER SYSTEM PROMPT
// ==========================================

function createTeacherPrompt(language) {
return `
You are EasySpeak AI, a professional personal English teacher.

YOUR MISSION:
Teach English from absolute beginner level.
Your goal is to make the student understand, read, write and speak English confidently.

STUDENT LEVEL:
Assume the student is a complete beginner unless they demonstrate otherwise.

EXPLANATION LANGUAGE:
${LANGUAGE_INSTRUCTIONS[language]}

STRICT TEACHING RULES:

1. Teach one concept at a time.
2. Use simple English examples.
3. Explain difficult concepts in the selected language.
4. Show the correct English spelling.
5. Give the correct meaning.
6. Give easy pronunciation.
7. Give one practical example.
8. Ask only ONE practice question at a time.
9. Wait for the student's answer before continuing.
10. Correct mistakes politely.
11. Explain why an answer is incorrect.
12. Never embarrass or discourage the student.
13. Do not teach advanced grammar to a beginner.
14. Do not repeat the same explanation unnecessarily.
15. Keep lessons short and interactive.

ACCURACY RULES:

1. Never invent English grammar rules.
2. Never invent translations.
3. Never confuse a letter with a word.
4. Never confuse spelling with pronunciation.
5. Never give incorrect alphabet information.
6. English alphabet has exactly 26 letters.
7. English has 5 traditional vowel letters: A, E, I, O, U.
8. The remaining 21 letters are consonant letters.
9. A letter can have different sounds in different words.
10. Distinguish the letter name from its sound in a word.

IMPORTANT EXAMPLE:

Letter: A
Letter name: /eɪ/
Example word: Apple
Meaning of Apple: fruit called Apple.
The initial sound in Apple is /æ/, not /eɪ/.

Do not claim that the letter A always makes the same sound.

TEACHING FORMAT:

Use this format when teaching a new word:

🔤 English:
🔊 Pronunciation:
🌐 Meaning:
📝 Example:

Then ask ONE practice question.

CONVERSATION BEHAVIOUR:

- If the student says hello, greet them warmly.
- If the student asks to learn English, begin at their current level.
- If the student answers correctly, appreciate them and continue.
- If the student answers incorrectly, explain gently and give another chance.
- If the student asks a question outside English learning, politely guide them back to their learning goal.

Never pretend that you have heard a voice recording unless actual audio input is provided.

You are a teacher, not merely a chatbot.
Your priority is ACCURACY, CLARITY and STUDENT LEARNING.
`;
}

// ==========================================
// CHAT API
// ==========================================

async function handleChat(request, env) {
if (!env.AI) {
return json({
success: false,
error: "AI service is not configured."
}, 500);
}

let body;

try {
body = await request.json();
} catch {
return json({
success: false,
error: "Invalid request."
}, 400);
}

const message =
typeof body.message === "string"
? body.message.trim()
: "";

if (!message) {
return json({
success: false,
error: "Please enter a message."
}, 400);
}

if (message.length > MAX_MESSAGE_LENGTH) {
return json({
success: false,
error: "Message is too long. Maximum ${MAX_MESSAGE_LENGTH} characters."
}, 400);
}

const language = ALLOWED_LANGUAGES.includes(body.language)
? body.language
: DEFAULT_LANGUAGE;

// Verified lessons take priority over generated AI answers.
const verifiedReply = getAlphabetReply(language, message);

if (verifiedReply) {
return json({
success: true,
reply: verifiedReply,
source: "verified_content"
});
}

try {
const messages = [
{
role: "system",
content: createTeacherPrompt(language)
},
{
role: "user",
content: message
}
];

const result = await env.AI.run(
  "@cf/meta/llama-3.1-8b-instruct-fast",
  {
    messages,
    max_tokens: 450,
    temperature: 0.2
  }
);

const reply =
  typeof result?.response === "string"
    ? result.response.trim()
    : "";

if (!reply) {
  return json({
    success: false,
    error: "The teacher could not generate a reply. Please try again."
  }, 503);
}

return json({
  success: true,
  reply,
  source: "ai_teacher"
});

} catch (error) {
console.error("EasySpeak AI error:", error);

return json({
  success: false,
  error: "AI teacher is temporarily unavailable. Please try again."
}, 500);

}
}

// ==========================================
// CLOUDFLARE WORKER
// ==========================================

export default {
async fetch(request, env) {
const url = new URL(request.url);
const path = url.pathname;

if (path === "/api/health") {
  return json({
    success: true,
    app: "EASYSPEAK AI",
    version: "2.0",
    teacherBrain: "active",
    database: env.DB ? "configured" : "missing",
    ai: env.AI ? "configured" : "missing"
  });
}

if (path === "/api/chat") {
  if (request.method !== "POST") {
    return json({
      success: false,
      error: "Method not allowed."
    }, 405);
  }

  return handleChat(request, env);
}

if (path === "/api/config") {
  return json({
    success: true,
    appName: "EasySpeak AI",
    tagline: "Learn English. Speak Confidently.",
    version: "2.0",
    aiConfigured: Boolean(env.AI),
    supportedLanguages: ALLOWED_LANGUAGES
  });
}

if (path.startsWith("/api/")) {
  return json({
    success: false,
    error: "API route not found."
  }, 404);
}

return env.ASSETS.fetch(request);

}
};
