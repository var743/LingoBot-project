import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  MicOff, 
  Send, 
  Settings, 
  Volume2, 
  RefreshCw, 
  Globe, 
  Bot, 
  User, 
  Sparkles, 
  Plus, 
  X, 
  Copy, 
  Trash2, 
  Languages, 
  Check, 
  VolumeX,
  Pin,
  Star,
  Share2,
  FileText,
  Printer,
  Sun,
  Moon,
  Search,
  HelpCircle,
  Info,
  Keyboard,
  Paperclip,
  AlertCircle
} from 'lucide-react';

const SUPPORTED_LANGUAGES = [
  { code: 'en-US', translationCode: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸' },
  { code: 'ta-IN', translationCode: 'ta', name: 'Tamil', nativeName: 'தமிழ்', flag: '🇮🇳' },
  { code: 'hi-IN', translationCode: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
  { code: 'ml-IN', translationCode: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', flag: '🇮🇳' },
  { code: 'kn-IN', translationCode: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', flag: '🇮🇳' },
  { code: 'te-IN', translationCode: 'te', name: 'Telugu', nativeName: 'తెలుగు', flag: '🇮🇳' },
  { code: 'fr-FR', translationCode: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷' },
  { code: 'de-DE', translationCode: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
  { code: 'es-ES', translationCode: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
  { code: 'ja-JP', translationCode: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵' },
  { code: 'ko-KR', translationCode: 'ko', name: 'Korean', nativeName: '한국어', flag: '🇰🇷' },
  { code: 'zh-CN', translationCode: 'zh', name: 'Chinese', nativeName: '中文', flag: '🇨🇳' },
  { code: 'ar-SA', translationCode: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦' }
];

export default function App() {
  // --- Left Sidebar & View State ---
  const [activeTab, setActiveTab] = useState('chat'); // 'chat', 'pinned', 'favorites', 'settings', 'about', 'help'
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // --- Dynamic Color & Mode Settings State ---
  const [appMode, setAppMode] = useState('dark'); // 'dark' | 'light'
  const [appTheme, setAppTheme] = useState('purple'); // 'purple' | 'blue' | 'green' | 'orange' | 'pink'

  // --- Search Filter State ---
  const [searchHistoryText, setSearchHistoryText] = useState('');
  const [searchFavoritesText, setSearchFavoritesText] = useState('');
  const [searchPinnedText, setSearchPinnedText] = useState('');

  // --- Conversation & Chat States ---
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  
  // --- File Attachments state ---
  const [attachedFile, setAttachedFile] = useState(null); // { name, sizeText, type, dataUrl }

  // --- Favorites State ---
  const [favorites, setFavorites] = useState([]);

  // --- Loading / Mic / TTS States ---
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [speakingIndex, setSpeakingIndex] = useState(null);

  // --- Language Selection States ---
  const [sourceLang, setSourceLang] = useState('ta-IN'); // Default source: Tamil
  const [targetLang, setTargetLang] = useState('en-US'); // Default target: English

  // --- AI Settings Configuration State ---
  const [geminiKey, setGeminiKey] = useState(import.meta.env.VITE_GEMINI_API_KEY || '');
  const [isGeminiMode, setIsGeminiMode] = useState(false);
  const [isAutoSpeak, setIsAutoSpeak] = useState(true);

  // --- Voice Synthesis Engine State ---
  const [availableVoices, setAvailableVoices] = useState([]);
  const [selectedVoiceName, setSelectedVoiceName] = useState('');

  // --- Toast notifications ---
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  // --- Initialize App Theme & Settings ---
  useEffect(() => {
    // Mode & Theme settings
    const storedMode = localStorage.getItem('lingobot_mode') || 'dark';
    const storedTheme = localStorage.getItem('lingobot_theme') || 'purple';
    setAppMode(storedMode);
    setAppTheme(storedTheme);
    document.documentElement.setAttribute('data-mode', storedMode);
    document.documentElement.setAttribute('data-theme', storedTheme);

    // API & Settings
    const storedKey = localStorage.getItem('lingobot_gemini_key') || '';
    const storedGeminiMode = localStorage.getItem('lingobot_gemini_mode') === 'true';
    const storedAutoSpeak = localStorage.getItem('lingobot_autospeak') !== 'false';
    const storedSource = localStorage.getItem('lingobot_source_lang') || 'ta-IN';
    const storedTarget = localStorage.getItem('lingobot_target_lang') || 'en-US';

    setGeminiKey(storedKey);
    setIsGeminiMode(storedGeminiMode && !!storedKey);
    setIsAutoSpeak(storedAutoSpeak);
    setSourceLang(storedSource);
    setTargetLang(storedTarget);

    // Favorites
    const storedFavs = localStorage.getItem('lingobot_favorites');
    if (storedFavs) {
      try { setFavorites(JSON.parse(storedFavs)); } catch (e) { console.error(e); }
    }

    // Conversations
    const storedConvs = localStorage.getItem('lingobot_conversations');
    if (storedConvs) {
      try {
        const parsed = JSON.parse(storedConvs);
        setConversations(parsed);
        if (parsed.length > 0) {
          setActiveConvId(parsed[0].id);
          setMessages(parsed[0].messages);
        } else {
          createNewConversation();
        }
      } catch (e) {
        console.error(e);
        createNewConversation();
      }
    } else {
      createNewConversation();
    }
  }, []);

  // --- Load Speech Voices ---
  useEffect(() => {
    const loadVoices = () => {
      if ('speechSynthesis' in window) {
        const voices = window.speechSynthesis.getVoices();
        setAvailableVoices(voices);
      }
    };
    loadVoices();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  // --- Keyboard Shortcuts Listeners ---
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.altKey) {
        if (e.key === 'i' || e.key === '/') {
          e.preventDefault();
          document.getElementById('chat-text-input-field')?.focus();
        } else if (e.key === 'm') {
          e.preventDefault();
          toggleListening();
        } else if (e.key === 'c') {
          e.preventDefault();
          handleClearChat();
        } else if (e.key === 's') {
          e.preventDefault();
          setActiveTab('settings');
        } else if (e.key === 'n') {
          e.preventDefault();
          createNewConversation();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isListening, activeConvId, sourceLang, targetLang]);

  // --- Web Speech API Speech Recognition Initialization ---
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      
      rec.onstart = () => {
        setIsListening(true);
      };

      rec.onerror = (e) => {
        console.error('Speech recognition error:', e.error);
        if (e.error === 'not-allowed') {
          showToast('Microphone access denied. Grant permission in browser settings.', 'error');
        } else {
          showToast(`Microphone input error: ${e.error}`, 'error');
        }
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      rec.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
        showToast('Speech transcribed successfully!', 'success');
      };

      recognitionRef.current = rec;
    }
  }, []);

  // --- Auto-scroll on Chat messages changes ---
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, activeTab]);

  // --- Sync Active Chat back to Conversations list ---
  useEffect(() => {
    if (activeConvId && conversations.length > 0) {
      const updatedConvs = conversations.map((conv) => {
        if (conv.id === activeConvId) {
          const userMsgs = messages.filter(m => m.sender === 'user');
          const derivedTitle = userMsgs.length > 0 ? userMsgs[0].text.substring(0, 24) : 'New Conversation';
          return {
            ...conv,
            messages: messages,
            updatedAt: new Date().toISOString(),
            title: conv.title || derivedTitle
          };
        }
        return conv;
      });

      const originalStr = localStorage.getItem('lingobot_conversations');
      const newStr = JSON.stringify(updatedConvs);
      if (originalStr !== newStr) {
        setConversations(updatedConvs);
        localStorage.setItem('lingobot_conversations', newStr);
      }
    }
  }, [messages, activeConvId]);

  // --- Helper: Status Toast notification ---
  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: '', type: 'success' });
    }, 4500);
  };

  // --- Helper: Get Language Code for Translation ---
  const getLangCode = (fullCode) => {
    return fullCode.split('-')[0];
  };

  const getLangFlag = (code) => SUPPORTED_LANGUAGES.find(l => l.code === code)?.flag || '🌐';
  const getLangName = (code) => SUPPORTED_LANGUAGES.find(l => l.code === code)?.name || 'Language';

  // --- Byte Formatter ---
  const formatBytes = (bytes, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  // --- Action: File Change Upload Handler ---
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      showToast('File exceeds 5MB size limit.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setAttachedFile({
        name: file.name,
        sizeText: formatBytes(file.size),
        type: file.type,
        dataUrl: event.target.result // Base64 data URL
      });
      showToast(`File attached: ${file.name}`, 'success');
    };
    reader.readAsDataURL(file);
  };

  // --- Action: Toggle Dictation Listening ---
  const toggleListening = () => {
    if (!recognitionRef.current) {
      showToast('Speech Recognition not supported in this browser. Try Chrome/Edge.', 'error');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.lang = sourceLang;
      recognitionRef.current.start();
    }
  };

  // --- Action: Speak Text (Speech Synthesis) ---
  const speak = (text, langCode, index = null) => {
    if (!('speechSynthesis' in window)) {
      showToast('Text-to-Speech not supported on this device.', 'error');
      return;
    }

    if (speakingIndex === index && index !== null) {
      window.speechSynthesis.cancel();
      setSpeakingIndex(null);
      return;
    }

    window.speechSynthesis.cancel(); // Cancel ongoing speaks

    if (index !== null) {
      setSpeakingIndex(index);
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = langCode;

    // Apply voice mapping if configured
    if (selectedVoiceName) {
      const chosenVoice = availableVoices.find(v => v.name === selectedVoiceName);
      if (chosenVoice) utterance.voice = chosenVoice;
    }

    utterance.onend = () => setSpeakingIndex(null);
    utterance.onerror = () => setSpeakingIndex(null);

    window.speechSynthesis.speak(utterance);
  };

  // --- Action: Stop Speech Globally ---
  const stopAllSpeech = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setSpeakingIndex(null);
      showToast('Speech audio stopped', 'success');
    }
  };

  // --- API Call: Fetch Translation from Gemini API (Robust Fallback) ---
  const fetchGeminiTranslation = async (text, fromLocale, toLocale) => {
    if (!geminiKey) {
      throw new Error('API Key missing');
    }

    const fromName = getLangName(fromLocale);
    const toName = getLangName(toLocale);

    const prompt = `Translate the following text from ${fromName} to ${toName}. 
Only return the direct, translated text. Do not add any introduction, explanations, quotes, or notes.
Text to translate: "${text}"`;

    try {
      const response = await fetch(
       `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.1 }
          })
        }
      );

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error?.message || 'Gemini translation call failed');
      }

      const data = await response.json();
      return data.candidates[0].content.parts[0].text.trim();
    } catch (err) {
      console.error('Gemini translation failed:', err);
      throw err;
    }
  };

  // --- API Call: Fetch Gemini LLM Chat Response ---
  const fetchGeminiResponse = async (userText, targetLocale) => {
    if (!geminiKey) {
      throw new Error('API Key missing. Enter Gemini API Key in Settings.');
    }

    const targetLangName = getLangName(targetLocale);
    const Prompt = `You are LingoBot AI, a helpful translation and language chatbot.
The user is having a conversation with you. Respond to them directly in ${targetLangName}. 
The message they sent to you translated to this target language is: "${userText}".
Please reply in ${targetLangName}. Keep your response concise (2-3 sentences), helpful, and fully natural. 
Do not prefix your response with "Assistant:", "AI:" or system headers.`;

    try {
      const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
      {
       method: "POST",
       headers: {
        "Content-Type": "application/json",
       },
       body: JSON.stringify({
        contents: [{ parts: [{ text: Prompt }] }],
        generationConfig: {
         maxOutputTokens: 200,
         temperature: 0.7,
      },
    }),
  }
);

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error?.message || 'Gemini API query failed');
      }

      const data = await response.json();
      return data.candidates[0].content.parts[0].text.trim();
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  // --- Fallback: Mock AI Chat Responses in target language ---
  const getMockResponse = (text, targetLocale) => {
    const target = getLangCode(targetLocale);
    
    // Response mapping for different languages
    const replies = {
      en: "Greetings! I am LingoBot, your multilingual assistant. To unlock smart, deep AI responses, paste a Gemini API key in Settings!",
      ta: "வணக்கம்! நான் லிங்கோபாட், உங்கள் பன்மொழி உதவியாளர். நேரடி பதில்களைப் பெற அமைப்புகளில் Gemini API கீ-யை உள்ளிடுங்கள்!",
      hi: "नमस्ते! मैं लिंगोबाट हूँ, आपका बहुभाषी सहायक। लाइव एआई उत्तरों के लिए सेटिंग्स में जेमिनी एपीआई की सेट करें!",
      ml: "ഹലോ! ഞാൻ ലിംഗോബോട്ട് അസിസ്റ്റന്റാണ്. തത്സമയ ചാറ്റിനായി ക്രമീകരണങ്ങളിൽ Gemini API കീ നൽകുക!",
      kn: "ನಮಸ್ಕಾರ! ನಾನು ಲಿಂಗೋಬೋಟ್ ಎಐ ಸಹಾಯಕ. ಸಂಭಾಷಣೆ ನಡೆಸಲು ಸೆಟ್ಟಿಂಗ್ಸ್‌ನಲ್ಲಿ ಜೆಮಿನಿ ಕೀ ಸೇರಿಸಿ!",
      te: "నమస్కారం! నేను లింగోబోట్ ఏアイ సహాయకుడిని. పూర్తి చాటింగ్ కోసం సెట్టింగ్స్‌లో జెమిని కీ జోడించండి!",
      fr: "Bonjour! Je suis LingoBot, votre assistant. Configurez une clé API Gemini pour de vraies réponses IA.",
      de: "Hallo! Ich bin LingoBot. Konfigurieren Sie einen Gemini-API-Schlüssel für echte KI-Antworten.",
      es: "¡Hola! Soy LingoBot. Configure una clave API de Gemini en la configuración para obtener respuestas de IA reales.",
      ja: "こんにちは！LingoBotです。本物のAI応答を得るには設定でGemini APIキーを入力してください。",
      ko: "안녕하세요! LingoBot입니다. 실시간 AI 응답을 위해 설정에서 Gemini API 키를 설정해주세요.",
      zh: "您好！我是 LingoBot。请在设置中粘贴 Gemini API 密钥以激活智能AI对话。",
      ar: "مرحباً! أنا لينغوبوت، مساعدك متعدد اللغات. أدخل مفتاح Gemini API في الإعدادات لبدء دردشة حية."
    };

    return replies[target] || replies.en;
  };

  // --- Primary Action: Send Message ---
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if ((!inputText.trim() && !attachedFile) || isLoading) return;

    const userText = inputText.trim();
    const pendingFile = attachedFile;
    
    setInputText('');
    setAttachedFile(null);
    setIsLoading(true);

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
    }

    try {
      let translatedInput = userText;
      let needsInputTranslation = sourceLang !== targetLang && userText.length > 0;
      let geminiKeyMissing = !geminiKey;

      if (needsInputTranslation) {
        if (geminiKeyMissing) {
          // Add a special warning block inside the messages
          const warningMessage = {
            id: Date.now().toString() + '-warning',
            sender: 'system-warning',
            text: 'Please configure your Gemini API key to enable multilingual translation.',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
          setMessages((prev) => [...prev, warningMessage]);
          showToast('Gemini API Key is required for translation.', 'error');
          setIsLoading(false);
          return;
        }

        // Perform translation via Gemini
        translatedInput = await fetchGeminiTranslation(userText, sourceLang, targetLang);
      }

      // Add user message to history
      const userMessage = {
        id: Date.now().toString() + '-user',
        sender: 'user',
        text: userText || `[Attached File: ${pendingFile.name}]`,
        file: pendingFile,
        translated: needsInputTranslation ? translatedInput : null,
        fromLang: sourceLang,
        toLang: targetLang,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isPinned: false,
        isFavorited: false
      };

      setMessages((prev) => [...prev, userMessage]);

      // 2. Fetch bot response
      let botText = '';
      if (!userText && pendingFile) {
        botText = `I have received your file attachment: ${pendingFile.name} (${pendingFile.sizeText}). How can I help you with this file today?`;
      } else {
        if (isGeminiMode && geminiKey) {
          botText = await fetchGeminiResponse(translatedInput, targetLang);
        } else {
          botText = getMockResponse(translatedInput, targetLang);
        }
      }

      // 3. Translate bot response: Target Lang -> Source Lang (e.g. English -> Tamil)
      let translatedBotText = botText;
      let needsBotTranslation = targetLang !== sourceLang;

      if (needsBotTranslation) {
        if (!geminiKeyMissing) {
          translatedBotText = await fetchGeminiTranslation(botText, targetLang, sourceLang);
        } else {
          translatedBotText = botText; 
        }
      }

      // Add bot message to history
      const botMessage = {
        id: Date.now().toString() + '-bot',
        sender: 'bot',
        text: botText,
        translated: needsBotTranslation ? translatedBotText : null,
        fromLang: targetLang,
        toLang: sourceLang,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isPinned: false,
        isFavorited: false
      };

      setMessages((prev) => [...prev, botMessage]);

      // 4. Auto-Speak response in Target Language
      if (isAutoSpeak) {
        speak(botText, targetLang);
      }

    } catch (err) {
      console.error(err);
      showToast(err.message || 'Error occurred during network request.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // --- Action: Create New Conversation ---
  const createNewConversation = () => {
    const newId = Date.now().toString();
    const newConv = {
      id: newId,
      title: '',
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setConversations((prev) => [newConv, ...prev]);
    setActiveConvId(newId);
    setMessages([]);
    setIsMobileSidebarOpen(false);
    setActiveTab('chat');
    showToast('New Chat started', 'success');
  };

  // --- Action: Clear current Chat Messages ---
  const handleClearChat = () => {
    setMessages([]);
    showToast('Chat messages cleared', 'success');
  };

  // --- Action: Delete specific message ---
  const deleteMessage = (msgId) => {
    const updatedMessages = messages.filter(m => m.id !== msgId);
    setMessages(updatedMessages);

    // Update in conversations array
    const updatedConvs = conversations.map((c) => {
      if (c.id === activeConvId) {
        return { ...c, messages: updatedMessages };
      }
      return c;
    });

    setConversations(updatedConvs);
    localStorage.setItem('lingobot_conversations', JSON.stringify(updatedConvs));
    showToast('Message deleted', 'success');
  };

  // --- Action: Delete Conversation ---
  const deleteConversation = (id, e) => {
    e.stopPropagation();
    const filtered = conversations.filter(c => c.id !== id);
    setConversations(filtered);
    localStorage.setItem('lingobot_conversations', JSON.stringify(filtered));

    if (activeConvId === id) {
      if (filtered.length > 0) {
        setActiveConvId(filtered[0].id);
        setMessages(filtered[0].messages);
      } else {
        createNewConversation();
      }
    }
    showToast('Conversation deleted', 'success');
  };

  // --- Action: Clear All Chat History ---
  const handleClearAllHistory = () => {
    localStorage.removeItem('lingobot_conversations');
    setConversations([]);
    createNewConversation();
    showToast('All chat history cleared', 'success');
  };

  // --- Action: Toggle Bookmark / Pin message ---
  const handleTogglePin = (msgId) => {
    const updatedConvs = conversations.map((conv) => {
      const updatedMessages = conv.messages.map((m) => {
        if (m.id === msgId) {
          const toggledState = !m.isPinned;
          showToast(toggledState ? 'Message pinned to Saved!' : 'Message unpinned', 'success');
          return { ...m, isPinned: toggledState };
        }
        return m;
      });
      return { ...conv, messages: updatedMessages };
    });

    setConversations(updatedConvs);
    localStorage.setItem('lingobot_conversations', JSON.stringify(updatedConvs));

    // Update active viewport
    const active = updatedConvs.find(c => c.id === activeConvId);
    if (active) setMessages(active.messages);
  };

  // --- Action: Star / Favorite single message ---
  const handleToggleMessageFavorite = (msgId) => {
    const updatedConvs = conversations.map((conv) => {
      const updatedMessages = conv.messages.map((m) => {
        if (m.id === msgId) {
          const toggledState = !m.isFavorited;
          showToast(toggledState ? 'Added to Pinned Favorites!' : 'Removed from Favorites', 'success');
          return { ...m, isFavorited: toggledState };
        }
        return m;
      });
      return { ...conv, messages: updatedMessages };
    });

    setConversations(updatedConvs);
    localStorage.setItem('lingobot_conversations', JSON.stringify(updatedConvs));

    const active = updatedConvs.find(c => c.id === activeConvId);
    if (active) setMessages(active.messages);
  };

  // --- Action: Star / Favorite translation pairs ---
  const handleToggleFavoriteTranslation = (original, translated, fromL, toL) => {
    const isFav = favorites.some(f => f.original === original && f.translated === translated);
    let updated;

    if (isFav) {
      updated = favorites.filter(f => !(f.original === original && f.translated === translated));
      showToast('Removed from Starred Translations', 'success');
    } else {
      const newFav = {
        id: Date.now().toString(),
        original,
        translated,
        fromLang: fromL,
        toLang: toL,
        timestamp: new Date().toLocaleDateString()
      };
      updated = [newFav, ...favorites];
      showToast('Added to Starred Translations!', 'success');
    }

    setFavorites(updated);
    localStorage.setItem('lingobot_favorites', JSON.stringify(updated));
  };

  // --- Action: Export chat history to TXT ---
  const handleExportTXT = () => {
    if (messages.length === 0) {
      showToast('No chat history to export.', 'error');
      return;
    }

    let textOut = `==================================================\n`;
    textOut += `         LINGOBOT AI CONVERSATION EXPORT          \n`;
    textOut += `   Date: ${new Date().toLocaleString()}            \n`;
    textOut += `==================================================\n\n`;

    messages.forEach((msg) => {
      if (msg.sender === 'system-warning') return;
      const label = msg.sender === 'user' ? 'You' : 'Assistant';
      textOut += `[${msg.timestamp}] ${label} (${getLangName(msg.fromLang)}):\n`;
      textOut += `Text: ${msg.text}\n`;
      if (msg.file) {
        textOut += `Attached File: ${msg.file.name} (${msg.file.sizeText})\n`;
      }
      if (msg.translated) {
        textOut += `Translated (${getLangName(msg.toLang)}): ${msg.translated}\n`;
      }
      textOut += `\n`;
    });

    textOut += `==================================================\n`;

    const blob = new Blob([textOut], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lingobot_chat_${activeConvId}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('TXT export downloaded successfully!', 'success');
  };

  // --- Action: Download / Print to PDF ---
  const handlePrintPDF = () => {
    if (messages.length === 0) {
      showToast('No chat messages to print.', 'error');
      return;
    }
    showToast('Opening printer preview. Select "Save as PDF" to download.', 'success');
    window.print();
  };

  // --- Action: Copy Text to Clipboard ---
  const copyText = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    showToast('Text copied to clipboard!', 'success');
    setTimeout(() => setCopiedIndex(null), 2200);
  };

  // --- Action: Share Translation ---
  const shareTranslation = async (original, translated) => {
    const textToShare = `LingoBot AI Translation:\nOriginal: ${original}\nTranslation: ${translated}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'LingoBot Translation',
          text: textToShare
        });
        showToast('Shared successfully!', 'success');
      } catch (err) {
        console.log('Share canceled', err);
      }
    } else {
      navigator.clipboard.writeText(textToShare);
      showToast('Web Share not supported. Content copied to clipboard for sharing!', 'success');
    }
  };

  // --- Action: Swap Selection Languages ---
  const swapLanguages = () => {
    const temp = sourceLang;
    setSourceLang(targetLang);
    setTargetLang(temp);
    localStorage.setItem('lingobot_source_lang', targetLang);
    localStorage.setItem('lingobot_target_lang', temp);
    showToast('Languages swapped!', 'success');
  };

  // --- Settings: Save Configuration ---
  const handleSaveSettings = (e) => {
    e.preventDefault();
    localStorage.setItem('lingobot_gemini_key', geminiKey);
    localStorage.setItem('lingobot_gemini_mode', isGeminiMode ? 'true' : 'false');
    localStorage.setItem('lingobot_autospeak', isAutoSpeak ? 'true' : 'false');
    showToast('Settings saved successfully!', 'success');
  };

  // --- Theme accent updates ---
  const handleSetThemeAccent = (accent) => {
    setAppTheme(accent);
    localStorage.setItem('lingobot_theme', accent);
    document.documentElement.setAttribute('data-theme', accent);
    showToast(`Theme accent changed to ${accent}`, 'success');
  };

  // --- Theme Mode updates ---
  const handleSetMode = (mode) => {
    setAppMode(mode);
    localStorage.setItem('lingobot_mode', mode);
    document.documentElement.setAttribute('data-mode', mode);
    showToast(`Display mode changed to ${mode}`, 'success');
  };

  // --- Filtering calculations ---
  const filteredConversations = conversations.filter(c => {
    const titleMatch = c.title.toLowerCase().includes(searchHistoryText.toLowerCase());
    const messagesMatch = c.messages.some(m => m.text.toLowerCase().includes(searchHistoryText.toLowerCase()));
    return titleMatch || messagesMatch;
  });

  // Extract all pinned messages across chats
  const allPinnedMessages = conversations.reduce((acc, conv) => {
    const pinnedInConv = conv.messages
      .filter(m => m.isPinned)
      .map(m => ({ ...m, convId: conv.id, convTitle: conv.title }));
    return [...acc, ...pinnedInConv];
  }, []).filter(m => {
    return m.text.toLowerCase().includes(searchPinnedText.toLowerCase()) || 
           (m.translated && m.translated.toLowerCase().includes(searchPinnedText.toLowerCase()));
  });

  // Extract all favorited messages
  const allFavoritedMessages = conversations.reduce((acc, conv) => {
    const favsInConv = conv.messages
      .filter(m => m.isFavorited)
      .map(m => ({ ...m, convId: conv.id, convTitle: conv.title }));
    return [...acc, ...favsInConv];
  }, []).filter(m => {
    return m.text.toLowerCase().includes(searchFavoritesText.toLowerCase()) || 
           (m.translated && m.translated.toLowerCase().includes(searchFavoritesText.toLowerCase()));
  });

  const filteredFavorites = favorites.filter(f => {
    return f.original.toLowerCase().includes(searchFavoritesText.toLowerCase()) || 
           f.translated.toLowerCase().includes(searchFavoritesText.toLowerCase());
  });

  // Counter inputs helper
  const wordCount = inputText.trim() ? inputText.trim().split(/\s+/).length : 0;
  const charCount = inputText.length;

  return (
    <div className="app-container">
      
      {/* SIDEBAR OVERLAY FOR MOBILE */}
      <div 
        className={`sidebar-overlay ${isMobileSidebarOpen ? 'open' : ''}`}
        onClick={() => setIsMobileSidebarOpen(false)}
      ></div>

      {/* LEFT SIDEBAR SECTION */}
      <aside className={`sidebar ${isMobileSidebarOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-header">
          <div className="app-logo">
            <Languages size={20} />
          </div>
          <div className="app-title">
            <h1>LingoBot AI</h1>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Professional Assistant</p>
          </div>
          {isMobileSidebarOpen && (
            <button 
              className="btn-icon" 
              onClick={() => setIsMobileSidebarOpen(false)}
              style={{ marginLeft: 'auto' }}
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Sidebar Nav Tabs */}
        <nav className="sidebar-nav">
          <button 
            className={`nav-item ${activeTab === 'chat' ? 'active' : ''}`}
            onClick={() => { setActiveTab('chat'); setIsMobileSidebarOpen(false); }}
          >
            <Bot size={18} />
            <span>Chat Assistant</span>
          </button>
          <button 
            className={`nav-item ${activeTab === 'pinned' ? 'active' : ''}`}
            onClick={() => { setActiveTab('pinned'); setIsMobileSidebarOpen(false); }}
          >
            <Pin size={18} />
            <span>Saved Messages</span>
          </button>
          <button 
            className={`nav-item ${activeTab === 'favorites' ? 'active' : ''}`}
            onClick={() => { setActiveTab('favorites'); setIsMobileSidebarOpen(false); }}
          >
            <Star size={18} />
            <span>Favorites</span>
          </button>
          <button 
            className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => { setActiveTab('settings'); setIsMobileSidebarOpen(false); }}
          >
            <Settings size={18} />
            <span>Settings</span>
          </button>
          <button 
            className={`nav-item ${activeTab === 'help' ? 'active' : ''}`}
            onClick={() => { setActiveTab('help'); setIsMobileSidebarOpen(false); }}
          >
            <HelpCircle size={18} />
            <span>Help & Keyboard</span>
          </button>
          <button 
            className={`nav-item ${activeTab === 'about' ? 'active' : ''}`}
            onClick={() => { setActiveTab('about'); setIsMobileSidebarOpen(false); }}
          >
            <Info size={18} />
            <span>About LingoBot</span>
          </button>
        </nav>

        {/* Recent Chat History Sublist (Only visible if active tab is Chat) */}
        {activeTab === 'chat' && (
          <>
            <span className="sidebar-section-title">Recent Chats</span>
            
            <div className="search-wrapper">
              <input
                type="text"
                className="search-input"
                placeholder="Search history..."
                value={searchHistoryText}
                onChange={(e) => setSearchHistoryText(e.target.value)}
              />
            </div>

            <div className="recent-chats-list">
              {filteredConversations.map((conv) => (
                <div
                  key={conv.id}
                  className={`history-item ${conv.id === activeConvId ? 'active' : ''}`}
                  onClick={() => {
                    setActiveConvId(conv.id);
                    setMessages(conv.messages);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if(e.key === 'Enter' || e.key === ' ') { setActiveConvId(conv.id); setMessages(conv.messages); } }}
                >
                  <div className="history-info">
                    <div className="history-text">{conv.title || 'New Conversation'}</div>
                    <div className="history-meta">{conv.messages.length} messages</div>
                  </div>
                  <button
                    className="btn-icon"
                    onClick={(e) => deleteConversation(conv.id, e)}
                    title="Delete Conversation"
                    style={{ padding: '0.2rem' }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>

            <div style={{ padding: '0.75rem' }}>
              <button 
                className="btn-primary" 
                onClick={createNewConversation}
                style={{ width: '100%', justifyContent: 'center', height: '38px', padding: 0 }}
              >
                <Plus size={16} />
                <span>New Chat</span>
              </button>
            </div>
          </>
        )}

        <div className="sidebar-footer">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            <span>Theme Mode:</span>
            <div style={{ display: 'flex', gap: '0.25rem' }}>
              <button 
                className={`btn-icon ${appMode === 'light' ? 'active' : ''}`} 
                onClick={() => handleSetMode('light')}
                title="Light Mode"
                style={{ padding: '0.3rem' }}
              >
                <Sun size={12} />
              </button>
              <button 
                className={`btn-icon ${appMode === 'dark' ? 'active' : ''}`} 
                onClick={() => handleSetMode('dark')}
                title="Dark Mode"
                style={{ padding: '0.3rem' }}
              >
                <Moon size={12} />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN VIEWPORT ELEMENT */}
      <main className="main-viewport">
        
        {/* VIEW HEADER PORT */}
        <header className="view-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button 
              className="mobile-hamburger btn-icon" 
              onClick={() => setIsMobileSidebarOpen(true)}
              title="Open Sidebar"
            >
              <Languages size={20} />
            </button>
            
            {activeTab === 'chat' && <h2>Chat Assistant</h2>}
            {activeTab === 'pinned' && <h2>Saved Messages</h2>}
            {activeTab === 'favorites' && <h2>Favorites Dashboard</h2>}
            {activeTab === 'settings' && <h2>Settings Panel</h2>}
            {activeTab === 'help' && <h2>Help & Shortcuts</h2>}
            {activeTab === 'about' && <h2>About LingoBot</h2>}
          </div>

          {/* Audio voice controller hooks */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {speakingIndex !== null && (
              <button 
                className="btn-primary" 
                onClick={stopAllSpeech} 
                style={{ background: 'var(--accent-gradient-secondary)', padding: '0.4rem 0.8rem', fontSize: '0.8rem', height: '32px' }}
              >
                <VolumeX size={14} />
                <span>Mute Audio</span>
              </button>
            )}
            
            {activeTab === 'chat' && messages.length > 0 && (
              <>
                <button 
                  className="btn-icon" 
                  onClick={handleExportTXT} 
                  title="Export Chat as TXT"
                >
                  <FileText size={16} />
                </button>
                <button 
                  className="btn-icon" 
                  onClick={handlePrintPDF} 
                  title="Print Chat as PDF"
                >
                  <Printer size={16} />
                </button>
                <button 
                  className="btn-icon" 
                  onClick={handleClearChat} 
                  title="Clear Current Chat"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <Trash2 size={16} />
                </button>
              </>
            )}
          </div>
        </header>

        {/* VIEW BODY MULTIPLEXER */}

        {/* TAB 1: ACTIVE CHAT SCREEN */}
        {activeTab === 'chat' && (
          <>
            {/* Lang Dropdown bar */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0.75rem 1.5rem', background: 'rgba(0,0,0,0.02)', borderBottom: '1px solid var(--border-light)', gap: '1rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Translate From:</span>
                <div className="lang-selector-group">
                  <span style={{ paddingLeft: '0.5rem', fontSize: '1rem' }}>{getLangFlag(sourceLang)}</span>
                  <select 
                    className="lang-select" 
                    value={sourceLang} 
                    onChange={(e) => {
                      setSourceLang(e.target.value);
                      localStorage.setItem('lingobot_source_lang', e.target.value);
                    }}
                  >
                    {SUPPORTED_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>{l.name} ({l.nativeName})</option>
                    ))}
                  </select>
                </div>
              </div>

              <button className="swap-btn" onClick={swapLanguages} title="Swap Languages">
                <RefreshCw size={14} />
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Translate To:</span>
                <div className="lang-selector-group">
                  <span style={{ paddingLeft: '0.5rem', fontSize: '1rem' }}>{getLangFlag(targetLang)}</span>
                  <select 
                    className="lang-select" 
                    value={targetLang} 
                    onChange={(e) => {
                      setTargetLang(e.target.value);
                      localStorage.setItem('lingobot_target_lang', e.target.value);
                    }}
                  >
                    {SUPPORTED_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>{l.name} ({l.nativeName})</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Message viewport */}
            <div className="messages-viewport">
              {messages.length === 0 ? (
                <div className="welcome-screen" style={{ margin: 'auto' }}>
                  <div className="welcome-logo">🌍</div>
                  <h2>Professional AI Language Assistant</h2>
                  <p>
                    Translate, chat, and learn languages side-by-side. 
                    Speak or type in any language, and watch LingoBot translate it and respond dynamically.
                  </p>

                  <div className="features-grid">
                    <div className="feature-card">
                      <Mic size={18} />
                      <div>
                        <h4>Speech Synthesis & Recognition</h4>
                        <p>Voice dictating input in 13 languages, with native voice playback options.</p>
                      </div>
                    </div>
                    <div className="feature-card">
                      <Star size={18} />
                      <div>
                        <h4>Favorites & Saved Cards</h4>
                        <p>Pin messages or save translation cards to study vocabulary later.</p>
                      </div>
                    </div>
                    <div className="feature-card">
                      <Printer size={18} />
                      <div>
                        <h4>PDF & TXT Exports</h4>
                        <p>Download chat transcripts as text logs or print print-styled PDF files.</p>
                      </div>
                    </div>
                    <div className="feature-card">
                      <Keyboard size={18} />
                      <div>
                        <h4>Keyboard Shortcuts</h4>
                        <p>Increase productivity with hotkeys for microphone, focus, and settings.</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                messages.map((msg, index) => {
                  // If it's a warning system message
                  if (msg.sender === 'system-warning') {
                    return (
                      <div key={msg.id} className="message-row" style={{ alignItems: 'center' }}>
                        <div className="warning-message-box">
                          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '0.1rem' }} />
                          <span>{msg.text}</span>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div key={msg.id} className={`message-row ${msg.sender}`}>
                      <div className={`message-bubble ${msg.isPinned ? 'pinned' : ''}`}>
                        
                        <div className="message-header">
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontWeight: 700 }}>
                            {msg.sender === 'user' ? <User size={11} /> : <Bot size={11} />}
                            {msg.sender === 'user' ? 'You' : 'LingoBot AI'}
                          </span>
                          
                          <div className="message-actions">
                            <button 
                              className="btn-icon" 
                              onClick={() => handleTogglePin(msg.id)} 
                              title={msg.isPinned ? "Unsave Message" : "Save Message"}
                              style={{ padding: '0.15rem', color: msg.isPinned ? 'var(--accent-primary)' : 'inherit' }}
                            >
                              <Pin size={11} fill={msg.isPinned ? "currentColor" : "none"} />
                            </button>

                            <button 
                              className="btn-icon" 
                              onClick={() => handleToggleMessageFavorite(msg.id)} 
                              title="Favorite Message"
                              style={{ padding: '0.15rem', color: msg.isFavorited ? 'var(--accent-primary)' : 'inherit' }}
                            >
                              <Star size={11} fill={msg.isFavorited ? "currentColor" : "none"} />
                            </button>
                            
                            <button 
                              className="btn-icon" 
                              onClick={() => copyText(msg.text, index)}
                              title="Copy Original"
                              style={{ padding: '0.15rem' }}
                            >
                              {copiedIndex === index ? <Check size={11} style={{ color: 'var(--accent-emerald)' }} /> : <Copy size={11} />}
                            </button>
                            
                            <button 
                              className="btn-icon" 
                              onClick={() => speak(msg.text, msg.fromLang, index)}
                              title="Speak Original"
                              style={{ padding: '0.15rem' }}
                            >
                              {speakingIndex === index ? <VolumeX size={11} /> : <Volume2 size={11} />}
                            </button>

                            <button 
                              className="btn-icon" 
                              onClick={() => deleteMessage(msg.id)}
                              title="Delete Message"
                              style={{ padding: '0.15rem', color: 'var(--text-muted)' }}
                            >
                              <Trash2 size={11} />
                            </button>
                          </div>
                        </div>

                        {/* File Attachment rendering */}
                        {msg.file && (
                          <div style={{ marginBottom: '0.25rem' }}>
                            {msg.file.type.startsWith('image/') ? (
                              <img 
                                className="message-image-attachment" 
                                src={msg.file.dataUrl} 
                                alt={msg.file.name} 
                                onClick={() => window.open(msg.file.dataUrl)}
                                title="Click to view full size"
                              />
                            ) : (
                              <a 
                                className="message-doc-attachment" 
                                href={msg.file.dataUrl} 
                                download={msg.file.name}
                              >
                                <FileText size={20} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
                                <div className="doc-info">
                                  <span className="doc-name">{msg.file.name}</span>
                                  <span className="doc-size">{msg.file.sizeText}</span>
                                </div>
                              </a>
                            )}
                          </div>
                        )}

                        <div className="message-body">
                          {msg.text}
                        </div>

                        {msg.translated && (
                          <div className="translation-box">
                            <div className="translation-meta">
                              <Languages size={10} />
                              <span>Translated to {getLangName(msg.toLang)}</span>

                              <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.25rem' }}>
                                <button 
                                  className="btn-icon" 
                                  onClick={() => handleToggleFavoriteTranslation(msg.text, msg.translated, msg.fromLang, msg.toLang)}
                                  title="Star translation card"
                                  style={{ padding: '0.15rem' }}
                                >
                                  <Star 
                                    size={10} 
                                    fill={favorites.some(f => f.original === msg.text && f.translated === msg.translated) ? "currentColor" : "none"} 
                                    style={{ color: favorites.some(f => f.original === msg.text && f.translated === msg.translated) ? 'var(--accent-primary)' : 'inherit' }}
                                  />
                                </button>

                                <button 
                                  className="btn-icon" 
                                  onClick={() => shareTranslation(msg.text, msg.translated)}
                                  title="Share translation"
                                  style={{ padding: '0.15rem' }}
                                >
                                  <Share2 size={10} />
                                </button>

                                <button 
                                  className="btn-icon" 
                                  onClick={() => speak(msg.translated, msg.toLang, `${index}-trans`)}
                                  title="Speak Translation"
                                  style={{ padding: '0.15rem' }}
                                >
                                  {speakingIndex === `${index}-trans` ? <VolumeX size={10} /> : <Volume2 size={10} />}
                                </button>
                              </div>
                            </div>
                            
                            <div className="translation-text">
                              {msg.translated}
                            </div>
                          </div>
                        )}

                        <div className="message-footer">
                          <span>Language: {getLangName(msg.fromLang)}</span>
                          <span>{msg.timestamp}</span>
                        </div>

                      </div>
                    </div>
                  );
                })
              )}

              {isLoading && (
                <div className="message-row bot">
                  <div className="message-bubble" style={{ width: '80px' }}>
                    <div className="typing-dots">
                      <div className="typing-dot"></div>
                      <div className="typing-dot"></div>
                      <div className="typing-dot"></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input fields */}
            <div className="input-bar-container">
              <div className="input-utility-row">
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <span>Words: <b>{wordCount}</b></span>
                  <span>Characters: <b>{charCount}</b></span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <span>Alt+M Mic</span>
                  <span>Alt+I Focus</span>
                  <span>Alt+C Clear</span>
                </div>
              </div>

              {/* Input container with pending file attachment preview */}
              <div className="input-wrapper-container">
                {attachedFile && (
                  <div className="attachment-preview-container">
                    <div className="attachment-preview-item">
                      {attachedFile.type.startsWith('image/') ? (
                        <img className="attachment-preview-thumbnail" src={attachedFile.dataUrl} alt="" />
                      ) : (
                        <FileText size={16} style={{ color: 'var(--accent-primary)' }} />
                      )}
                      <span style={{ fontWeight: 600 }}>{attachedFile.name} ({attachedFile.sizeText})</span>
                    </div>
                    <button type="button" className="btn-icon" onClick={() => setAttachedFile(null)} style={{ padding: '0.15rem' }}>
                      <X size={14} />
                    </button>
                  </div>
                )}

                <form onSubmit={handleSendMessage}>
                  <div className="input-wrapper">
                    
                    {isListening && (
                      <div className="visualizer-container" style={{ marginRight: '0.5rem' }}>
                        <div className="visualizer-bar"></div>
                        <div className="visualizer-bar"></div>
                        <div className="visualizer-bar"></div>
                        <div className="visualizer-bar"></div>
                        <div className="visualizer-bar"></div>
                      </div>
                    )}

                    <input
                      id="chat-text-input-field"
                      type="text"
                      className="chat-input"
                      placeholder={isListening ? "Listening... Speak now..." : attachedFile ? "Add a message or press enter to send file..." : `Type or speak in ${getLangName(sourceLang)}...`}
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      disabled={isLoading}
                    />

                    {/* Paperclip attachment button */}
                    <label htmlFor="file-upload-input" className="btn-icon" title="Attach file (Images, PDF, DOC, TXT)" style={{ cursor: 'pointer' }}>
                      <Paperclip size={18} />
                    </label>
                    <input
                      id="file-upload-input"
                      type="file"
                      style={{ display: 'none' }}
                      accept=".jpg,.png,.jpeg,.pdf,.doc,.docx,.txt"
                      onChange={handleFileChange}
                      disabled={isLoading}
                    />

                    <button 
                      type="button"
                      className={`btn-icon ${isListening ? 'active' : ''}`}
                      onClick={toggleListening}
                      disabled={isLoading}
                      title="Toggle voice speech input"
                    >
                      {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                    </button>

                    <button 
                      type="submit" 
                      className="send-btn" 
                      disabled={isLoading || (!inputText.trim() && !attachedFile)}
                      title="Send Message"
                    >
                      <Send size={18} />
                    </button>

                  </div>
                </form>
              </div>
            </div>
          </>
        )}

        {/* TAB 2: SAVED / PINNED MESSAGES TAB */}
        {activeTab === 'pinned' && (
          <div className="deck-view-container">
            <div className="search-bar-row">
              <div className="input-wrapper" style={{ flex: 1 }}>
                <Search size={18} style={{ color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  className="chat-input"
                  placeholder="Search saved messages..."
                  value={searchPinnedText}
                  onChange={(e) => setSearchPinnedText(e.target.value)}
                />
              </div>
            </div>

            {allPinnedMessages.length === 0 ? (
              <div style={{ textAlign: 'center', marginTop: '4rem', color: 'var(--text-muted)' }}>
                <Pin size={38} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                <p>No saved messages yet. Click the pin icon on chat messages to save them here.</p>
              </div>
            ) : (
              <div className="cards-grid">
                {allPinnedMessages.map((msg) => (
                  <div key={msg.id} className="feature-card-item">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="card-lang-tag">
                        {getLangFlag(msg.fromLang)} {getLangName(msg.fromLang)}
                      </span>
                      <button 
                        className="btn-icon" 
                        onClick={() => handleTogglePin(msg.id)}
                        title="Unpin Message"
                        style={{ padding: '0.25rem', color: 'var(--accent-primary)' }}
                      >
                        <X size={14} />
                      </button>
                    </div>

                    {msg.file && (
                      <div style={{ marginBottom: '0.25rem' }}>
                        {msg.file.type.startsWith('image/') ? (
                          <img className="message-image-attachment" src={msg.file.dataUrl} alt={msg.file.name} />
                        ) : (
                          <div className="message-doc-attachment" style={{ margin: 0 }}>
                            <FileText size={16} style={{ color: 'var(--accent-primary)' }} />
                            <span className="doc-name">{msg.file.name}</span>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="card-text-block">
                      {msg.text}
                    </div>

                    {msg.translated && (
                      <div className="card-translation-block">
                        <div className="translation-meta">
                          <Languages size={10} />
                          <span>Translated to {getLangName(msg.toLang)}</span>
                        </div>
                        <div className="translation-text" style={{ fontSize: '0.82rem', fontStyle: 'italic', color: 'var(--text-secondary)' }}>
                          {msg.translated}
                        </div>
                      </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      <span>From Chat: "{msg.convTitle || 'Conversation'}"</span>
                      <span>{msg.timestamp}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: FAVORITES DASHBOARD TAB */}
        {activeTab === 'favorites' && (
          <div className="deck-view-container" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div className="search-bar-row">
              <div className="input-wrapper" style={{ flex: 1 }}>
                <Search size={18} style={{ color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  className="chat-input"
                  placeholder="Search favorites dashboard..."
                  value={searchFavoritesText}
                  onChange={(e) => setSearchFavoritesText(e.target.value)}
                />
              </div>
            </div>

            {/* Favorite Messages Section */}
            <div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.2rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem', color: 'var(--accent-primary)' }}>
                ⭐ Favorited Messages ({allFavoritedMessages.length})
              </h3>
              
              {allFavoritedMessages.length === 0 ? (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No messages favorited. Click the star icon on chat bubbles.</p>
              ) : (
                <div className="cards-grid">
                  {allFavoritedMessages.map((msg) => (
                    <div key={msg.id} className="feature-card-item">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="card-lang-tag">
                          {getLangFlag(msg.fromLang)} {getLangName(msg.fromLang)} ({msg.sender === 'user' ? 'User' : 'Bot'})
                        </span>
                        <button 
                          className="btn-icon" 
                          onClick={() => handleToggleMessageFavorite(msg.id)}
                          title="Remove from favorites"
                          style={{ padding: '0.25rem', color: 'var(--accent-primary)' }}
                        >
                          <X size={14} />
                        </button>
                      </div>

                      {msg.file && (
                        <div style={{ marginBottom: '0.25rem' }}>
                          {msg.file.type.startsWith('image/') ? (
                            <img className="message-image-attachment" src={msg.file.dataUrl} alt={msg.file.name} />
                          ) : (
                            <div className="message-doc-attachment" style={{ margin: 0 }}>
                              <FileText size={16} />
                              <span className="doc-name">{msg.file.name}</span>
                            </div>
                          )}
                        </div>
                      )}

                      <div className="card-text-block">{msg.text}</div>

                      {msg.translated && (
                        <div className="card-translation-block">
                          <div className="translation-text" style={{ fontSize: '0.82rem', fontStyle: 'italic', color: 'var(--text-secondary)' }}>
                            {msg.translated}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Favorite Translations Section */}
            <div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.2rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem', color: 'var(--accent-primary)' }}>
                🎴 Starred Translation Cards ({filteredFavorites.length})
              </h3>

              {filteredFavorites.length === 0 ? (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No starred translations found.</p>
              ) : (
                <div className="cards-grid">
                  {filteredFavorites.map((fav) => (
                    <div key={fav.id} className="feature-card-item">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <span className="card-lang-tag">
                            {getLangFlag(fav.fromLang)} {getLangCode(fav.fromLang).toUpperCase()}
                          </span>
                          <span className="card-lang-tag">➔</span>
                          <span className="card-lang-tag">
                            {getLangFlag(fav.toLang)} {getLangCode(fav.toLang).toUpperCase()}
                          </span>
                        </div>
                        <button 
                          className="btn-icon" 
                          onClick={() => handleToggleFavoriteTranslation(fav.original, fav.translated, fav.fromLang, fav.toLang)}
                          title="Remove translation"
                          style={{ padding: '0.25rem', color: 'var(--accent-primary)' }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>

                      <div className="card-text-block">
                        <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700, marginBottom: '0.2rem' }}>Original</div>
                        <div>{fav.original}</div>
                      </div>

                      <div className="card-translation-block">
                        <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--accent-primary)', fontWeight: 700, marginBottom: '0.2rem' }}>Translation</div>
                        <div className="translation-text" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                          {fav.translated}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 4: SETTINGS PANEL */}
        {activeTab === 'settings' && (
          <div className="deck-view-container">
            <form className="settings-grid" onSubmit={handleSaveSettings}>
              
              {/* Themes card */}
              <div className="settings-section-card">
                <h3><Sparkles size={16} /> Theme & Style Customization</h3>
                
                <div className="settings-item-row">
                  <label>Display Palette Accent</label>
                  <div className="color-swatch-group">
                    {['purple', 'blue', 'green', 'orange', 'pink'].map((acc) => (
                      <button
                        key={acc}
                        type="button"
                        className={`color-swatch-btn ${acc} ${appTheme === acc ? 'active' : ''}`}
                        onClick={() => handleSetThemeAccent(acc)}
                        title={`${acc} Theme`}
                      />
                    ))}
                  </div>
                </div>

                <div className="settings-item-row" style={{ marginTop: '1.5rem' }}>
                  <label>Appearance Mode</label>
                  <div className="mode-pill-group">
                    <button 
                      type="button" 
                      className={`mode-pill-btn ${appMode === 'light' ? 'active' : ''}`} 
                      onClick={() => handleSetMode('light')}
                    >
                      <Sun size={14} /> Light Mode
                    </button>
                    <button 
                      type="button" 
                      className={`mode-pill-btn ${appMode === 'dark' ? 'active' : ''}`} 
                      onClick={() => handleSetMode('dark')}
                    >
                      <Moon size={14} /> Dark Mode
                    </button>
                  </div>
                </div>
              </div>

              {/* Voices settings */}
              <div className="settings-section-card">
                <h3><Volume2 size={16} /> Text-to-Speech Voices</h3>
                
                <div className="settings-item-row">
                  <div className="toggle-row">
                    <div>
                      <label style={{ display: 'block', fontSize: '0.9rem' }}>Auto-Speak AI Replies</label>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Automatically read response text out loud</span>
                    </div>
                    <label className="switch-control">
                      <input 
                        type="checkbox" 
                        checked={isAutoSpeak} 
                        onChange={(e) => setIsAutoSpeak(e.target.checked)} 
                      />
                      <span className="slider"></span>
                    </label>
                  </div>
                </div>

                <div className="settings-item-row">
                  <label>System Voice Override (TTS)</label>
                  <select 
                    className="settings-select"
                    value={selectedVoiceName}
                    onChange={(e) => setSelectedVoiceName(e.target.value)}
                  >
                    <option value="">-- Browser Default Voice --</option>
                    {availableVoices.map((v) => (
                      <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Gemini credentials */}
              <div className="settings-section-card">
                <h3><Bot size={16} /> Gemini Live AI Configuration</h3>
                
                <div className="settings-item-row">
                  <div className="toggle-row">
                    <div>
                      <label style={{ display: 'block', fontSize: '0.9rem' }}>Enable Live LLM Bot</label>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Queries live Gemini API (otherwise runs local mock templates)</span>
                    </div>
                    <label className="switch-control">
                      <input 
                        type="checkbox" 
                        checked={isGeminiMode} 
                        onChange={(e) => {
                          if (e.target.checked && !geminiKey) {
                            showToast('API Key missing. Enter Gemini API Key below.', 'error');
                            return;
                          }
                          setIsGeminiMode(e.target.checked);
                        }} 
                      />
                      <span className="slider"></span>
                    </label>
                  </div>
                </div>

                <div className="settings-item-row">
                  <label>Gemini API Key</label>
                  <input
                    type="password"
                    className="settings-input"
                    placeholder="Enter AI Studio API Key..."
                    value={geminiKey}
                    onChange={(e) => setGeminiKey(e.target.value)}
                  />
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    Required for complete multi-lingual translation support.
                  </span>
                </div>
              </div>

              {/* Danger Zone */}
              <div className="settings-section-card" style={{ borderColor: 'rgba(239, 68, 68, 0.3)' }}>
                <h3 style={{ color: '#ef4444' }}><Trash2 size={16} /> Danger Zone</h3>
                <button 
                  type="button" 
                  className="btn-primary" 
                  onClick={handleClearAllHistory}
                  style={{ background: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)', boxShadow: 'none' }}
                >
                  <Trash2 size={14} /> Clear All Chats & History
                </button>
              </div>

              <button 
                type="submit" 
                className="btn-primary" 
                style={{ width: 'fit-content', height: '44px', fontSize: '0.95rem' }}
              >
                Save Settings
              </button>
            </form>
          </div>
        )}

        {/* TAB 5: HELP & SHORTS VIEW */}
        {activeTab === 'help' && (
          <div className="deck-view-container">
            <div className="document-view-card">
              <h3>Help & Knowledge Center</h3>
              
              <h4>💡 How To Use</h4>
              <p>
                Set the input language dropdown to your native language (e.g. Tamil) and target language to English. 
                Type a message or click the <b>microphone icon</b> to speak. LingoBot automatically translates your speech 
                and fetches a chatbot response. Click the <b>Speaker icon</b> to read the text out loud.
              </p>

              <h4>⌨️ Accessibility Keyboard Shortcuts</h4>
              <table className="shortcuts-table">
                <thead>
                  <tr>
                    <th>Shortcut</th>
                    <th>Action Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><span className="shortcut-badge">Alt + I</span> or <span className="shortcut-badge">Alt + /</span></td>
                    <td>Focus the chat text input field instantly.</td>
                  </tr>
                  <tr>
                    <td><span className="shortcut-badge">Alt + M</span></td>
                    <td>Toggle voice speech transcribing microphone on or off.</td>
                  </tr>
                  <tr>
                    <td><span className="shortcut-badge">Alt + C</span></td>
                    <td>Clear all messages in the active conversation view.</td>
                  </tr>
                  <tr>
                    <td><span className="shortcut-badge">Alt + S</span></td>
                    <td>Navigate directly to the Settings dashboard.</td>
                  </tr>
                  <tr>
                    <td><span className="shortcut-badge">Alt + N</span></td>
                    <td>Start a brand new blank chat conversation.</td>
                  </tr>
                </tbody>
              </table>

              <h4 style={{ marginTop: '2rem' }}>❓ FAQ</h4>
              <p><b>Q: Do I need a Gemini API Key?</b><br />A: Yes, LingoBot requires a Gemini API Key to translate accurately across all 13 supported languages. Tamil-to-English has a simple fallback, but a key is required for others.</p>
            </div>
          </div>
        )}

        {/* TAB 6: ABOUT VIEW */}
        {activeTab === 'about' && (
          <div className="deck-view-container">
            <div className="document-view-card" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
              <div className="app-logo" style={{ width: '60px', height: '60px', borderRadius: '14px', margin: '0 auto 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Languages size={32} />
              </div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.8rem', marginBottom: '0.25rem' }}>LingoBot AI</h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>v2.2.0 Stable Build</p>
              
              <div style={{ maxWidth: '550px', margin: '0 auto', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '1rem', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                <p>
                  LingoBot AI is an interactive language practice and speech-to-speech assistant. 
                  By utilizing dynamic browser voice engines and Google Gemini LLMs, it provides immediate 
                  bidirectional translations for multi-lingual users.
                </p>
              </div>

              <div style={{ borderTop: '1px solid var(--border-light)', marginTop: '2rem', paddingTop: '1.5rem', display: 'flex', gap: '2rem', justifyContent: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                <span>Developer: Antigravity AI</span>
                <span>Powered by Gemini & MyMemory API</span>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* TOAST STATUS NOTIFICATIONS */}
      <div className={`toast-notif ${toast.show ? 'show' : ''} toast-${toast.type}`}>
        <span>{toast.message}</span>
      </div>

    </div>
  );
}
