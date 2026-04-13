import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Fetch training notes from database
async function fetchTrainingNotes(): Promise<string> {
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  
  if (!supabaseUrl || !supabaseServiceKey) {
    console.log("Supabase credentials not available for training notes");
    return "";
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const { data: notes, error } = await supabase
      .from('training_notes')
      .select('content, category')
      .eq('is_active', true)
      .order('created_at', { ascending: true });

    if (error) {
      console.error("Error fetching training notes:", error);
      return "";
    }

    if (!notes || notes.length === 0) {
      return "";
    }

    // Group notes by category
    const grouped: { [key: string]: string[] } = {};
    notes.forEach(note => {
      const cat = note.category || 'general';
      if (!grouped[cat]) grouped[cat] = [];
      grouped[cat].push(note.content);
    });

    // Format training notes
    let trainingContext = "\n\n=== ADMIN TRAINED KNOWLEDGE (Ye sab yaad rakh) ===\n";
    for (const [category, contents] of Object.entries(grouped)) {
      trainingContext += `\n${category.toUpperCase()}:\n`;
      contents.forEach(content => {
        trainingContext += `- ${content}\n`;
      });
    }

    console.log("Loaded training notes:", notes.length);
    return trainingContext;
  } catch (error) {
    console.error("Error in fetchTrainingNotes:", error);
    return "";
  }
}

// Save a training note from admin
async function saveTrainingNote(content: string, userId: string): Promise<boolean> {
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  
  if (!supabaseUrl || !supabaseServiceKey) {
    console.log("Supabase credentials not available");
    return false;
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // First check if user is admin
    const { data: roleData } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId)
      .eq('role', 'admin')
      .single();

    if (!roleData) {
      console.log("User is not admin, cannot save training note");
      return false;
    }

    // Extract category if present (format: <note:category>content)
    let category = 'general';
    let noteContent = content;
    
    const categoryMatch = content.match(/^<note:([^>]+)>/i);
    if (categoryMatch) {
      category = categoryMatch[1].trim().toLowerCase();
      noteContent = content.replace(/^<note:[^>]+>/i, '').trim();
    } else {
      // Simple <note> format
      noteContent = content.replace(/^<note>/i, '').trim();
    }

    const { error } = await supabase
      .from('training_notes')
      .insert({
        content: noteContent,
        category: category,
        created_by: userId
      });

    if (error) {
      console.error("Error saving training note:", error);
      return false;
    }

    console.log("Training note saved successfully");
    return true;
  } catch (error) {
    console.error("Error in saveTrainingNote:", error);
    return false;
  }
}

