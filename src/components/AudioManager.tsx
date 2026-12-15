import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  Square,
  Upload,
  Play,
  Save,
  Trash2,
  CheckCircle2,
  Clock,
  RefreshCw,
} from 'lucide-react';
import {
  ALL_AUDIO_CATALOG_ITEMS,
  AudioCatalogItem,
  INSTRUCTION_AUDIO_ITEMS,
  LESSON_AUDIO_ITEMS,
  LETTER_AUDIO_ITEMS,
  QUESTION_AUDIO_ITEMS,
  WORD_AUDIO_ITEMS,
} from '../data/audioCatalog';
import { LearningMode, UserProfile } from '../types/qaidah';
import {
  CloudAudioRecord,
  CustomPageAudioRule,
  deleteAudioFromCloudOrLocal,
  fetchCloudAudioRegistry,
  getCustomPageAudioRules,
  getModeAudioKey,
  getUploadedAudioUrl,
  saveCustomPageAudioRules,
  TargetAudioScreen,
  uploadAudioToCloudOrLocal,
} from '../services/audioService';

interface AudioManagerProps {
  user: UserProfile;
}

export const AudioManager: React.FC<AudioManagerProps> = ({ user }) => {
  const [audioMode, setAudioMode] = useState<LearningMode>('kids');
  const [section, setSection] = useState<'all' | 'letter' | 'lesson' | 'word' | 'instruction' | 'question' | 'custom'>('letter');
  const [modeGroup, setModeGroup] = useState<'all' | 'learn' | 'play' | 'app'>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | number>('all');
  const [healthFilter, setHealthFilter] = useState<'all' | 'uploaded' | 'missing'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [customRules, setCustomRules] = useState<CustomPageAudioRule[]>(() => getCustomPageAudioRules());
  const [newRuleTitle, setNewRuleTitle] = useState('');
  const [newRuleText, setNewRuleText] = useState('');
  const [newRuleScreen, setNewRuleScreen] = useState<TargetAudioScreen>('welcome');
  const [cloudItems, setCloudItems] = useState<Record<string, CloudAudioRecord>>({});
  const [localPresence, setLocalPresence] = useState<Record<string, boolean>>({});
  const [cloudConfigured, setCloudConfigured] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const refreshRegistry = async () => {
    const res = await fetchCloudAudioRegistry();
    setCloudConfigured(res.configured);
    setCloudItems(res.items);

    const localMap: Record<string, boolean> = {};
    for (const item of [
      ...LETTER_AUDIO_ITEMS,
      ...LESSON_AUDIO_ITEMS,
      ...WORD_AUDIO_ITEMS,
      ...INSTRUCTION_AUDIO_ITEMS,
      ...QUESTION_AUDIO_ITEMS,
    ]) {
      for (const m of ['kids', 'standard', 'advanced'] as const) {
        const mk = getModeAudioKey(item.itemKey, m);
        const url = await getUploadedAudioUrl(mk);
        if (url) localMap[mk] = true;
      }
    }
    setLocalPresence(localMap);
  };

  useEffect(() => {
    refreshRegistry();
  }, []);

  const customCatalogItems: AudioCatalogItem[] = customRules.map((r) => ({
    itemKey: r.itemKey,
    category: 'instruction',
    levelNumber: 0,
    arabicText: '📢',
    title: `${r.title} (${r.spokenText})`,
    subtitle: `Page: ${r.targetScreen}`,
  }));

  const isItemReady = (key: string) => {
    const mk = getModeAudioKey(key, audioMode);
    return Boolean(cloudItems[mk]) || Boolean(localPresence[mk]);
  };
  const allCatalogWithCustom = [...ALL_AUDIO_CATALOG_ITEMS, ...customCatalogItems];

  const getModeOfItem = (it: AudioCatalogItem): 'learn' | 'play' | 'app' => {
    const k = it.itemKey.toLowerCase();
    if (it.category === 'letter' || it.category === 'lesson' || it.category === 'word') return 'learn';
    if (it.category === 'question' || k.startsWith('inst_harf') || k.startsWith('inst_audio') || k.startsWith('inst_missing') || k.startsWith('inst_final')) {
      return 'play';
    }
    return 'app';
  };

  // When filtering by Missing/Uploaded, Level, or Mode Group, search across all relevant items so Missing never looks empty!
  const useGlobalScope =
    section === 'all' || healthFilter !== 'all' || modeGroup !== 'all' || levelFilter !== 'all';

  const baseItems = useGlobalScope
    ? allCatalogWithCustom
    : section === 'letter'
    ? LETTER_AUDIO_ITEMS
    : section === 'lesson'
    ? LESSON_AUDIO_ITEMS
    : section === 'word'
    ? WORD_AUDIO_ITEMS
    : section === 'instruction'
    ? INSTRUCTION_AUDIO_ITEMS
    : section === 'question'
    ? QUESTION_AUDIO_ITEMS
    : customCatalogItems;

  const modeFiltered =
    modeGroup === 'all' ? baseItems : baseItems.filter((it) => getModeOfItem(it) === modeGroup);

  const levelFiltered =
    levelFilter === 'all' ? modeFiltered : modeFiltered.filter((it) => it.levelNumber === levelFilter);

  const qLower = searchQuery.trim().toLowerCase();
  const searchedItems = qLower
    ? levelFiltered.filter(
        (it) =>
          it.title.toLowerCase().includes(qLower) ||
          (it.subtitle || '').toLowerCase().includes(qLower) ||
          it.itemKey.toLowerCase().includes(qLower) ||
          `level ${String(it.levelNumber).padStart(2, '0')}`.includes(qLower)
      )
    : levelFiltered;

  const totalUploadedCount = ALL_AUDIO_CATALOG_ITEMS.filter((it) => isItemReady(it.itemKey)).length;
  const totalMissingCount = ALL_AUDIO_CATALOG_ITEMS.length - totalUploadedCount;
  const learnMissingCount = ALL_AUDIO_CATALOG_ITEMS.filter(
    (it) => getModeOfItem(it) === 'learn' && !isItemReady(it.itemKey)
  ).length;
  const playMissingCount = ALL_AUDIO_CATALOG_ITEMS.filter(
    (it) => getModeOfItem(it) === 'play' && !isItemReady(it.itemKey)
  ).length;
  const appMissingCount = ALL_AUDIO_CATALOG_ITEMS.filter(
    (it) => getModeOfItem(it) === 'app' && !isItemReady(it.itemKey)
  ).length;

  const levelNumbers = Array.from(new Set(ALL_AUDIO_CATALOG_ITEMS.map((it) => it.levelNumber))).sort(
    (a, b) => a - b
  );

  const items =
    healthFilter === 'all'
      ? searchedItems
      : healthFilter === 'uploaded'
      ? searchedItems.filter((it) => isItemReady(it.itemKey))
      : searchedItems.filter((it) => !isItemReady(it.itemKey));

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-3xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-extrabold text-[#103B2E] text-base">
            Cloudflare D1 Audio Manager (0₹ Free Storage)
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            {cloudConfigured
              ? 'Connected to Cloudflare D1 ✅ — Recorded & uploaded audio is saved in D1 and served globally to all students.'
              : 'Cloudflare D1 binding not yet attached on this environment — local IndexedDB fallback active.'}
          </p>
        </div>

        <button
          type="button"
          onClick={refreshRegistry}
          className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#E9F5EE] text-[#145A42] px-3.5 py-2 rounded-xl shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh List
        </button>
      </div>

      {/* 3 Independent Mode Audio Sections */}
      <div className="bg-white rounded-2xl border border-[#D6AD55]/60 p-3 flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-extrabold text-[#103B2E]">
          Select Mode Audio Bank:
        </div>
        <div className="flex flex-wrap gap-2">
          {([
            { id: 'kids', label: '🧒 Kids Mode Audio (Levels 01–50)' },
            { id: 'standard', label: '📘 Standard Mode Audio (Levels 01–50)' },
            { id: 'advanced', label: '🎓 Advanced Mode Audio (Levels 01–50)' },
          ] as const).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setAudioMode(m.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold border transition ${
                audioMode === m.id
                  ? 'bg-[#145A42] text-amber-200 border-[#145A42] shadow'
                  : 'bg-[#F7F9F6] text-[#103B2E] border-slate-200 hover:border-[#D6AD55]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {statusMsg && (
        <div className="bg-[#E9F5EE] border border-[#145A42]/30 text-[#103B2E] text-xs font-bold px-4 py-3 rounded-2xl">
          {statusMsg}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-extrabold text-[#103B2E]">
            Voice Health Status: <span className="text-emerald-700">{totalUploadedCount} Uploaded ✅</span> •{' '}
            <span className="text-amber-700">{totalMissingCount} Missing ⚠️</span> (Total {ALL_AUDIO_CATALOG_ITEMS.length})
          </div>
          <div className="flex items-center gap-1.5">
            {([
              { id: 'all', label: 'All' },
              { id: 'uploaded', label: 'Uploaded ✅' },
              { id: 'missing', label: `Missing ⚠️ (${totalMissingCount})` },
            ] as const).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setHealthFilter(f.id);
                  if (f.id !== 'all') setSection('all');
                }}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold border ${
                  healthFilter === f.id
                    ? 'bg-[#145A42] text-white border-[#145A42]'
                    : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Learn vs Play vs App Split */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <span className="text-[11px] font-extrabold text-slate-500 uppercase">Section Mode:</span>
          {([
            { id: 'all', label: 'All Modes' },
            { id: 'learn', label: `📖 Learn Audios (${learnMissingCount} missing)` },
            { id: 'play', label: `🎮 Play / Games (${playMissingCount} missing)` },
            { id: 'app', label: `📱 App Voices (${appMissingCount} missing)` },
          ] as const).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setModeGroup(m.id)}
              className={`px-3 py-1 rounded-lg text-[11px] font-bold border ${
                modeGroup === m.id
                  ? 'bg-[#103B2E] text-amber-200 border-[#103B2E]'
                  : 'bg-[#F7F9F6] text-[#103B2E] border-slate-200'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Level-by-Level Missing Audio Summary */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
          <span className="text-[11px] font-extrabold text-slate-500 uppercase mr-1">Level Filter:</span>
          <button
            type="button"
            onClick={() => setLevelFilter('all')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
              levelFilter === 'all'
                ? 'bg-[#145A42] text-white border-[#145A42]'
                : 'bg-slate-50 text-slate-600 border-slate-200'
            }`}
          >
            All Levels
          </button>
          {levelNumbers.map((lvlNum) => {
            const lvlItems = ALL_AUDIO_CATALOG_ITEMS.filter((it) => it.levelNumber === lvlNum);
            const lvlMissing = lvlItems.filter((it) => !isItemReady(it.itemKey)).length;
            const label = lvlNum === 0 ? 'App' : `L${String(lvlNum).padStart(2, '0')}`;
            return (
              <button
                key={lvlNum}
                type="button"
                onClick={() => setLevelFilter(lvlNum)}
                className={`px-2 py-1 rounded-lg text-[10px] font-extrabold border ${
                  levelFilter === lvlNum
                    ? 'bg-[#145A42] text-white border-[#145A42]'
                    : lvlMissing > 0
                    ? 'bg-amber-50 text-amber-900 border-amber-300'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                }`}
              >
                {label} {lvlMissing > 0 ? `(${lvlMissing})` : '✅'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sub-tabs: All | Letters | Lessons | Words | Instructions & Voices | Questions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: `All (${allCatalogWithCustom.length})` },
            { id: 'letter', label: `Arabic Letters (${LETTER_AUDIO_ITEMS.length})` },
            { id: 'lesson', label: `Lessons (${LESSON_AUDIO_ITEMS.length})` },
            { id: 'word', label: `Words & Reading (${WORD_AUDIO_ITEMS.length})` },
            { id: 'instruction', label: `Instructions & Voices (${INSTRUCTION_AUDIO_ITEMS.length})` },
            { id: 'question', label: `Questions L02–L21 (${QUESTION_AUDIO_ITEMS.length})` },
            { id: 'custom', label: `Custom Page Voices (${customRules.length})` },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setSection(t.id as typeof section);
                if (t.id !== 'all') {
                  setHealthFilter('all');
                  setModeGroup('all');
                  setLevelFilter('all');
                }
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                section === t.id
                  ? 'bg-[#145A42] text-white border-[#145A42]'
                  : 'bg-white text-[#202A25] border-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search level, title or key..."
          className="text-xs border border-slate-200 rounded-xl px-3 py-2 bg-white w-full sm:w-56 focus:outline-none focus:border-[#145A42]"
        />
      </div>

      {section === 'custom' && (
        <div className="bg-white rounded-2xl border border-[#D6AD55]/60 p-4 space-y-3 shadow-sm">
          <div className="text-xs font-extrabold text-[#103B2E]">
            Naya Custom Page Voice Banayein (Jis Page Par Chahein Apni Aawaz Lagayein)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={newRuleTitle}
              onChange={(e) => setNewRuleTitle(e.target.value)}
              placeholder="Title (e.g. Fullscreen Help)"
              className="text-xs border border-slate-200 rounded-xl px-3 py-2"
            />
            <input
              type="text"
              value={newRuleText}
              onChange={(e) => setNewRuleText(e.target.value)}
              placeholder="Kya bolwana hai (text note)"
              className="text-xs border border-slate-200 rounded-xl px-3 py-2"
            />
            <select
              value={newRuleScreen}
              onChange={(e) => setNewRuleScreen(e.target.value as TargetAudioScreen)}
              className="text-xs border border-slate-200 rounded-xl px-3 py-2 bg-white"
            >
              <option value="welcome">Welcome / Home Screen</option>
              <option value="dashboard">Student Dashboard</option>
              <option value="level01">Level 01 Hub</option>
              <option value="lesson">Lesson Screen</option>
              <option value="game">Games Screen</option>
              <option value="final_test">Final Test Screen</option>
              <option value="certificate">Certificate Screen</option>
            </select>
          </div>
          <button
            type="button"
            onClick={() => {
              if (!newRuleTitle.trim()) return;
              const id = `cp_${Date.now()}`;
              const next: CustomPageAudioRule[] = [
                ...customRules,
                {
                  id,
                  itemKey: `custom_page_${id}`,
                  title: newRuleTitle.trim(),
                  spokenText: newRuleText.trim() || newRuleTitle.trim(),
                  targetScreen: newRuleScreen,
                },
              ];
              setCustomRules(saveCustomPageAudioRules(next));
              setNewRuleTitle('');
              setNewRuleText('');
              setStatusMsg(`Added Custom Voice slot for "${newRuleScreen}" ✅ Ab neeche Record/Upload karein.`);
            }}
            className="px-4 py-2 rounded-xl bg-[#145A42] hover:bg-[#103B2E] text-white text-xs font-extrabold"
          >
            + Add Custom Voice Slot
          </button>
        </div>
      )}

      {items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm font-bold text-slate-500">
          {healthFilter === 'missing'
            ? 'MashaAllah! Is filter me koi missing audio nahi bachi ✅'
            : 'Is filter me koi audio item nahi mila.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => {
            const effectiveKey = getModeAudioKey(item.itemKey, audioMode);
            return (
              <AudioItemBox
                key={`${audioMode}_${item.itemKey}`}
                user={user}
                item={{ ...item, itemKey: effectiveKey }}
                cloudRecord={cloudItems[effectiveKey]}
                hasLocal={Boolean(localPresence[effectiveKey])}
                onSaved={(msg) => {
                  setStatusMsg(msg);
                  refreshRegistry();
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

const AudioItemBox: React.FC<{
  user: UserProfile;
  item: AudioCatalogItem;
  cloudRecord?: CloudAudioRecord;
  hasLocal: boolean;
  onSaved: (msg: string) => void;
}> = ({ user, item, cloudRecord, hasLocal, onSaved }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [boxErr, setBoxErr] = useState('');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const isUploaded = Boolean(cloudRecord) || hasLocal;

  const convertBlobToWavFile = async (blob: Blob, itemKey: string): Promise<File> => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const arrayBuffer = await blob.arrayBuffer();
      const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
      await ctx.close().catch(() => {});

      const numChannels = Math.min(audioBuffer.numberOfChannels, 2);
      const sampleRate = audioBuffer.sampleRate;
      const length = audioBuffer.length;
      const buffer = new ArrayBuffer(44 + length * numChannels * 2);
      const view = new DataView(buffer);

      const writeString = (offset: number, str: string) => {
        for (let i = 0; i < str.length; i++) {
          view.setUint8(offset + i, str.charCodeAt(i));
        }
      };

      writeString(0, 'RIFF');
      view.setUint32(4, 36 + length * numChannels * 2, true);
      writeString(8, 'WAVE');
      writeString(12, 'fmt ');
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true); // PCM
      view.setUint16(22, numChannels, true);
      view.setUint32(24, sampleRate, true);
      view.setUint32(28, sampleRate * numChannels * 2, true);
      view.setUint16(32, numChannels * 2, true);
      view.setUint16(34, 16, true);
      writeString(36, 'data');
      view.setUint32(40, length * numChannels * 2, true);

      const channels: Float32Array[] = [];
      for (let c = 0; c < numChannels; c++) {
        channels.push(audioBuffer.getChannelData(c));
      }

      let offset = 44;
      for (let i = 0; i < length; i++) {
        for (let c = 0; c < numChannels; c++) {
          const sample = Math.max(-1, Math.min(1, channels[c][i]));
          view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
          offset += 2;
        }
      }

      const wavBlob = new Blob([buffer], { type: 'audio/wav' });
      return new File([wavBlob], `${itemKey}.wav`, { type: 'audio/wav' });
    } catch {
      const mime = blob.type || 'audio/webm';
      const ext = mime.includes('mp4') ? 'm4a' : mime.includes('ogg') ? 'ogg' : 'webm';
      return new File([blob], `${itemKey}.${ext}`, { type: mime });
    }
  };

  const startRecording = async () => {
    setBoxErr('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setBoxErr('Microphone recording is not supported in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const mime = recorder.mimeType || 'audio/webm';
        const rawBlob = new Blob(chunksRef.current, { type: mime });
        const wavFile = await convertBlobToWavFile(rawBlob, item.itemKey);
        setPendingFile(wavFile);
        setPreviewUrl(URL.createObjectURL(wavFile));
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setBoxErr('Microphone permission denied or unavailable.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBoxErr('');
    const file = e.target.files?.[0];
    if (!file) return;
    setPendingFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handlePreview = async () => {
    setBoxErr('');
    if (previewUrl) {
      new Audio(previewUrl).play().catch(() => setBoxErr('Preview failed.'));
      return;
    }
    if (cloudRecord) {
      new Audio(`/api/audio/${encodeURIComponent(item.itemKey)}?v=${encodeURIComponent(cloudRecord.updated_at)}`)
        .play()
        .catch(() => setBoxErr('Playback failed.'));
      return;
    }
    const localUrl = await getUploadedAudioUrl(item.itemKey);
    if (localUrl) {
      new Audio(localUrl).play().catch(() => setBoxErr('Playback failed.'));
    }
  };

  const handleSave = async () => {
    if (!pendingFile) return;
    setBusy(true);
    setBoxErr('');
    try {
      const res = await uploadAudioToCloudOrLocal(user, {
        itemKey: item.itemKey,
        category: item.category,
        levelNumber: item.levelNumber,
        arabicText: item.arabicText,
        title: item.title,
        file: pendingFile,
      });
      setBusy(false);
      if (!res.ok) {
        setBoxErr(res.error || 'Upload failed.');
        return;
      }
      setPendingFile(null);
      setPreviewUrl(null);
      onSaved(
        `Saved "${item.title}" (${item.itemKey}) to ${
          res.storage === 'r2' ? 'Cloudflare R2 + D1' : 'Local Browser Storage'
        }.`
      );
    } catch (err) {
      setBusy(false);
      setBoxErr(err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    setBoxErr('');
    try {
      const res = await deleteAudioFromCloudOrLocal(user, item.itemKey);
      setBusy(false);
      if (!res.ok) {
        setBoxErr(res.error || 'Delete failed.');
        return;
      }
      setPendingFile(null);
      setPreviewUrl(null);
      onSaved(`Deleted audio for "${item.title}".`);
    } catch (err) {
      setBusy(false);
      setBoxErr(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const getVoiceEmotionGuide = () => {
    const k = item.itemKey.toLowerCase();
    const t = item.title.toLowerCase();
    const isCritical =
      k.startsWith('inst_') ||
      k.startsWith('voice_') ||
      k.startsWith('lesson_') ||
      item.category === 'question' ||
      item.category === 'instruction';
    if (!isCritical) return null;

    if (k.includes('wrong') || k.includes('retry') || k.includes('try') || t.includes('dobara') || t.includes('ghalat')) {
      return {
        emotion: '💛 Gentle & Encouraging',
        badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
        script: `Slow & kind tone: "${item.title}" — bacche ko pyar se dobara koshish karne ka hausla dein.`,
      };
    }
    if (k.includes('complete') || k.includes('win') || k.includes('alhamdulillah') || k.includes('next') || t.includes('alhamdulillah')) {
      return {
        emotion: '🎉 Excited & Celebrating',
        badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        script: `Khushi aur josh ke saath bolein: "${item.title}" — jaise bacche ne level jeet liya ho!`,
      };
    }
    if (k.startsWith('lesson_') || k.includes('zabar') || k.includes('zer') || k.includes('pesh') || k.includes('rule')) {
      return {
        emotion: '📖 Calm Teaching',
        badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
        script: `Saaf aur thehrav ke saath padhein: "${item.title}" (${item.subtitle}) — har harf wazeh sunai de.`,
      };
    }
    return {
      emotion: '😊 Happy & Welcoming',
      badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
      script: `Muskurate hue saaf aawaz me bolein: "${item.title}" — bacche ko asani se samajh aaye.`,
    };
  };

  const voiceGuide = getVoiceEmotionGuide();

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            dir="rtl"
            className="w-12 h-12 rounded-xl bg-[#F7F9F6] border border-[#D6AD55]/40 flex items-center justify-center font-arabic text-2xl text-[#103B2E] shrink-0"
          >
            {item.arabicText}
          </div>
          <div>
            <div className="font-extrabold text-sm text-[#103B2E] flex flex-wrap items-center gap-2">
              <span>{item.title}</span>
              {voiceGuide && (
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${voiceGuide.badgeClass}`}>
                  {voiceGuide.emotion}
                </span>
              )}
            </div>
            <div className="text-[11px] text-slate-500">
              {item.subtitle} • <code>{item.itemKey}</code>
            </div>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full border ${
            isUploaded
              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
              : 'bg-amber-50 text-amber-800 border-amber-200'
          }`}
        >
          {isUploaded ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5" /> Audio Uploaded
            </>
          ) : (
            <>
              <Clock className="w-3.5 h-3.5" /> Not Uploaded
            </>
          )}
        </span>
      </div>

      {voiceGuide && (
        <div className="text-[11px] text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
          <span className="font-bold text-[#103B2E]">Voice Script Guide:</span> {voiceGuide.script}
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2">
        {!isRecording ? (
          <button
            type="button"
            onClick={startRecording}
            className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#145A42] hover:bg-[#103B2E] text-white px-3 py-2 rounded-xl"
          >
            <Mic className="w-3.5 h-3.5" /> Record Audio
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className="inline-flex items-center gap-1.5 text-xs font-bold bg-red-600 text-white px-3 py-2 rounded-xl animate-pulse"
          >
            <Square className="w-3.5 h-3.5" /> Stop Recording
          </button>
        )}

        <label className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#F7F9F6] hover:bg-[#E9F5EE] border border-slate-200 text-[#103B2E] px-3 py-2 rounded-xl cursor-pointer">
          <Upload className="w-3.5 h-3.5 text-[#145A42]" />
          <span>{isUploaded ? 'Replace Audio' : 'Upload Audio'}</span>
          <input
            type="file"
            accept="audio/*,.mp3,.wav,.m4a,.ogg,.webm"
            className="hidden"
            onChange={handleFileSelect}
          />
        </label>

        {(previewUrl || isUploaded) && (
          <button
            type="button"
            onClick={handlePreview}
            className="inline-flex items-center gap-1 text-xs font-bold bg-white border border-slate-200 px-3 py-2 rounded-xl hover:border-[#145A42]"
          >
            <Play className="w-3.5 h-3.5 text-[#145A42]" /> Preview
          </button>
        )}

        {pendingFile && (
          <button
            type="button"
            disabled={busy}
            onClick={handleSave}
            className="inline-flex items-center gap-1 text-xs font-bold bg-[#D6AD55] text-[#103B2E] px-3 py-2 rounded-xl shadow-sm"
          >
            <Save className="w-3.5 h-3.5" /> {busy ? 'Saving...' : 'Save Audio'}
          </button>
        )}

        {isUploaded && (
          <button
            type="button"
            disabled={busy}
            onClick={handleDelete}
            className="inline-flex items-center gap-1 text-xs font-bold bg-white border border-red-200 text-red-700 hover:bg-red-50 px-3 py-2 rounded-xl"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete
          </button>
        )}
      </div>

      {boxErr && <div className="text-xs font-semibold text-red-700">{boxErr}</div>}
    </div>
  );
};
