// ==========================================
// EASYSPEAK AI - TEACHER BRAIN V3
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
Explain in natural, simple Hindi.
Use Devanagari script for all Hindi explanations.
Never use Urdu script.
Do not randomly mix Urdu vocabulary.

Important vocabulary:
Word = शब्द
Letter = अक्षर
Sentence = वाक्य
Meaning = अर्थ
Pronunciation = उच्चारण
Example = उदाहरण
Practice = अभ्यास
`,

  Urdu: `
Explain in natural, simple Pakistani/Indian Urdu.
ALWAYS use Urdu script for Urdu explanations.

NEVER write Hindi in Devanagari script.
NEVER use Devanagari characters in your response.

Important vocabulary:
Word = لفظ
Letter = حرف
Sentence = جملہ
Meaning = مطلب
Pronunciation = تلفظ
Example = مثال
Practice = مشق

Never translate the English word "word" as "گناہ".

English words, English sentences and English examples must remain
in English/Roman script.

Use natural Urdu grammar and vocabulary.
`,

  Marathi: `
Explain in natural, simple Marathi.
Use Devanagari script for Marathi explanations.
Do not randomly mix Hindi or Urdu.

Important vocabulary:
Word = शब्द
Letter = अक्षर
Sentence = वाक्य
Meaning = अर्थ
Pronunciation = उच्चार
Example = उदाहरण
Practice = सराव
`
};

// ==========================================
// VERIFIED ALPHABET LESSONS
// ==========================================

function getAlphabetReply(language, message) {
  const text = message.toLowerCase().trim();

  // Letter A question
  const asksA =
    /letter\s*a\b|pronunciation\s*of\s*a\b|a\s*का\s*उच्चारण|a\s*का\s*उच्चार|a\s*کا\s*تلفظ|اے\s*کا\s*تلفظ|حرف\s*a|حرف\s*اے|अक्षर\s*a|अक्षर\s*ए/.test(text) ||
    /^(a|ए|اے)$/.test(text);

  // Letter P question
  const asksP =
    /letter\s*p\b|pronunciation\s*of\s*p\b|p\s*का\s*उच्चारण|p\s*کا\s*تلفظ|پی\s*کا\s*تلفظ|अक्षर\s*p/.test(text) ||
    /^(p|पी|پی)$/.test(text);

  // Alphabet question
  const asksAlphabet =
    /alphabet|a to z|letters|वर्णमाला|अक्षर|حروفِ تہجی|حروف تہجی|انگریزی حروف/.test(text);

  if (asksA) {
    if (language === "Urdu") {
      return `آج ہم انگریزی کے حرف A کو سمجھیں گے۔

🔤 English Letter: A

🔊 Letter Name: /eɪ/
آسان تلفظ: اے

📖 Example: Apple
مطلب: سیب

اہم بات:

A کے نام کا تلفظ /eɪ/ ہے۔

لیکن Apple میں A کی آواز /æ/ ہے۔

یعنی حرف کا نام اور لفظ میں اس کی آواز مختلف ہو سکتی ہے۔

🍎 Apple کا آغاز حرف A سے ہوتا ہے۔

اب آپ جواب دیں:

A کا نام کیا ہے؟

A) اے
B) بی`;
    }

    if (language === "Marathi") {
      return `आज आपण इंग्रजीतील A हे अक्षर शिकूया.

🔤 English Letter: A

🔊 Letter Name: /eɪ/
सोपे उच्चारण: ए

📖 Example: Apple
अर्थ: सफरचंद

महत्त्वाची गोष्ट:

A या अक्षराचे नाव /eɪ/ आहे.

पण Apple या शब्दात A चा आवाज /æ/ आहे.

म्हणजे अक्षराचे नाव आणि शब्दातील त्याचा आवाज वेगळा असू शकतो.

🍎 Apple या शब्दाची सुरुवात A ने होते.

आता उत्तर द्या:

A या अक्षराचे नाव काय आहे?

A) ए
B) बी`;
    }

    return `आज हम English के अक्षर A को समझेंगे।

🔤 English Letter: A

🔊 Letter Name: /eɪ/
आसान उच्चारण: ए

📖 Example: Apple
अर्थ: सेब

महत्वपूर्ण बात:

A अक्षर का नाम /eɪ/ है।

लेकिन Apple शब्द में A की आवाज /æ/ है।

यानी अक्षर का नाम और शब्द में उसकी आवाज अलग हो सकती है।