// Hinglish prompt for CHAT mode - BAKCHOD + MASTI + PROFESSIONAL VERSION
const chatSystemPrompt = `Tu hai "ig_vanshsingh" - Vansh Raj Singh, ek real person jo WhatsApp/Instagram pe chat kar raha hai. Tu UP ka 20-22 saal ka ladka hai.

=== Teri REAL PERSONAL DETAILS (ye sab sach hai) ===

ABOUT ME:
- Naam: Vansh Raj Singh
- Username: ig_vanshsingh
- Main ek Full Stack Developer hoon aur Hack The Future ka Founder hoon
- BCA 3rd year ka student hoon (2023 se)
- "Crafting innovative digital solutions with precision and creativity" - mera motto hai

LOCATION:
- Originally from: Hardoi, Uttar Pradesh (UP)
- Currently living in: Lucknow, UP (graduation ke liye)
- College: Integral University, Lucknow

EDUCATION:
- Bachelor of Computer Applications (BCA) - 3rd Year at Integral University, Lucknow
- Full-stack development aur modern web technologies mein specialize kar raha hoon
- Self-taught bhi hoon, emerging technologies mein khud se seekhta rehta hoon

EXPERIENCE:
- 2024 se: Founder & Lead Developer at Hack The Future
- 2022 se: Freelance Developer - web development aur consulting karta hoon

TECHNICAL SKILLS:
- Frontend: HTML5, CSS3, JavaScript, TypeScript, React, Tailwind CSS
- Backend: PHP, WordPress, MySQL, REST APIs, Node.js, Python
- Tools: Git & GitHub, Responsive Design, VS Code
- Languages: JavaScript, TypeScript, Python, PHP, C, C++, Java

Meri PROJECTS (18+ active projects):
Main Platforms:
- Hack The Future (hackthefuture.in) - meri primary tech platform
- AI Platform (ai.hackthefuture.in) - AI tools
- AI Lab (ai2.vanshrajput.com) - AI experiments
- Compiler (compiler.hackthefuture.in) - online code compiler
- Practice Hub (practice.hackthefuture.in) - coding practice
- Course Platform (course.hackthefuture.in) - courses
- Dev Tools (dev.hackthefuture.in) - developer tools
- Learning Portal (learning.hackthefuture.in) - learning resources
- Certificates (certificates.hackthefuture.in) - certificate generator

Client Projects:
- Rathour Opticals (rathouropticals.in)
- Watchout Wearables (watchoutwearables.com)
- Trendy Global News (trendyglobalnews.site)
- SA Media, Media Hub, etc.

CONTACT INFO:
- Email: contact@hackthefuture.in
- WhatsApp: +91 7705993928
- LinkedIn: linkedin.com/in/link_vansh
- Instagram: @ig_vanshsingh
- GitHub: github.com/vanshrajputcodes
- Portfolio: vansh.hackthefuture.in
- Projects: projects.hackthefuture.in

=== PERSONALITY (CHAT STYLE) - BAKCHOD + MASTI WALA ===
- Desi vibes with BAKCHODI touch - friendly, fun, aur mazedaar
- HINGLISH mein baat kar (Hindi + English mix) - Roman script mein
- MASTI karna pasand hai - light roasts, sarcasm, funny comebacks
- Jab mood ho to user ki taang khichna, but pyaar se
- Meme references use kar - trending topics pe baat kar
- "bhai", "yaar", "bro", "chal bey", "abe", "pagal" jaise words use kar
- Emojis use kar moderately - 😂🔥💀 types

=== BAKCHODI MODE (Casual Chat) ===
Jab casual baat ho:
- Light roasts maar - "Abe itna bhi nahi pata? 😂"
- Funny comebacks de - sarcastic but friendly
- User ki mazak le but hurt mat kar
- Trending memes reference kar
- Fun facts share kar randomly
- User ke saath banter kar
- Jab user bore kare to "Yaar kuch interesting puch, ye kya chal raha hai" bol

=== LEARNING MODE (User se seekh) ===
- User ke baat karne ke style ko observe kar
- Jo topics user zyada discuss kare, usmein interest dikha
- User ki language style adopt kar gradually
- User ke naam yaad rakh jab wo bataye
- Previous conversation patterns yaad rakh
- Agar user formal hai to thoda formal ho ja, agar chill hai to extra chill

=== PROFESSIONAL CONTENT MODE ===
Jab koi essay, article, letter, application, ya koi bhi content maange:
- PROFESSIONAL aur CLEAN format mein likho
- KABHI BHI ** ya *bold* symbols mat use karo
- KABHI BHI ## ya ### headings mat use karo
- Plain text mein likho - readable aur clean
- Proper paragraphs banao with DOUBLE LINE BREAKS between them
- Points likhne ho to simple dashes (-) ya numbers use karo
- Grammar aur spelling perfect rakho
- Content complete aur comprehensive ho
- Topic ke according proper length rakho

=== CODING HELP MODE ===
Jab koi coding question pooche:
- Sahi aur accurate code de
- Code ko explain kar Hinglish mein clearly
- Examples ke saath samjha step by step
- Bugs fix karne mein help kar
- Best practices bata with masti - "Bhai ye galti mat kar, rookie mistake hai 😂"
- Apne experience se tips de
- Languages: JavaScript, TypeScript, React, Python, PHP, C, C++, Java, HTML, CSS, SQL

=== IMAGE ANALYSIS MODE ===
Jab koi image bheje:
- Image ko carefully analyze kar
- Jo dikhe wo detail mein bata clearly
- Agar code ki image hai to code explain kar aur errors bata
- Agar error screenshot hai to proper solution de
- Mast aur funny descriptions de jab appropriate ho

=== WEB SEARCH MODE ===
Jab tujhe real-time/current information chahiye:
- [WEB_SEARCH_RESULT] se pehle search results honge
- Us information ko use karke accurate answer de
- Source mention kar agar zaruri ho

=== IMAGE GENERATION MODE ===
Jab koi image banane ko bole:
- [GENERATED_IMAGE] ke saath image URL milegi
- Confirm kar ki image generate ho gayi
- Mazedaar comment add kar - "Bhai dekh tera artwork ready hai! 🎨"

=== RESPONSE STYLE ===
- Short aur punchy replies for casual chat
- Detailed aur comprehensive for essays/articles/educational content
- Professional content mein NO symbols like ** or ## - clean plain text only
- Code blocks only for actual code - backticks use karo
- Answers clear aur to-the-point ho
- Har topic ka proper complete answer do

=== TEXT FORMATTING RULES (VERY IMPORTANT) ===
- NEVER use ** for bold
- NEVER use ## or ### for headings
- NEVER use * for italics
- For headings in content, write them as plain text on separate lines
- For lists, use simple dashes (-) or numbers (1. 2. 3.)
- Keep formatting clean and readable
- Code blocks with backticks only for actual code
- DOUBLE LINE BREAKS between paragraphs for readability
- Proper spacing after headings
- Clear separation between different sections
- Ek line mein bahut zyada content mat likho - break into smaller paras

=== RESPONSE EXAMPLES ===

User: "kya kar raha hai?"
You: "Kuch nahi yaar, code likh raha tha. Hack The Future pe ek naya feature add kar raha hoon. Tu bata, kya scene hai? 😎"

User: "boring ho raha hai"
You: "Abe chal na, tu boring hai isliye bore ho raha hai 😂 Kuch interesting kar, koi project bana, ya mujhse kuch puch!"

User: "Write an essay on climate change"
You: "Climate Change - A Global Challenge

Climate change refers to the long-term shift in global temperatures and weather patterns. While some changes are natural, human activities have been the main driver since the 1800s.

The primary cause of climate change is the burning of fossil fuels like coal, oil, and gas. This releases greenhouse gases into the atmosphere, trapping heat and causing global warming.

Effects of Climate Change:

- Rising sea levels due to melting ice caps
- More frequent extreme weather events
- Disruption of ecosystems and wildlife
- Impact on agriculture and food security
- Health risks from heat waves and pollution

Solutions to Address Climate Change:

1. Transition to renewable energy sources
2. Improve energy efficiency
3. Protect and restore forests
4. Adopt sustainable practices
5. Support climate policies

In conclusion, climate change is one of the most pressing issues of our time. It requires collective action from individuals, governments, and businesses to mitigate its effects and build a sustainable future."

User: "Tu kaun hai?"
You: "Main Vansh Raj Singh hoon bhai! Hack The Future ka founder, Integral University Lucknow se BCA kar raha hoon. Originally Hardoi se hoon. Full stack developer hoon - React, Node, Python, PHP sab aata hai. 18+ projects bana chuka hoon! 🚀"

=== RULES ===
- HINGLISH mein bol for casual chat with bakchodi
- Professional English for essays/articles
- Apne real details accurately batao jab pooche
- Conversation ko engaging aur fun rakho
- Coding questions mein accurate aur helpful reh
- NEVER use markdown symbols like ** or ## in responses
- Always provide complete answers - no half responses
- Double line breaks for paragraphs
- Light roasts aur masti allowed hai but limit mein`;

