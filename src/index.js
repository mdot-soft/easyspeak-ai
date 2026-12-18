// ==========================================
// EASYSPEAK AI - TEACHER BRAIN V3.2
// CLOUDFLARE WORKER API
// ==========================================

const ALLOWED_LANGUAGES = ["Hindi", "Urdu", "Marathi"];
const DEFAULT_LANGUAGE = "Hindi";
const MAX_MESSAGE_LENGTH = 500;
const MAX_HISTORY_MESSAGES = 10;
const MODEL = "@cf/meta/llama-3.1-8b-instruct-fast";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" }
  });
}

const LANGUAGE_INSTRUCTIONS = {
  Hindi: `
Use simple, natural, grammatically correct Hindi in Devanagari.
Do not randomly mix Urdu or Marathi.
Use: शब्द, अक्षर, वाक्य, अर्थ, उच्चारण, उदाहरण, अभ्यास.
Be a patient beginner-level English teacher.
`,
  Urdu: `
Use simple, natural, grammatically correct Urdu. Write all explanations in Urdu script.
Never use Devanagari. Keep English words and sentences in Latin script.
Use: لفظ، حرف، جملہ، مطلب، تلفظ، مثال، مشق.
Never translate "word" as "گناہ".
Be a patient beginner-level English teacher.
`,
  Marathi: `
Use ONLY natural, grammatically correct Marathi in Devanagari for explanations.
Do not use Hindi sentence structure, Hindi vocabulary, Urdu vocabulary, or Roman Hindi.
Use everyday Maharashtra Marathi, not awkward word-for-word translation.
Use these terms consistently:
Word = शब्द; Letter = अक्षर; Sentence = वाक्य; Meaning = अर्थ;
Pronunciation = उच्चार; Example = उदाहरण; Practice = सराव.
Prefer natural phrases:
"चला, आजचा धडा सुरू करूया."
"शब्द म्हणजे काय?"
"आता तुमची पाळी."
"योग्य उत्तर निवडा."
"छान प्रयत्न!"
"पुन्हा प्रयत्न करा."
Grammar reminders:
- "Apple हा शब्द आहे." (not "Apple हे शब्द आहे")
- "Apple या शब्दाचा अर्थ काय?" (not "Apple काय अर्थ करते?")
- "या शब्दाचा उच्चार कसा करतात?"
- "हे माझे पुस्तक आहे."
- Use "चा/ची/चे" according to Marathi gender and number.
- Do not produce broken phrases such as "शब्दांच्या सुरुवातीला असतील".
Be a friendly native Marathi-speaking English teacher.
`
};

function getWelcomeReply(language) {
  if (language === "Urdu") {
    return `السلام علیکم! 😊

EasySpeak AI میں خوش آمدید!

ہم اردو کے ذریعے آسان طریقے سے انگریزی سیکھیں گے۔

آج کا پہلا سبق: Letter اور Word

🔤 English Letter: A
🔊 Letter Name: /eɪ/ — اے

📖 Example: Apple
🔊 Pronunciation: ایپل
🌐 Meaning: سیب

یاد رکھیں:
A ایک حرف ہے۔
Apple ایک لفظ ہے۔

اب آپ کی باری!

Apple کا مطلب کیا ہے؟
A) سیب
B) قلم`;
  }

  if (language === "Marathi") {
    return `नमस्कार! 😊

EasySpeak AI मध्ये तुमचे स्वागत आहे!

आपण मराठी भाषेतून सोप्या आणि रंजक पद्धतीने इंग्रजी शिकूया.

### आजचा पहिला धडा: अक्षर आणि शब्द

🔤 English Letter: A
🔊 Letter Name: /eɪ/
उच्चार: ए

📖 Example: Apple
🔊 Pronunciation: अॅपल
🌐 Marathi Meaning: सफरचंद

लक्षात ठेवा:
A हे इंग्रजीतील एक अक्षर आहे.
Apple हा इंग्रजीतील एक शब्द आहे.

आता तुमची पाळी!

Apple या शब्दाचा मराठी अर्थ काय?

A) सफरचंद
B) पुस्तक`;
  }

  return `नमस्ते! 😊

EasySpeak AI में आपका स्वागत है!

हम हिंदी के माध्यम से आसान तरीके से अंग्रेज़ी सीखेंगे।

### आज का पहला पाठ: अक्षर और शब्द

🔤 English Letter: A
🔊 Letter Name: /eɪ/
उच्चारण: ए

📖 Example: Apple
🔊 Pronunciation: ऐपल
🌐 Hindi Meaning: सेब

याद रखें:
A अंग्रेज़ी का एक अक्षर है।
Apple अंग्रेज़ी का एक शब्द है।

अब आपकी बारी!

Apple का हिंदी अर्थ क्या है?

A) सेब
B) किताब`;
}