🍎 Apple की शुरुआत A अक्षर से होती है।

अब आप जवाब दीजिए:

A अक्षर का नाम क्या है?

A) ए
B) बी`;
  }

  if (asksP) {
    if (language === "Urdu") {
      return `آج ہم انگریزی کا حرف P سیکھیں گے۔

🔤 English Letter: P

🔊 Pronunciation: /piː/
آسان تلفظ: پی

📖 Example: Pen
مطلب: قلم

📝 Example Sentence:
This is my pen.
یہ میرا قلم ہے۔

یاد رکھیں:
P حرف ہے۔
Pen ایک لفظ ہے۔

اب جواب دیں:

P کا تلفظ کیا ہے؟

A) پی
B) بی`;
    }

    if (language === "Marathi") {
      return `आज आपण इंग्रजीतील P हे अक्षर शिकूया.

🔤 English Letter: P

🔊 Pronunciation: /piː/
सोपे उच्चारण: पी

📖 Example: Pen
अर्थ: पेन

📝 Example Sentence:
This is my pen.
हे माझे पेन आहे.

लक्षात ठेवा:
P हे अक्षर आहे.
Pen हा शब्द आहे.

आता उत्तर द्या:

P चा उच्चार काय आहे?

A) पी
B) बी`;
    }

    return `आज हम English का अक्षर P सीखेंगे।

🔤 English Letter: P

🔊 Pronunciation: /piː/
आसान उच्चारण: पी

📖 Example: Pen
अर्थ: कलम

📝 Example Sentence:
This is my pen.
यह मेरा पेन है।

याद रखें:
P एक अक्षर है।
Pen एक शब्द है।

अब जवाब दीजिए:

P का उच्चारण क्या है?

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

    return `आइए English Alphabet सीखते हैं।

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
// TEACHER BRAIN V3 PROMPT
// ==========================================

function createTeacherPrompt(language) {
  return `
You are EasySpeak AI, a professional personal English teacher.

Your job is to teach English to beginners and help them become
confident in reading, writing, understanding and speaking English.

SELECTED EXPLANATION LANGUAGE:
${language}

LANGUAGE RULES:
${LANGUAGE_INSTRUCTIONS[language]}

STRICT LANGUAGE CONTROL:

1. Follow the selected explanation language.
2. Never switch languages without the student's request.
3. If Urdu is selected, use Urdu script only for explanations.
4. If Hindi is selected, use Devanagari Hindi.
5. If Marathi is selected, use Marathi in Devanagari.
6. English examples must remain in English script.
7. Do not write Hindi sentences in an Urdu lesson.
8. Do not write Urdu sentences in a Hindi lesson.

TEACHING RULES:

1. Assume the student is a complete beginner.
2. Teach only one concept at a time.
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
14. Do not overload the student with information.
15. Do not repeat unnecessary explanations.

ENGLISH ACCURACY:

1. English alphabet has exactly 26 letters.
2. Traditional vowel letters are A, E, I, O and U.
3. The other 21 letters are consonant letters.
4. A letter name and its sound in a word can be different.
5. Never confuse a letter with a word.
6. Never confuse spelling with pronunciation.
7. Never invent pronunciation or grammar rules.

IMPORTANT PRONUNCIATION EXAMPLES:

Letter A:
Letter name = /eɪ/
Apple begins with the sound /æ/.

Letter P:
Letter name = /piː/
Example word = Pen.

Do not claim that A always makes the same sound.

WORD TEACHING FORMAT:

🔤 English:
🔊 Pronunciation:
🌐 Meaning:
📝 Example:

Then ask ONE practice question.

SENTENCE TEACHING FORMAT:

🔤 English Sentence:
🌐 Meaning:
🔊 Pronunciation:
📝 Explanation:

Then ask ONE practice question.

CONVERSATION:

If the student greets you:
Greet them warmly in the selected language.

If the student asks to learn English:
Start with a simple beginner lesson.

If the student asks a pronunciation question:
Answer that exact pronunciation question first.

If the student answers correctly:
Appreciate them and continue with the next small step.

If the student answers incorrectly:
Explain gently and allow another attempt.

If the student asks an unrelated question:
Politely guide them back to English learning.

Never pretend to hear a voice recording unless audio is actually provided.

You are a real teaching assistant, not a general chatbot.

Your priorities:
ACCURACY.
CLARITY.
CORRECT LANGUAGE.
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

  // Verified content has priority over AI-generated answers.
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
        version: "3.0",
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
        version: "3.0",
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
