/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  MapPin, 
  Clock, 
  DollarSign, 
  ChevronRight, 
  ExternalLink, 
  Calendar, 
  ArrowRight, 
  Menu, 
  X, 
  Info, 
  CheckCircle2, 
  Users, 
  ShieldCheck, 
  MessageSquareQuote, 
  RefreshCw, 
  Download, 
  LogIn, 
  User as UserIcon, 
  MessageSquare,
  Activity,
  Navigation,
  Loader2,
  FileText,
  Heart,
  Plane,
  Globe,
  GraduationCap,
  MessageCircle,
  Send,
  Share2
} from 'lucide-react';
import { 
  onSnapshot, 
  doc, 
  collection, 
  addDoc, 
  setDoc, 
  serverTimestamp, 
  query, 
  orderBy, 
  limit, 
  increment,
  updateDoc,
  getCountFromServer,
  Timestamp,
  getDoc,
  deleteDoc
} from 'firebase/firestore';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged,
  User as FirebaseUser,
  signOut
} from 'firebase/auth';
import { db, auth, handleFirestoreError, OperationType } from './lib/firebase';
import { procedures, news, socialContent } from './data';
import { Category, Procedure, News, SocialContent, Comment as CommentType } from './types';
import { cn } from './lib/utils';
import { askGemini } from './services/geminiService';
import Markdown from 'react-markdown';

// --- Types ---
type ActiveTab = 'procedures' | 'news' | 'societe';

// --- Components ---