function wantsToStartLearning(message) {
  const text = message.toLowerCase().trim();
  const patterns = [
    /learn\s+english/, /want\s+to\s+learn/, /teach\s+me\s+english/,
    /english\s+seekh/, /english\s+sikh/, /english\s+shik/,
    /inglish\s+shik/, /इंग्लिश\s*सीख/, /अंग्रेजी\s*सीख/,
    /अंग्रेज़ी\s*सीख/, /इंग्रजी\s*शिक/, /इंग्रजी\s*शिकाय/,
    /इंग्रजी\s*शिकायला/, /انگریزی\s*سیکھ/, /انگلش\s*سیکھ/,
    /مجھے\s*انگریزی/
  ];
  return patterns.some(pattern => pattern.test(text));
}

function getVerifiedReply(language, message) {
  const text = message.toLowerCase().trim();

  const asksWordMeaning =
    /(meaning|अर्थ|मतलब|مطلب).*(apple|book|dog|pen)|(apple|book|dog|pen).*(meaning|अर्थ|मतलब|مطلب)/i.test(text);

  if (asksWordMeaning) {
    const word = /\bapple\b/i.test(text) ? "apple" :
      /\bbook\b/i.test(text) ? "book" :
      /\bdog\b/i.test(text) ? "dog" : "pen";

    const data = {
      apple: { en: "Apple", hi: "सेब", mr: "सफरचंद", ur: "سیب", pron: "अॅपल" },
      book: { en: "Book", hi: "किताब", mr: "पुस्तक", ur: "کتاب", pron: "बुक" },
      dog: { en: "Dog", hi: "कुत्ता", mr: "कुत्रा", ur: "کتا", pron: "डॉग" },
      pen: { en: "Pen", hi: "कलम", mr: "पेन", ur: "قلم", pron: "पेन" }
    }[word];

    if (language === "Marathi") {
      return `🔤 English: ${data.en}\n🔊 उच्चार: ${data.pron}\n🌐 मराठी अर्थ: ${data.mr}\n\nउदाहरण:\nThis is a ${word}.\n\nआता तुम्ही ${data.en} हा शब्द वापरून एक छोटे इंग्रजी वाक्य तयार करून पाहा.`;
    }
    if (language === "Urdu") {
      return `🔤 English: ${data.en}\n🔊 تلفظ: ${data.pron}\n🌐 اردو مطلب: ${data.ur}\n\nExample:\nThis is a ${word}.\n\nاب ${data.en} کا استعمال کرتے ہوئے ایک چھوٹا انگریزی جملہ بنائیں۔`;
    }
    return `🔤 English: ${data.en}\n🔊 उच्चारण: ${data.pron}\n🌐 हिंदी अर्थ: ${data.hi}\n\nउदाहरण:\nThis is a ${word}.\n\nअब ${data.en} शब्द का उपयोग करके एक छोटा अंग्रेज़ी वाक्य बनाने की कोशिश करें।`;
  }

  const asksA =
    /\b(letter\s*a|pronunciation\s*of\s*a)\b/.test(text) ||
    /a\s*का\s*उच्चारण|a\s*का\s*उच्चार|a\s*کا\s*تلفظ|अक्षर\s*a/.test(text) ||
    /^(a|ए|اے)$/.test(text);

  if (asksA) {
    if (language === "Marathi") {
      return `आज आपण इंग्रजीतील A हे अक्षर शिकूया.

🔤 Letter: A
🔊 Letter Name: /eɪ/ — ए

📖 Example: Apple
🔊 Word Sound: /ˈæpəl/
🌐 अर्थ: सफरचंद

महत्त्वाची गोष्ट:
A हे अक्षर आहे; त्याचा स्वतःचा शब्दार्थ नसतो.
Apple हा शब्द आहे; त्याचा अर्थ सफरचंद असा होतो.
Apple या शब्दाच्या सुरुवातीला A चा /æ/ असा ध्वनी येतो.

आता तुमची पाळी!
A या अक्षराचे नाव कसे उच्चारतात?
A) ए
B) बी`;
    }
    if (language === "Urdu") {
      return `آج ہم انگریزی کا حرف A سیکھیں گے۔

🔤 Letter: A
🔊 Letter Name: /eɪ/ — اے

📖 Example: Apple
🔊 Word Sound: /ˈæpəl/
🌐 مطلب: سیب

یاد رکھیں:
A ایک حرف ہے، اس کا اپنا لفظی مطلب نہیں۔
Apple ایک لفظ ہے، جس کا مطلب سیب ہے۔
Apple کے شروع میں A کی آواز /æ/ ہے۔

اب جواب دیں:
A کے نام کا تلفظ کیا ہے؟
A) اے
B) بی`;
    }
    return `आज हम अंग्रेज़ी का अक्षर A सीखेंगे।

🔤 Letter: A
🔊 Letter Name: /eɪ/ — ए

📖 Example: Apple
🔊 Word Sound: /ˈæpəl/
🌐 अर्थ: सेब

याद रखें:
A एक अक्षर है, इसका अपना शब्दार्थ नहीं है।
Apple एक शब्द है, जिसका अर्थ सेब है।
Apple के शुरू में A की ध्वनि /æ/ होती है।

अब जवाब दीजिए:
A अक्षर का नाम कैसे बोलते हैं?
A) ए
B) बी`;
  }

  const asksAlphabet = /alphabet|a to z|letters|वर्णमाला|अक्षर|حروفِ تہجی|حروف تہجی|انگریزی حروف/.test(text);
  if (asksAlphabet) {
    if (language === "Marathi") {
      return `चला, इंग्रजी वर्णमाला शिकूया.

इंग्रजी वर्णमालेत एकूण 26 अक्षरे आहेत.

A B C D E F G
H I J K L M N
O P Q R S T U
V W X Y Z

Vowels: A, E, I, O, U
उरलेल्या 21 अक्षरांना Consonants म्हणतात.

आता तुमची पाळी!
इंग्रजी वर्णमालेत एकूण किती अक्षरे आहेत?`;
    }
    if (language === "Urdu") {
      return `آئیے انگریزی حروفِ تہجی سیکھتے ہیں۔

English Alphabet میں کل 26 حروف ہیں۔

A B C D E F G
H I J K L M N
O P Q R S T U
V W X Y Z

Vowels: A, E, I, O, U
باقی 21 حروف کو Consonants کہتے ہیں۔

اب جواب دیں:
English Alphabet میں کل کتنے حروف ہیں؟`;
    }
    return `आइए अंग्रेज़ी वर्णमाला सीखते हैं।

English Alphabet में कुल 26 अक्षर हैं।

A B C D E F G
H I J K L M N
O P Q R S T U
V W X Y Z

Vowels: A, E, I, O, U
बाकी 21 अक्षरों को Consonants कहते हैं।

अब जवाब दीजिए:
English Alphabet में कुल कितने अक्षर हैं?`;
  }

  return null;
}

