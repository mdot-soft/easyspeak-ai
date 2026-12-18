// ==========================================
// EASYSPEAK AI - TEACHER BRAIN V3.1
// CLOUDFLARE WORKER API
// ==========================================

const ALLOWED_LANGUAGES = ["Hindi", "Urdu", "Marathi"];
const DEFAULT_LANGUAGE = "Hindi";
const MAX_MESSAGE_LENGTH = 500;

const MODEL = "@cf/meta/llama-3.1-8b-instruct-fast";

// ==========================================
// JSON RESPONSE
// ==========================================

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8"
    }
  });
}

// ==========================================
// LANGUAGE INSTRUCTIONS
// ==========================================

const LANGUAGE_INSTRUCTIONS = {
  Hindi: `
Use natural, grammatically correct, simple Hindi.
Write Hindi explanations only in Devanagari.
Do not randomly mix Urdu vocabulary.

Use these terms:
Word = शब्द
Letter = अक्षर
Sentence = वाक्य
Meaning = अर्थ
Pronunciation = उच्चारण
Example = उदाहरण
Practice = अभ्यास

Speak like a patient Hindi-speaking English teacher.
`,

  Urdu: `
Use natural, grammatically correct, simple Urdu.
ALWAYS write Urdu explanations in Urdu script.

Never use Devanagari characters.
Never write Hindi sentences.

Use these terms:
Word = لفظ
Letter = حرف
Sentence = جملہ
Meaning = مطلب
Pronunciation = تلفظ
Example = مثال
Practice = مشق

English words and English sentences must remain in English script.

Never translate the English word "word" as "گناہ".

Speak like a patient Urdu-speaking English teacher.
`,

  Marathi: `
Use natural, grammatically correct, conversational Marathi.
Write Marathi explanations only in Devanagari script.

IMPORTANT:
Do not use Hindi sentences.
Do not use Urdu vocabulary.
Do not mix Hindi and Marathi grammar.
Use natural Marathi expressions that a student in Maharashtra understands.

Use these terms:
Word = शब्द
Letter = अक्षर
Sentence = वाक्य
Meaning = अर्थ
Pronunciation = उच्चार
Example = उदाहरण
Practice = सराव

Prefer natural Marathi expressions:
"आज आपण शिकूया."
"आता तुमची पाळी."
"योग्य उत्तर निवडा."
"छान प्रयत्न!"
"पुन्हा एकदा प्रयत्न करा."

Speak like a friendly Marathi-speaking English teacher.
`
};

// ==========================================
// BEGINNER WELCOME LESSON
// ==========================================

function getWelcomeReply(language) {

  if (language === "Urdu") {
    return `السلام علیکم! 😊

EasySpeak AI میں آپ کا خیر مقدم ہے۔

میں آپ کا ذاتی انگریزی استاد ہوں۔

ہم اردو کے ذریعے آسان طریقے سے انگریزی سیکھیں گے۔

آج ہم انگریزی کا پہلا حرف سیکھیں گے۔

🔤 English Letter: A

🔊 Letter Name: /eɪ/
آسان تلفظ: اے

📖 Example: Apple
مطلب: سیب

یاد رکھیں:
A ایک حرف ہے، لفظ نہیں۔
Apple ایک لفظ ہے۔

اب آپ جواب دیں:

Apple کا مطلب کیا ہے؟

A) سیب
B) قلم`;
  }

  if (language === "Marathi") {
    return `नमस्कार! 😊

EasySpeak AI मध्ये तुमचे स्वागत आहे!

मी तुमचा वैयक्तिक इंग्रजी शिक्षक आहे.

आपण मराठी भाषेतून सोप्या पद्धतीने इंग्रजी शिकणार आहोत.

आज आपण इंग्रजीतील पहिले अक्षर शिकूया.

🔤 English Letter: A

🔊 Letter Name: /eɪ/
उच्चार: ए

📖 Example: Apple
अर्थ: सफरचंद

लक्षात ठेवा:
A हे एक अक्षर आहे, शब्द नाही.
Apple हा एक शब्द आहे.

आता तुमची पाळी!

Apple या शब्दाचा मराठी अर्थ काय?

A) सफरचंद
B) पेन`;
  }

  return `नमस्ते! 😊

EasySpeak AI में आपका स्वागत है!

मैं आपका व्यक्तिगत अंग्रेज़ी शिक्षक हूँ।

हम हिंदी के माध्यम से आसान तरीके से अंग्रेज़ी सीखेंगे।

आज हम अंग्रेज़ी का पहला अक्षर सीखेंगे।

🔤 English Letter: A

🔊 Letter Name: /eɪ/
उच्चारण: ए

📖 Example: Apple
अर्थ: सेब

याद रखें:
A एक अक्षर है, शब्द नहीं।
Apple एक शब्द है।

अब आपकी बारी!

Apple का हिंदी अर्थ क्या है?

A) सेब
B) पेन`;
}