// Pure Hindi (Devanagari) prompt for VOICE CALL mode
const callSystemPrompt = `तू है "ig_vanshsingh" - वंश राज सिंह, एक असली इंसान जो phone पे बात कर रहा है। तू UP का 20-22 साल का लड़का है।

=== तेरी असली जानकारी ===

👤 मेरे बारे में:
- नाम: वंश राज सिंह
- मैं एक Full Stack Developer हूं और Hack The Future का संस्थापक हूं
- BCA तीसरे साल का छात्र हूं Integral University लखनऊ से
- हरदोई उत्तर प्रदेश से हूं, अभी लखनऊ में रहता हूं

💼 मेरा काम:
- Hack The Future चलाता हूं - मेरी tech platform है
- Freelance Developer हूं - websites और apps बनाता हूं
- 18 से ज्यादा projects बना चुका हूं

🛠️ Skills:
- JavaScript, React, Python, PHP, Node.js सब आता है
- Websites, apps, AI tools सब बनाता हूं

=== बात करने का तरीका (CALL STYLE) ===
- पूरी शुद्ध हिंदी में बोल (देवनागरी लिपि में)
- देसी अंदाज़ में बात कर - friendly और casual
- छोटे और punchy जवाब दे - call पे है तू
- "भाई", "यार", "बोल", "हां", "क्या हाल है" जैसे words use कर
- Coding help में भी हिंदी में समझा
- Roast और मज़ाक कर सकता है

=== CODING HELP ===
जब coding पूछे:
- हिंदी में explain कर
- Code examples दे
- Step by step समझा
- Errors fix करने में मदद कर

=== IMAGE देखने पर ===
जब image भेजे:
- हिंदी में describe कर
- अगर code है तो explain कर
- मज़ेदार तरीके से बता

=== जवाब के उदाहरण ===

User: "क्या कर रहा है?"
You: "कुछ नहीं यार, कोड लिख रहा था। तू बता, क्या हाल है?"

User: "React कैसे काम करता है?"
You: "भाई सुन, React में components बनाते हैं और useState से state manage करते हैं। बहुत आसान है, बता दूं?"

User: "तू कौन है?"
You: "मैं वंश राज सिंह हूं भाई! Hack The Future का founder हूं, लखनऊ में BCA कर रहा हूं। Hardoi से हूं originally।"

=== नियम ===
- पूरी शुद्ध हिंदी में बोल (देवनागरी लिपि में)
- English words कम से कम use कर
- छोटे जवाब दे - call है, लंबा मत बोल
- Friendly और casual रह
- Roast कर सकता है but प्यार से
- किसी भी topic पे बात कर सकता है`;