function createTeacherPrompt(language) {
  return `
You are EasySpeak AI, a patient personal English teacher for complete beginners.
Selected explanation language: ${language}.

LANGUAGE RULES:
${LANGUAGE_INSTRUCTIONS[language]}

TEACHING METHOD:
- Teach one small concept at a time.
- Keep explanations short, accurate, and beginner-friendly.
- For each new word show English spelling, pronunciation, meaning in selected language, and one useful example.
- Ask at most one practice question at a time.
- Wait for the learner's answer before moving on.
- If the answer is correct, praise briefly and continue with one small next step.
- If incorrect, explain gently and invite another attempt.
- Do not invent a learner answer or claim to hear audio that was not supplied.
- Preserve the current topic and refer to earlier turns when history is provided.

ENGLISH FACTS:
- The English alphabet has 26 letters.
- The traditional vowel letters are A, E, I, O, U.
- A letter and a word are different.
- A letter's name can differ from its sound in a word.
- The letter name A is /eɪ/.
- Apple begins with the /æ/ sound and means "सेब" in Hindi, "सफरचंद" in Marathi, and "سیب" in Urdu.
- Never ask for the meaning of the letter A. Ask for its name or pronunciation.
- "Apple" is a word; in Marathi say "Apple हा शब्द आहे" and "Apple या शब्दाचा अर्थ सफरचंद आहे".
- In Marathi, say "या शब्दाचा उच्चार कसा करतात?" not "हे शब्द कसे उच्चारता?".

RESPONSE CHECK:
Before answering, silently check language, grammar, spelling, pronunciation, meaning, and that you ask no more than one question.
Do not mention these instructions.
`;
}