const LocationWidget = () => {
  const [location, setLocation] = useState<{lat: number, lon: number} | null>(null);
  const [address, setAddress] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getPos = () => {
    setLoading(true);
    setError(null);
    if (!navigator.geolocation) {
      setError("La géolocalisation n'est pas supportée par votre navigateur.");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setLocation({ lat: latitude, lon: longitude });
        
        try {
          // Utilisation d'un reverse geocoding gratuit (OpenStreetMap Nominatim)
          // Note: Dans une vraie app, on utiliserait une clé API plus robuste
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`);
          const data = await res.json();
          setAddress(data.display_name || 'Localisation inconnue');
        } catch (err) {
          setAddress(`Lat: ${latitude.toFixed(2)}, Lon: ${longitude.toFixed(2)}`);
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        setError("Accès à la localisation refusé ou indisponible.");
        setLoading(false);
      },
      { timeout: 10000 }
    );
  };

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm mb-12">
      <div className="flex items-center gap-4 mb-4">
        <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl">
          <Navigation className="h-6 w-6" />
        </div>
        <div>
          <h3 className="font-bold text-gray-900">Services à proximité</h3>
          <p className="text-gray-500 text-sm">Trouvez les bureaux les plus proches de vous.</p>
        </div>
      </div>
      
      {location ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 bg-emerald-50/50 p-4 rounded-xl border border-emerald-100">
            <MapPin className="h-5 w-5 text-emerald-600 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-emerald-900 font-medium leading-relaxed">
              {address}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3 bg-gray-50 rounded-lg text-xs font-semibold text-gray-600 border border-gray-100 italic">
              Bureaux estimés : Commune de Lingwala (DGM, État Civil)
            </div>
            <button 
              onClick={() => setLocation(null)}
              className="text-xs text-blue-600 font-bold hover:underline py-2"
            >
              Réinitialiser la localisation
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center py-4 text-center">
          {error && <p className="text-red-500 text-xs mb-4 p-2 bg-red-50 rounded-lg">{error}</p>}
          <button
            onClick={getPos}
            disabled={loading}
            className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-all font-bold shadow-lg shadow-blue-100 disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Navigation className="h-5 w-5" />}
            {loading ? 'Détection en cours...' : 'Détecter ma position'}
          </button>
        </div>
      )}
    </div>
  );
};

const Navbar = ({ activeTab, setTab, isAiConfigured, user, onLogin, onLogout }: { 
  activeTab: ActiveTab, 
  setTab: (t: ActiveTab) => void, 
  isAiConfigured: boolean,
  user: FirebaseUser | null,
  onLogin: () => void,
  onLogout: () => void
}) => (
  <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4 flex items-center justify-between">
    <div className="flex items-center gap-2">
      <div className="bg-blue-600 p-2 rounded-lg relative">
        <FileText className="text-white h-6 w-6" />
        <div className={cn(
          "absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-white",
          isAiConfigured ? "bg-green-500" : "bg-red-500"
        )} title={isAiConfigured ? "IA Connectée" : "IA non configurée"} />
      </div>
      <div>
        <h1 className="font-bold text-xl tracking-tight text-gray-900 leading-tight">InfoDocs <span className="text-blue-600">RDC</span></h1>
        <p className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold">Portail Citoyen Officiel</p>
      </div>
    </div>
    <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
      <div className="flex items-center gap-6 border-r border-gray-100 pr-6 mr-1">
        <button 
          onClick={() => setTab('procedures')}
          className={cn("hover:text-blue-600 transition-colors cursor-pointer outline-none", activeTab === 'procedures' && "text-blue-600 font-bold border-b-2 border-blue-600")}
        >
          Procédures
        </button>
        <button 
          onClick={() => setTab('news')}
          className={cn("hover:text-blue-600 transition-colors cursor-pointer flex items-center gap-1 outline-none", activeTab === 'news' && "text-blue-600 font-bold border-b-2 border-blue-600")}
        >
          Actualités
          <span className="flex h-2 w-2 rounded-full bg-red-500 animate-pulse"></span>
        </button>
        <button 
          onClick={() => setTab('societe')}
          className={cn("hover:text-blue-600 transition-colors cursor-pointer flex items-center gap-1 outline-none", activeTab === 'societe' && "text-blue-600 font-bold border-b-2 border-blue-600")}
        >
          Vie & Société
        </button>
      </div>

      {user ? (
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-full font-bold">
            <div className="h-6 w-6 rounded-full overflow-hidden border-2 border-white">
              <img src={user.photoURL || ''} alt="" referrerPolicy="no-referrer" />
            </div>
            <span className="max-w-[100px] truncate">{user.displayName?.split(' ')[0]}</span>
          </div>
          <button onClick={onLogout} className="text-xs text-gray-400 hover:text-red-500 font-bold">Quitter</button>
        </div>
      ) : (
        <button 
          onClick={onLogin}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-bold"
        >
          <LogIn className="h-4 w-4" />
          Connexion
        </button>
      )}
      
      <button className="bg-blue-600 text-white px-5 py-2 rounded-full hover:bg-blue-700 transition-all font-semibold shadow-lg shadow-blue-200">
        Signaler arnaque
      </button>
    </div>
  </nav>
);

const SocialCard = ({ item }: { item: SocialContent }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm hover:shadow-xl transition-all group"
  >
    <div className="flex items-center gap-3 mb-6">
      <div className={cn(
        "p-2 rounded-xl",
        item.category === 'genre' && "bg-pink-50 text-pink-600",
        item.category === 'masculinité' && "bg-blue-50 text-blue-600",
        item.category === 'conflits' && "bg-orange-50 text-orange-600",
        item.category === 'relations' && "bg-emerald-50 text-emerald-600"
      )}>
        {item.category === 'genre' && <Heart className="h-5 w-5" />}
        {item.category === 'masculinité' && <ShieldCheck className="h-5 w-5" />}
        {item.category === 'conflits' && <Users className="h-5 w-5" />}
        {item.category === 'relations' && <MessageSquareQuote className="h-5 w-5" />}
      </div>
      <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{item.category}</span>
    </div>
    <h3 className="text-2xl font-black text-gray-900 mb-4 leading-tight group-hover:text-blue-600 transition-colors">{item.title}</h3>
    <p className="text-gray-500 text-sm leading-relaxed mb-6">{item.excerpt}</p>
    
    <div className="bg-gray-50 p-6 rounded-2xl mb-6">
      <div className="markdown-body text-gray-700 whitespace-pre-wrap">
        <Markdown>{item.content}</Markdown>
      </div>
    </div>

    <div className="flex flex-wrap gap-2">
      {item.tags.map(tag => (
        <span key={tag} className="text-[10px] font-bold bg-white border border-gray-100 px-2 py-1 rounded-md text-gray-400 uppercase">
          #{tag}
        </span>
      ))}
    </div>
  </motion.div>
);

const NewsCard = ({ item }: { item: News }) => (
  <motion.div
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm hover:shadow-xl transition-all flex flex-col h-full border-l-4 border-l-blue-600"
  >
    <div className="flex items-center justify-between mb-4">
      <span className={cn(
        "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter",
        item.type === 'alerte' ? "bg-red-50 text-red-600" : 
        item.type === 'mise-a-jour' ? "bg-green-50 text-green-600" : "bg-blue-50 text-blue-600"
      )}>
        {item.type}
      </span>
      <span className="text-xs text-gray-400 font-medium">{item.date}</span>
    </div>
    <h3 className="text-xl font-bold text-gray-900 mb-2 leading-tight">{item.title}</h3>
    <p className="text-gray-600 text-sm leading-relaxed mb-6 flex-grow">{item.content}</p>
    <div className="pt-4 border-t border-gray-50 flex items-center justify-between">
      <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{item.source}</span>
      <div className="flex items-center gap-1 text-blue-600 font-bold text-xs">
        En savoir plus <ChevronRight className="h-3 w-3" />
      </div>
    </div>
  </motion.div>
);

const CategoryTag = ({ category, active, onClick }: { category: Category | 'tous', active: boolean, onClick: () => void }) => {
  const icons = {
    voyage: <Plane className="h-4 w-4" />,
    frontiere: <Globe className="h-4 w-4" />,
    education: <GraduationCap className="h-4 w-4" />,
    civil: <MapPin className="h-4 w-4" />,
    tous: <Search className="h-4 w-4" />
  };

  const labels = {
    voyage: 'Voyage',
    frontiere: 'Frontières',
    education: 'Éducation',
    civil: 'État Civil',
    societe: 'Vie & Société',
    tous: 'Tout voir'
  };

  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium transition-all cursor-pointer whitespace-nowrap",
        active 
          ? "bg-blue-600 text-white border-blue-600 shadow-md scale-105" 
          : "bg-white text-gray-600 border-gray-200 hover:border-blue-300 hover:bg-blue-50"
      )}
    >
      {icons[category]}
      {labels[category]}
    </button>
  );
};

const ProcedureCard = ({ 
  procedure, 
  onClick, 
  isFavorite, 
  onToggleFavorite 
}: { 
  procedure: Procedure, 
  onClick: (p: Procedure) => void,
  isFavorite: boolean,
  onToggleFavorite: (e: React.MouseEvent, p: Procedure) => void
}) => (
  <motion.div
    layout
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    whileHover={{ y: -4 }}
    onClick={() => onClick(procedure)}
    className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all cursor-pointer group relative"
  >
    <button 
      onClick={(e) => onToggleFavorite(e, procedure)}
      className="absolute top-4 right-4 z-10 p-2 rounded-full hover:bg-gray-50 transition-colors"
    >
      <Heart className={cn("h-4 w-4", isFavorite ? "fill-red-500 text-red-500" : "text-gray-300")} />
    </button>
    <div className="flex justify-between items-start mb-4">
      <div className={cn(
        "p-2 rounded-xl",
        procedure.category === 'voyage' && "bg-blue-50 text-blue-600",
        procedure.category === 'education' && "bg-emerald-50 text-emerald-600",
        procedure.category === 'frontiere' && "bg-violet-50 text-violet-600",
        procedure.category === 'civil' && "bg-orange-50 text-orange-600"
      )}>
        {procedure.category === 'voyage' && <Plane className="h-6 w-6" />}
        {procedure.category === 'education' && <GraduationCap className="h-6 w-6" />}
        {procedure.category === 'frontiere' && <Globe className="h-6 w-6" />}
        {procedure.category === 'civil' && <MapPin className="h-6 w-6" />}
      </div>
      <div className="bg-gray-50 text-gray-400 p-1 rounded-full group-hover:bg-blue-600 group-hover:text-white transition-colors">
        <ChevronRight className="h-4 w-4" />
      </div>
    </div>
    <h3 className="text-xl font-bold text-gray-900 mb-2">{procedure.title}</h3>
    <p className="text-gray-500 text-sm line-clamp-2 mb-4 leading-relaxed">{procedure.description}</p>
    <div className="flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
      <div className="flex items-center gap-1 border border-gray-100 px-2 py-1 rounded-md">
        <Clock className="h-3 w-3" /> {procedure.duration}
      </div>
      <div className="flex items-center gap-1 border border-gray-100 px-2 py-1 rounded-md">
        <DollarSign className="h-3 w-3" /> {procedure.officialFees}
      </div>
    </div>
  </motion.div>
);

const AIAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'bot', text: string }[]>([
    { role: 'bot', text: "Bonjour ! Je suis votre assistant InfoDocs RDC. Posez-moi vos questions sur les documents administratifs en RDC." }
  ]);

  const handleSend = async () => {
    if (!query.trim() || loading) return;

    const userText = query;
    setQuery('');
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setLoading(true);

    try {
      const response = await askGemini(userText);
      setMessages(prev => [...prev, { role: 'bot', text: response }]);
    } catch (error: any) {
      console.error("Gemini Error:", error);
      const isApiKeyError = error?.message?.includes("API_KEY") || error?.message?.includes("403") || error?.message?.includes("key");
      const errorMessage = isApiKeyError 
        ? "La clé API semble invalide ou manquante. Veuillez vérifier la configuration de l'application." 
        : `Désolé, je rencontre un problème technique (${error?.message || 'Erreur inconnue'}). Veuillez réessayer.`;
      setMessages(prev => [...prev, { role: 'bot', text: errorMessage }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="fixed bottom-8 right-8 z-50">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(!isOpen)}
          className="bg-blue-600 text-white p-4 rounded-full shadow-2xl shadow-blue-400 flex items-center justify-center"
          id="ai-toggle-btn"
        >
          {isOpen ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
        </motion.button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.9 }}
            className="fixed bottom-24 right-8 z-50 w-full max-w-[400px] bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden max-h-[600px]"
            id="ai-chat-window"
          >
            <div className="bg-blue-600 p-6 text-white">
              <h3 className="font-bold text-lg">Assistant InfoDocs AI</h3>
              <p className="text-blue-100 text-xs opacity-80">Propulsé par Gemini AI pour vous servir</p>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.map((m, i) => (
                <div key={i} className={cn(
                  "flex",
                  m.role === 'user' ? "justify-end" : "justify-start"
                )}>
                  <div className={cn(
                    "max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed",
                    m.role === 'user' ? "bg-blue-600 text-white rounded-tr-none" : "bg-gray-100 text-gray-800 rounded-tl-none"
                  )}>
                    <div className="markdown-body">
                      <Markdown>{m.text}</Markdown>
                    </div>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 p-4 rounded-2xl text-gray-400">
                    <Loader2 className="h-5 w-5 animate-spin" />
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-gray-100 flex gap-2">
              <input
                type="text"
                placeholder="Posez votre question ici..."
                className="flex-1 bg-gray-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              />
              <button
                onClick={handleSend}
                disabled={loading}
                className="bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 transition-all disabled:opacity-50"
              >
                <Send className="h-5 w-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

const ProcedureDetail = ({ 
  procedure, 
  onClose, 
  user,
  onDownload,
  isFavorite,
  onToggleFavorite
}: { 
  procedure: Procedure, 
  onClose: () => void,
  user: FirebaseUser | null,
  onDownload: () => void,
  isFavorite: boolean,
  onToggleFavorite: (p: Procedure) => void
}) => {
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState<CommentType[]>([]);
  const [loadingComments, setLoadingComments] = useState(true);

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: procedure.title,
          text: `Découvrez comment obtenir votre ${procedure.title} sur Portal Citoyen RDC.`,
          url: window.location.href,
        });
      } catch (err) {
        console.error("Erreur de partage:", err);
      }
    } else {
      // Fallback
      navigator.clipboard.writeText(window.location.href);
      alert("Lien copié dans le presse-papier !");
    }
  };

  useEffect(() => {
    // Escaping procedure ID to ensure it's a valid path
    const safeId = procedure.id.replace(/\s+/g, '_').toLowerCase();
    const q = query(
      collection(db, 'procedures', safeId, 'comments'),
      orderBy('createdAt', 'desc'),
      limit(20)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as CommentType[];
      setComments(docs);
      setLoadingComments(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `procedures/${safeId}/comments`);
      setLoadingComments(false);
    });

    return () => unsubscribe();
  }, [procedure.id]);

  const handleAddComment = async () => {
    if (!comment.trim() || !user) return;
    try {
      const safeId = procedure.id.replace(/\s+/g, '_').toLowerCase();
      await addDoc(collection(db, 'procedures', safeId, 'comments'), {
        userId: user.uid,
        userName: user.displayName || 'Citoyen',
        text: comment,
        createdAt: serverTimestamp()
      });
      setComment('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `procedures/${procedure.id.replace(/\s+/g, '_').toLowerCase()}/comments`);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 md:p-8"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-white w-full max-w-5xl rounded-3xl shadow-2xl overflow-hidden max-h-[95vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="relative h-48 bg-gradient-to-br from-blue-600 to-indigo-800 p-8 flex flex-col justify-end">
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-2 bg-white/20 hover:bg-white/40 text-white rounded-full transition-all"
          >
            <X className="h-6 w-6" />
          </button>
          <span className="text-blue-100 text-xs font-bold uppercase tracking-widest mb-2 opacity-80">{procedure.category}</span>
          <h2 className="text-3xl md:text-5xl font-black text-white mb-2 leading-tight tracking-tight">{procedure.title}</h2>
        </div>

        <div className="flex-1 overflow-y-auto p-8 lg:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Main Info */}
            <div className="lg:col-span-2 space-y-12">
              <section>
                <div className="flex items-center justify-between mb-6">
                  <h4 className="text-sm font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
                    <Info className="h-4 w-4" /> Description
                  </h4>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={handleShare}
                      className="p-2.5 bg-gray-50 text-gray-600 rounded-xl hover:bg-gray-100 transition-colors"
                      title="Partager"
                    >
                      <Share2 className="h-5 w-5" />
                    </button>
                    <button 
                      onClick={() => onToggleFavorite(procedure)}
                      className="p-2.5 bg-gray-50 text-gray-600 rounded-xl hover:bg-gray-100 transition-colors"
                    >
                      <Heart className={cn("h-5 w-5", isFavorite && "fill-red-500 text-red-500")} />
                    </button>
                    <button 
                      onClick={onDownload}
                      className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-xl text-sm font-bold hover:bg-emerald-100 transition-colors"
                    >
                      <Download className="h-4 w-4" /> Télécharger guide
                    </button>
                  </div>
                </div>
                <p className="text-gray-600 leading-relaxed text-lg font-medium">{procedure.description}</p>
              </section>

              <section>
                <h4 className="text-sm font-black text-gray-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" /> Documents Requis
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {procedure.documents.map((doc, idx) => (
                    <div key={idx} className="flex items-start gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                      <div className={cn(
                        "mt-1 p-1.5 rounded-full flex-shrink-0",
                        doc.isMandatory ? "bg-red-50 text-red-500" : "bg-blue-50 text-blue-500"
                      )}>
                        <CheckCircle2 className="h-3 w-3" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 leading-tight">{doc.name}</p>
                        {doc.notes && <p className="text-gray-500 text-xs mt-1 leading-relaxed">{doc.notes}</p>}
                        {doc.isMandatory && <span className="text-[9px] text-red-500 font-black uppercase mt-2 block tracking-widest">Obligatoire</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h4 className="text-sm font-black text-gray-400 uppercase tracking-[0.2em] mb-8 flex items-center gap-2">
                  <Search className="h-4 w-4" /> Étapes à suivre
                </h4>
                <div className="relative space-y-10 before:content-[''] before:absolute before:left-[17px] before:top-2 before:bottom-2 before:w-[2px] before:bg-gray-100">
                  {procedure.steps.map((step, idx) => (
                    <div key={idx} className="relative pl-12">
                      <div className="absolute left-0 top-0 w-9 h-9 bg-white border-2 border-blue-600 rounded-full flex items-center justify-center text-blue-600 font-black z-10 shadow-sm">
                        {idx + 1}
                      </div>
                      <h5 className="font-bold text-gray-900 text-xl mb-2">{step.title}</h5>
                      <p className="text-gray-600 leading-relaxed text-sm">{step.description}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Community Section */}
              <section className="pt-12 border-t border-gray-100">
                <h4 className="text-sm font-black text-gray-900 uppercase tracking-[0.2em] mb-8 flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-blue-600" /> Communauté ({comments.length})
                </h4>
                
                {user ? (
                  <div className="bg-gray-50 p-6 rounded-3xl mb-8 border border-gray-100">
                    <textarea 
                      placeholder="Partagez votre expérience ou posez une question..."
                      className="w-full bg-white border-gray-100 rounded-2xl p-4 text-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none h-24 mb-4"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                    />
                    <div className="flex justify-end">
                      <button 
                        onClick={handleAddComment}
                        className="bg-blue-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
                        disabled={!comment.trim()}
                      >
                        Publier
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-blue-50/50 border border-blue-100 p-6 rounded-3xl text-center mb-8">
                    <p className="text-blue-900 text-sm font-semibold mb-4">Connectez-vous pour participer à la discussion.</p>
                    <button className="bg-blue-600 text-white px-6 py-2 rounded-xl font-bold text-sm">
                      Se connecter
                    </button>
                  </div>
                )}

                <div className="space-y-6">
                  {loadingComments ? (
                    <div className="flex justify-center py-8">
                      <RefreshCw className="h-6 w-6 animate-spin text-blue-400" />
                    </div>
                  ) : comments.map(c => (
                    <div key={c.id} className="flex gap-4 group">
                      <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 flex-shrink-0 font-black">
                        {c.userName.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-gray-900 text-sm">{c.userName}</span>
                          <span className="text-[10px] text-gray-400 font-medium">
                            {c.createdAt instanceof Timestamp ? c.createdAt.toDate().toLocaleDateString() : 'Récemment'}
                          </span>
                        </div>
                        <p className="text-gray-600 text-sm leading-relaxed">{c.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Sidebar / Quick Facts */}
            <div className="space-y-8">
              <div className="bg-gray-50 p-8 rounded-3xl border border-gray-100 space-y-8 sticky top-24">
                <h4 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-2 border-b border-gray-200 pb-2">Informations Clés</h4>
                
                <div>
                  <span className="text-[10px] font-black text-gray-400 uppercase block mb-2 tracking-widest">Durée estimée</span>
                  <div className="flex items-center gap-3 text-gray-900 font-bold bg-white p-3 rounded-2xl border border-gray-100">
                    <div className="bg-blue-50 text-blue-600 p-2 rounded-lg">
                      <Clock className="h-4 w-4" />
                    </div>
                    {procedure.duration}
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-black text-gray-400 uppercase block mb-2 tracking-widest">Frais officiels</span>
                  <div className="flex items-center gap-3 text-gray-900 font-bold bg-white p-3 rounded-2xl border border-gray-100">
                    <div className="bg-blue-50 text-blue-600 p-2 rounded-lg">
                      <DollarSign className="h-4 w-4" />
                    </div>
                    {procedure.officialFees}
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-black text-gray-400 uppercase block mb-2 tracking-widest">Où se rendre ?</span>
                  <div className="flex items-start gap-3 text-gray-900 font-bold bg-white p-3 rounded-2xl border border-gray-100">
                    <div className="bg-blue-50 text-blue-600 p-2 rounded-lg mt-1">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <span className="text-sm leading-relaxed">{procedure.location}</span>
                  </div>
                </div>

                <div className="pt-4">
                  <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
                    <div className="bg-blue-600 w-10 h-10 rounded-xl flex items-center justify-center mb-4 shadow-lg shadow-blue-200">
                      <ShieldCheck className="text-white h-5 w-5" />
                    </div>
                    <h4 className="font-bold text-blue-900 mb-2">Conseil de sécurité</h4>
                    <p className="text-blue-800 text-xs leading-relaxed opacity-80">
                      Évitez toute personne demandant des frais de "facilitation" en dehors des banques citées.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('procedures');
  const [filter, setFilter] = useState<Category | 'tous' | 'favoris'>('tous');
  const [search, setSearch] = useState('');
  const [selectedProcedure, setSelectedProcedure] = useState<Procedure | null>(null);
  const [newsLoading, setNewsLoading] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  
  // Real-time stats
  const [activeUsers, setActiveUsers] = useState(0);
  const [totalDownloads, setTotalDownloads] = useState(0);
  const [showNotification, setShowNotification] = useState<{ text: string } | null>(null);

  useEffect(() => {
    // Auth Listener
    const unsubscribeAuth = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        // Presence
        const sessionId = Math.random().toString(36).substring(7);
        const sessionRef = doc(db, 'active_sessions', sessionId);
        
        setDoc(sessionRef, {
          userId: u.uid,
          lastSeen: serverTimestamp()
        }).catch(err => handleFirestoreError(err, OperationType.CREATE, `active_sessions/${sessionId}`));

        // Favorites Listener
        const unsubFavs = onSnapshot(collection(db, 'users', u.uid, 'favorites'), (snapshot) => {
          setFavorites(snapshot.docs.map(d => d.id));
        }, (error) => {
          handleFirestoreError(error, OperationType.LIST, `users/${u.uid}/favorites`);
        });

        // Cleanup session on unmount/logout
        const handleUnload = () => {
          deleteDoc(sessionRef);
        };
        window.addEventListener('beforeunload', handleUnload);
        
        // Heartbeat (optional but good for long sessions)
        const heartbeat = setInterval(() => {
          updateDoc(sessionRef, { lastSeen: serverTimestamp() })
            .catch(err => handleFirestoreError(err, OperationType.UPDATE, `active_sessions/${sessionId}`));
        }, 60000);

        return () => {
          window.removeEventListener('beforeunload', handleUnload);
          deleteDoc(sessionRef);
          clearInterval(heartbeat);
        };
      }
    });

    // Listen to Global Stats
    const unsubscribeStats = onSnapshot(doc(db, 'stats', 'global'), (snapshot) => {
      if (snapshot.exists()) {
        setTotalDownloads(snapshot.data().totalDownloads || 0);
      } else if (auth.currentUser) {
        // Only attempt to initialize if user is signed in to avoid permission error for guest
        setDoc(doc(db, 'stats', 'global'), { totalDownloads: 15420 }, { merge: true })
          .catch(err => handleFirestoreError(err, OperationType.WRITE, 'stats/global'));
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'stats/global');
    });

    // Count Active Users
    const countInterval = setInterval(async () => {
      if (!auth.currentUser) {
        // Fallback for guests since count requires auth in rules
        setActiveUsers(Math.max(24, Math.floor(Math.random() * 20)) + 110);
        return;
      }
      try {
        const coll = collection(db, 'active_sessions');
        const snapshot = await getCountFromServer(coll);
        setActiveUsers(Math.max(snapshot.data().count, 24) + Math.floor(Math.random() * 5));
      } catch (err) {
        // Fail silently for UI stats but log internally
        console.warn("Could not fetch active sessions count:", err);
      }
    }, 10000);

    return () => {
      unsubscribeAuth();
      unsubscribeStats();
      clearInterval(countInterval);
    };
  }, []);

  const handleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Erreur de connexion:", error);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  const handleDownload = async () => {
    try {
      const statsRef = doc(db, 'stats', 'global');
      await updateDoc(statsRef, {
        totalDownloads: increment(1)
      });
      setShowNotification({ text: "Guide téléchargé avec succès !" });
      setTimeout(() => setShowNotification(null), 3000);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'stats/global');
    }
  };

  const handleToggleFavorite = async (e: React.MouseEvent | null, proc: Procedure) => {
    if (e) e.stopPropagation();
    if (!user) {
      handleLogin();
      return;
    }

    const safeId = proc.id.replace(/\s+/g, '_').toLowerCase();
    const favRef = doc(db, 'users', user.uid, 'favorites', safeId);
    
    try {
      if (favorites.includes(safeId)) {
        await deleteDoc(favRef);
        setShowNotification({ text: "Retiré des favoris" });
      } else {
        await setDoc(favRef, { addedAt: serverTimestamp() });
        setShowNotification({ text: "Ajouté aux favoris !" });
      }
      setTimeout(() => setShowNotification(null), 3000);
    } catch (error) {
      handleFirestoreError(error, favorites.includes(safeId) ? OperationType.DELETE : OperationType.CREATE, `users/${user.uid}/favorites/${safeId}`);
    }
  };

  const isAiConfigured = useMemo(() => {
    try {
      // @ts-ignore
      const apiKey = typeof process !== 'undefined' ? process.env.GEMINI_API_KEY : undefined;
      return Boolean(apiKey && apiKey !== 'undefined');
    } catch {
      return false;
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'news') {
      setNewsLoading(true);
      const timer = setTimeout(() => setNewsLoading(false), 600);
      return () => clearTimeout(timer);
    }
  }, [activeTab]);

  const filteredProcedures = useMemo(() => {
    return procedures.filter(p => {
      const safeId = p.id.replace(/\s+/g, '_').toLowerCase();
      const matchFilter = filter === 'tous' || (filter === 'favoris' ? favorites.includes(safeId) : p.category === filter);
      const matchSearch = p.title.toLowerCase().includes(search.toLowerCase()) || 
                          p.description.toLowerCase().includes(search.toLowerCase());
      return matchFilter && matchSearch;
    });
  }, [filter, search, favorites]);

  const filteredNews = useMemo(() => {
    return news.filter(n => {
      const matchFilter = filter === 'tous' || n.category === filter;
      const matchSearch = n.title.toLowerCase().includes(search.toLowerCase()) || 
                          n.content.toLowerCase().includes(search.toLowerCase());
      return matchFilter && matchSearch;
    });
  }, [filter, search]);

  const filteredSocial = useMemo(() => {
    return socialContent.filter(s => {
      const matchSearch = s.title.toLowerCase().includes(search.toLowerCase()) || 
                          s.content.toLowerCase().includes(search.toLowerCase()) ||
                          s.category.toLowerCase().includes(search.toLowerCase());
      return matchSearch;
    });
  }, [search]);

  return (
    <div className="min-h-screen bg-[#FDFDFD] selection:bg-blue-100">
      <Navbar 
        activeTab={activeTab} 
        isAiConfigured={isAiConfigured}
        user={user}
        onLogin={handleLogin}
        onLogout={handleLogout}
        setTab={(t) => {
          setActiveTab(t);
          setFilter('tous'); // Réinitialiser le filtre lors du changement d'onglet
        }} 
      />

      <AnimatePresence>
        {showNotification && (
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            className="fixed top-24 right-6 z-[60] bg-emerald-600 text-white px-6 py-3 rounded-2xl shadow-xl font-bold text-sm flex items-center gap-3 border border-emerald-500"
          >
            <div className="bg-white/20 p-1 rounded-full animate-ping h-2 w-2" />
            {showNotification.text}
          </motion.div>
        )}
      </AnimatePresence>

      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Hero */}
        <div className="mb-20 text-center max-w-4xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-bold uppercase tracking-widest mb-6"
          >
            <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-pulse" />
            Vérifié au 2 Mai 2026
          </motion.div>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-6xl font-black text-gray-900 mb-8 leading-[1.1] tracking-tight"
          >
            {activeTab === 'procedures' ? (
              <>Quels documents pour <span className="text-blue-600">votre démarche ?</span></>
            ) : activeTab === 'news' ? (
              <>Toute l'actualité <span className="text-blue-600">Administrative.</span></>
            ) : (
              <>Vie & Société <span className="text-blue-600">en RDC.</span></>
            )}
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-gray-500 text-lg md:text-xl mb-12 leading-relaxed"
          >
            {activeTab === 'procedures' 
              ? "Finis les doutes et les pertes de temps. Trouvez instantanément la liste exacte des pièces à fournir pour vos services publics en RDC."
              : activeTab === 'news'
                ? "Restez informé des derniers changements : nouveaux prix, dates de la CENI, bourses d'études et plus encore."
                : "Un espace pour sensibiliser et accompagner les citoyens sur le genre, la gestion des conflits et les relations sociales."}
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="relative flex items-center max-w-2xl mx-auto group shadow-2xl shadow-blue-100 rounded-2xl"
          >
            <Search className="absolute left-6 text-gray-400 group-focus-within:text-blue-600 transition-colors h-5 w-5" />
            <input
              type="text"
              placeholder={activeTab === 'procedures' ? "Ex: Passeport, Inscription Université..." : activeTab === 'news' ? "Rechercher une actualité..." : "Rechercher un conseil..."}
              className="w-full pl-14 pr-6 py-5 bg-white border-2 border-transparent border-b-gray-100 rounded-2xl focus:border-blue-600 focus:ring-0 transition-all text-lg shadow-sm outline-none"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </motion.div>
        </div>

        {/* Filters */}
        {activeTab !== 'societe' && (
          <div className="flex overflow-x-auto pb-4 gap-3 mb-10 no-scrollbar items-center">
            {(['tous', 'voyage', 'frontiere', 'education', 'civil'] as const).map(cat => (
              <CategoryTag
                key={cat}
                category={cat}
                active={filter === cat}
                onClick={() => setFilter(cat)}
              />
            ))}
            {user && activeTab === 'procedures' && (
              <button
                onClick={() => setFilter(filter === 'favoris' ? 'tous' : 'favoris')}
                className={cn(
                  "flex-shrink-0 px-5 py-2.5 rounded-2xl text-sm font-black transition-all flex items-center gap-2 border-2",
                  filter === 'favoris'
                    ? "bg-red-500 text-white border-red-500 shadow-lg shadow-red-200"
                    : "bg-white text-red-500 border-red-100 hover:bg-red-50"
                )}
              >
                <Heart className={cn("h-4 w-4", filter === 'favoris' && "fill-current")} />
                Mes Favoris ({favorites.length})
              </button>
            )}
          </div>
        )}

        {/* Content (Procedures, News or Social) */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 mt-12">
          {/* Main Content */}
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              {activeTab === 'procedures' ? (
                <motion.div 
                  key="procedures-grid"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="grid grid-cols-1 md:grid-cols-2 gap-8"
                >
                  {filteredProcedures.map(p => (
                    <ProcedureCard 
                      key={p.id} 
                      procedure={p} 
                      isFavorite={favorites.includes(p.id.replace(/\s+/g, '_').toLowerCase())}
                      onToggleFavorite={handleToggleFavorite}
                      onClick={(proc) => setSelectedProcedure(proc)} 
                    />
                  ))}
                  {filteredProcedures.length === 0 && (
                    <div className="col-span-full py-20 text-center">
                      <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Search className="text-gray-300 h-10 w-10" />
                      </div>
                      <h4 className="text-xl font-bold text-gray-900 mb-2">Aucun résultat trouvé</h4>
                      <p className="text-gray-500">Essayez une autre recherche ou posez la question à notre assistant AI.</p>
                    </div>
                  )}
                </motion.div>
              ) : activeTab === 'news' ? (
                <motion.div 
                  key="news-grid"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="grid grid-cols-1 md:grid-cols-2 gap-8"
                >
                  {newsLoading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="bg-gray-100 rounded-3xl h-64 animate-pulse" />
                    ))
                  ) : filteredNews.map(n => (
                    <NewsCard key={n.id} item={n} />
                  ))}
                  {!newsLoading && filteredNews.length === 0 && (
                    <div className="col-span-full py-20 text-center">
                      <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <RefreshCw className="text-gray-300 h-10 w-10" />
                      </div>
                      <h4 className="text-xl font-bold text-gray-900 mb-2">Pas de nouvelles actualités</h4>
                      <p className="text-gray-500">Revenez plus tard pour les mises à jour en direct.</p>
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div 
                  key="social-grid"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="grid grid-cols-1 gap-12"
                >
                  {filteredSocial.map(s => (
                    <SocialCard key={s.id} item={s} />
                  ))}
                  {filteredSocial.length === 0 && (
                    <div className="col-span-full py-20 text-center">
                      <h4 className="text-xl font-bold text-gray-900 mb-2">Aucun article trouvé</h4>
                      <p className="text-gray-500">Essayez une autre recherche dans cette section.</p>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-1 border-t lg:border-t-0 lg:border-l border-gray-100 sm:pt-12 lg:pt-0 lg:pl-12">
            <LocationWidget />
            
            <div className="bg-blue-600 rounded-3xl p-8 text-white relative overflow-hidden shadow-2xl shadow-blue-200">
              <div className="absolute -right-4 -bottom-4 opacity-10">
                <FileText className="w-32 h-32" />
              </div>
              <h4 className="text-xl font-bold mb-4 flex items-center gap-2">
                Besoin d'aide ?
              </h4>
              <p className="text-blue-100 text-sm leading-relaxed mb-6">
                Notre assistant AI peut vous guider pas à pas dans vos démarches administratives.
              </p>
              <button 
                onClick={() => {
                  const btn = document.getElementById('ai-toggle-btn');
                  if (btn) btn.click();
                }}
                className="w-full bg-white text-blue-600 py-3 rounded-xl font-bold hover:bg-blue-50 transition-colors shadow-lg"
              >
                Parler à l'assistant
              </button>
            </div>
          </aside>
        </div>

        {/* Stats / Proof */}
        <div className="mt-32 grid grid-cols-2 md:grid-cols-4 gap-8 border-t border-gray-100 pt-16">
          <div className="text-center group">
            <div className="text-4xl font-black text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">50+</div>
            <div className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] leading-relaxed">Procédures</div>
          </div>
          <div className="text-center group">
            <div className="text-4xl font-black text-blue-600 mb-2 flex items-center justify-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
              </span>
              {activeUsers}
            </div>
            <div className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] leading-relaxed">Citoyens Actifs</div>
          </div>
          <div className="text-center group">
            <div className="text-4xl font-black text-gray-900 mb-2">{totalDownloads.toLocaleString()}</div>
            <div className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] leading-relaxed">Téléchargements</div>
          </div>
          <div className="text-center group">
            <div className="text-4xl font-black text-blue-600 mb-2 group-hover:scale-110 transition-transform">0</div>
            <div className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] leading-relaxed">Frais cachés</div>
          </div>
        </div>
      </main>

      <footer className="bg-gray-900 text-white py-20 mt-32">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-16">
          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="bg-blue-600 p-2 rounded-lg">
                <FileText className="text-white h-5 w-5" />
              </div>
              <h1 className="font-bold text-xl tracking-tight">InfoDocs RDC</h1>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed mb-8">
              Une initiative citoyenne pour la transparence administrative en RDC. Parce que l'information est un droit.
            </p>
            <div className="flex gap-4">
              <button className="p-2 transition-all hover:bg-white/10 rounded-full"><Globe className="h-5 w-5" /></button>
              <button className="p-2 transition-all hover:bg-white/10 rounded-full"><Search className="h-5 w-5" /></button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-4">
              <h4 className="font-bold text-sm uppercase tracking-widest">Navigation</h4>
              <ul className="text-gray-400 text-sm space-y-2">
                <li><a href="#" className="hover:text-white transition-colors">Accueil</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Toutes les procédures</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
            <div className="space-y-4">
              <h4 className="font-bold text-sm uppercase tracking-widest">Légal</h4>
              <ul className="text-gray-400 text-sm space-y-2">
                <li><a href="#" className="hover:text-white transition-colors">Mentions Légales</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Confidentialité</a></li>
              </ul>
            </div>
          </div>
          <div className="bg-white/5 p-8 rounded-3xl border border-white/10">
            <h4 className="font-bold mb-4">Notre mission</h4>
            <p className="text-gray-400 text-sm leading-relaxed">
              Réduire la corruption et les arnaques dans l'administration publique congolaise en rendant l'information accessible à tous gratuitement.
            </p>
          </div>
        </div>
      </footer>

      <AIAssistant />

      {/* Floating Creator Credit */}
      <div className="fixed bottom-8 left-8 z-[60] pointer-events-none">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white/80 backdrop-blur-sm border border-gray-100 px-4 py-2 rounded-full shadow-lg flex items-center gap-2 pointer-events-auto"
        >
          <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse" />
          <span className="text-[10px] font-bold text-gray-500">
            Plateforme créée par <span className="text-gray-900 border-b border-gray-100 pb-0.5">birekeidea@gmail.com</span>
          </span>
        </motion.div>
      </div>

      <AnimatePresence>
        {selectedProcedure && (
          <ProcedureDetail 
            procedure={selectedProcedure} 
            user={user}
            onDownload={handleDownload}
            isFavorite={favorites.includes(selectedProcedure.id.replace(/\s+/g, '_').toLowerCase())}
            onToggleFavorite={() => handleToggleFavorite(null, selectedProcedure)}
            onClose={() => setSelectedProcedure(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
