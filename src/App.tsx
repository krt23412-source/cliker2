import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShoppingBag, 
  Zap, 
  Clock, 
  Trophy, 
  MousePointer2, 
  Heart, 
  Sparkles,
  ChevronRight,
  TrendingUp,
  Award
} from 'lucide-react';
import confetti from 'canvas-confetti';

// --- Типы ---
interface Upgrade {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  multiplier: number;
  type: 'click' | 'auto';
  value: number;
  icon: React.ElementType;
}

interface FloatingText {
  id: number;
  x: number;
  y: number;
  value: number;
  text?: string;
}

// --- Константы улучшений ---
const UPGRADES: Upgrade[] = [
  {
    id: 'soft_paws',
    name: 'Мягкие лапки',
    description: '+1 рыбка за клик',
    basePrice: 15,
    multiplier: 1.15,
    type: 'click',
    value: 1,
    icon: MousePointer2
  },
  {
    id: 'toy_mouse',
    name: 'Игрушечная мышка',
    description: '1 рыбка в секунду',
    basePrice: 100,
    multiplier: 1.15,
    type: 'auto',
    value: 1,
    icon: Sparkles
  },
  {
    id: 'catnip',
    name: 'Элитная мята',
    description: '+5 рыбок за клик',
    basePrice: 500,
    multiplier: 1.18,
    type: 'click',
    value: 5,
    icon: Zap
  },
  {
    id: 'auto_feeder',
    name: 'Авто-кормушка',
    description: '10 рыбок в секунду',
    basePrice: 1200,
    multiplier: 1.2,
    type: 'auto',
    value: 10,
    icon: Clock
  },
  {
    id: 'scratching_post',
    name: 'Когтеточка XL',
    description: '50 рыбок в секунду',
    basePrice: 5000,
    multiplier: 1.22,
    type: 'auto',
    value: 50,
    icon: TrendingUp
  },
  {
    id: 'luxury_bed',
    name: 'Люкс-лежанка',
    description: '200 рыбок в секунду',
    basePrice: 25000,
    multiplier: 1.25,
    type: 'auto',
    value: 200,
    icon: Heart
  },
  {
    id: 'cat_mansion',
    name: 'Кошачий особняк',
    description: '1000 рыбок в секунду',
    basePrice: 100000,
    multiplier: 1.3,
    type: 'auto',
    value: 1000,
    icon: Trophy
  },
  {
    id: 'cat_island',
    name: 'Остров котиков',
    description: '5000 рыбок в секунду',
    basePrice: 500000,
    multiplier: 1.35,
    type: 'auto',
    value: 5000,
    icon: Sparkles
  },
  {
    id: 'intergalactic_laser',
    name: 'Гига-лазер',
    description: '+1000 рыбок за клик',
    basePrice: 1000000,
    multiplier: 1.4,
    type: 'click',
    value: 1000,
    icon: Zap
  }
];

const CAT_IMAGES = [
  'https://images.pexels.com/photos/45201/kitty-cat-baby-陸-45201.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/1170986/pexels-photo-1170986.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/1543793/pexels-photo-1543793.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/2071873/pexels-photo-2071873.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/104827/cat-pet-animal-domestic-104827.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/617278/pexels-photo-617278.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/20787/pexels-photo.jpg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/774731/pexels-photo-774731.jpeg?auto=compress&cs=tinysrgb&w=400'
];

const CAT_FACTS = [
  "Кошки могут поворачивать уши на 180 градусов.",
  "Отпечаток носа кошки уникален, как отпечаток пальца человека.",
  "Кошки проводят 70% своей жизни во сне.",
  "Первой кошкой в космосе была француженка по имени Феличетт.",
  "Кошки издают около 100 различных звуков.",
  "Кошка может прыгнуть в шесть раз больше своей длины.",
  "Мяуканье — это поведение, которое кошки развили только для общения с людьми.",
  "У кошек есть третье веко, которое называется «мигательная перепонка»."
];