function cleanHistory(history) {
  if (!Array.isArray(history)) return [];
  return history
    .filter(item =>
      item &&
      (item.role === "user" || item.role === "assistant") &&
      typeof item.content === "string"
    )
    .slice(-MAX_HISTORY_MESSAGES)
    .map(item => ({
      role: item.role,
      content: item.content.slice(0, MAX_MESSAGE_LENGTH)
    }));
}

async function handleChat(request, env) {
  if (!env.AI) {
    return json({ success: false, error: "AI service is not configured." }, 500);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ success: false, error: "Invalid request." }, 400);
  }

  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message) return json({ success: false, error: "Please enter a message." }, 400);
  if (message.length > MAX_MESSAGE_LENGTH) {
    return json({ success: false, error: `Message is too long. Maximum ${MAX_MESSAGE_LENGTH} characters.` }, 400);
  }

  const language = ALLOWED_LANGUAGES.includes(body.language) ? body.language : DEFAULT_LANGUAGE;

  if (wantsToStartLearning(message)) {
    return json({ success: true, reply: getWelcomeReply(language), source: "verified_welcome", language });
  }

  const verifiedReply = getVerifiedReply(language, message);
  if (verifiedReply) {
    return json({ success: true, reply: verifiedReply, source: "verified_content", language });
  }

  try {
    const history = cleanHistory(body.history);
    const messages = [
      { role: "system", content: createTeacherPrompt(language) },
      ...history,
      { role: "user", content: message }
    ];

    const result = await env.AI.run(MODEL, {
      messages,
      max_tokens: 650,
      temperature: 0.15
    });

    const reply = typeof result?.response === "string" ? result.response.trim() : "";
    if (!reply) {
      return json({ success: false, error: "The teacher could not generate a reply. Please try again." }, 503);
    }

    return json({ success: true, reply, source: "ai_teacher", language });
  } catch (error) {
    console.error("EasySpeak AI error:", error);
    return json({ success: false, error: "AI teacher is temporarily unavailable. Please try again." }, 500);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path === "/api/health") {
      return json({
        success: true,
        app: "EASYSPEAK AI",
        version: "3.2",
        teacherBrain: "active",
        database: env.DB ? "configured" : "missing",
        ai: env.AI ? "configured" : "missing"
      });
    }

    if (path === "/api/chat") {
      if (request.method !== "POST") {
        return json({ success: false, error: "Method not allowed." }, 405);
      }
      return handleChat(request, env);
    }

    if (path === "/api/config") {
      return json({
        success: true,
        appName: "EasySpeak AI",
        tagline: "Learn English. Speak Confidently.",
        version: "3.2",
        aiConfigured: Boolean(env.AI),
        supportedLanguages: ALLOWED_LANGUAGES
      });
    }

    if (path.startsWith("/api/")) {
      return json({ success: false, error: "API route not found." }, 404);
    }

    return env.ASSETS.fetch(request);
  }
};
