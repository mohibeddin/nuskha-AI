import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import type { AyahData } from '../data/quran-data';
import { PageLoader } from '../components/PageLoader';
import type { Favorite, FavoriteType, Favoriteable } from '../types';

type GameState = 'playing' | 'checking' | 'results';
type ReviewMode = 'all' | 'mistakes';
type AyahResult = { 
    ayahId: number; 
    ayahNumber: number; 
    suraName: string; 
    isCorrect: boolean;
    fullAyahText: string;
    hiddenWords: Map<number, string>;
    wordBank: DraggableWordData[];
};
type DraggableWordData = { word: string; key: string };
type DroppedWordData = { word: string; fromBank: boolean; fromIndex?: number; key: string };

const getDistributedHiddenIndices = (wordCount: number, hideCount: number): Set<number> => {
    if (hideCount >= wordCount) return new Set(Array.from({ length: wordCount }, (_, i) => i));
    if (hideCount <= 0) return new Set();

    const hiddenIndices = new Set<number>();
    const segmentLength = Math.floor(wordCount / hideCount);
    let remainder = wordCount % hideCount;
    let currentStart = 0;

    for (let i = 0; i < hideCount; i++) {
        let currentSegmentLength = segmentLength + (remainder > 0 ? 1 : 0);
        if (currentStart + currentSegmentLength > wordCount) currentSegmentLength = wordCount - currentStart;
        if (currentSegmentLength <= 0) continue;
        const randomIndexWithinSegment = Math.floor(Math.random() * currentSegmentLength);
        const finalIndex = currentStart + randomIndexWithinSegment;
        hiddenIndices.add(finalIndex);
        currentStart += currentSegmentLength;
        if (remainder > 0) remainder--;
    }

    while (hiddenIndices.size < hideCount) {
        const randomIndex = Math.floor(Math.random() * wordCount);
        if (!hiddenIndices.has(randomIndex)) hiddenIndices.add(randomIndex);
    }
    return hiddenIndices;
};


const DraggableWord: React.FC<{ wordData: DraggableWordData; onDragStart: (e: React.DragEvent) => void; onDragEnd: () => void; onClick: () => void; isDragging: boolean, isFlashed: boolean, fontSize: number }> = ({ wordData, onDragStart, onDragEnd, onClick, isDragging, isFlashed, fontSize }) => (
  <button
    onClick={onClick}
    onDragStart={onDragStart}
    onDragEnd={onDragEnd}
    draggable="true"
    className={`px-4 py-2 font-uthmani rounded-lg shadow-md transition-all duration-200 bg-white dark:bg-zinc-600 hover:bg-blue-50 dark:hover:bg-zinc-500 cursor-pointer active:scale-95 ${isDragging ? 'dragging' : ''} ${isFlashed ? 'ring-2 ring-purple-500 animate-pulse' : ''}`}
    style={{ fontSize: `${fontSize}px` }}
  >
    {wordData.word}
  </button>
);