export default function App() {
  // Загрузка состояний из localStorage (ТОЧНО СОХРАНЯЕТСЯ)
  const [fish, setFish] = useState<number>(() => {
    const saved = localStorage.getItem('cat_clicker_fish_v2');
    return saved ? parseFloat(saved) : 0;
  });
  
  const [totalFish, setTotalFish] = useState<number>(() => {
    const saved = localStorage.getItem('cat_clicker_total_v2');
    return saved ? parseFloat(saved) : 0;
  });

  const [ownedUpgrades, setOwnedUpgrades] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('cat_clicker_upgrades_v2');
    return saved ? JSON.parse(saved) : {};
  });

  const [activeCatIndex, setActiveCatIndex] = useState(() => {
    const saved = localStorage.getItem('cat_clicker_skin_v2');
    return saved ? parseInt(saved) : 0;
  });

  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [level, setLevel] = useState(1);
  const [goldenFish, setGoldenFish] = useState<{ x: number, y: number } | null>(null);
  const [catFact, setCatFact] = useState(CAT_FACTS[0]);

  // Авто-сохранение при каждом изменении
  useEffect(() => {
    localStorage.setItem('cat_clicker_fish_v2', fish.toString());
    localStorage.setItem('cat_clicker_total_v2', totalFish.toString());
    localStorage.setItem('cat_clicker_upgrades_v2', JSON.stringify(ownedUpgrades));
    localStorage.setItem('cat_clicker_skin_v2', activeCatIndex.toString());
  }, [fish, totalFish, ownedUpgrades, activeCatIndex]);

  // Расчет характеристик
  const fishPerClick = 1 + UPGRADES
    .filter(u => u.type === 'click')
    .reduce((acc, u) => acc + (ownedUpgrades[u.id] || 0) * u.value, 0);

  const fishPerSecond = UPGRADES
    .filter(u => u.type === 'auto')
    .reduce((acc, u) => acc + (ownedUpgrades[u.id] || 0) * u.value, 0);

  // Пассивный доход
  useEffect(() => {
    if (fishPerSecond > 0) {
      const interval = setInterval(() => {
        setFish(prev => prev + fishPerSecond / 10);
        setTotalFish(prev => prev + fishPerSecond / 10);
      }, 100);
      return () => clearInterval(interval);
    }
  }, [fishPerSecond]);

  // Логика уровней
  useEffect(() => {
    const nextLevel = Math.floor(Math.sqrt(totalFish / 100)) + 1;
    if (nextLevel > level) {
      setLevel(nextLevel);
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    }
  }, [totalFish, level]);

  // Золотая рыбка (бонус)
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        setGoldenFish({ x: Math.random() * 80 + 10, y: Math.random() * 80 + 10 });
        setTimeout(() => setGoldenFish(null), 5000);
      }
    }, 20000);
    return () => clearInterval(interval);
  }, []);

  // Смена фактов
  useEffect(() => {
    const interval = setInterval(() => {
      setCatFact(CAT_FACTS[Math.floor(Math.random() * CAT_FACTS.length)]);
    }, 12000);
    return () => clearInterval(interval);
  }, []);

  const handleManualClick = (e: React.MouseEvent | React.TouchEvent) => {
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;

    setFish(prev => prev + fishPerClick);
    setTotalFish(prev => prev + fishPerClick);

    // Отправка события клика в Яндекс Метрику (если она инициализирована)
    if ((window as any).ym) {
      (window as any).ym(99999999, 'reachGoal', 'cat_click'); // Вместо 99999999 будет твой ID
    }

    // Всплывающий текст
    const newText: FloatingText = {
      id: Date.now(),
      x: clientX,
      y: clientY,
      value: fishPerClick
    };

    // Случайное "Мяу"
    if (Math.random() > 0.92) {
      const meows = ["МЯУ!", "МУР...", "МРАУ!", "НЯН!", "ЕЩЕ!", "РЫБКИ!"];
      const newMeow: FloatingText = {
        id: Date.now() + 1,
        x: clientX + (Math.random() - 0.5) * 100,
        y: clientY - 60,
        value: 0,
        text: meows[Math.floor(Math.random() * meows.length)]
      };
      setFloatingTexts(prev => [...prev, newText, newMeow]);
    } else {
      setFloatingTexts(prev => [...prev, newText]);
    }

    setTimeout(() => {
      setFloatingTexts(prev => prev.filter(t => t.id !== newText.id));
    }, 1000);
  };

  const buyUpgrade = (upgrade: Upgrade) => {
    const count = ownedUpgrades[upgrade.id] || 0;
    const price = Math.floor(upgrade.basePrice * Math.pow(upgrade.multiplier, count));

    if (fish >= price) {
      setFish(prev => prev - price);
      setOwnedUpgrades(prev => ({
        ...prev,
        [upgrade.id]: (prev[upgrade.id] || 0) + 1
      }));
    }
  };

  const getUpgradePrice = (upgrade: Upgrade) => {
    const count = ownedUpgrades[upgrade.id] || 0;
    return Math.floor(upgrade.basePrice * Math.pow(upgrade.multiplier, count));
  };

  const resetGame = () => {
    if (confirm("Вы уверены, что хотите сбросить прогресс? Ваши котики будут скучать!")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen bg-pink-50 text-slate-800 font-sans selection:bg-pink-200">
      {/* Шапка */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-pink-100 px-6 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-3">
          <motion.div 
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="bg-pink-500 p-2 rounded-xl shadow-lg"
          >
            <Heart className="text-white fill-white" size={24} />
          </motion.div>
          <div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-600 to-purple-600">
              Кото-Мастер
            </h1>
            <div className="flex items-center gap-2">
              <p className="text-xs text-slate-500 font-medium whitespace-nowrap">Уровень {level}</p>
              <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-pink-500" 
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, (totalFish / (Math.pow(level, 2) * 100)) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
        <div className="flex gap-6 items-center">
          <div className="text-right">
            <div className="flex items-center gap-2 justify-end">
              <span className="text-2xl font-black text-pink-600">{Math.floor(fish).toLocaleString()}</span>
              <Sparkles className="text-amber-400" size={20} />
            </div>
            <p className="text-xs text-slate-500 font-semibold">{fishPerSecond.toFixed(1)} рыб/сек</p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Левая панель */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-3xl shadow-xl border border-pink-100">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Award className="text-amber-500" />
              Достижения
            </h2>
            <div className="space-y-4">
              <AchievementItem title="Первые шаги" desc="Соберите 100 рыбок" unlocked={totalFish >= 100} />
              <AchievementItem title="Кошатник" desc="Купите 10 мягких лапок" unlocked={(ownedUpgrades['soft_paws'] || 0) >= 10} />
              <AchievementItem title="Рыбный магнат" desc="Соберите 10,000 рыбок" unlocked={totalFish >= 10000} />
              <AchievementItem title="Особняк!" desc="Купите кошачий особняк" unlocked={(ownedUpgrades['cat_mansion'] || 0) >= 1} />
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-xl border border-pink-100">
            <h2 className="text-lg font-bold mb-2">Выбор облика</h2>
            <p className="text-sm text-slate-500 mb-4">Выберите своего любимца</p>
            <div className="grid grid-cols-4 gap-2">
              {CAT_IMAGES.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveCatIndex(idx)}
                  className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                    activeCatIndex === idx ? 'border-pink-500 scale-95' : 'border-transparent opacity-50'
                  }`}
                >
                  <img src={img} alt="cat" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Центр: Кликалка */}
        <div className="lg:col-span-1 flex flex-col items-center justify-center min-h-[450px] relative">
          <div className="absolute top-0 flex flex-col items-center">
            <div className="bg-white/50 backdrop-blur-sm px-6 py-2 rounded-full border border-pink-200 shadow-sm">
              <span className="text-sm font-bold text-pink-700">+{fishPerClick} за клик</span>
            </div>
          </div>

          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onPointerDown={handleManualClick}
            className="cursor-pointer relative z-10"
          >
            <div className="relative w-64 h-64 md:w-80 md:h-80">
              <div className="absolute inset-0 bg-pink-300 rounded-full blur-3xl opacity-20 animate-pulse"></div>
              <img
                src={CAT_IMAGES[activeCatIndex]}
                alt="Кот"
                className="w-full h-full object-cover rounded-full border-8 border-white shadow-2xl select-none pointer-events-none"
              />
            </div>
          </motion.div>

          {/* Всплывающие цифры */}
          <AnimatePresence>
            {floatingTexts.map(text => (
              <motion.div
                key={text.id}
                initial={{ opacity: 1, y: text.y - 50, x: text.x }}
                animate={{ opacity: 0, y: text.y - 200 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1 }}
                className={`fixed pointer-events-none z-50 font-black drop-shadow-md ${text.text ? 'text-purple-500 text-xl italic' : 'text-pink-500 text-2xl'}`}
              >
                {text.text ? text.text : `+${text.value} 🐟`}
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Золотая рыбка */}
          {goldenFish && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              onClick={() => {
                const bonus = Math.floor(fishPerSecond * 60 + 100);
                setFish(f => f + bonus);
                setTotalFish(t => t + bonus);
                setGoldenFish(null);
                confetti({ particleCount: 150, colors: ['#FFD700', '#FFA500'] });
              }}
              className="absolute z-50 cursor-pointer p-4 bg-gradient-to-br from-yellow-300 to-amber-500 rounded-full shadow-2xl border-4 border-white animate-bounce"
              style={{ top: `${goldenFish.y}%`, left: `${goldenFish.x}%` }}
            >
              <Sparkles className="text-white" size={32} />
              <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-amber-500 text-white text-[10px] font-bold px-2 py-1 rounded-full">БОНУС!</div>
            </motion.div>
          )}
        </div>

        {/* Правая панель: Магазин */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-3xl shadow-xl border border-pink-100 overflow-hidden flex flex-col h-full">
            <div className="p-6 border-b border-slate-100 bg-slate-50/50">
              <h2 className="text-xl font-black flex items-center gap-2 uppercase tracking-tight">
                <ShoppingBag className="text-pink-500" />
                Рыбный рынок
              </h2>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-[600px]">
              {UPGRADES.map(upgrade => {
                const count = ownedUpgrades[upgrade.id] || 0;
                const price = getUpgradePrice(upgrade);
                const canAfford = fish >= price;

                return (
                  <button
                    key={upgrade.id}
                    disabled={!canAfford}
                    onClick={() => buyUpgrade(upgrade)}
                    className={`w-full group p-4 rounded-2xl border transition-all flex items-center gap-4 ${
                      canAfford ? 'bg-white border-pink-100 hover:shadow-lg' : 'bg-slate-50 border-slate-100 opacity-60 grayscale cursor-not-allowed'
                    }`}
                  >
                    <div className={`p-3 rounded-xl ${canAfford ? 'bg-pink-100 text-pink-600' : 'bg-slate-200'}`}>
                      <upgrade.icon size={24} />
                    </div>
                    
                    <div className="flex-1 text-left">
                      <div className="flex justify-between">
                        <h3 className="font-bold text-slate-800 text-sm">{upgrade.name}</h3>
                        <span className="text-[10px] font-bold bg-pink-50 text-pink-600 px-1.5 py-0.5 rounded-md">x{count}</span>
                      </div>
                      <p className="text-[10px] text-slate-500">{upgrade.description}</p>
                      <div className="mt-1 flex items-center gap-1">
                        <span className={`text-sm font-black ${canAfford ? 'text-pink-600' : 'text-slate-400'}`}>
                          {price.toLocaleString()}
                        </span>
                        <span className="text-[10px]">🐟</span>
                      </div>
                    </div>
                    <ChevronRight size={16} className="text-slate-300" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      {/* Футер */}
      <footer className="mt-12 py-12 text-center">
        <div className="max-w-md mx-auto px-6 py-4 bg-white/50 rounded-2xl border border-pink-100 mb-6">
          <p className="text-[10px] font-bold text-pink-400 uppercase tracking-widest mb-1">Знаете ли вы?</p>
          <p className="text-sm text-slate-600 italic">"{catFact}"</p>
        </div>
        <p className="text-slate-400 text-sm mb-4">Сделано с ❤️ для любителей котиков</p>
        <button 
          onClick={resetGame}
          className="text-[10px] text-slate-300 hover:text-red-400 transition-colors uppercase tracking-widest font-bold"
        >
          Сбросить весь прогресс
        </button>
      </footer>
    </div>
  );
}

function AchievementItem({ title, desc, unlocked }: { title: string, desc: string, unlocked: boolean }) {
  return (
    <div className={`flex items-center gap-3 transition-opacity ${unlocked ? 'opacity-100' : 'opacity-30'}`}>
      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${unlocked ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-400'}`}>
        <Trophy size={18} />
      </div>
      <div>
        <p className="text-xs font-bold leading-tight">{title}</p>
        <p className="text-[10px] text-slate-500">{desc}</p>
      </div>
    </div>
  );
}