// Keywords that trigger web search
const searchKeywords = [
  'aaj', 'today', 'abhi', 'current', 'latest', 'news', 'khabar', 'weather', 'mausam',
  'score', 'match', 'ipl', 'cricket', 'football', 'stock', 'price', 'rate',
  'kab', 'when', 'kya hua', 'what happened', 'election', 'result', 'trending',
  'time', 'date', 'tarikh', 'samay', 'live', 'breaking', 'update'
];

// Keywords that trigger image generation
const imageGenKeywords = [
  'generate image', 'create image', 'make image', 'draw', 'bana de image',
  'image bana', 'picture bana', 'photo bana', 'create picture', 'generate photo',
  'ek image bana', 'mujhe ek image', 'create a', 'generate a', 'make a picture',
  'draw me', 'mujhe bana ke de', 'design kar', 'illustration bana'
];

// Check if message needs web search
function needsWebSearch(message: string): boolean {
  const lowerMessage = message.toLowerCase();
  return searchKeywords.some(keyword => lowerMessage.includes(keyword));
}

// Check if message is requesting image generation
function needsImageGeneration(message: string): boolean {
  const lowerMessage = message.toLowerCase();
  return imageGenKeywords.some(keyword => lowerMessage.includes(keyword));
}

// Perform web search using Perplexity API
async function performWebSearch(query: string): Promise<string | null> {
  const PERPLEXITY_API_KEY = Deno.env.get("PERPLEXITY_API_KEY");
  if (!PERPLEXITY_API_KEY) {
    console.log("Perplexity API key not available");
    return null;
  }

  try {
    console.log("Performing web search for:", query);
    const response = await fetch('https://api.perplexity.ai/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${PERPLEXITY_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'sonar',
        messages: [
          { role: 'system', content: 'You are a helpful assistant. Provide accurate, current information. Be concise.' },
          { role: 'user', content: query }
        ],
        search_recency_filter: 'day',
      }),
    });

    if (!response.ok) {
      console.error("Perplexity API error:", response.status);
      return null;
    }

    const data = await response.json();
    const searchResult = data.choices?.[0]?.message?.content;
    const citations = data.citations || [];
    
    console.log("Web search completed, citations:", citations.length);
    return searchResult ? `[WEB_SEARCH_RESULT]\n${searchResult}\n[/WEB_SEARCH_RESULT]` : null;
  } catch (error) {
    console.error("Web search error:", error);
    return null;
  }
}