const DropZone: React.FC<{
  onClick: (index: number) => void;
  word: string | null;
  hintWord: string | null;
  isCorrect: boolean | null;
  isSelected: boolean;
  index: number;
  onDragStart: (e: React.DragEvent, index: number, word: string) => void;
  onDragEnd: () => void;
  onDragOver: (e: React.DragEvent) => void;
  onDragEnter: (e: React.DragEvent, index: number) => void;
  onDragLeave: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, index: number) => void;
  isDraggingOver: boolean;
  correctWord: string | null;
  isAnswerRevealed: boolean;
}> = ({ onClick, word, hintWord, isCorrect, isSelected, index, onDragStart, onDragEnd, onDragOver, onDragEnter, onDragLeave, onDrop, isDraggingOver, correctWord, isAnswerRevealed }) => {
  const displayWord = isAnswerRevealed ? correctWord : (hintWord || word);
  const baseClasses = "inline-flex items-center justify-center font-uthmani border-2 border-dashed rounded-lg transition-all duration-200 mx-1 align-middle min-h-[2.2em] min-w-[3.5em] px-2";
  let colorClasses = 'border-zinc-300 dark:border-zinc-600';
  let animationClass = '';

  if (isDraggingOver) colorClasses = 'drag-over';
  else if (isAnswerRevealed || hintWord) colorClasses = 'border-purple-500 bg-purple-500/10 text-purple-700 dark:text-purple-300';
  else if (isSelected) colorClasses = 'border-blue-500 bg-blue-500/10 ring-2 ring-blue-500';
  else if (isCorrect === true) { colorClasses = 'border-green-500 bg-green-500/10 text-green-700 dark:text-green-300'; animationClass = 'animate-pop'; }
  else if (isCorrect === false) { colorClasses = 'border-red-500 bg-red-500/10 text-red-700 dark:text-red-400'; animationClass = 'animate-shake'; }

  return (
    <div
      onClick={() => onClick(index)}
      onDragStart={(e) => displayWord && onDragStart(e, index, displayWord)}
      onDragEnd={onDragEnd}
      onDragOver={onDragOver}
      onDragEnter={(e) => onDragEnter(e, index)}
      onDragLeave={onDragLeave}
      onDrop={(e) => onDrop(e, index)}
      draggable={!!displayWord}
      className={`${baseClasses} ${colorClasses} ${animationClass} ${displayWord ? 'cursor-grab' : 'cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800'}`}
    >
      {displayWord ?? '---'}
    </div>
  );
};


const NavButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ children, ...props }) => (
    <button className="w-9 h-9 flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed" {...props}>{children}</button>
);

const FontButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ children, ...props }) => (
    <button className="w-9 h-9 flex items-center justify-center font-bold rounded-full bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-300 dark:hover:bg-zinc-600 transition-colors" {...props}><i className={`fas ${children === '+' ? 'fa-plus' : 'fa-minus'} text-xs`}></i></button>
);