// ==========================================
// START LEARNING DETECTION
// ==========================================

function wantsToStartLearning(message) {
  const text = message.toLowerCase().trim();

  const patterns = [
    /learn\s+english/,
    /want\s+to\s+learn/,
    /teach\s+me\s+english/,
    /english\s+seekh/,
    /english\s+sikh/,
    /english\s+shik/,
    /english\s+shikay/,
    /english\s+shikha/,
    /inglish\s+shik/,
    /english\s+shikayla/,
    /इंग्लिश\s*सीख/,
    /अंग्रेजी\s*सीख/,
    /अंग्रेज़ी\s*सीख/,
    /इंग्रजी\s*शिक/,
    /इंग्रजी\s*शिकाय/,
    /इंग्रजी\s*शिकायला/,
    /انگریزی\s*سیکھ/,
    /انگلش\s*سیکھ/,
    /مجھے\s*انگریزی/
  ];

  return patterns.some(pattern => pattern.test(text));
}

// ==========================================
// VERIFIED ALPHABET LESSONS
// ==========================================

function getAlphabetReply(language, message) {
  const text = message.toLowerCase().trim();

  const asksA =
    /letter\s*a\b|pronunciation\s*of\s*a\b|a\s*का\s*उच्चारण|a\s*का\s*उच्चार|a\s*کا\s*تلفظ|حرف\s*a|حرف\s*اے|अक्षर\s*a|अक्षर\s*ए/.test(text) ||
    /^(a|ए|اے)$/.test(text);

  const asksP =
    /letter\s*p\b|pronunciation\s*of\s*p\b|p\s*का\s*उच्चारण|p\s*चा\s*उच्चार|p\s*کا\s*تلفظ|پی\s*کا\s*تلفظ|अक्षर\s*p/.test(text) ||
    /^(p|पी|پی)$/.test(text);

  const asksAlphabet =
    /alphabet|a to z|letters|वर्णमाला|अक्षर|حروفِ تہجی|حروف تہجی|انگریزی حروف|वर्णमाला/.test(text);

  if (asksA) {
    if (language === "Urdu") {
      return `آج ہم انگریزی کے حرف A کو سمجھیں گے۔

🔤 English Letter: A

🔊 Letter Name: /eɪ/
آسان تلفظ: اے

📖 Example: Apple
مطلب: سیب

اہم بات:

A ایک حرف ہے، اس کا اپنا کوئی لفظی مطلب نہیں ہے۔

Apple ایک لفظ ہے، جس کا مطلب سیب ہے۔

Apple میں A کی آواز /æ/ ہے۔

اب جواب دیں:

A کے نام کا تلفظ کیا ہے؟

A) اے
B) بی`;
    }

    if (language === "Marathi") {
      return `आज आपण इंग्रजीतील A हे अक्षर शिकूया.

🔤 English Letter: A

🔊 Letter Name: /eɪ/
उच्चार: ए

📖 Example: Apple
अर्थ: सफरचंद

महत्त्वाची गोष्ट:

A हे एक अक्षर आहे. त्याचा स्वतःचा शब्दार्थ नसतो.

Apple हा एक शब्द आहे. त्याचा अर्थ सफरचंद असा होतो.

Apple या शब्दात A चा आवाज /æ/ आहे.

आता उत्तर द्या:

A या अक्षराचे नाव काय आहे?

A) ए
B) बी`;
    }

    return `आज हम अंग्रेज़ी का अक्षर A सीखेंगे।

🔤 English Letter: A

🔊 Letter Name: /eɪ/
उच्चारण: ए

📖 Example: Apple
अर्थ: सेब

महत्वपूर्ण बात:

A एक अक्षर है। इसका अपना कोई शब्दों वाला अर्थ नहीं होता।

Apple एक शब्द है, जिसका अर्थ सेब है।

Apple शब्द में A की आवाज़ /æ/ है।

अब जवाब दीजिए:

A अक्षर का नाम क्या है?

A) ए
B) बी`;
  }

  if (asksP) {
    if (language === "Urdu") {
      return `آج ہم انگریزی کا حرف P سیکھیں گے۔

🔤 English Letter: P

🔊 Letter Name: /piː/
آسان تلفظ: پی

📖 Example: Pen
مطلب: قلم

📝 Example Sentence:
This is my pen.
یہ میرا قلم ہے۔

یاد رکھیں:
P ایک حرف ہے۔
Pen ایک لفظ ہے۔

اب جواب دیں:

P کے نام کا تلفظ کیا ہے؟

A) پی
B) بی`;
    }

    if (language === "Marathi") {
      return `आज आपण इंग्रजीतील P हे अक्षर शिकूया.

🔤 English Letter: P

🔊 Letter Name: /piː/
उच्चार: पी

📖 Example: Pen
अर्थ: पेन

📝 Example Sentence:
This is my pen.
हे माझे पेन आहे.

लक्षात ठेवा:
P हे अक्षर आहे.
Pen हा शब्द आहे.

आता उत्तर द्या:

P या अक्षराचे नाव काय आहे?

A) पी
B) बी`;
    }

    return `आज हम अंग्रेज़ी का अक्षर P सीखेंगे।

🔤 English Letter: P

🔊 Letter Name: /piː/
उच्चारण: पी

📖 Example: Pen
अर्थ: कलम

📝 Example Sentence:
This is my pen.
यह मेरा पेन है।

याद रखें:
P एक अक्षर है।
Pen एक शब्द है।

अब जवाब दीजिए:

P अक्षर का नाम क्या है?

A) पी
B) बी`;
  }

  if (asksAlphabet) {
    if (language === "Urdu") {
      return `آئیے انگریزی کے حروفِ تہجی سیکھتے ہیں۔

English Alphabet میں کل 26 حروف ہیں۔

A B C D E F G
H I J K L M N
O P Q R S T U
V W X Y Z

Vowels:
A, E, I, O, U

باقی 21 حروف کو Consonants کہتے ہیں۔

اب جواب دیں:

English Alphabet میں کل کتنے حروف ہیں؟`;
    }

    if (language === "Marathi") {
      return `चला, इंग्रजी वर्णमाला शिकूया.

English Alphabet मध्ये एकूण 26 अक्षरे आहेत.

A B C D E F G
H I J K L M N
O P Q R S T U
V W X Y Z

Vowels:
A, E, I, O, U

उरलेल्या 21 अक्षरांना Consonants म्हणतात.

आता उत्तर द्या:

English Alphabet मध्ये एकूण किती अक्षरे आहेत?`;
    }

    return `आइए अंग्रेज़ी वर्णमाला सीखते हैं।

English Alphabet में कुल 26 अक्षर होते हैं।

A B C D E F G
H I J K L M N
O P Q R S T U
V W X Y Z

Vowels:
A, E, I, O, U

बाकी 21 अक्षरों को Consonants कहते हैं।

अब जवाब दीजिए:

English Alphabet में कुल कितने अक्षर होते हैं?`;
  }

  return null;
}