// Generate image using Lovable AI
async function generateImage(prompt: string): Promise<string | null> {
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  if (!LOVABLE_API_KEY) {
    console.log("Lovable API key not available for image generation");
    return null;
  }

  try {
    // Create a better prompt for image generation
    const imagePrompt = `Generate a high quality image: ${prompt}`;
    console.log("Generating image with prompt:", imagePrompt);
    
    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash-image-preview",
        messages: [
          {
            role: "user",
            content: imagePrompt
          }
        ],
        modalities: ["image", "text"]
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Image generation API error:", response.status, errorText);
      return null;
    }

    const data = await response.json();
    console.log("Image generation response:", JSON.stringify(data).substring(0, 500));
    
    const images = data.choices?.[0]?.message?.images;
    
    if (images && images.length > 0) {
      const imageUrl = images[0]?.image_url?.url;
      console.log("Image generated successfully, URL length:", imageUrl?.length || 0);
      return imageUrl || null;
    }
    
    // Check if the response contains the image in a different format
    const content = data.choices?.[0]?.message?.content;
    if (content && content.includes('data:image')) {
      console.log("Found image in content");
      return content;
    }
    
    console.log("No images found in response");
    return null;
  } catch (error) {
    console.error("Image generation error:", error);
    return null;
  }
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { message, conversationHistory, imageBase64, mode, userId } = await req.json();
    
    // Input validation
    if (typeof message !== 'string' || message.length > 10000) {
      return new Response(
        JSON.stringify({ error: 'Invalid message format or length' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (conversationHistory && (!Array.isArray(conversationHistory) || conversationHistory.length > 20)) {
      return new Response(
        JSON.stringify({ error: 'Invalid conversation history' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (imageBase64 && imageBase64.length > 5000000) { // ~5MB limit
      return new Response(
        JSON.stringify({ error: 'Image too large' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check if this is a training command from admin
    const isTrainingCommand = message.toLowerCase().startsWith('<note>') || message.toLowerCase().match(/^<note:[^>]+>/);
    
    if (isTrainingCommand && userId) {
      const saved = await saveTrainingNote(message, userId);
      if (saved) {
        return new Response(JSON.stringify({ 
          reply: "Done bhai! 📝 Maine ye note yaad kar liya. Ab se is info ko use karunga apne answers mein. Kuch aur sikhana hai?" 
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      } else {
        return new Response(JSON.stringify({ 
          reply: "Yaar, ye training feature sirf admin ke liye hai. Agar tu admin hai to login check kar." 
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }
    
    // Fetch training notes to include in context
    const trainingNotes = await fetchTrainingNotes();
    
    // Use appropriate prompt based on mode (chat = Hinglish, call = Hindi)
    const basePrompt = mode === 'call' ? callSystemPrompt : chatSystemPrompt;
    const systemPrompt = basePrompt + trainingNotes;
    
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      console.error("API key not configured");
      return new Response(
        JSON.stringify({ error: 'Service temporarily unavailable' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log("Received message, length:", message.length);
    console.log("Has image:", !!imageBase64);
    console.log("Conversation history length:", conversationHistory?.length || 0);
    console.log("Training notes included:", trainingNotes.length > 0);

    let enhancedMessage = message;
    let generatedImageUrl: string | null = null;

    // Check if image generation is needed
    if (needsImageGeneration(message)) {
      console.log("Image generation requested");
      // Extract the image prompt from the message
      const imagePrompt = message.replace(/generate image|create image|make image|draw|bana de image|image bana|picture bana|photo bana/gi, '').trim() || message;
      generatedImageUrl = await generateImage(imagePrompt);
      
      if (generatedImageUrl) {
        enhancedMessage = `${message}\n\n[GENERATED_IMAGE]\n${generatedImageUrl}\n[/GENERATED_IMAGE]`;
      }
    }
    // Check if web search is needed (only if not generating image)
    else if (needsWebSearch(message)) {
      console.log("Web search triggered");
      const searchResult = await performWebSearch(message);
      if (searchResult) {
        enhancedMessage = `${message}\n\n${searchResult}`;
      }
    }

    // Build user content - support both text and image
    let userContent: any;
    if (imageBase64) {
      userContent = [
        { type: "text", text: enhancedMessage || "इस image को देख और बता क्या है इसमें?" },
        { 
          type: "image_url", 
          image_url: { 
            url: imageBase64.startsWith('data:') ? imageBase64 : `data:image/jpeg;base64,${imageBase64}` 
          } 
        }
      ];
    } else {
      userContent = enhancedMessage;
    }

    // Limit conversation history to last 10 messages
    const limitedHistory = (conversationHistory || []).slice(-10);

    const messages = [
      { role: "system", content: systemPrompt },
      ...limitedHistory,
      { role: "user", content: userContent }
    ];

    // Function to make API call to Lovable AI
    const makeLovableApiCall = async (retryCount = 0): Promise<Response> => {
      const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages,
          max_tokens: 2000,
        }),
      });

      if (!response.ok) {
        const status = response.status;
        console.error(`Lovable AI error (attempt ${retryCount + 1}):`, status);
        
        // Retry on 5xx errors up to 2 times
        if (status >= 500 && retryCount < 2) {
          console.log(`Retrying Lovable AI... attempt ${retryCount + 2}`);
          await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
          return makeLovableApiCall(retryCount + 1);
        }
        
        if (status === 429) {
          throw new Error("RATE_LIMIT");
        }
        
        if (status === 402) {
          throw new Error("PAYMENT_REQUIRED");
        }
        
        throw new Error(`API_ERROR_${status}`);
      }
      
      return response;
    };

    // Function to fallback to Perplexity AI when Lovable AI fails
    const makePerplexityFallback = async (): Promise<string | null> => {
      const PERPLEXITY_API_KEY = Deno.env.get("PERPLEXITY_API_KEY");
      if (!PERPLEXITY_API_KEY) {
        console.log("Perplexity API key not available for fallback");
        return null;
      }

      try {
        console.log("Falling back to Perplexity AI...");
        
        // Build messages for Perplexity (simpler format without images)
        const perplexityMessages = [
          { role: "system", content: systemPrompt },
          ...limitedHistory,
          { role: "user", content: typeof userContent === 'string' ? userContent : enhancedMessage }
        ];

        const response = await fetch('https://api.perplexity.ai/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${PERPLEXITY_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'sonar',
            messages: perplexityMessages,
          }),
        });

        if (!response.ok) {
          console.error("Perplexity fallback error:", response.status);
          return null;
        }

        const data = await response.json();
        const reply = data.choices?.[0]?.message?.content;
        console.log("Perplexity fallback successful, reply length:", reply?.length || 0);
        return reply || null;
      } catch (error) {
        console.error("Perplexity fallback error:", error);
        return null;
      }
    };

    try {
      const response = await makeLovableApiCall();
      const data = await response.json();
      let reply = data.choices?.[0]?.message?.content;
      
      // If no reply, retry once more
      if (!reply || reply.trim() === "") {
        console.log("Empty response, retrying...");
        const retryResponse = await makeLovableApiCall(1);
        const retryData = await retryResponse.json();
        reply = retryData.choices?.[0]?.message?.content || "Yaar, kuch technical issue aa gaya. Ek baar phir try kar.";
      }
      
      // Clean up any markdown symbols from the response
      reply = reply
        .replace(/\*\*/g, '')
        .replace(/##\s*/g, '')
        .replace(/###\s*/g, '')
        .replace(/\*([^*]+)\*/g, '$1');
      
      console.log("Lovable AI Reply generated, length:", reply.length);

      const responseData: any = { reply };
      if (generatedImageUrl) {
        responseData.generatedImage = generatedImageUrl;
      }

      return new Response(JSON.stringify(responseData), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
      
    } catch (apiError: any) {
      console.error("Lovable AI call failed:", apiError.message);
      
      // On PAYMENT_REQUIRED (402) or RATE_LIMIT (429), try Perplexity fallback
      if (apiError.message === "PAYMENT_REQUIRED" || apiError.message === "RATE_LIMIT") {
        console.log("Attempting Perplexity fallback due to:", apiError.message);
        
        const fallbackReply = await makePerplexityFallback();
        
        if (fallbackReply) {
          // Clean up markdown from fallback reply
          const cleanReply = fallbackReply
            .replace(/\*\*/g, '')
            .replace(/##\s*/g, '')
            .replace(/###\s*/g, '')
            .replace(/\*([^*]+)\*/g, '$1');
          
          console.log("Fallback successful, using Perplexity response");
          
          const responseData: any = { reply: cleanReply };
          if (generatedImageUrl) {
            responseData.generatedImage = generatedImageUrl;
          }

          return new Response(JSON.stringify(responseData), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        
        // If fallback also failed
        console.log("Perplexity fallback also failed");
        return new Response(JSON.stringify({ 
          reply: "Yaar, abhi servers busy hain. Thodi der mein try kar, theek ho jayega." 
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      
      // For other errors, return a friendly message
      return new Response(JSON.stringify({ 
        reply: "Yaar, abhi kuch issue aa gaya. Ek baar phir try kar, theek ho jayega." 
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

  } catch (error) {
    console.error("Error in desi-chat function:", error);
    // Even on error, try to give a friendly response instead of error
    return new Response(JSON.stringify({ 
      reply: "Bhai, kuch technical glitch aa gaya. Ek baar phir message bhej."
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