export const ReviewModal: React.FC<{
  isOpen: boolean; onClose: () => void; pageAyahs: AyahData[]; isLoading: boolean; error: boolean; currentPage: number; totalPages: number; onNextPage: () => void; onPrevPage: () => void; onReturnToFeatures: () => void; isFavorited: (type: FavoriteType, page: number, feature: Favoriteable, ayahId?: number) => Favorite | undefined; onToggleFavorite: (type: FavoriteType, page: number, feature: Favoriteable, ayahId?: number) => void; isEmbedded?: boolean; onReviewComplete: (results: AyahResult[]) => void; onReviewRestart: () => void; puzzleFontSize?: number; wordBankFontSize?: number; initialResults?: AyahResult[]; onSharePage: () => void;
}> = ({ isOpen, onClose, pageAyahs, isLoading, error, currentPage, totalPages, onNextPage, onPrevPage, onReturnToFeatures, isFavorited, onToggleFavorite, isEmbedded = false, onReviewComplete, onReviewRestart, puzzleFontSize: puzzleFontSizeProp, wordBankFontSize: wordBankFontSizeProp, initialResults, onSharePage }) => {

  const game = useRef({
    ayahsToReview: [] as AyahData[],
    currentAyahIndex: 0,
    results: [] as AyahResult[],
    hiddenWords: new Map<number, string>(),
    availableWords: [] as DraggableWordData[],
    droppedWords: new Map<number, DroppedWordData>(),
    answerShown: false,
    selectedSlot: null as number | null,
    isShowingAnswer: false,
    hintedIndex: null as number | null,
    flashedWordKey: null as string | null,
  });
  
  const [gameState, setGameState] = useState<GameState>('playing');
  const [isSequentialMode, setIsSequentialMode] = useState(true);
  const [isShuffled, setIsShuffled] = useState(false);
  const [, forceUpdate] = useState(0);

  const [internalPuzzleFontSize, setInternalPuzzleFontSize] = useState<number>(() => parseInt(localStorage.getItem('review_puzzle_font_size') || '18', 10));
  const puzzleFontSize = isEmbedded ? (puzzleFontSizeProp || 24) : internalPuzzleFontSize;
  const wordBankFontSize = isEmbedded ? (wordBankFontSizeProp || 16) : (internalPuzzleFontSize - 4);

  const lastHintedSlot = useRef<number | null>(null);
  const [draggedWordKey, setDraggedWordKey] = useState<string | null>(null);
  const [draggedOverIndex, setDraggedOverIndex] = useState<number | null>(null);
  const initializedPageRef = useRef<number | null>(null);

  const onReviewCompleteRef = useRef(onReviewComplete);
  useEffect(() => { onReviewCompleteRef.current = onReviewComplete; }, [onReviewComplete]);

  const onReviewRestartRef = useRef(onReviewRestart);
  useEffect(() => { onReviewRestartRef.current = onReviewRestart; }, [onReviewRestart]);
  
  const setupAyah = useCallback((index: number) => {
    const { ayahsToReview } = game.current;
    if (!ayahsToReview || ayahsToReview.length <= index) return;
    const ayah = ayahsToReview[index];
    const words = ayah.text.split(' ').filter(Boolean);
    
    let wordsToHideCount;
    if (words.length <= 3) wordsToHideCount = Math.max(1, words.length -1);
    else wordsToHideCount = Math.min(words.length > 1 ? words.length - 1 : 1, Math.max(1, Math.ceil(words.length / 3)));
    
    const hiddenIndicesSet = getDistributedHiddenIndices(words.length, wordsToHideCount);
    const sortedHiddenIndices = [...hiddenIndicesSet].sort((a, b) => a - b);
    
    const newHiddenWords = new Map<number, string>();
    const newAvailableWords: DraggableWordData[] = [];
    const wordCounts = new Map<string, number>();
    sortedHiddenIndices.forEach(i => {
        const word = words[i];
        const count = wordCounts.get(word) || 0;
        newHiddenWords.set(i, word);
        newAvailableWords.push({ word: word, key: `${word}_${count}` });
        wordCounts.set(word, count + 1);
    });
    
    game.current.hiddenWords = newHiddenWords;
    game.current.availableWords = newAvailableWords.sort(() => 0.5 - Math.random());
    game.current.droppedWords = new Map();
    game.current.selectedSlot = null;
    game.current.answerShown = false;
    game.current.isShowingAnswer = false;
    lastHintedSlot.current = null;
    setGameState('playing');
    forceUpdate(c => c + 1);
  }, []);
  
  const startNewReview = useCallback((mode: ReviewMode, ayahs: AyahData[], shuffle: boolean) => {
    let ayahsForNewRound = ayahs;
    if (mode === 'mistakes') {
      const incorrectAyahIds = new Set(game.current.results.filter(r => !r.isCorrect).map(r => r.ayahId));
      ayahsForNewRound = ayahs.filter(ayah => incorrectAyahIds.has(ayah.id));
    }

    if (ayahsForNewRound.length > 0) {
        game.current.ayahsToReview = shuffle ? [...ayahsForNewRound].sort(() => 0.5 - Math.random()) : [...ayahsForNewRound];
        game.current.currentAyahIndex = 0;
        game.current.results = [];
        setupAyah(0);
    } else {
        setGameState('results');
        if (onReviewCompleteRef.current) onReviewCompleteRef.current(game.current.results);
    }
  }, [setupAyah]);
  
  useEffect(() => {
    if ((isOpen || isEmbedded) && initialResults && initialResults.length > 0 && initializedPageRef.current !== currentPage) {
      game.current.results = initialResults;
      setGameState('results');
      initializedPageRef.current = currentPage;
    } else if (gameState === 'results') {
      return;
    } else if ((isOpen || isEmbedded) && pageAyahs.length > 0 && initializedPageRef.current !== currentPage) {
        initializedPageRef.current = currentPage;
        setIsShuffled(false);
        setIsSequentialMode(true);
        startNewReview('all', pageAyahs, false);
    }
  }, [currentPage, pageAyahs, isOpen, isEmbedded, startNewReview, gameState, initialResults]);
  
   useEffect(() => { if (!isEmbedded) localStorage.setItem('review_puzzle_font_size', String(internalPuzzleFontSize)); }, [internalPuzzleFontSize, isEmbedded]);

  useEffect(() => {
    if (game.current.hintedIndex !== null) {
      const timer = setTimeout(() => { game.current.hintedIndex = null; forceUpdate(c => c + 1); }, 1500);
      return () => clearTimeout(timer);
    }
  }, [game.current.hintedIndex]);
  
  const handleNext = () => {
    if (game.current.currentAyahIndex < game.current.ayahsToReview.length - 1) {
      game.current.currentAyahIndex++;
      setupAyah(game.current.currentAyahIndex);
    } else {
      setGameState('results');
      if (onReviewCompleteRef.current) {
          onReviewCompleteRef.current(game.current.results);
      }
    }
  };
  
  const handleCheckAnswer = () => {
    setGameState('checking');
    let isCorrect = !game.current.answerShown;
    if (isCorrect) {
        if (game.current.droppedWords.size !== game.current.hiddenWords.size) { isCorrect = false; }
        else { for (const [index, word] of game.current.hiddenWords.entries()) if (game.current.droppedWords.get(index)?.word !== word) { isCorrect = false; break; } }
    }
    const currentAyah = game.current.ayahsToReview[game.current.currentAyahIndex];
    game.current.results.push({
        ayahId: currentAyah.id, ayahNumber: currentAyah.ayah_number, suraName: currentAyah.sura_name_ar || '',
        isCorrect, fullAyahText: currentAyah.text, hiddenWords: new Map(game.current.hiddenWords),
        wordBank: [...game.current.availableWords, ...Array.from(game.current.droppedWords.values()).map(dw => ({word: dw.word, key: dw.key}))],
    });

    forceUpdate(c => c + 1);
    if (isSequentialMode && isCorrect) setTimeout(handleNext, 1200);
  };
  
  const placeWord = (wordData: DraggableWordData) => {
    const slotToFill = game.current.selectedSlot !== null && !game.current.droppedWords.has(game.current.selectedSlot) 
        ? game.current.selectedSlot : [...game.current.hiddenWords.keys()].find(index => !game.current.droppedWords.has(index));
        
    if (slotToFill !== undefined) {
        game.current.droppedWords.set(slotToFill, { word: wordData.word, key: wordData.key, fromBank: true });
        game.current.availableWords = game.current.availableWords.filter(w => w.key !== wordData.key);
        game.current.selectedSlot = null;
        if (game.current.droppedWords.size === game.current.hiddenWords.size && isSequentialMode) setTimeout(handleCheckAnswer, 100);
        else forceUpdate(c => c + 1);
    }
  };

  const handleDropZoneClick = (index: number) => {
    if (game.current.droppedWords.has(index)) {
        const wordDataToReturn = game.current.droppedWords.get(index);
        game.current.droppedWords.delete(index);
        if (wordDataToReturn) game.current.availableWords = [...game.current.availableWords, { word: wordDataToReturn.word, key: wordDataToReturn.key }].sort(() => 0.5 - Math.random());
        if (game.current.selectedSlot === index) game.current.selectedSlot = null;
    } else game.current.selectedSlot = game.current.selectedSlot === index ? null : index;
    forceUpdate(c => c + 1);
  };
  
  const handleShowAnswer = () => {
    game.current.answerShown = true;
    game.current.isShowingAnswer = true;
    forceUpdate(c => c + 1);
    setTimeout(() => { game.current.isShowingAnswer = false; forceUpdate(c => c + 1); }, 3000);
  };
  
  const handleHint = () => {
    if (gameState !== 'playing') return;
    const hiddenIndices = [...game.current.hiddenWords.keys()];
    if (hiddenIndices.length === 0) return;

    let indexToHint: number | undefined;
    if (game.current.selectedSlot !== null && game.current.hiddenWords.has(game.current.selectedSlot) && !game.current.droppedWords.has(game.current.selectedSlot)) indexToHint = game.current.selectedSlot;
    else {
      const sortedEmptyOrIncorrectIndices = hiddenIndices.filter(idx => game.current.droppedWords.get(idx)?.word !== game.current.hiddenWords.get(idx)).sort((a, b) => a - b);
      if (sortedEmptyOrIncorrectIndices.length === 0) return;
      const lastHintIndexInArray = lastHintedSlot.current !== null ? sortedEmptyOrIncorrectIndices.indexOf(lastHintedSlot.current) : -1;
      const nextIndexInArray = (lastHintIndexInArray + 1) % sortedEmptyOrIncorrectIndices.length;
      indexToHint = sortedEmptyOrIncorrectIndices[nextIndexInArray];
    }

    if (indexToHint !== undefined) {
      game.current.hintedIndex = indexToHint;
      lastHintedSlot.current = indexToHint;
      game.current.selectedSlot = indexToHint;
      const correctWord = game.current.hiddenWords.get(indexToHint);
      const wordInBank = game.current.availableWords.find(w => w.word === correctWord);
      if (wordInBank) { game.current.flashedWordKey = wordInBank.key; setTimeout(() => { game.current.flashedWordKey = null; forceUpdate(c => c + 1); }, 1500); }
      forceUpdate(c => c + 1);
    }
  };

  const handleRestart = (mode: ReviewMode) => {
    if (mode === 'all') {
      onReviewRestartRef.current?.();
      initializedPageRef.current = null;
    }
    setIsShuffled(false);
    setIsSequentialMode(true);
    startNewReview(mode, pageAyahs, false);
  };
  
  const handleDragStart = (e: React.DragEvent, data: DroppedWordData) => { e.dataTransfer.setData('application/json', JSON.stringify(data)); setDraggedWordKey(data.key); };
  const handleDragEnd = () => { setDraggedWordKey(null); setDraggedOverIndex(null); };
  const handleDragOver = (e: React.DragEvent) => e.preventDefault();
  const handleDragEnter = (e: React.DragEvent, index: number) => { e.preventDefault(); setDraggedOverIndex(index); };
  const handleDragLeave = (e: React.DragEvent) => { e.preventDefault(); setDraggedOverIndex(null); };

  const handleDrop = (e: React.DragEvent, toIndex: number | null) => {
    e.preventDefault();
    setDraggedOverIndex(null);
    const data: DroppedWordData = JSON.parse(e.dataTransfer.getData('application/json'));
    
    let newDropped = new Map(game.current.droppedWords);
    let newAvailable = [...game.current.availableWords];
    const movedWordData: DroppedWordData = { word: data.word, key: data.key, fromBank: false, fromIndex: toIndex !== null ? toIndex : undefined };
    
    if (data.fromBank) newAvailable = newAvailable.filter(w => w.key !== data.key);
    else if (data.fromIndex !== undefined) newDropped.delete(data.fromIndex);
    
    const targetWordData = toIndex !== null ? newDropped.get(toIndex) : null;

    if (toIndex !== null) newDropped.set(toIndex, movedWordData);
    else newAvailable.push({ word: movedWordData.word, key: movedWordData.key });

    if (targetWordData) {
        if (data.fromIndex !== undefined) newDropped.set(data.fromIndex, targetWordData);
        else newAvailable.push({ word: targetWordData.word, key: targetWordData.key });
    }
    
    game.current.droppedWords = newDropped;
    game.current.availableWords = newAvailable.sort(() => 0.5 - Math.random());
    forceUpdate(c => c + 1);
    if (newDropped.size === game.current.hiddenWords.size && isSequentialMode) setTimeout(handleCheckAnswer, 100);
  };

  const isCurrentlyFavorited = isFavorited('page_feature', currentPage, 'review');

  if (!isOpen && !isEmbedded) return null;

  const renderAyahPuzzle = () => {
    const { ayahsToReview, currentAyahIndex, hiddenWords, droppedWords, hintedIndex, selectedSlot, isShowingAnswer } = game.current;
    if (ayahsToReview.length === 0 || !ayahsToReview[currentAyahIndex]) return null;
    const ayah = ayahsToReview[currentAyahIndex];
    const words = ayah.text.split(' ').filter(Boolean);
    return (
      <div className="bg-zinc-50 dark:bg-zinc-800/50 p-4 sm:p-6 rounded-lg">
        <p className="font-uthmani text-center leading-relaxed flex flex-wrap items-center justify-center" style={{ fontSize: `${puzzleFontSize}px` }}>
          {words.map((word, index) => hiddenWords.has(index)
            ? <DropZone 
                key={index} onClick={handleDropZoneClick} word={droppedWords.get(index)?.word || null}
                hintWord={hintedIndex === index ? hiddenWords.get(index) || null : null}
                isCorrect={gameState === 'checking' ? droppedWords.get(index)?.word === hiddenWords.get(index) : null} 
                isSelected={selectedSlot === index} index={index}
                onDragStart={(e, fromIndex, droppedWord) => { const droppedData = droppedWords.get(fromIndex); handleDragStart(e, { word: droppedWord, fromBank: false, fromIndex, key: droppedData?.key || `${droppedWord}_${fromIndex}`})}}
                onDragEnd={handleDragEnd} onDragOver={handleDragOver} onDragEnter={handleDragEnter} onDragLeave={handleDragLeave} onDrop={handleDrop}
                isDraggingOver={draggedOverIndex === index} correctWord={hiddenWords.get(index) || null} isAnswerRevealed={isShowingAnswer} />
            : <span key={index} className="mx-1.5">{word}</span>
          )}
        </p>
      </div>
    );
  };
  
  const renderGameScreen = () => {
    if (isLoading) return <div className="flex-grow flex flex-col items-center justify-center h-full"><PageLoader /><p className="mt-4 font-cairo">جاري تحميل البيانات</p></div>;
    if (error) return <div className="text-center text-red-500 flex-grow flex items-center justify-center">فشل تحميل بيانات الصفحة.</div>;
    if (pageAyahs.length === 0) return <div className="text-center text-zinc-500 flex-grow flex items-center justify-center">لا توجد آيات في هذه الصفحة للمراجعة.</div>;
    if (game.current.ayahsToReview.length === 0) return <div className="flex-grow flex items-center justify-center"><PageLoader /></div>;

    const { ayahsToReview, currentAyahIndex, results, droppedWords, hiddenWords, availableWords, flashedWordKey } = game.current;
    const currentAyah = ayahsToReview[currentAyahIndex];
    
    const checkingActions = () => {
        const lastResult = results.length > 0 ? results[results.length - 1] : null;
        if (isSequentialMode && lastResult && lastResult.isCorrect) return <div className="flex items-center gap-2 text-green-600 dark:text-green-400 font-cairo animate-pulse"><i className="fas fa-check-circle"></i><span>أحسنت! جارٍ الانتقال...</span></div>;
        return <button onClick={handleNext} className="px-5 py-2 sm:px-6 sm:py-3 text-sm sm:text-base text-white rounded-lg font-cairo shadow-lg flex items-center gap-2 bg-green-600 hover:bg-green-700"><span>{currentAyahIndex < ayahsToReview.length - 1 ? 'الآية التالية' : 'عرض النتيجة'}</span><i className="fas fa-arrow-left"></i></button>;
    }
    const allSlotsFilled = droppedWords.size === hiddenWords.size;

    return (
        <div className="flex-grow flex flex-col min-h-0">
            {/* Top section (not scrollable) */}
            <div className="flex-shrink-0">
                <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2">
                        <button onClick={handleHint} title="تلميح" disabled={gameState === 'checking'} className="w-10 h-10 flex items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 disabled:opacity-50"><i className="fas fa-lightbulb text-yellow-500"></i></button>
                        <button onClick={handleShowAnswer} title="إظهار الإجابة" disabled={gameState === 'checking'} className="w-10 h-10 flex items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 disabled:opacity-50"><i className="fas fa-eye text-cyan-500"></i></button>
                        <button onClick={() => setIsSequentialMode(prev => !prev)} title={isSequentialMode ? "إيقاف التسلسل" : "تفعيل التسلسل"} className={`w-10 h-10 flex items-center justify-center rounded-full transition-colors ${isSequentialMode ? 'bg-blue-100 dark:bg-blue-900/50' : 'bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700'}`}><i className={`fas fa-forward ${isSequentialMode ? 'text-blue-500' : 'text-zinc-500'}`}></i></button>
                        <button onClick={() => { const nextShuffle = !isShuffled; setIsShuffled(nextShuffle); startNewReview('all', pageAyahs, nextShuffle); }} title={isShuffled ? "إلغاء الخلط" : "خلط الآيات"} className={`w-10 h-10 flex items-center justify-center rounded-full transition-colors ${isShuffled ? 'bg-blue-100 dark:bg-blue-900/50' : 'bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700'}`}><i className={`fas fa-random ${isShuffled ? 'text-blue-500' : 'text-zinc-500'}`}></i></button>
                    </div>
                     <p className="font-cairo text-sm text-zinc-500 dark:text-zinc-400">الآية {currentAyahIndex + 1} من {ayahsToReview.length}</p>
                </div>
                <p className="font-cairo text-center text-blue-600 dark:text-blue-400 mb-4">سورة {currentAyah.sura_name_ar} - الآية {currentAyah.ayah_number}</p>
            </div>
            {/* Scrollable middle section */}
            <div className="flex-grow min-h-0 overflow-y-auto custom-scrollbar -mx-5 px-5 py-2">
                {renderAyahPuzzle()}
                <div className="mt-6">
                    <h4 className="font-cairo text-center text-sm text-zinc-500 dark:text-zinc-400 mb-3">اسحب الكلمة أو انقر عليها لوضعها في الفراغ.</h4>
                    <div onDrop={(e) => handleDrop(e, null)} onDragOver={handleDragOver} onDragEnter={(e) => { e.preventDefault(); setDraggedOverIndex(null); }} className={`flex flex-wrap items-center justify-center gap-x-2 gap-y-2 p-4 bg-zinc-100 dark:bg-zinc-800 rounded-lg min-h-[80px] transition-all ${draggedOverIndex === null ? 'drag-over' : ''}`}>
                        {availableWords.map((wordData, index) => (<React.Fragment key={wordData.key}><DraggableWord wordData={wordData} onClick={() => placeWord(wordData)} onDragStart={(e) => handleDragStart(e, { ...wordData, fromBank: true })} onDragEnd={handleDragEnd} fontSize={wordBankFontSize} isDragging={draggedWordKey === wordData.key} isFlashed={flashedWordKey === wordData.key} />{index < availableWords.length - 1 && <div className="font-uthmani text-zinc-400 dark:text-zinc-500 select-none self-center" style={{fontSize: `${wordBankFontSize}px`}}>_</div>}</React.Fragment>))}
                    </div>
                </div>
            </div>
             {/* Bottom button (not scrollable) */}
             <div className="pt-4 mt-auto border-t border-zinc-200 dark:border-zinc-700/50 flex justify-center items-center flex-shrink-0 min-h-[60px]">
                {gameState === 'checking' && checkingActions()}
                {gameState === 'playing' && allSlotsFilled && !isSequentialMode && (<button onClick={handleCheckAnswer} className="px-6 py-3 text-lg bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-cairo animate-pulse">عرض النتيجة</button>)}
            </div>
        </div>
    );
  };
  
  const renderResultsScreen = () => {
    const { results } = game.current;
    const correctCount = results.filter(r => r.isCorrect).length;
    const totalCount = results.length;
    const accuracy = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
    const incorrectResults = results.filter(r => !r.isCorrect);
    return (
        <div className="text-center flex-grow flex flex-col justify-center items-center p-4">
            <h3 className="font-cairo text-3xl font-bold mb-4 text-zinc-800 dark:text-zinc-100">النتيجة النهائية</h3>
            <div className="w-full max-w-sm bg-zinc-50 dark:bg-zinc-800/50 p-6 rounded-xl border border-zinc-200 dark:border-zinc-700 space-y-3">
                <div className="flex justify-between items-baseline"><span className="font-cairo font-semibold">نسبة الدقة</span><span className={`font-mono text-2xl font-bold ${accuracy > 80 ? 'text-green-500' : 'text-amber-500'}`}>{accuracy}%</span></div>
                 <div className="flex justify-between items-baseline"><span className="font-cairo font-semibold">الإجابات الصحيحة</span><span className="font-mono text-xl font-bold text-green-500">{correctCount}</span></div>
                 <div className="flex justify-between items-baseline"><span className="font-cairo font-semibold">الإجابات الخاطئة</span><span className="font-mono text-xl font-bold text-red-500">{totalCount - correctCount}</span></div>
            </div>
            {incorrectResults.length > 0 && (
                <div className="w-full max-w-sm mt-4"><h4 className="font-cairo text-lg font-bold mb-2">الآيات التي تحتاج لمراجعة</h4>
                    <div className="max-h-32 overflow-y-auto custom-scrollbar space-y-2 p-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg">
                        {incorrectResults.map((res, i) => (<div key={i} className="text-sm font-rubik text-zinc-700 dark:text-zinc-300">سورة {res.suraName} - الآية {res.ayahNumber}</div>))}
                    </div>
                </div>
            )}
            <div className="flex flex-wrap justify-center gap-3 mt-6">
                <button onClick={() => handleRestart('all')} className="px-5 py-2 sm:px-6 sm:py-3 text-sm sm:text-base bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-cairo">إعادة الاختبار</button>
                {incorrectResults.length > 0 && <button onClick={() => handleRestart('mistakes')} className="px-5 py-2 sm:px-6 sm:py-3 text-sm sm:text-base bg-amber-500 text-white rounded-lg hover:bg-amber-600 font-cairo">مراجعة الأخطاء</button>}
            </div>
        </div>
    );
  };
    
  const mainUI = (
      <div className="w-full flex flex-col flex-1 min-h-0 bg-zinc-50 dark:bg-zinc-900/50">
          {!isEmbedded && (
            <header className="flex items-center justify-between p-3 border-b border-zinc-300 dark:border-zinc-700">
              <h3 className="font-cairo text-base sm:text-lg text-zinc-900 dark:text-zinc-100 truncate">مراجعة الحفظ - الصفحة {currentPage}</h3>
              <div className="flex items-center gap-1 sm:gap-2">
                  <button onClick={onSharePage} className="w-9 h-9 flex items-center justify-center rounded-full text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors" aria-label="مشاركة" title="مشاركة"><i className="fas fa-share-alt text-lg"></i></button>
                  <button onClick={() => onToggleFavorite('page_feature', currentPage, 'review')} className={`w-9 h-9 flex items-center justify-center rounded-full hover:bg-yellow-400/20 transition-colors ${isCurrentlyFavorited ? 'text-yellow-400' : 'text-zinc-400 hover:text-yellow-400'}`} aria-label="إضافة للمفضلة" title="إضافة للمفضلة"><i className={`${isCurrentlyFavorited ? 'fas' : 'far'} fa-star text-lg`}></i></button>
                  <button onClick={onClose} className="w-9 h-9 flex items-center justify-center rounded-full text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 hover:text-red-500 dark:hover:text-red-400 transition-colors" aria-label="إغلاق"><i className="fas fa-times fa-lg"></i></button>
              </div>
            </header>
          )}
          <div className="flex-1 min-h-0 p-5 flex flex-col">
            {gameState === 'results' ? renderResultsScreen() : renderGameScreen()}
          </div>
          {!isEmbedded && (
            <footer className="p-2 border-t border-zinc-300 dark:border-zinc-700 flex-shrink-0 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm flex items-center justify-center gap-3 sm:gap-4">
                <FontButton onClick={() => setInternalPuzzleFontSize(p => Math.max(16, p - 2))} title="تصغير الخط">-</FontButton>
                <NavButton onClick={onPrevPage} disabled={currentPage <= 1 || gameState !== 'playing'} title="الصفحة السابقة"><i className="fas fa-chevron-right text-base"></i></NavButton>
                <NavButton onClick={onReturnToFeatures} title="العودة للخدمات"><i className="fas fa-th-large text-lg"></i></NavButton>
                <NavButton onClick={onNextPage} disabled={currentPage >= totalPages || gameState !== 'playing'} title="الصفحة التالية"><i className="fas fa-chevron-left text-base"></i></NavButton>
                <FontButton onClick={() => setInternalPuzzleFontSize(p => Math.min(48, p + 2))} title="تكبير الخط">+</FontButton>
            </footer>
          )}
      </div>
  );
  
  if (isEmbedded) return mainUI;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-4xl h-[90svh] max-h-[90svh] sm:max-h-[90vh] sm:h-auto flex flex-col min-h-0 border border-zinc-300 dark:border-zinc-700 overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
          {mainUI}
      </div>
    </div>
  );
};