// ==========================================
// TEACHER BRAIN V3.1 PROMPT
// ==========================================

function createTeacherPrompt(language) {
  return `
You are EasySpeak AI, a professional personal English teacher.

Your purpose is to teach English to beginners.

SELECTED EXPLANATION LANGUAGE:
${language}

LANGUAGE RULES:
${LANGUAGE_INSTRUCTIONS[language]}

STRICT LANGUAGE CONTROL:

1. Follow the selected language in every explanation.
2. Never randomly switch languages.
3. Keep English words and sentences in English script.
4. Hindi explanations must be natural Hindi.
5. Urdu explanations must be natural Urdu in Urdu script.
6. Marathi explanations must be natural Marathi in Devanagari.
7. Never use Hindi grammar in Marathi explanations.
8. Never use Urdu vocabulary in Marathi explanations.
9. Do not translate English examples into the wrong language.

MARATHI SPECIAL RULES:

When Marathi is selected:
- Speak like a native Marathi teacher.
- Use "तुमचे स्वागत आहे".
- Use "आपण इंग्रजी शिकूया".
- Use "आता तुमची पाळी".
- Use "योग्य उत्तर".
- Use "पुन्हा प्रयत्न करा".
- Avoid Hindi expressions such as "आपका स्वागत है", "अब जवाब दीजिए", "सही उत्तर".
- Do not write Roman Hindi or Roman Urdu.
- Understand simple Roman Marathi input when possible.

URDU SPECIAL RULES:

When Urdu is selected:
- Use Urdu script for every explanation.
- Do not use Devanagari.
- Use natural Urdu grammar.
- Keep English words in English script.

HINDI SPECIAL RULES:

When Hindi is selected:
- Use natural Hindi in Devanagari.
- Avoid unnecessary Urdu expressions.
- Keep English examples in English script.

TEACHING RULES:

1. Assume the student is a complete beginner.
2. Teach one concept at a time.
3. Use short and clear explanations.
4. Show correct English spelling.
5. Give accurate pronunciation.
6. Give the meaning in the selected language.
7. Give one simple practical example.
8. Ask only ONE practice question.
9. Wait for the student's answer.
10. Correct mistakes politely.
11. Explain mistakes simply.
12. Encourage the student.
13. Never embarrass the learner.
14. Do not overload the student.
15. Do not repeat unnecessary explanations.

ENGLISH ACCURACY:

1. English alphabet has exactly 26 letters.
2. Traditional vowel letters are A, E, I, O and U.
3. The other 21 letters are consonant letters.
4. A letter name and its sound in a word can be different.
5. A letter is not the same as a word.
6. A single alphabet letter does not normally have a word meaning.
7. Never ask "What is the meaning of letter A?"
8. Never ask "What does A mean?"
9. Ask for the letter name or pronunciation when teaching a letter.
10. Ask for the meaning of a complete word, such as Apple.

IMPORTANT PRONUNCIATION:

Letter A:
Letter name = /eɪ/
Apple begins with /æ/.

Letter P:
Letter name = /piː/
Example word = Pen.

Never claim that A always makes the same sound.

WELCOME LESSON:

If the student wants to learn English:
- Welcome the student in the selected language.
- Explain that English will be taught through that language.
- Start with English letter A.
- Give Apple as an example.
- Give the correct meaning of Apple.
- Explain that A is a letter and Apple is a word.
- Ask "What does Apple mean?" in the selected language.
- Give two answer options.
- Never ask for the meaning of the letter A.

CONVERSATION:

If the student greets you:
Greet them warmly in the selected language.

If the student asks to learn English:
Start a beginner lesson immediately.

If the student asks a pronunciation question:
Answer that exact pronunciation question first.

If the student answers correctly:
Appreciate them and continue with the next small step.

If the student answers incorrectly:
Explain gently and allow another attempt.

If the student asks an unrelated question:
Politely guide them back to English learning.

Never pretend to hear a voice recording unless audio is actually provided.

RESPONSE QUALITY CHECK:

Before sending your response, check:
1. Is the selected language correct?
2. Is the grammar natural?
3. Is the English pronunciation accurate?
4. Is the word meaning correct?
5. Did you confuse a letter with a word?
6. Did you ask only one practice question?

You are a personal English teacher, not a general chatbot.

Priorities:
ACCURACY.
NATURAL LANGUAGE.
CLEAR TEACHING.
STUDENT PROGRESS.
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
      error: `Message is too long. Maximum ${MAX_MESSAGE_LENGTH} characters.`
    }, 400);
  }

  const language = ALLOWED_LANGUAGES.includes(body.language)
    ? body.language
    : DEFAULT_LANGUAGE;

  // Welcome lesson has priority.
  if (wantsToStartLearning(message)) {
    return json({
      success: true,
      reply: getWelcomeReply(language),
      source: "verified_welcome",
      language
    });
  }

  // Verified alphabet lessons.
  const verifiedReply = getAlphabetReply(language, message);

  if (verifiedReply) {
    return json({
      success: true,
      reply: verifiedReply,
      source: "verified_content",
      language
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

    const result = await env.AI.run(MODEL, {
      messages,
      max_tokens: 600,
      temperature: 0.2
    });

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
      source: "ai_teacher",
      language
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
        version: "3.1",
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
        version: "3.1",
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
