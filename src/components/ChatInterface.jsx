import React, { useState, useRef, useEffect, Suspense, lazy } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { useLocation, useNavigate } from 'react-router-dom';
import { Send, Loader2, Lightbulb, PenTool, Map, BookOpen, Users, FlaskConical, LogOut, BookOpenCheck, Save, RefreshCw, Paperclip, X, File as FileIcon, Download, DoorOpen, MessageSquare, ChevronDown, Plus, Copy } from 'lucide-react';
import { sendMessageToGemini, sendSimulationMessageToGemini, clearSimulationHistory, clearChatHistory, extractArtifactJSON, appendToChatHistory } from '../services/gemini';
import { extractAttachedFile } from '../utils/extractFileContent';
import { copyToClipboard } from '../utils/clipboard';

const PdfViewer = lazy(() => import('./PdfViewer'));
import { buildHTMLString } from '../utils/markdownToHtml';
import { supabase } from '../supabaseClient';
import { getSchoolInsertData } from '../utils/supabaseHelpers';
import { useSchool } from '../contexts/SchoolContext';
import { RenameToast } from './EditableTitle';
import { renameItem, getSimDisplayTitle } from '../utils/renameItem';

function ChatInterface({ session, isSimulationMode = false }) {
  const location = useLocation();
  const navigate = useNavigate();
  const cluster = location.state?.cluster;
  const { role, schools, activeSchool, selectSchool, addSchool } = useSchool();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const handleAddSchool = async () => {
    const name = prompt('הכנס שם לבית הספר החדש (לדוגמה: "בית חינוך אילן רמון"):');
    if (name) {
      await addSchool(name);
      setIsDropdownOpen(false);
    }
  };

  const metadata = session?.user?.user_metadata || {};
  const userRole = metadata.user_role || 'principal';
  const userGender = metadata.user_gender || 'male';
  const mentorGender = metadata.mentor_gender || 'male';
  const mentorHat = mentorGender === 'female' ? 'יועצת' : 'יועץ';
  const placeholderText = userGender === 'female' ? 'מקלידה הודעה...' : 'מקליד/ה הודעה...';

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSavingArtifact, setIsSavingArtifact] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [renameToast, setRenameToast] = useState(null); // { type, id, title, label }
  
  // File Attachment State
  const [attachedFiles, setAttachedFiles] = useState([]);
  const [isExtractingFile, setIsExtractingFile] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [savingMsgIndex, setSavingMsgIndex] = useState(null);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);
  
  const [loadingProgress, setLoadingProgress] = useState(0);

  useEffect(() => {
    let interval;
    if (isLoading || isSavingArtifact || isExtractingFile) {
      setLoadingProgress(0);
      interval = setInterval(() => {
        setLoadingProgress(prev => {
          if (prev >= 98) return prev;
          let increment = 1;
          if (prev < 40) increment = Math.floor(Math.random() * 5) + 5; // 5-10
          else if (prev < 70) increment = Math.floor(Math.random() * 3) + 2; // 2-4
          else if (prev < 85) increment = 2;
          else increment = 1; // Slow down drastically at the end
          
          return Math.min(98, prev + increment);
        });
      }, 400);
    } else {
      setLoadingProgress(100);
      setTimeout(() => setLoadingProgress(0), 400);
    }
    return () => clearInterval(interval);
  }, [isLoading, isSavingArtifact, isExtractingFile]);

  const messagesEndRef = useRef(null);
  const lastModelMessageRef = useRef(null);
  const previousShowAllButtons = useRef(false);

  useEffect(() => {
    const userMessageCount = messages.filter(m => m.role === 'user').length;
    const currentShowAllButtons = userMessageCount > 1 || (userMessageCount === 1 && !isLoading);
    
    if (!previousShowAllButtons.current && currentShowAllButtons && !isSimulationMode) {
      try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const playNote = (freq, startTime, duration) => {
          const oscillator = audioCtx.createOscillator();
          const gainNode = audioCtx.createGain();
          oscillator.type = 'sine';
          oscillator.frequency.setValueAtTime(freq, startTime);
          gainNode.gain.setValueAtTime(0, startTime);
          gainNode.gain.linearRampToValueAtTime(0.1, startTime + 0.02);
          gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
          oscillator.connect(gainNode);
          gainNode.connect(audioCtx.destination);
          oscillator.start(startTime);
          oscillator.stop(startTime + duration);
        };
        const now = audioCtx.currentTime;
        playNote(523.25, now, 0.2); // C5
        playNote(659.25, now + 0.08, 0.2); // E5
        playNote(783.99, now + 0.16, 0.4); // G5
      } catch(e) {
        console.log("Audio play error", e);
      }
    }
    previousShowAllButtons.current = currentShowAllButtons;
  }, [messages, isLoading, isSimulationMode]);

  useEffect(() => {
    if (isSimulationMode) {
      if (!cluster) {
        navigate('/');
        return;
      }
      
      const savedCluster = sessionStorage.getItem('sim_cluster_title');
      const savedMessages = sessionStorage.getItem('sim_messages');
      
      if (savedCluster === cluster.title && savedMessages) {
        try {
          setMessages(JSON.parse(savedMessages));
        } catch {
          sessionStorage.removeItem('sim_messages');
        }
      } else {
        sessionStorage.setItem('sim_cluster_title', cluster.title);
        clearSimulationHistory();
        clearSimulationHistory();
        
        const chooseStr = userGender === 'female' ? 'תבחרי כלי לתרגול' : 'תבחר כלי לתרגול';
        
        const clusterInitialMessages = {
          'חזון, ייחודיות וערך': `**אשכול חזון, ייחודיות וערך:** הכלים העומדים לרשותך

- **חזון שקורא לפעולה**: ממילים גדולות לתכנית אסטרטגית. <span style="background-color: #3b82f6; color: white; padding: 2px 6px; border-radius: 4px; font-size: 0.8em; margin-left: 5px;">מיני קורס</span> [לתירגול](/vision-demo)
- **מטריצה לפריסת חזון**: חמש רמות לזיהוי פערים ולהטמעה ממוקדת בשדה. [לתירגול](#practice:מטריצה_לפריסת_חזון)
- **שלושת האופקים**: זיהוי תבניות וחשיבה שיטתית על פני שלושה טווחי זמן. [לתירגול](#practice:שלושת_האופקים)

${chooseStr}`,

          'הנהגה ותרבות מצמיחה': `**אשכול הנהגה ותרבות מצמיחה:** הכלים העומדים לרשותך

- **עקומת השינוי**: הבנת השלבים הרגשיים שאנשים עוברים בעת שינוי. [לתירגול](#practice:עקומת_השינוי)
- **אדרת הדג**: זיהוי הקשר בין סיבה לתוצאה בפתרון בעיות (סיבת שורש). [לתירגול](#practice:אדרת_הדג)
- **7 השאלות**: מיפוי מבוסס ראיונות לזיהוי כיווני התפתחות ואתגרים עתידיים. [לתירגול](#practice:7_השאלות)
- **להפוך קושי לצורך**: ניהול שיחות קשות והמרת שיח מאשים לשיח ממוקד צרכים ופתרונות. [לתירגול](#practice:תסריט_שיחה(הופכים_קושי_לצורך))

${chooseStr}`,

          'הון אנושי ושותפויות': `**אשכול הון אנושי ושותפויות:** הכלים העומדים לרשותך

- **ניהול שותפויות**: בניית הסכמות, איגום משאבים והשגת מטרות משותפות. [לתירגול](#practice:ניהול_שותפויות)
- **מיפוי בעלי עניין**: ניתוח הכוחות הפועלים בסביבת הארגון ורמת השפעתם. [לתירגול](#practice:מיפוי_בעלי_עניין)

${chooseStr}`,

          'ניהול תהליכים': `**אשכול ניהול תהליכים:** הכלים העומדים לרשותך

- **ניהול ישיבות**: תכנון והנחיית ישיבות אפקטיביות מבוססות מטרה, שלבים וקבלת החלטות. [לתירגול](#practice:ניהול_ישיבות)
- **מיפוי תהליכים**: שרטוט חזותי של רצף הפעולות, בעלי התפקידים ונקודות הבקרה בתהליך. [לתירגול](#practice:מיפוי_תהליכים)
- **ניהול סיכונים**: זיהוי, הערכה וטיפול מונע בסיכונים פוטנציאליים. [לתירגול](#practice:ניהול_סיכונים)
- **התחקיר**: מתודולוגיה להפקת לקחים ושיפור האפקטיביות הארגונית. [לתירגול](#practice:התחקיר)
- **NGT**: מטריצה לתיעדוף נושאים ואירועים בצוות כאשר אין נתונים להכרעה. [לתירגול](#practice:NGT)

${chooseStr}`,

          'ניהול תוצאות והשפעה': `**אשכול ניהול תוצאות והשפעה:** הכלים העומדים לרשותך

- **מודל RADAR**: הערכת ביצועים בארגון מבוסס תוצאות, גישות, פריסה והערכה. [לתירגול](#practice:מודל_RADAR)
- **חשיבה תוצאתית**: מיקוד בהשפעה ובתפוקות במקום רק בפעולות. [לתירגול](#practice:חשיבה_תוצאתית)

${chooseStr}`
        };

        const initialModelText = clusterInitialMessages[cluster.title] || `כדי להתחיל, נציג את הכלים העומדים לרשותך באשכול זה: \n\n${cluster.tools}\n\nאיזה כלי תרצה לתרגל כעת? ${chooseStr}`;
        const initialMessages = [
          {
            role: 'system-info',
            text: mentorGender === 'female' ? `מתחילים תרגול: ${cluster.title}. (מחכה למנטורית שתכין את התרחיש...)` : `מתחילים תרגול: ${cluster.title}. (מחכה למנטור שיכין את התרחיש...)`
          },
          {
            role: 'model',
            text: initialModelText,
            hat: 'מלמד'
          }
        ];
        setMessages(initialMessages);
      }
    } else {
      const savedMessages = sessionStorage.getItem('reg_messages');
      if (savedMessages) {
        setMessages(JSON.parse(savedMessages));
      } else {
        setMessages([
          {
            role: 'model',
            text: mentorGender === 'female' 
              ? "היי! כמנטורית האישית שלך, אני כאן כדי לעזור לך להפוך שאלות ודילמות ניהוליות לתוכנית עבודה מסודרת. המטרה היא לא רק 'לפעול', אלא לפתח תרבות ארגונית מצמיחה לפי עקרונות התכנית למצויינות ניהולית.\nעל מה נשוחח היום?"
              : "היי! כמנטור האישי שלך, אני כאן כדי לעזור לך להפוך שאלות ודילמות ניהוליות לתוכנית עבודה מסודרת. המטרה היא לא רק 'לפעול', אלא לפתח תרבות ארגונית מצמיחה לפי עקרונות התכנית למצויינות ניהולית.\nעל מה נשוחח היום?",
            hat: mentorHat
          }
        ]);
      }
    }
  }, [isSimulationMode, cluster, userGender, mentorHat, navigate]);

  useEffect(() => {
    if (messages.length === 0) return;
    const delay = isLoading ? 600 : 0;
    const timer = setTimeout(() => {
      try {
        const messagesToSave = messages.map(m => {
          let updated = m;
          if (m.file && m.file.data) {
            updated = { ...updated, file: { ...m.file, data: null } };
          }
          if (Array.isArray(m.files) && m.files.some(f => f?.data)) {
            updated = { ...updated, files: m.files.map(f => (f?.data ? { ...f, data: null } : f)) };
          }
          return updated;
        });
        sessionStorage.setItem(
          isSimulationMode ? 'sim_messages' : 'reg_messages',
          JSON.stringify(messagesToSave)
        );
      } catch (e) {
        console.error("Storage error:", e);
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [messages, isSimulationMode, isLoading]);

  useEffect(() => {
    if (messages.length === 0) return;
    const lastMessage = messages[messages.length - 1];
    if (isLoading) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    } else if (lastMessage.role === 'model' && messages.length > 1) {
      setTimeout(() => {
        lastModelMessageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } else {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, isLoading]);

  useEffect(() => {
    const handleForceReset = () => {
      if (!isSimulationMode) {
        setMessages([
          {
            role: 'model',
            text: mentorGender === 'female' 
              ? "היי! כמנטורית האישית שלך, אני כאן כדי לעזור לך להפוך שאלות ודילמות ניהוליות לתוכנית עבודה מסודרת. המטרה היא לא רק 'לפעול', אלא לפתח תרבות ארגונית מצמיחה לפי עקרונות התכנית למצויינות ניהולית.\nעל מה נשוחח היום?"
              : "היי! כמנטור האישי שלך, אני כאן כדי לעזור לך להפוך שאלות ודילמות ניהוליות לתוכנית עבודה מסודרת. המטרה היא לא רק 'לפעול', אלא לפתח תרבות ארגונית מצמיחה לפי עקרונות התכנית למצויינות ניהולית.\nעל מה נשוחח היום?",
            hat: mentorHat
          }
        ]);
        setInput('');
      }
    };

    const handleLoadResumed = () => {
      if (!isSimulationMode) {
        const savedMessages = sessionStorage.getItem('reg_messages');
        if (savedMessages) {
          setMessages(JSON.parse(savedMessages));
        }
      }
    };

    const handlePrefillWorkshopPrompt = (e) => {
      if (!isSimulationMode && e?.detail?.prompt) {
        setInput(e.detail.prompt);
      }
    };

    if (!isSimulationMode) {
      const pendingPrompt = sessionStorage.getItem('workshop_prefill_prompt');
      if (pendingPrompt) {
        sessionStorage.removeItem('workshop_prefill_prompt');
        setInput(pendingPrompt);
      }
    }

    window.addEventListener('force_reset_chat', handleForceReset);
    window.addEventListener('load_resumed_chat', handleLoadResumed);
    window.addEventListener('trigger_save_artifact', handleSaveArtifact);
    window.addEventListener('prefill_workshop_prompt', handlePrefillWorkshopPrompt);
    return () => {
       window.removeEventListener('force_reset_chat', handleForceReset);
       window.removeEventListener('load_resumed_chat', handleLoadResumed);
       window.removeEventListener('trigger_save_artifact', handleSaveArtifact);
       window.removeEventListener('prefill_workshop_prompt', handlePrefillWorkshopPrompt);
    };
  }, [isSimulationMode, mentorHat]);

  const handlePillClick = async (pillLabel) => {
    if (isLoading) return;
    const isNewChat = messages.filter(m => m.role === 'user').length === 0;
    let promptToSend = pillLabel;
    let instantReply = null;

    if (isNewChat) {
      switch(pillLabel) {
        case 'אתגר ניהולי':
          instantReply = userGender === 'female'
            ? 'מהו האתגר הניהולי שאת מתמודדת איתו כעת?'
            : 'מהו האתגר הניהולי שאתה מתמודד איתו כעת?';
          break;
        case 'אתגר אותי':
          instantReply = 'עדיין לא התחלנו לשוחח. אין לי על מה לאתגר אותך';
          break;
        case 'הצעת כלי':
          instantReply = userGender === 'female'
            ? 'לאיזו בעיה או צורך ניהולי תרצי שאציע כלי?'
            : 'לאיזו בעיה או צורך ניהולי תרצה שאציע כלי?';
          break;
        case 'הצעד הבא':
          instantReply = 'הצעד הבא של מה? לא שוחחנו על כלום עדיין';
          break;
        case 'תמצית שיחה':
          instantReply = 'עדיין לא התחלנו לשוחח. אין מה לתמצת';
          break;
        case 'תנסח/תבנה לי...':
          instantReply = userGender === 'female'
            ? 'בשמחה. מכיוון שעדיין לא שוחחנו ואין לי חומר רקע, אנא פרטי לי בקצרה איזה מסמך או תבנית תרצי שאבנה עבורך ובאיזה נושא.'
            : 'בשמחה. מכיוון שעדיין לא שוחחנו ואין לי חומר רקע, אנא פרט לי בקצרה איזה מסמך או תבנית תרצה שאבנה עבורך ובאיזה נושא.';
          break;
      }
    } else {
      switch(pillLabel) {
        case 'אתגר ניהולי':
          promptToSend = userGender === 'female'
            ? "בהקשר לנושא הנוכחי שאנחנו מדברים עליו, אני מעוניינת להעלות אתגר ניהולי ספציפי שעולה לי."
            : "בהקשר לנושא הנוכחי שאנחנו מדברים עליו, אני מעוניין להעלות אתגר ניהולי ספציפי שעולה לי.";
          break;
        case 'אתגר אותי':
          promptToSend = mentorGender === 'female'
            ? "בהקשר למה שדיברנו עד עכשיו, אנא אתגרי אותי בשאלה קשה או בתרחיש שיגרום לי לחשוב מחוץ לקופסה לגבי הנושא שלנו."
            : "בהקשר למה שדיברנו עד עכשיו, אנא אתגר אותי בשאלה קשה או בתרחיש שיגרום לי לחשוב מחוץ לקופסה לגבי הנושא שלנו.";
          break;
        case 'הצעת כלי':
          promptToSend = mentorGender === 'female'
            ? "בהקשר לדיון שלנו, איזה כלי ניהולי מתוך ארגז הכלים שלך היית מציעה לי ליישם כאן כדי להתקדם?"
            : "בהקשר לדיון שלנו, איזה כלי ניהולי מתוך ארגז הכלים שלך היית מציע לי ליישם כאן כדי להתקדם?";
          break;
        case 'הצעד הבא':
          promptToSend = userGender === 'female'
            ? "לאור המסקנות שלנו מהשיחה עכשיו, מהו לדעתך הצעד המעשי והאופרטיבי הבא שאני צריכה לעשות?"
            : "לאור המסקנות שלנו מהשיחה עכשיו, מהו לדעתך הצעד המעשי והאופרטיבי הבא שאני צריך לעשות?";
          break;
        case 'תמצית שיחה':
          promptToSend = mentorGender === 'female'
            ? "אנא סכמי את עיקרי השיחה שלנו עד כה, וצייני תובנות מרכזיות או משימות ברורות שעלו ממנה."
            : "אנא סכם את עיקרי השיחה שלנו עד כה, וציין תובנות מרכזיות או משימות ברורות שעלו ממנה.";
          break;
        case 'תנסח/תבנה לי...':
          instantReply = userGender === 'female'
            ? 'איזה מסמך או תבנית תרצי שאנסח או אבנה עבורך על בסיס השיחה שלנו?'
            : 'איזה מסמך או תבנית תרצה שאנסח או אבנה עבורך על בסיס השיחה שלנו?';
          break;
      }
    }

    if (instantReply) {
      appendToChatHistory(pillLabel, instantReply);
      setMessages(prev => [
        ...prev,
        { role: 'user', text: pillLabel },
        { role: 'model', text: instantReply, hat: mentorHat }
      ]);
      return;
    }

    handleSend(pillLabel, promptToSend);
  };

  const handleSend = async (overrideText = null, hiddenPrompt = null) => {
    if (isLoading) return;
    const textToSend = overrideText || input;
    if (!textToSend.trim() && attachedFiles.length === 0) return;

    // Create a local reference to the files and clear state immediately so user can type
    const filesToSend = attachedFiles;
    
    setInput('');
    setAttachedFiles([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (imageInputRef.current) imageInputRef.current.value = '';

    const newMessages = [...messages, { role: 'user', text: textToSend, files: filesToSend }];
    setMessages(newMessages);
    setIsLoading(true);

    const initialModelMsgIndex = newMessages.length;
    let hasStreamedChunk = false;

    const updateMessageCallback = (chunkText) => {
      let streamHat = null;
      let cleanText = chunkText;
      const hatMatch = cleanText.match(/(?:\*\*|__)?\[כובע:\s*([^\]]+)\](?:\*\*|__)?\s*/);
      if (hatMatch) {
        streamHat = hatMatch[1].trim();
        cleanText = cleanText.replace(hatMatch[0], '');
      } else if (isSimulationMode) {
        streamHat = 'מאמן';
      }

      cleanText = cleanText.replace(/<br\s*\/?>/gi, ' ');
      cleanText = cleanText.replace(/\[TOOL_PRACTICED:\s*(.+?)\]/g, '').trim();

      if (!cleanText) return;
      hasStreamedChunk = true;

      setMessages(prev => {
        const updated = [...prev];
        updated[initialModelMsgIndex] = { role: 'model', text: cleanText, hat: streamHat };
        return updated;
      });
    };

    try {
      let responseText = '';
      const textForGemini = hiddenPrompt || textToSend;
      if (isSimulationMode) {
        responseText = await sendSimulationMessageToGemini(textForGemini, cluster.title, cluster.tools, userRole, userGender, mentorGender, filesToSend, updateMessageCallback);
      } else {
        responseText = await sendMessageToGemini(textForGemini, userRole, userGender, mentorGender, filesToSend, updateMessageCallback);
      }
      let activeHat = null;
      const hatMatch = responseText.match(/(?:\*\*|__)?\[כובע:\s*([^\]]+)\](?:\*\*|__)?\s*/);
      if (hatMatch) {
        activeHat = hatMatch[1].trim();
        responseText = responseText.replace(hatMatch[0], '');
      } else {
        if (isSimulationMode) activeHat = 'מאמן';
      }
      
      // Remove raw HTML <br> tags that the model might generate inside tables
      responseText = responseText.replace(/<br\s*\/?>/gi, ' ');
      
      // Log tool usage to user_stats dashboard
      if (!isSimulationMode) { // We only really care about tracking actual usage, not practice runs
        const knownTools = [
          "שלושת האופקים", "מטריצה לפריסת חזון", "חזון שקורא לפעולה", "עקומת השינוי", "אדרת הדג", "7 השאלות",
          "להפוך קושי לצורך", "ניהול שותפויות", "מיפוי בעלי עניין", "ניהול ישיבות", "מיפוי תהליכים", "ניהול תהליכים", "ניהול סיכונים", 
          "פלסטר למשבר", "פלסטר זמני", "מעגל למידה מארועים", "התחקיר", "מודל RADAR", "חשיבה תוצאתית", "NGT"
        ];
        
        // Mapping tools to 5 clusters (Updated to match active 5-cluster names; previous mapping kept on HOLD below)
        const toolToCluster = {
          "שלושת האופקים": "חזון, ייחודיות וערך",
          "מטריצה לפריסת חזון": "חזון, ייחודיות וערך",
          "חזון שקורא לפעולה": "חזון, ייחודיות וערך",
          "עקומת השינוי": "הנהגה ותרבות מצמיחה",
          "אדרת הדג": "הנהגה ותרבות מצמיחה",
          "7 השאלות": "הנהגה ותרבות מצמיחה",
          "להפוך קושי לצורך": "הנהגה ותרבות מצמיחה",
          "ניהול שותפויות": "הון אנושי ושותפויות",
          "מיפוי בעלי עניין": "הון אנושי ושותפויות",
          "ניהול ישיבות": "ניהול תהליכים",
          "מיפוי תהליכים": "ניהול תהליכים",
          "ניהול תהליכים": "ניהול תהליכים",
          "ניהול סיכונים": "ניהול תהליכים",
          "פלסטר למשבר": "ניהול תהליכים",
          "פלסטר זמני": "ניהול תהליכים",
          "מעגל למידה מארועים": "ניהול תהליכים",
          "התחקיר": "ניהול תהליכים",
          "מודל RADAR": "ניהול תוצאות והשפעה",
          "חשיבה תוצאתית": "ניהול תוצאות והשפעה",
          "NGT": "ניהול תהליכים"
        };

        /* === HOLD: Previous toolToCluster mapping ===
        const toolToCluster_HOLD = {
          "שלושת האופקים": "חזון אסטרטגיה וערכים",
          "מטריצה לפריסת חזון": "חזון אסטרטגיה וערכים",
          "חזון שקורא לפעולה": "חזון אסטרטגיה וערכים",
          "MoSCoW": "חזון אסטרטגיה וערכים",
          "עקומת השינוי": "הנהגה מתפתחת מעצימה ומפתחת",
          "להפוך קושי לצורך": "הנהגה מתפתחת מעצימה ומפתחת",
          "פלסטר למשבר": "הנהגה מתפתחת מעצימה ומפתחת",
          "פלסטר זמני": "הנהגה מתפתחת מעצימה ומפתחת",
          "מטריצת אייזנהאואר": "הנהגה מתפתחת מעצימה ומפתחת",
          "ניהול שותפויות": "פיתוח הון אנושי ושותפויות",
          "מיפוי בעלי עניין": "פיתוח הון אנושי ושותפויות",
          "מעגל למידה מארועים": "פיתוח הון אנושי ושותפויות",
          "אדרת הדג": "ניהול תהליכים נתונים ומידע",
          "7 השאלות": "ניהול תהליכים נתונים ומידע",
          "ניהול תהליכים": "ניהול תהליכים נתונים ומידע",
          "ניהול סיכונים": "ניהול תהליכים נתונים ומידע",
          "מודל RADAR": "תוצאות",
          "חשיבה תוצאתית": "תוצאות"
        };
        */
        
        // Extract tools explicitly practiced using the new tag format: [TOOL_PRACTICED: שם הכלי]
        const toolRegex = /\[TOOL_PRACTICED:\s*(.+?)\]/g;
        let match;
        const explicitlyPracticedTools = [];
        
        while ((match = toolRegex.exec(responseText)) !== null) {
          const toolName = match[1].trim();
          // Verify it's a known tool to avoid hallucinated tools
          const validTool = knownTools.find(t => t === toolName || t.includes(toolName) || toolName.includes(t));
          if (validTool && !explicitlyPracticedTools.includes(validTool)) {
            explicitlyPracticedTools.push(validTool);
          }
        }

        // Clean the tags from the response before displaying to the user
        responseText = responseText.replace(toolRegex, '').trim();
        
        if (explicitlyPracticedTools.length > 0 && session?.user?.id) {
          const schoolData = getSchoolInsertData(role, activeSchool);
          const statsToInsert = explicitlyPracticedTools.map(tool => ({
            user_id: session.user.id,
            tool_name: tool,
            cluster_name: toolToCluster[tool] || 'ייעוץ כללי',
            ...schoolData
          }));
          
          supabase.from('user_stats').insert(statsToInsert).then(({error}) => {
             if (error) console.error("Error logging tool stats:", error);
          });
        }
      }

      setMessages([...newMessages, { role: 'model', text: responseText, hat: activeHat }]);
    } catch (error) {
      console.error(error);
      setInput(textToSend);
      if (filesToSend?.length > 0) setAttachedFiles(filesToSend);
      setMessages([...newMessages, { role: 'model', text: `⚠️ ${error.message}\n\n*(הטקסט שלך הוחזר לתיבת ההקלדה למטה. פשוט לחץ שוב על 'שלח' כדי לנסות שוב)*` }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileClick = () => {
    setShowAttachMenu(prev => !prev);
  };

  const triggerDocPicker = () => {
    setShowAttachMenu(false);
    if (fileInputRef.current) fileInputRef.current.click();
  };

  const triggerImagePicker = () => {
    setShowAttachMenu(false);
    if (imageInputRef.current) imageInputRef.current.click();
  };

  const handleFileChange = async (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length === 0) return;

    const MAX_FILES = 5;
    const MAX_TOTAL_BYTES = 15 * 1024 * 1024;

    if (attachedFiles.length + selectedFiles.length > MAX_FILES) {
      alert(`ניתן לצרף עד ${MAX_FILES} קבצים בהודעה אחת.`);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const totalSize = selectedFiles.reduce((sum, f) => sum + (f.size || 0), 0);
    if (totalSize > MAX_TOTAL_BYTES) {
      alert("הנפח הכולל של הקבצים חורג מ-15MB. מומלץ לפצל לשתי הודעות לשמירה על מהירות התגובה.");
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setIsExtractingFile(true);
    try {
      const results = await Promise.all(selectedFiles.map(extractAttachedFile));
      const valid = results.filter(Boolean);
      if (valid.length < selectedFiles.length) {
        alert("חלק מהקבצים אינם בפורמט נתמך (Word, Excel, PDF או תמונה).");
      }
      if (valid.length > 0) {
        setAttachedFiles(prev => [...prev, ...valid]);
      }
    } catch (error) {
      console.error(error);
      alert("שגיאה בקריאת הקבצים. ייתכן שאחד מהם פגום או בפורמט לא נתמך.");
    } finally {
      setIsExtractingFile(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (imageInputRef.current) imageInputRef.current.value = '';
    }
  };

  const removeAttachedFile = (indexToRemove) => {
    setAttachedFiles(prev => prev.filter((_, idx) => idx !== indexToRemove));
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (imageInputRef.current) imageInputRef.current.value = '';
  };


  const handleSaveArtifact = async (idx) => {
    if (messages.length === 0) return;
    const messagesToSave = idx !== undefined ? messages.slice(0, idx + 1) : messages;
    setIsSavingArtifact(true);
    setSaveError(false);
    try {
      const artifactJSON = await extractArtifactJSON(messagesToSave);
      
      const { data, error } = await supabase
        .from('saved_artifacts')
        .insert([
          {
            user_id: session.user.id,
            school_id: (activeSchool?.id && activeSchool.id !== 'neutral') ? activeSchool.id : null,
            content: artifactJSON,
            chat_history: messagesToSave,
            title: artifactJSON.document_title || ('מסמך אסטרטגיה - ' + new Date().toLocaleDateString('he-IL'))
          }
        ])
        .select('id, title')
        .single();
        
      if (error) {
        console.error('Error saving artifact:', error);
        setSaveError('DB: ' + (error.message || 'Error'));
        setTimeout(() => setSaveError(false), 8000);
      } else {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
        if (data?.id) setRenameToast({ type: 'artifact', id: data.id, title: data.title, label: 'המסמך נשמר ביומן' });
      }
    } catch (e) {
      console.error('Failed to extract or save artifact:', e);
      setSaveError('JS: ' + (e.message || 'Error'));
      setTimeout(() => setSaveError(false), 8000);
    }
    setIsSavingArtifact(false);
  };

  const handleSummarize = async () => {
    setIsLoading(true);
    setIsSummarizing(true);
    try {
      let summary;
      let historyStr;
      let clusterTitle;

      if (isSimulationMode) {
        summary = await sendSimulationMessageToGemini("סיום תרגול והכנת סיכום", cluster.title, cluster.tools, userRole, userGender, mentorGender);
        historyStr = sessionStorage.getItem('gemini_simulationHistory') || '[]';
        clusterTitle = cluster.title;
      } else {
        summary = await sendMessageToGemini("אנא סכם את השיחה האישית בינינו לטובת שמירה ביומן האירועים. סכם את התובנות המרכזיות בלבד בצורה מסודרת ומאורגנת (עם רשימות). חובה: השורה הראשונה בתשובתך חייבת להיות כותרת קצרה (2-4 מילים) שמתארת את נושא השיחה. לאחר מכן רד שורה וכתוב את הסיכום.", userRole, userGender, mentorGender);
        
        const lines = summary.split('\n');
        let titleIdx = 0;
        if (lines.length > 0 && lines[0].includes('[כובע')) {
            titleIdx = 1;
        }
        
        if (lines.length > titleIdx) {
            const titleLine = lines[titleIdx].replace(/[*#]/g, '').trim();
            clusterTitle = `שיחה אישית: ${titleLine}`;
            summary = lines.slice(titleIdx + 1).join('\n').trim();
        } else {
            clusterTitle = 'שיחה אישית';
            summary = lines.join('\n').trim();
        }
        
        historyStr = sessionStorage.getItem('gemini_chatHistory') || '[]';
      }
      
      const parsedHistory = JSON.parse(historyStr);
      if (Array.isArray(parsedHistory) && parsedHistory.length >= 2) {
        parsedHistory.splice(-2, 2);
      }

      const schoolData = getSchoolInsertData(role, activeSchool);
      const { data: savedSim, error: insertError } = await supabase.from('simulation_summaries').insert([{ 
         user_id: session.user.id, 
         cluster: clusterTitle, 
         summary: summary,
         history: parsedHistory,
         ...schoolData
      }]).select('id, cluster').single();
      
      if (insertError) {
        console.error("Supabase insert error:", insertError);
        throw insertError;
      }

      window.dispatchEvent(new CustomEvent('simulation_saved'));

      if (isSimulationMode) {
        sessionStorage.removeItem('sim_cluster_title');
        sessionStorage.removeItem('sim_messages');
      } else {
        sessionStorage.removeItem('reg_messages');
      }
      
      if (savedSim?.id) {
        setRenameToast({
          type: isSimulationMode ? 'practice' : 'chat',
          id: savedSim.id,
          title: getSimDisplayTitle(savedSim),
          label: 'הסיכום נשמר ביומן האירועים'
        });
      } else {
        alert('הסיכום נשמר בהצלחה בלוח האירועים!');
      }
    } catch (error) {
      console.error(error);
      alert("שגיאה בשמירת הסיכום.");
    } finally {
      setIsLoading(false);
      setIsSummarizing(false);
    }
  };

  const handleExit = () => {
    if (isSimulationMode) {
      sessionStorage.removeItem('sim_cluster_title');
      sessionStorage.removeItem('sim_messages');
      clearSimulationHistory();
    } else {
      sessionStorage.removeItem('reg_messages');
      clearChatHistory();
      window.dispatchEvent(new Event('force_reset_chat'));
    }
    navigate('/');
  };

  const handleBack = () => {
    navigate('/');
  };

  const handleWipeHistory = () => {
    const wantsToWipe = window.confirm("אזהרה: פעולה זו תמחק את כל ההיסטוריה הנוכחית. האם להמשיך? (מומלץ לשמור פרוטוקול לפני מחיקה)");
    if (wantsToWipe) {
      sessionStorage.removeItem('sim_cluster_title');
      sessionStorage.removeItem('sim_messages');
      clearSimulationHistory();
      
      const initialMessages = [
        {
          role: 'system-info',
          text: `מתחילים תרגול: ${cluster.title}. (מחכה למנטור שיכין את התרחיש...)`
        },
        {
          role: 'model',
          text: `כל הכבוד! סיימנו תרגול מוצלח של כלי. איזה כלי תרצה לתרגל עכשיו? (אם תרצה לחזור למצב רגיל - לחץ למטה).`,
          hat: 'מאמן'
        }
      ];
      setMessages(initialMessages);
      sessionStorage.setItem('sim_cluster_title', cluster.title);
      sessionStorage.setItem('sim_messages', JSON.stringify(initialMessages));
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(null);
    }
  };

  const startPractice = (toolName) => {
    const toolFriendlyName = toolName.replace(/_/g, ' ');
    const expandableInfo = toolFriendlyName === 'חשיבה תוצאתית'
      ? {
          title: 'מה זאת חשיבה תוצאתית ומשמעותה לניהול? - הקישו כאן',
          paragraphs: [
            {
              heading: 'מה זאת חשיבה תוצאתית?',
              text: 'זוהי גישה ניהולית ותכנונית הממקדת את תשומת הלב, המשאבים והפעולות בשינוי או בערך הסופי שרוצים לייצר (ההשפעה והתוצאה בלומדים ובקהילה), ולא רק בעצם ביצוע הפעולות, התהליכים או המשימות השוטפות.'
            },
            {
              heading: 'מה המשמעות לניהול?',
              text: 'חשיבה תוצאתית מספקת למנהל את המצפן (לאן הולכים ואיך נראית הצלחה), ושיפור מתמיד מספק את המנוע (למידה מנתונים ותיקון מסלול). לפי מתודולוגיית RADAR, אם לא הגדרת תוצאות — גם לא יהיה מה לשפר.'
            }
          ]
        }
      : toolFriendlyName === 'NGT'
      ? {
          title: 'עקרונות מטריצת NGT לקבלת החלטות ותיעדוף - הקישו כאן',
          paragraphs: [
            {
              heading: 'מתי משתמשים בכלי?',
              text: 'כאשר אין נתונים כמותיים כדי לקבל החלטה אחרת, ונדרש לתעדף בין כמה נושאים או אירועים בצוות מקבלי החלטות.'
            },
            {
              heading: 'איך עובדים נכון עם המטריצה?',
              text: 'מגדירים נושאים, בוחרים קריטריונים וקובעים להם משקלות (סה"כ 100%). כל חבר צוות מדרג לפי עמודות (קריטריון אחר קריטריון, מ-1 עד מספר הנושאים — ולא לפי שורות), מרכזים את סכומי הצוות, וכופלים באחוזי המשקל כדי לזהות את הנושא בעל הניקוד הגבוה ביותר.'
            }
          ]
        }
      : toolFriendlyName === 'התחקיר'
      ? {
          title: 'עקרונות לשימוש בכלי - הקישו כאן',
          paragraphs: [
            {
              heading: 'Safe Place to Make a Mistake:',
              text: 'התחקיר הוא מתודולוגיה להפקת לקחים לשימור ולשיפור האפקטיביות הארגונית, ומטרתו לברר מה אירע ומדוע — על פי גרסאות המשתתפים מזווית ראייתם ובשילוב ממצאים ונתונים ("סגירת לולאה").'
            },
            {
              heading: 'תרבות התחקיר וכללי אצבע:',
              text: 'תחקיר ולא חקירה, תהליך ולא תוצאה, הפנמת לקחים ולא ענישה, ושיפור טעויות ולא התעלמות מהן.'
            },
            {
              heading: 'אין חיפוש אשמים:',
              text: 'טעות ≠ כישלון (טעות = חוסר הצלחה). מבצע הפעולה הוא המתחקר אותה (ברמת הפרט ובשילוב הקבוצה: למידה מקבוצה, בקבוצה וכקבוצה).'
            },
            {
              heading: 'שלושת שלבי התחקיר:',
              text: '1. מה היה? (מידע כללי, כרונולוגיה ותוצאות) · 2. למה היה? (גורמים ישירים ותורמים) · 3. איך נשפר? (לקח אופרטיבי, אחריות ומועד לביצוע).'
            }
          ]
        }
      : toolFriendlyName === 'ניהול ישיבות'
      ? {
          title: 'שלבים וכלים לניהול ישיבה אפקטיבית - הקישו כאן',
          paragraphs: [
            {
              heading: 'שלב 1 — לפני הישיבה (קלט והכנה):',
              text: 'הרציונל: למנוע בזבוז זמן על עדכונים טכניים בחדר. מה עושים: מגדירים מטרה ותוצר רצוי לישיבה, ושולחים מראש סדר יום ונתונים לקריאה מקדימה.'
            },
            {
              heading: 'שלב 2 — פתיחה ויישור קו:',
              text: 'הרציונל: לייצר מיקוד ומעקב אחר החלטות עבר. מה עושים: בודקים בקצרה משימות מהישיבה הקודמת (סגירת לולאה), מציגים את המטרה, ומחלקים תפקידים (מוביל דיון, שומר זמן, מתעד).'
            },
            {
              heading: 'שלב 3 — ליבת הדיון וקבלת החלטות:',
              text: 'הרציונל: להפוך דיון לתהליך מובנה שמוביל להכרעה. מה עושים וכלים מומלצים: בתיעדוף ללא נתונים — NGT; בלמידה מאירוע/תקלה — התחקיר; בצפיית חסמים — ניהול סיכונים; בבדיקת יישום — מיפוי תהליכים.'
            },
            {
              heading: 'שלב 4 — סגירה ומעקב (תפוקה ובקרה):',
              text: 'הרציונל: ישיבה ללא אחריות ותאריך אינה מייצרת שינוי. מה עושים: מסכמים החלטות ברורות ("מי עושה מה ועד מתי"), מזינים לסרגל המשימות וקובעים נקודת בקרה לישיבה הבאה.'
            }
          ]
        }
      : toolFriendlyName === 'ניהול סיכונים'
      ? {
          title: 'עקרונות לשימוש בכלי ניהול סיכונים - הקישו כאן',
          paragraphs: [
            {
              heading: 'למה הכלי נועד?',
              text: 'כלי לתכנון מונע השומר על שגרת ניהול תקינה בבית הספר — והופך ידע לנחלת הכלל ליצירת תרבות מניעה במקום תרבות לחץ.'
            },
            {
              heading: 'עקרונות והבחנת יסוד:',
              text: '"סיכון" הוא משבר שעלול להופיע בעתיד, ואילו "בעיה" היא תוצאה לא רצויה שכבר מתרחשת. משברים הם חלק בלתי נפרד מניהול ביה"ס, והאחריות להיערך מראש למשברים שגרתיים מוטלת על המנהל.'
            },
            {
              heading: 'ארבעת שלבי העבודה:',
              text: '1. זיהוי הסיכונים · 2. ניתוח והערכת חומרה (הסתברות × מידת נזק: 1–3 נמוך, 4–6 בינוני, 7–10 גבוה) · 3. תכנית התמודדות (פעולות מנע, אחראי, עלות ותאריך יעד) · 4. מעקב ובקרה (מיקוד בסיכונים החמורים ווידוא שחומרתם יורדת).'
            }
          ]
        }
      : undefined;

    const newMessages = [...messages, {
      role: 'model',
      text: `איך תרצה שנתרגל את הכלי "${toolFriendlyName}"?`,
      hat: 'מלמד',
      ...(expandableInfo && { expandableInfo }),
      buttons: [
        { label: 'תראה לי שלב אחרי שלב', action: `practice_step:${toolFriendlyName}` },
        { label: 'תאמן אותי על תרחיש שאהיה פעיל בו', action: `practice_active:${toolFriendlyName}` }
      ]
    }];
    setMessages(newMessages);
    if (isSimulationMode) {
      sessionStorage.setItem('sim_messages', JSON.stringify(newMessages));
    }
  };

  const handlePracticeButtonClick = (action) => {
    if (action.startsWith('practice_step:')) {
      const toolName = action.replace('practice_step:', '');
      handleSend('תראה לי שלב אחרי שלב (' + toolName + ')');
    } else if (action.startsWith('practice_active:')) {
      const toolName = action.replace('practice_active:', '');
      handleSend('תאמן אותי על תרחיש שאהיה פעיל בו (' + toolName + ')');
    }
  };

  return (
    <div className="chat-container" style={{ position: 'relative' }}>
      {renameToast && (
        <RenameToast
          key={`${renameToast.type}-${renameToast.id}`}
          title={renameToast.title}
          label={renameToast.label}
          onClose={() => setRenameToast(null)}
          onRename={async (v) => {
            const { ok } = await renameItem(renameToast.type, renameToast.id, v);
            if (ok) window.dispatchEvent(new CustomEvent('simulation_saved'));
            return ok;
          }}
        />
      )}
      {(isSimulationMode ? cluster : true) && (
        <div style={{
          backgroundColor: isSimulationMode ? '#f3e8ff' : '#dbeafe',
          color: isSimulationMode ? '#6b21a8' : '#1e40af',
          padding: '0.5rem 1rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: `1px solid ${isSimulationMode ? '#e9d5ff' : '#bfdbfe'}`,
          borderRadius: '12px 12px 0 0',
          margin: '0',
          fontWeight: '500',
          flexShrink: 0,
          position: 'relative',
          zIndex: 50
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold', fontSize: '1.1rem' }}>
            {isSimulationMode ? <FlaskConical size={20} /> : <MessageSquare size={20} />}
            {isSimulationMode ? 'מצב תירגול פעיל' : 'שיחה אישית'}
            
            {role === 'mentor' && (
              <div style={{ position: 'relative', marginRight: '1rem', display: 'inline-block' }}>
                <button 
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  style={{ 
                    display: 'flex', alignItems: 'center', gap: '0.5rem', 
                    background: 'white', padding: '0.3rem 0.8rem', 
                    borderRadius: '20px', border: '1px solid #cbd5e1',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                    cursor: 'pointer', fontFamily: 'inherit', fontWeight: '500',
                    fontSize: '0.9rem', color: '#334155'
                  }}
                >
                  {activeSchool ? activeSchool.name : 'בחר בית ספר...'}
                  <ChevronDown size={14} />
                </button>
                
                {isDropdownOpen && (
                  <div style={{ 
                    position: 'absolute', top: '100%', right: 0, marginTop: '0.5rem', 
                    background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', 
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)', minWidth: '180px', zIndex: 100,
                    overflow: 'hidden'
                  }}>
                    {schools.map(school => (
                      <div 
                        key={school.id} 
                        onClick={() => { selectSchool(school); setIsDropdownOpen(false); }}
                        style={{ 
                          padding: '0.6rem 1rem', cursor: 'pointer', 
                          background: activeSchool?.id === school.id ? '#f1f5f9' : 'transparent',
                          borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '0.5rem',
                          fontSize: '0.9rem', color: '#334155'
                        }}
                      >
                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: school.theme_color || '#4F46E5' }}></div>
                        {school.name}
                      </div>
                    ))}
                    <div 
                      onClick={handleAddSchool}
                      style={{ 
                        padding: '0.6rem 1rem', cursor: 'pointer', color: 'var(--accent-color)', 
                        display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '500', fontSize: '0.9rem'
                      }}
                    >
                      <Plus size={14} /> הוסף בית ספר חדש
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            


            <button 
              onClick={handleSummarize}
              disabled={isLoading}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'none', border: 'none', color: '#10b981', cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem', padding: 0 }}
            >
              <Download size={22} style={{ marginBottom: '2px' }} />
              {isSummarizing ? `${loadingProgress}%` : 'סיכום ושמירה'}
            </button>
            <button 
              onClick={handleExit}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'none', border: 'none', color: isSimulationMode ? '#9333ea' : '#1e40af', cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem', padding: 0 }}
            >
              <DoorOpen size={22} style={{ marginBottom: '2px' }} />
              יציאה
            </button>
          </div>
        </div>
      )}

      <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', backgroundColor: activeSchool ? `${(activeSchool.theme_color || '#4F46E5')}12` : '#f8fafc' }}>
        {/* WATERMARK & STRIPE (Fixed to background, does not scroll) */}
        <div style={{
          position: 'absolute',
          top: 0, bottom: 0, right: 0,
          width: '6px',
          backgroundColor: activeSchool ? (activeSchool.theme_color || '#4F46E5') : '#94a3b8',
          opacity: 0.6,
          zIndex: 0
        }}></div>
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          pointerEvents: 'none',
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gridAutoRows: 'min-content',
          gap: '4rem 2rem',
          padding: '4rem 2rem',
          opacity: 0.12,
          alignItems: 'center',
          justifyItems: 'center',
          overflow: 'hidden',
          zIndex: 0
        }}>
          {Array(40).fill(0).map((_, i) => (
             <div key={i} style={{ 
               transform: 'rotate(-25deg)', 
               fontSize: '2rem', 
               fontWeight: 'bold', 
               color: activeSchool ? (activeSchool.theme_color || '#4F46E5') : '#94a3b8',
               whiteSpace: 'nowrap',
               userSelect: 'none'
             }}>
                {(activeSchool && !activeSchool.is_neutral) ? activeSchool.name : (metadata.full_name || (session?.user?.email ? session.user.email.split('@')[0] : 'מנחה'))}
             </div>
          ))}
        </div>

      <div 
        className="chat-messages" 
        style={{ 
          ...(isSimulationMode ? { paddingTop: '1rem' } : {}), 
          backgroundColor: 'transparent',
          position: 'relative',
          flex: 1,
          zIndex: 1
        }}
      >
        <div style={{ position: 'relative', zIndex: 1, width: '100%', display: 'flex', flexDirection: 'column' }}>

        {messages.map((msg, idx) => {
          const isLastModelMsg = msg.role === 'model' && idx === messages.length - 1;
          const isLast = idx === messages.length - 1;
          
          if (msg.role === 'system-info') {
            return (
              <div key={idx} className="message-wrapper user" style={{ justifyContent: 'center', marginBottom: '1.5rem' }}>
                <div className="message-bubble system-bubble" style={{
                  backgroundColor: '#1e3a8a',
                  color: 'white',
                  borderRadius: '12px',
                  padding: '0.75rem 1.5rem',
                  fontSize: '0.95rem',
                  fontWeight: '500',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}>
                  {msg.text}
                </div>
              </div>
            );
          }

          return (
            <div 
              key={idx} 
              className={`message-wrapper ${msg.role}`}
              ref={isLastModelMsg ? lastModelMessageRef : null}
            >
              <div className={`message-bubble ${msg.hat === 'מאמן' || msg.hat === 'מאמנת' ? 'bubble-hat-coach' : msg.hat === 'יועץ' || msg.hat === 'יועצת' ? 'bubble-hat-advisor' : msg.hat === 'מלמד' || msg.hat === 'מלמדת' || msg.hat === 'מורה' ? 'bubble-hat-teacher' : ''}`}>
                <div className="message-content">
                {msg.hat && (
                  <div className={`hat-badge ${msg.hat === 'מאמן' || msg.hat === 'מאמנת' ? 'badge-hat-coach' : msg.hat === 'יועץ' || msg.hat === 'יועצת' ? 'badge-hat-advisor' : msg.hat === 'מלמד' || msg.hat === 'מלמדת' || msg.hat === 'מורה' ? 'badge-hat-teacher' : ''}`}>
                    {msg.hat === 'מאמן' || msg.hat === 'מאמנת' ? `🎯 ${msg.hat}` : msg.hat === 'יועץ' || msg.hat === 'יועצת' ? `💡 ${msg.hat}` : msg.hat === 'מלמד' || msg.hat === 'מלמדת' || msg.hat === 'מורה' ? `📚 ${msg.hat}` : msg.hat}
                  </div>
                )}
                
                {(msg.files?.length > 0 || msg.file) && (
                    <div style={{ marginBottom: '8px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {(msg.files?.length > 0 ? msg.files : [msg.file]).map((f, fidx) => (
                        <div key={fidx} className="attached-file-pill user-message-file" style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.85rem', color: '#4b5563' }}>
                          <FileIcon size={14} />
                          <span>{f.name}</span>
                        </div>
                      ))}
                    </div>
                )}
                
                <div className="markdown-content">
                  {(() => {
                    const mdComponents = {
                      table: ({node, ...props}) => (
                        <div style={{ overflowX: 'auto', marginBottom: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right' }} {...props} />
                        </div>
                      ),
                      th: ({node, ...props}) => <th style={{ padding: '0.75rem 1rem', backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0', fontWeight: '600', color: '#1e293b' }} {...props} />,
                      td: ({node, ...props}) => <td style={{ padding: '0.75rem 1rem', borderBottom: '1px solid #e2e8f0', color: '#334155' }} {...props} />,
                      a: ({node, ...props}) => {
                        if (props.href && (props.href.startsWith('#practice:') || props.href.startsWith('/vision-demo'))) {
                          const isVisionDemo = props.href.startsWith('/vision-demo');
                          const toolName = isVisionDemo ? '' : decodeURIComponent(props.href.replace('#practice:', ''));
                          return (
                            <a href="#" onClick={(e) => {
                              e.preventDefault();
                              if (isVisionDemo) {
                                navigate(props.href, { state: { cluster } });
                              } else {
                                startPractice(toolName);
                              }
                            }} className="practice-link">
                              {props.children}
                            </a>
                          );
                        }
                        if (props.href && props.href.startsWith('#action:')) {
                          const action = props.href.replace('#action:', '');
                          return (
                            <button onClick={(e) => {
                              e.preventDefault();
                              if (action === 'end_practice') {
                                setMessages(prev => [...prev, { role: 'system-info', text: 'התירגול הסתיים בהצלחה. לשמירת הסיכום בלוח האירועים לחץ על "סיכום ושמירה" למעלה. למחיקה והתחלה מחדש, לחץ על "יציאה".' }]);
                              } else if (action === 'active_practice') {
                                handleSend('תאמן אותי על תרחיש שאהיה פעיל בו');
                              } else if (action === 'more_example') {
                                handleSend('שלב אחרי שלב (הצג לי דוגמה נוספת בדיוק לפי התבנית)');
                              } else if (action === 'continue_demo') {
                                handleSend('כן, להמשיך לשלב הבא');
                              } else {
                                handleSend(String(props.children));
                              }
                            }} className="pill-btn" style={{ margin: '5px', display: 'inline-flex', borderColor: '#8b5cf6', color: '#7e22ce' }}>
                              {props.children}
                            </button>
                          );
                        }
                        if (props.href && props.href.startsWith('#pdf:')) {
                          const pdfFile = props.href.replace('#pdf:', '');
                          const pdfUrl = `${import.meta.env.BASE_URL}process_maps/${pdfFile}`;
                          return (
                            <div style={{ marginTop: '1rem', marginBottom: '1rem', border: '1px solid #e5e7eb', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
                              <div style={{ backgroundColor: '#f3f4f6', padding: '8px 12px', fontWeight: 'bold', borderBottom: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <span style={{fontSize: '18px'}}>📄</span> {props.children}
                                </div>
                                <a href={pdfUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: '12px', backgroundColor: '#8b5cf6', color: 'white', padding: '4px 8px', borderRadius: '4px', textDecoration: 'none' }}>
                                  פתח במסך מלא
                                </a>
                              </div>
                              <div style={{ WebkitOverflowScrolling: 'touch', overflowY: 'auto' }}>
                                {isLast ? (
                                  <Suspense fallback={<div style={{ padding: '2rem', textAlign: 'center' }}>טוען מסמך...</div>}>
                                    <PdfViewer fileUrl={pdfUrl} />
                                  </Suspense>
                                ) : (
                                  <div style={{ padding: '20px', textAlign: 'center', backgroundColor: '#f9fafb' }}>
                                    <span style={{color: '#6b7280', fontSize: '14px'}}>התצוגה נסגרה כדי לשמור על ביצועים.</span><br/>
                                    <a href={pdfUrl} target="_blank" rel="noopener noreferrer" style={{color: '#8b5cf6', fontWeight: 'bold', textDecoration: 'none', display: 'inline-block', marginTop: '8px'}}>
                                      לחץ כאן לפתיחת הקובץ 
                                    </a>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        }
                        return <a {...props} />;
                      }
                    };

                    return (
                      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={mdComponents}>
                        {msg.text ? msg.text.replace(/\[TOOL_PRACTICED:\s*(.+?)\]/g, "").replace(/\[ARTIFACT\]/g, "").trim() : ""}
                      </ReactMarkdown>
                    );
                  })()}
                </div>

                {msg.role === 'model' && msg.text && msg.text.includes('[ARTIFACT]') && (
                  <div style={{ marginTop: '0.75rem', padding: '10px 15px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
                    <button 
                      onClick={async (e) => {
                        e.preventDefault();
                        setSavingMsgIndex(idx);
                        await handleSaveArtifact(idx);
                        setTimeout(() => {
                          setSavingMsgIndex(null);
                        }, 3000);
                      }} 
                      className="pill-btn" 
                      style={{ 
                        borderColor: saveError && savingMsgIndex === idx ? '#ef4444' : (saveSuccess && savingMsgIndex === idx ? '#10b981' : 'black'), 
                        backgroundColor: saveError && savingMsgIndex === idx ? '#fef2f2' : (saveSuccess && savingMsgIndex === idx ? '#10b981' : 'transparent'),
                        color: saveError && savingMsgIndex === idx ? '#ef4444' : (saveSuccess && savingMsgIndex === idx ? 'white' : 'black'), 
                        display: 'flex', alignItems: 'center', transition: 'all 0.3s',
                        opacity: savingMsgIndex === idx && isSavingArtifact && loadingProgress < 100 ? '0.7' : '1',
                        margin: 0
                      }}
                      disabled={savingMsgIndex === idx || saveSuccess || !!saveError}
                    >
                      {savingMsgIndex === idx || saveSuccess || saveError ? (
                        saveError ? saveError : (saveSuccess ? 'נשמר בהצלחה ✓' : `${loadingProgress}%...`)
                      ) : (
                        <>
                          <Save size={16} style={{ marginLeft: '5px' }} />
                          שמירת המסמך
                        </>
                      )}
                    </button>

                    <button 
                      onClick={async (e) => {
                        e.preventDefault();
                        const btn = e.currentTarget;
                        const originalHTML = btn.innerHTML;
                        btn.innerHTML = 'שומר...';
                        try {
                          const textContent = msg.text.replace(/\[ARTIFACT\]/g, "").trim();
                          const { exportToDocx } = await import('../utils/exportToDocx');
                          await exportToDocx(textContent, 'מסמך');

                          btn.innerHTML = 'נשמר ✓';
                          btn.style.backgroundColor = '#10b981';
                          btn.style.color = 'white';
                          btn.style.borderColor = '#10b981';
                        } catch (error) {
                          console.error("Save As failed", error);
                          alert("שגיאה בשמירת המסמך");
                          btn.innerHTML = originalHTML;
                        }
                        setTimeout(() => {
                          btn.innerHTML = originalHTML;
                          btn.style.backgroundColor = 'transparent';
                          btn.style.color = 'black';
                          btn.style.borderColor = 'black';
                        }, 2000);
                      }} 
                      className="pill-btn" 
                      style={{ 
                        display: 'flex', alignItems: 'center', transition: 'all 0.3s', margin: 0
                      }}
                    >
                      <Download size={16} style={{ marginLeft: '5px' }} />
                      שמירה אל...
                    </button>
                  </div>
                )}

                {msg.expandableInfo && (
                  <details style={{
                    marginTop: '0.75rem',
                    marginBottom: '0.5rem',
                    backgroundColor: '#f8fafc',
                    border: '1px solid #cbd5e1',
                    borderRadius: '10px',
                    overflow: 'hidden'
                  }}>
                    <summary style={{
                      padding: '0.65rem 0.9rem',
                      cursor: 'pointer',
                      fontWeight: '700',
                      color: '#4a6b48',
                      fontSize: '0.96rem',
                      userSelect: 'none'
                    }}>
                      {msg.expandableInfo.title}
                    </summary>
                    <div style={{
                      padding: '0.75rem 1rem',
                      borderTop: '1px solid #e2e8f0',
                      backgroundColor: '#ffffff',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.6rem',
                      fontSize: '0.94rem',
                      lineHeight: '1.6',
                      color: '#1e293b'
                    }}>
                      {msg.expandableInfo.paragraphs.map((p, pidx) => (
                        <div key={pidx}>
                          <strong style={{ color: '#0369a1' }}>{p.heading} </strong>
                          <span>{p.text}</span>
                        </div>
                      ))}
                    </div>
                  </details>
                )}

                {msg.buttons && (
                  <div className="message-buttons">
                    {msg.buttons.map((btn, bidx) => (
                      <button 
                        key={bidx} 
                        className="pill-btn practice-btn" 
                        onClick={() => handlePracticeButtonClick(btn.action)}
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
        })}
        {isLoading && !isSummarizing && messages[messages.length - 1]?.role !== 'model' && (
          <div className="message-wrapper model">
            <div className="message-bubble" style={{padding: '1rem', minHeight: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <div style={{ color: 'var(--accent-color)', fontWeight: 'bold', fontSize: '1rem' }}>
                {loadingProgress}% מעבד...
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
        </div>
      </div>
      </div>

      <div className="chat-input-wrapper" style={isSimulationMode ? { paddingTop: '0.5rem' } : {}}>
        
        
        {!isSimulationMode && (messages.filter(m => m.role === 'user').length > 1 || (messages.filter(m => m.role === 'user').length === 1 && !isLoading)) && (
          <div className="action-pills">
            <button className="pill-btn" onClick={() => handlePillClick('הצעת כלי')}>הצעת כלי 🛠️</button>
            <button className="pill-btn" onClick={() => handlePillClick('אתגר אותי')}>אתגר אותי 🎯</button>
            <button className="pill-btn" onClick={() => handlePillClick('הצעד הבא')}>הצעד הבא 🚀</button>
            <button className="pill-btn" onClick={() => handlePillClick('תמצית שיחה')}>תמצית שיחה 📋</button>
          </div>
        )}
        
        <div className="input-area-container">
          {attachedFiles.length > 0 && (
            <div className="file-preview-area" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {attachedFiles.map((file, idx) => (
                <div key={idx} className="attached-file-pill">
                  <FileIcon size={14} />
                  <span>{file.name}</span>
                  <button className="remove-file-btn" onClick={() => removeAttachedFile(idx)} title="הסר קובץ">
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
          
          <div className="input-row" style={{ position: 'relative' }}>
            {showAttachMenu && (
              <div style={{
                position: 'absolute',
                bottom: '100%',
                right: 0,
                marginBottom: '8px',
                backgroundColor: '#ffffff',
                border: '1px solid #cbd5e1',
                borderRadius: '12px',
                boxShadow: '0 10px 25px rgba(15, 23, 42, 0.15)',
                padding: '0.4rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.25rem',
                zIndex: 50,
                minWidth: '230px'
              }}>
                <button
                  type="button"
                  onClick={triggerDocPicker}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: '0.6rem 0.85rem',
                    borderRadius: '8px',
                    textAlign: 'right',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    fontSize: '0.95rem',
                    fontWeight: '600',
                    color: '#1e293b'
                  }}
                >
                  📄 מסמכים וקבצים (PDF / Word / Excel)
                </button>
                <button
                  type="button"
                  onClick={triggerImagePicker}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: '0.6rem 0.85rem',
                    borderRadius: '8px',
                    textAlign: 'right',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    fontSize: '0.95rem',
                    fontWeight: '600',
                    color: '#1e293b'
                  }}
                >
                  🖼️ תמונה או מצלמה
                </button>
              </div>
            )}
            <button 
              className="attach-btn" 
              onClick={handleFileClick} 
              disabled={isLoading || isExtractingFile}
              title="צרף קבצים (עד 5: Word, Excel, PDF, תמונה)"
            >
              {isExtractingFile ? <Loader2 size={24} className="spin" /> : <Paperclip size={24} />}
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              style={{ display: 'none' }} 
              onChange={handleFileChange}
              accept=".xlsx,.xls,.csv,.docx,.pdf,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv"
              multiple
            />
            <input 
              type="file" 
              ref={imageInputRef} 
              style={{ display: 'none' }} 
              onChange={handleFileChange}
              accept="image/*"
              multiple
            />
            
            <textarea
              placeholder={placeholderText}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
            />
            <button 
              className="send-btn" 
              onClick={() => handleSend(null)}
              disabled={isLoading || (!input.trim() && attachedFiles.length === 0) || isExtractingFile}
            >
              <Send size={24} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ChatInterface;
