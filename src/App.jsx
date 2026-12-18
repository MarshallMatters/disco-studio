import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Plus,
  Check,
  BarChart3,
  Disc3,
  ChevronDown,
  ChevronRight,
  Download,
  LogIn,
  LogOut,
  Trash2,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  onAuthStateChanged,
  signInAnonymously,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
} from 'firebase/firestore';
import { auth, db, googleProvider, isFirebaseConfigured } from './firebase';

// Descending score options: 10.0 down to 0.0 in 0.5 increments
const SCORE_OPTIONS = Array.from({ length: 21 }, (_, i) =>
  Number((10 - i * 0.5).toFixed(1))
);

const SAMPLE_ARTISTS = [
  {
    id: 'sample-the-killers',
    name: 'The Killers',
    genre: 'Alternative Rock',
    overallScore: 9.0,
    artistNotes:
      'Quintessential mid-2000s synth-rock polish paired with sweeping Americana storytelling.',
    status: 'In Progress',
    createdAt: '2026-01-01T00:00:00.000Z',
    albums: [
      {
        id: 'sample-hot-fuss',
        title: 'Hot Fuss',
        releaseYear: 2004,
        releaseDate: '2004-06-07',
        coverUrl: '',
        albumNotes: 'Tight, glossy post-punk revival debut with almost zero filler.',
        tracks: [
          {
            id: 'hf-1',
            trackNumber: 1,
            title: 'Jenny Was a Friend of Mine',
            listened: true,
            score: 8.5,
            notes: 'Opening bassline immediately sets the tone.',
          },
          {
            id: 'hf-2',
            trackNumber: 2,
            title: 'Mr. Brightside',
            listened: true,
            score: 10.0,
            notes: 'Timeless anthem.',
          },
          {
            id: 'hf-3',
            trackNumber: 3,
            title: 'Smile Like You Mean It',
            listened: true,
            score: 9.0,
            notes: '',
          },
          {
            id: 'hf-4',
            trackNumber: 4,
            title: 'Somebody Told Me',
            listened: true,
            score: 8.5,
            notes: '',
          },
          {
            id: 'hf-5',
            trackNumber: 5,
            title: 'All These Things That I Have Done',
            listened: true,
            score: 9.5,
            notes: 'Huge outro build.',
          },
          {
            id: 'hf-6',
            trackNumber: 6,
            title: 'Andy, You Are a Star',
            listened: false,
            score: null,
            notes: '',
          },
        ],
      },
      {
        id: 'sample-sams-town',
        title: "Sam's Town",
        releaseYear: 2006,
        releaseDate: '2006-10-02',
        coverUrl: '',
        albumNotes:
          'Widescreen desert rock ambition—bigger guitars and heartland hooks.',
        tracks: [
          {
            id: 'st-1',
            trackNumber: 1,
            title: "Sam's Town",
            listened: true,
            score: 8.5,
            notes: '',
          },
          {
            id: 'st-2',
            trackNumber: 2,
            title: 'When You Were Young',
            listened: true,
            score: 9.5,
            notes: 'Peak chorus energy.',
          },
          {
            id: 'st-3',
            trackNumber: 3,
            title: 'Read My Mind',
            listened: false,
            score: null,
            notes: '',
          },
          {
            id: 'st-4',
            trackNumber: 4,
            title: 'For Reasons Unknown',
            listened: false,
            score: null,
            notes: '',
          },
        ],
      },
    ],
  },
];

// Deterministic random helper for organic background musical notes
function seededRandom(seed) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function DiscoStudioLogo({ className = 'w-9 h-9' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-label="Disco Studio logo"
    >
      <rect
        width="64"
        height="64"
        rx="14"
        fill="#181412"
        stroke="#3D322A"
        strokeWidth="2"
      />
      <circle
        cx="32"
        cy="32"
        r="22"
        stroke="#D99B26"
        strokeWidth="2"
        strokeOpacity="0.9"
      />
      <circle
        cx="32"
        cy="32"
        r="16"
        stroke="#F4EDE4"
        strokeWidth="0.9"
        strokeOpacity="0.25"
      />
      <circle
        cx="32"
        cy="32"
        r="10.5"
        stroke="#D99B26"
        strokeWidth="0.9"
        strokeOpacity="0.45"
      />
      <path
        d="M36 18v19a5 5 0 1 1-2.8-4.5V21.5l11.5-2.8v5.2L36 26.2"
        stroke="#F4EDE4"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19 14l1.4 2.8 2.8 1.4-2.8 1.4L19 22.4l-1.4-2.8-2.8-1.4 2.8-1.4L19 14z"
        fill="#D99B26"
      />
    </svg>
  );
}

function MusicalFlurryBanner() {
  const notes = useMemo(() => {
    const glyphs = ['♪', '♫', '♩', '♬', '♯', '♭'];
    return Array.from({ length: 42 }, (_, i) => ({
      id: i,
      glyph: glyphs[i % glyphs.length],
      left: `${2 + seededRandom(i + 1) * 96}%`,
      top: `${8 + seededRandom(i + 33) * 76}%`,
      size: 13 + seededRandom(i + 77) * 16,
      rotate: -28 + seededRandom(i + 91) * 56,
      opacity: 0.35 + seededRandom(i + 123) * 0.4,
      delay: `${seededRandom(i + 201) * 5}s`,
      duration: `${8 + seededRandom(i + 301) * 7}s`,
    }));
  }, []);

  return (
    <div className="relative h-28 w-full overflow-hidden border-b border-[#3D322A]/80 bg-gradient-to-b from-[#221C18]/90 via-[#181412]/70 to-transparent select-none pointer-events-none">
      <svg
        viewBox="0 0 1200 120"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-35"
      >
        {[0, 7, 14, 21, 28].map((offset) => (
          <path
            key={`staff-a-${offset}`}
            d={`M-20 ${44 + offset} C 260 ${8 + offset}, 520 ${92 + offset}, 820 ${34 + offset} S 1100 ${70 + offset}, 1220 ${26 + offset}`}
            stroke="#F4EDE4"
            strokeWidth="0.9"
            fill="none"
          />
        ))}
      </svg>
      <span
        className="absolute left-4 top-2 font-serif text-7xl text-[#F4EDE4]/45"
        style={{ lineHeight: 1 }}
      >
        𝄞
      </span>
      <span
        className="absolute left-[48%] top-5 font-serif text-6xl text-[#F4EDE4]/30 hidden md:block"
        style={{ lineHeight: 1 }}
      >
        𝄞
      </span>
      {notes.map((n) => (
        <span
          key={n.id}
          className="absolute text-[#F4EDE4] animate-float-slow"
          style={{
            left: n.left,
            top: n.top,
            fontSize: `${n.size}px`,
            opacity: n.opacity,
            transform: `rotate(${n.rotate}deg)`,
            animationDelay: n.delay,
            animationDuration: n.duration,
          }}
        >
          {n.glyph}
        </span>
      ))}
    </div>
  );
}

function AmbientMusicalStaves() {
  const notes = useMemo(() => {
    const glyphs = ['♪', '♫', '♩', '♬', '♯', '♭'];
    return Array.from({ length: 85 }, (_, i) => ({
      id: i,
      glyph: glyphs[i % glyphs.length],
      left: `${seededRandom(i + 11) * 100}%`,
      top: `${seededRandom(i + 55) * 100}%`,
      size: 11 + seededRandom(i + 88) * 15,
      rotate: -30 + seededRandom(i + 144) * 60,
      opacity: 0.08 + seededRandom(i + 211) * 0.16,
      delay: `${seededRandom(i + 311) * 6}s`,
      duration: `${11 + seededRandom(i + 411) * 8}s`,
    }));
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-[0.09]"
      >
        {[0, 9, 18, 27, 36].map((offset) => (
          <path
            key={`bg-1-${offset}`}
            d={`M-40 ${220 + offset} C 320 ${120 + offset}, 680 ${380 + offset}, 1060 ${210 + offset} S 1340 ${300 + offset}, 1480 ${180 + offset}`}
            stroke="#F4EDE4"
            strokeWidth="1"
            fill="none"
          />
        ))}
        {[0, 9, 18, 27, 36].map((offset) => (
          <path
            key={`bg-2-${offset}`}
            d={`M-40 ${620 + offset} C 380 ${740 + offset}, 760 ${480 + offset}, 1160 ${640 + offset} S 1380 ${540 + offset}, 1480 ${590 + offset}`}
            stroke="#F4EDE4"
            strokeWidth="1"
            fill="none"
          />
        ))}
      </svg>
      <span className="absolute left-8 top-[24%] font-serif text-8xl text-[#F4EDE4]/[0.12]">
        𝄞
      </span>
      <span className="absolute left-[18%] top-[68%] font-serif text-7xl text-[#F4EDE4]/[0.10]">
        𝄞
      </span>
      {notes.map((n) => (
        <span
          key={n.id}
          className="absolute text-[#F4EDE4] animate-float-slow"
          style={{
            left: n.left,
            top: n.top,
            fontSize: `${n.size}px`,
            opacity: n.opacity,
            transform: `rotate(${n.rotate}deg)`,
            animationDelay: n.delay,
            animationDuration: n.duration,
          }}
        >
          {n.glyph}
        </span>
      ))}
    </div>
  );
}

function calcAlbumStats(album) {
  const total = album.tracks?.length || 0;
  const listened = album.tracks?.filter((t) => t.listened).length || 0;
  const scored = album.tracks?.filter((t) => typeof t.score === 'number') || [];
  const avg = scored.length
    ? scored.reduce((sum, t) => sum + t.score, 0) / scored.length
    : null;
  return { total, listened, avg };
}

function calcArtistStats(artist) {
  const allTracks = artist.albums?.flatMap((a) => a.tracks || []) || [];
  const total = allTracks.length;
  const listened = allTracks.filter((t) => t.listened).length;
  const scored = allTracks.filter((t) => typeof t.score === 'number');
  const avg = scored.length
    ? scored.reduce((sum, t) => sum + t.score, 0) / scored.length
    : null;
  const pct = total ? Math.round((listened / total) * 100) : 0;
  return { total, listened, avg, pct };
}

export default function App() {
  const [user, setUser] = useState(null);
  const [artists, setArtists] = useState(SAMPLE_ARTISTS);
  const [selectedArtistId, setSelectedArtistId] = useState(SAMPLE_ARTISTS[0].id);
  const [activeTab, setActiveTab] = useState('library'); // 'library' | 'lookup' | 'stats'
  const [expandedAlbums, setExpandedAlbums] = useState({
    'sample-hot-fuss': true,
    'sample-sams-town': true,
  });

  // Lookup state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [lookupStatus, setLookupStatus] = useState('');
  const [previewAlbums, setPreviewAlbums] = useState(null);
  const [previewArtist, setPreviewArtist] = useState(null);

  // Manual add state
  const [manualArtist, setManualArtist] = useState('');
  const [manualAlbum, setManualAlbum] = useState('');
  const [manualYear, setManualYear] = useState(new Date().getFullYear());
  const [manualTracks, setManualTracks] = useState('');

  // LocalStorage fallback when Firebase env vars aren't configured yet
  useEffect(() => {
    if (!isFirebaseConfigured) {
      const saved = localStorage.getItem('disco_studio_library');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setArtists(parsed);
            setSelectedArtistId(parsed[0].id);
          }
        } catch {
          // keep default
        }
      }
      return;
    }

    const unsub = onAuthStateChanged(auth, async (u) => {
      if (u) {
        setUser(u);
      } else {
        try {
          await signInAnonymously(auth);
        } catch (err) {
          console.error('Anonymous sign-in error:', err);
        }
      }
    });
    return () => unsub();
  }, []);

  // Firestore real-time sync
  useEffect(() => {
    if (!isFirebaseConfigured || !user || !db) return;
    const colRef = collection(db, 'users', user.uid, 'artists');
    const unsub = onSnapshot(colRef, async (snap) => {
      if (snap.empty) {
        const sample = SAMPLE_ARTISTS[0];
        await setDoc(doc(db, 'users', user.uid, 'artists', sample.id), sample);
        return;
      }
      const list = snap.docs
        .map((d) => d.data())
        .sort((a, b) => a.name.localeCompare(b.name));
      setArtists(list);
      if (!selectedArtistId && list.length > 0) {
        setSelectedArtistId(list[0].id);
      }
    });
    return () => unsub();
  }, [user]);

  const persistArtist = async (artistObj) => {
    setArtists((prev) => {
      const exists = prev.some((a) => a.id === artistObj.id);
      const next = exists
        ? prev.map((a) => (a.id === artistObj.id ? artistObj : a))
        : [...prev, artistObj];
      if (!isFirebaseConfigured) {
        localStorage.setItem('disco_studio_library', JSON.stringify(next));
      }
      return next;
    });

    if (isFirebaseConfigured && user && db) {
      await setDoc(doc(db, 'users', user.uid, 'artists', artistObj.id), artistObj);
    }
  };

  const removeArtist = async (artistId) => {
    setArtists((prev) => {
      const next = prev.filter((a) => a.id !== artistId);
      if (!isFirebaseConfigured) {
        localStorage.setItem('disco_studio_library', JSON.stringify(next));
      }
      return next;
    });
    if (selectedArtistId === artistId) {
      const remaining = artists.filter((a) => a.id !== artistId);
      setSelectedArtistId(remaining[0]?.id || null);
    }
    if (isFirebaseConfigured && user && db) {
      await deleteDoc(doc(db, 'users', user.uid, 'artists', artistId));
    }
  };

  const selectedArtist = useMemo(
    () => artists.find((a) => a.id === selectedArtistId) || artists[0] || null,
    [artists, selectedArtistId]
  );

  // Artist lookup via Netlify function
  const handleSearchArtists = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    setLookupStatus('');
    setPreviewAlbums(null);
    setPreviewArtist(null);
    try {
      const res = await fetch(
        `/.netlify/functions/lookup?type=artist&q=${encodeURIComponent(searchQuery.trim())}`
      );
      if (!res.ok) throw new Error('Lookup endpoint unavailable');
      const data = await res.json();
      setSearchResults(data.results || []);
      if ((data.results || []).length === 0) {
        setLookupStatus(
          'No artists found. Try another spelling or use Manual Add below.'
        );
      }
    } catch {
      setLookupStatus(
        'Could not reach /.netlify/functions/lookup (normal in local Vite dev without Netlify CLI). Use Manual Add below or deploy to Netlify.'
      );
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const handlePreviewArtist = async (artist) => {
    setSearching(true);
    setLookupStatus('');
    setPreviewArtist(artist);
    try {
      const res = await fetch(
        `/.netlify/functions/lookup?type=albums&id=${encodeURIComponent(artist.artistId)}`
      );
      const data = await res.json();
      const rawAlbums = (data.results || []).filter(
        (r) => r.collectionType === 'Album' && (r.trackCount || 0) >= 5
      );
      const dedupMap = new Map();
      for (const alb of rawAlbums) {
        const key = (alb.collectionName || '').toLowerCase().trim();
        const existing = dedupMap.get(key);
        if (!existing || (alb.trackCount || 0) > (existing.trackCount || 0)) {
          dedupMap.set(key, alb);
        }
      }
      const sorted = Array.from(dedupMap.values()).sort(
        (a, b) => new Date(a.releaseDate) - new Date(b.releaseDate)
      );
      setPreviewAlbums(sorted);
    } catch {
      setLookupStatus('Failed to load albums for this artist.');
    } finally {
      setSearching(false);
    }
  };

  const handleImportArtist = async () => {
    if (!previewArtist || !previewAlbums) return;
    setSearching(true);
    setLookupStatus('Importing albums and tracklists...');
    try {
      const importedAlbums = [];
      for (const alb of previewAlbums) {
        const trRes = await fetch(
          `/.netlify/functions/lookup?type=tracks&id=${encodeURIComponent(alb.collectionId)}`
        );
        const trData = await trRes.json();
        const tracks = (trData.results || [])
          .filter((r) => r.wrapperType === 'track')
          .map((t, idx) => ({
            id: `trk-${t.trackId || idx}`,
            trackNumber: t.trackNumber || idx + 1,
            title: t.trackName,
            listened: false,
            score: null,
            notes: '',
          }));
        importedAlbums.push({
          id: `alb-${alb.collectionId}`,
          title: alb.collectionName,
          releaseYear: alb.releaseDate
            ? new Date(alb.releaseDate).getFullYear()
            : 0,
          releaseDate: alb.releaseDate || '',
          coverUrl: alb.artworkUrl100 || '',
          albumNotes: '',
          tracks,
        });
      }

      const newArtist = {
        id: `art-${previewArtist.artistId}`,
        name: previewArtist.artistName,
        genre: previewArtist.primaryGenreName || 'Music',
        overallScore: null,
        artistNotes: '',
        status: 'In Progress',
        createdAt: new Date().toISOString(),
        albums: importedAlbums,
      };
      await persistArtist(newArtist);
      setSelectedArtistId(newArtist.id);
      setActiveTab('library');
      setPreviewArtist(null);
      setPreviewAlbums(null);
      setSearchResults([]);
      setSearchQuery('');
    } catch {
      setLookupStatus('Error importing tracklists. Please try again.');
    } finally {
      setSearching(false);
    }
  };

  const handleManualAdd = async (e) => {
    e.preventDefault();
    if (!manualArtist.trim() || !manualAlbum.trim()) return;
    const trackLines = manualTracks
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const tracks = trackLines.map((title, idx) => ({
      id: `m-trk-${Date.now()}-${idx}`,
      trackNumber: idx + 1,
      title,
      listened: false,
      score: null,
      notes: '',
    }));

    const existing = artists.find(
      (a) => a.name.toLowerCase() === manualArtist.trim().toLowerCase()
    );
    const newAlbum = {
      id: `m-alb-${Date.now()}`,
      title: manualAlbum.trim(),
      releaseYear: Number(manualYear) || new Date().getFullYear(),
      releaseDate: `${manualYear}-01-01`,
      coverUrl: '',
      albumNotes: '',
      tracks,
    };

    let updatedArtist;
    if (existing) {
      updatedArtist = {
        ...existing,
        albums: [...existing.albums, newAlbum].sort(
          (a, b) => a.releaseYear - b.releaseYear
        ),
      };
    } else {
      updatedArtist = {
        id: `m-art-${Date.now()}`,
        name: manualArtist.trim(),
        genre: 'Custom',
        overallScore: null,
        artistNotes: '',
        status: 'In Progress',
        createdAt: new Date().toISOString(),
        albums: [newAlbum],
      };
    }
    await persistArtist(updatedArtist);
    setSelectedArtistId(updatedArtist.id);
    setActiveTab('library');
    setManualArtist('');
    setManualAlbum('');
    setManualTracks('');
  };

  const updateTrack = (albumId, trackId, patch) => {
    if (!selectedArtist) return;
    const updated = {
      ...selectedArtist,
      albums: selectedArtist.albums.map((alb) =>
        alb.id !== albumId
          ? alb
          : {
              ...alb,
              tracks: alb.tracks.map((t) =>
                t.id !== trackId ? t : { ...t, ...patch }
              ),
            }
      ),
    };
    persistArtist(updated);
  };

  const updateAlbum = (albumId, patch) => {
    if (!selectedArtist) return;
    const updated = {
      ...selectedArtist,
      albums: selectedArtist.albums.map((alb) =>
        alb.id !== albumId ? alb : { ...alb, ...patch }
      ),
    };
    persistArtist(updated);
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(artists, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `disco-studio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Global stats calculations
  const globalStats = useMemo(() => {
    const allTracks = artists.flatMap((a) =>
      (a.albums || []).flatMap((alb) =>
        (alb.tracks || []).map((t) => ({
          ...t,
          releaseYear: alb.releaseYear,
          artistName: a.name,
        }))
      )
    );
    const totalSongs = allTracks.length;
    const listenedSongs = allTracks.filter((t) => t.listened).length;
    const scoredTracks = allTracks.filter((t) => typeof t.score === 'number');
    const overallAvg = scoredTracks.length
      ? (
          scoredTracks.reduce((s, t) => s + t.score, 0) / scoredTracks.length
        ).toFixed(2)
      : '—';

    const bucketMap = new Map();
    for (let s = 0; s <= 10; s += 1) {
      bucketMap.set(String(s), 0);
    }
    scoredTracks.forEach((t) => {
      const b = String(Math.floor(t.score));
      bucketMap.set(b, (bucketMap.get(b) || 0) + 1);
    });
    const distribution = Array.from(bucketMap.entries()).map(
      ([score, count]) => ({
        score,
        count,
      })
    );

    const yearMap = new Map();
    scoredTracks.forEach((t) => {
      if (!t.releaseYear) return;
      const arr = yearMap.get(t.releaseYear) || [];
      arr.push(t.score);
      yearMap.set(t.releaseYear, arr);
    });
    const byYear = Array.from(yearMap.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([year, scores]) => ({
        year: String(year),
        avg: Number(
          (scores.reduce((s, v) => s + v, 0) / scores.length).toFixed(2)
        ),
      }));

    const leaderboard = artists
      .map((a) => {
        const st = calcArtistStats(a);
        return {
          name: a.name,
          avg: st.avg !== null ? Number(st.avg.toFixed(2)) : 0,
        };
      })
      .sort((a, b) => b.avg - a.avg);

    return {
      totalSongs,
      listenedSongs,
      overallAvg,
      distribution,
      byYear,
      leaderboard,
    };
  }, [artists]);

  return (
    <div className="relative min-h-screen bg-[#181412] text-[#F4EDE4] font-sans">
      <AmbientMusicalStaves />

      <div className="relative z-10 flex min-h-screen flex-col md:flex-row">
        {/* Desktop Sidebar (Sticky) */}
        <aside className="hidden md:flex md:w-72 md:flex-col md:sticky md:top-0 md:h-screen border-r border-[#3D322A] bg-[#221C18]/90 backdrop-blur-md">
          <div className="flex items-center gap-3 px-5 py-5 border-b border-[#3D322A]">
            <DiscoStudioLogo className="w-10 h-10 shrink-0" />
            <div>
              <h1 className="font-display text-xl font-bold tracking-tight text-[#F4EDE4]">
                Disco Studio
              </h1>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#A89A8E]">
                Archive &amp; Scoring
              </p>
            </div>
          </div>

          <nav className="flex flex-col gap-1 p-3 border-b border-[#3D322A]">
            {[
              { id: 'library', label: 'Discographies', icon: Disc3 },
              { id: 'lookup', label: 'Artist Lookup', icon: Search },
              { id: 'stats', label: 'Stats & Graphs', icon: BarChart3 },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    active
                      ? 'bg-[#D99B26]/15 text-[#D99B26] border border-[#D99B26]/35'
                      : 'text-[#A89A8E] hover:bg-[#2A221D] hover:text-[#F4EDE4]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Artist Roster */}
          <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
            <div className="px-2 pb-1 font-mono text-[10px] uppercase tracking-widest text-[#A89A8E]">
              Saved Artists ({artists.length})
            </div>
            {artists.map((art) => {
              const st = calcArtistStats(art);
              const isSelected =
                selectedArtist?.id === art.id && activeTab === 'library';
              return (
                <button
                  key={art.id}
                  onClick={() => {
                    setSelectedArtistId(art.id);
                    setActiveTab('library');
                  }}
                  className={`w-full text-left rounded-lg border px-3 py-2.5 transition ${
                    isSelected
                      ? 'border-[#D99B26]/50 bg-[#2A221D] text-[#F4EDE4]'
                      : 'border-transparent hover:border-[#3D322A] hover:bg-[#2A221D]/60 text-[#A89A8E]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-display text-sm font-semibold text-[#F4EDE4]">
                      {art.name}
                    </span>
                    <span className="font-mono text-xs text-[#D99B26]">
                      {st.avg !== null ? st.avg.toFixed(1) : '—'}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#181412]">
                    <div
                      className="h-full bg-[#C85A32] transition-all"
                      style={{ width: `${st.pct}%` }}
                    />
                  </div>
                  <div className="mt-1 flex justify-between font-mono text-[10px] text-[#A89A8E]">
                    <span>
                      {st.listened}/{st.total} listened
                    </span>
                    <span>{st.pct}%</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Footer actions */}
          <div className="border-t border-[#3D322A] p-3 space-y-2">
            <button
              onClick={handleExportJSON}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#3D322A] bg-[#181412] px-3 py-2 text-xs font-medium text-[#A89A8E] hover:text-[#F4EDE4] hover:border-[#D99B26]/50 transition"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON Backup
            </button>
            {isFirebaseConfigured ? (
              user && !user.isAnonymous ? (
                <button
                  onClick={() => signOut(auth)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#3D322A] px-3 py-2 text-xs text-[#A89A8E] hover:text-[#F4EDE4]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out ({user.displayName || 'Account'})
                </button>
              ) : (
                <button
                  onClick={() => signInWithPopup(auth, googleProvider)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#D99B26] px-3 py-2 text-xs font-semibold text-[#181412] hover:bg-[#e5aa36]"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Sync with Google
                </button>
              )
            ) : (
              <div className="text-center font-mono text-[10px] text-[#A89A8E]">
                Local mode · Add .env for Firebase sync
              </div>
            )}
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-8">
          {/* Mobile Header */}
          <header className="flex md:hidden items-center justify-between border-b border-[#3D322A] bg-[#221C18]/95 px-4 py-3 backdrop-blur-md">
            <div className="flex items-center gap-2.5">
              <DiscoStudioLogo className="w-8 h-8" />
              <span className="font-display text-lg font-bold text-[#F4EDE4]">
                Disco Studio
              </span>
            </div>
            <div className="flex items-center gap-2">
              {isFirebaseConfigured &&
                (user && !user.isAnonymous ? (
                  <button
                    onClick={() => signOut(auth)}
                    className="rounded-lg border border-[#3D322A] px-2.5 py-1.5 text-xs text-[#A89A8E]"
                    title="Sign Out"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    onClick={() => signInWithPopup(auth, googleProvider)}
                    className="flex items-center gap-1.5 rounded-lg bg-[#D99B26] px-2.5 py-1.5 text-xs font-semibold text-[#181412]"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    Sync
                  </button>
                ))}
              <button
                onClick={handleExportJSON}
                className="rounded-lg border border-[#3D322A] p-2 text-[#A89A8E]"
                title="Export JSON"
              >
                <Download className="h-4 w-4" />
              </button>
            </div>
          </header>

          {/* Prominent Top Musical Flurry Banner */}
          <MusicalFlurryBanner />

          <main className="mx-auto w-full max-w-4xl px-4 md:px-8 -mt-8 relative z-20 space-y-6">
            {/* LIBRARY VIEW */}
            {activeTab === 'library' && selectedArtist && (
              <>
                {/* Mobile Artist Switcher */}
                <div className="flex md:hidden gap-2 overflow-x-auto pb-1">
                  {artists.map((art) => {
                    const st = calcArtistStats(art);
                    const active = selectedArtist?.id === art.id;
                    return (
                      <button
                        key={art.id}
                        onClick={() => setSelectedArtistId(art.id)}
                        className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                          active
                            ? 'border-[#D99B26] bg-[#D99B26]/20 text-[#D99B26]'
                            : 'border-[#3D322A] bg-[#221C18]/90 text-[#A89A8E]'
                        }`}
                      >
                        {art.name}
                        {st.avg !== null && (
                          <span className="ml-1.5 font-mono text-[10px] opacity-80">
                            {st.avg.toFixed(1)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <section className="rounded-xl border border-[#3D322A] bg-[#221C18]/90 p-5 shadow-xl backdrop-blur-sm">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div>
                      <span className="font-mono text-[11px] uppercase tracking-widest text-[#C85A32]">
                        {selectedArtist.genre || 'Artist'}
                      </span>
                      <h2 className="font-display text-3xl font-bold text-[#F4EDE4]">
                        {selectedArtist.name}
                      </h2>
                    </div>
                    <div className="flex items-center gap-3">
                      <select
                        value={selectedArtist.overallScore ?? ''}
                        onChange={(e) =>
                          persistArtist({
                            ...selectedArtist,
                            overallScore:
                              e.target.value === ''
                                ? null
                                : Number(e.target.value),
                          })
                        }
                        className="rounded-lg border border-[#3D322A] bg-[#181412] px-3 py-2 font-mono text-sm text-[#D99B26] focus:border-[#D99B26] focus:outline-none"
                      >
                        <option value="">Artist Score</option>
                        {SCORE_OPTIONS.map((sc) => (
                          <option key={sc} value={sc}>
                            {sc.toFixed(1)}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => removeArtist(selectedArtist.id)}
                        className="rounded-lg border border-[#3D322A] p-2 text-[#A89A8E] hover:border-[#C85A32] hover:text-[#C85A32]"
                        title="Delete Artist"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <textarea
                    value={selectedArtist.artistNotes || ''}
                    onChange={(e) =>
                      persistArtist({
                        ...selectedArtist,
                        artistNotes: e.target.value,
                      })
                    }
                    placeholder="Write overall impressions, era shifts, or thoughts about this artist..."
                    rows={2}
                    className="mt-4 w-full rounded-lg border border-[#3D322A] bg-[#181412]/80 px-3 py-2 text-sm text-[#F4EDE4] placeholder:text-[#A89A8E]/60 focus:border-[#D99B26] focus:outline-none"
                  />
                </section>

                {/* Albums ordered chronologically */}
                <div className="space-y-4">
                  {[...(selectedArtist.albums || [])]
                    .sort((a, b) => a.releaseYear - b.releaseYear)
                    .map((alb) => {
                      const ast = calcAlbumStats(alb);
                      const isOpen = expandedAlbums[alb.id] ?? true;
                      return (
                        <div
                          key={alb.id}
                          className="overflow-hidden rounded-xl border border-[#3D322A] bg-[#221C18]/90 backdrop-blur-sm"
                        >
                          <button
                            onClick={() =>
                              setExpandedAlbums((p) => ({
                                ...p,
                                [alb.id]: !isOpen,
                              }))
                            }
                            className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[#2A221D]/70 transition"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              {isOpen ? (
                                <ChevronDown className="h-4 w-4 text-[#A89A8E] shrink-0" />
                              ) : (
                                <ChevronRight className="h-4 w-4 text-[#A89A8E] shrink-0" />
                              )}
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-xs text-[#D99B26]">
                                    [{alb.releaseYear}]
                                  </span>
                                  <h3 className="truncate font-display text-lg font-semibold text-[#F4EDE4]">
                                    {alb.title}
                                  </h3>
                                </div>
                                <p className="font-mono text-[11px] text-[#A89A8E]">
                                  {ast.listened}/{ast.total} listened
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                              <span className="rounded border border-[#D99B26]/40 bg-[#D99B26]/10 px-2.5 py-1 font-mono text-xs font-semibold text-[#D99B26]">
                                {ast.avg !== null ? ast.avg.toFixed(2) : '—'}
                              </span>
                            </div>
                          </button>

                          {isOpen && (
                            <div className="border-t border-[#3D322A] px-5 pb-4 pt-3 space-y-3">
                              <input
                                type="text"
                                value={alb.albumNotes || ''}
                                onChange={(e) =>
                                  updateAlbum(alb.id, {
                                    albumNotes: e.target.value,
                                  })
                                }
                                placeholder="Album liner notes..."
                                className="w-full rounded-lg border border-[#3D322A] bg-[#181412]/70 px-3 py-1.5 text-xs text-[#F4EDE4] placeholder:text-[#A89A8E]/50 focus:border-[#D99B26] focus:outline-none"
                              />
                              <div className="divide-y divide-[#3D322A]/60">
                                {alb.tracks.map((trk) => (
                                  <div
                                    key={trk.id}
                                    className="flex flex-col sm:flex-row sm:items-center gap-2 py-2.5"
                                  >
                                    <div className="flex items-center gap-3 flex-1 min-w-0">
                                      <button
                                        onClick={() =>
                                          updateTrack(alb.id, trk.id, {
                                            listened: !trk.listened,
                                          })
                                        }
                                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition ${
                                          trk.listened
                                            ? 'border-[#7D8F69] bg-[#7D8F69] text-[#181412]'
                                            : 'border-[#3D322A] bg-[#181412]'
                                        }`}
                                      >
                                        {trk.listened && (
                                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                                        )}
                                      </button>
                                      <span className="font-mono text-xs text-[#A89A8E] w-6">
                                        {String(trk.trackNumber).padStart(
                                          2,
                                          '0'
                                        )}
                                      </span>
                                      <span
                                        className={`truncate text-sm ${
                                          trk.listened
                                            ? 'text-[#F4EDE4]'
                                            : 'text-[#A89A8E]'
                                        }`}
                                      >
                                        {trk.title}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-2 pl-8 sm:pl-0">
                                      <input
                                        type="text"
                                        value={trk.notes || ''}
                                        onChange={(e) =>
                                          updateTrack(alb.id, trk.id, {
                                            notes: e.target.value,
                                          })
                                        }
                                        placeholder="Notes..."
                                        className="w-full sm:w-44 rounded border border-[#3D322A] bg-[#181412]/70 px-2 py-1 text-xs text-[#F4EDE4] placeholder:text-[#A89A8E]/50 focus:border-[#D99B26] focus:outline-none"
                                      />
                                      <select
                                        value={trk.score ?? ''}
                                        onChange={(e) =>
                                          updateTrack(alb.id, trk.id, {
                                            score:
                                              e.target.value === ''
                                                ? null
                                                : Number(e.target.value),
                                            listened:
                                              e.target.value !== ''
                                                ? true
                                                : trk.listened,
                                          })
                                        }
                                        className="rounded border border-[#3D322A] bg-[#181412] px-2 py-1 font-mono text-xs text-[#D99B26] focus:border-[#D99B26] focus:outline-none"
                                      >
                                        <option value="">—</option>
                                        {SCORE_OPTIONS.map((sc) => (
                                          <option key={sc} value={sc}>
                                            {sc.toFixed(1)}
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              </>
            )}

            {/* LOOKUP VIEW */}
            {activeTab === 'lookup' && (
              <div className="space-y-6">
                <section className="rounded-xl border border-[#3D322A] bg-[#221C18]/90 p-5 backdrop-blur-sm">
                  <h2 className="font-display text-2xl font-bold text-[#F4EDE4]">
                    On-Demand Artist Lookup
                  </h2>
                  <p className="mt-1 text-sm text-[#A89A8E]">
                    Queries{' '}
                    <code className="font-mono text-[#D99B26]">
                      /.netlify/functions/lookup
                    </code>{' '}
                    only when you search, then saves just the artists you
                    import.
                  </p>
                  <form onSubmit={handleSearchArtists} className="mt-4 flex gap-2">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search artist (e.g., The Killers, My Chemical Romance)..."
                      className="flex-1 rounded-lg border border-[#3D322A] bg-[#181412] px-3 py-2 text-sm text-[#F4EDE4] focus:border-[#D99B26] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={searching}
                      className="rounded-lg bg-[#D99B26] px-4 py-2 text-sm font-semibold text-[#181412] hover:bg-[#e5aa36] disabled:opacity-60"
                    >
                      {searching ? 'Searching...' : 'Search'}
                    </button>
                  </form>
                  {lookupStatus && (
                    <p className="mt-3 text-xs text-[#C85A32]">{lookupStatus}</p>
                  )}
                  {searchResults.length > 0 && !previewAlbums && (
                    <div className="mt-4 space-y-2">
                      {searchResults.map((a) => (
                        <button
                          key={a.artistId}
                          onClick={() => handlePreviewArtist(a)}
                          className="flex w-full items-center justify-between rounded-lg border border-[#3D322A] bg-[#181412] px-4 py-2.5 text-left hover:border-[#D99B26]"
                        >
                          <span className="font-display font-semibold text-[#F4EDE4]">
                            {a.artistName}
                          </span>
                          <span className="font-mono text-xs text-[#A89A8E]">
                            {a.primaryGenreName || 'Artist'} →
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  {previewAlbums && (
                    <div className="mt-5 space-y-3 border-t border-[#3D322A] pt-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-lg text-[#F4EDE4]">
                          {previewArtist?.artistName} — {previewAlbums.length}{' '}
                          Albums Found
                        </h3>
                        <button
                          onClick={handleImportArtist}
                          disabled={searching}
                          className="rounded-lg bg-[#7D8F69] px-4 py-2 text-xs font-semibold text-[#181412] hover:opacity-90"
                        >
                          Import to Library
                        </button>
                      </div>
                      <ul className="space-y-1 text-xs text-[#A89A8E] font-mono">
                        {previewAlbums.map((alb) => (
                          <li key={alb.collectionId}>
                            [{new Date(alb.releaseDate).getFullYear()}]{' '}
                            {alb.collectionName} ({alb.trackCount} tracks)
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </section>

                {/* Manual Add */}
                <section className="rounded-xl border border-[#3D322A] bg-[#221C18]/90 p-5 backdrop-blur-sm">
                  <h3 className="font-display text-xl font-semibold text-[#F4EDE4]">
                    Manual Add
                  </h3>
                  <form onSubmit={handleManualAdd} className="mt-3 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        required
                        value={manualArtist}
                        onChange={(e) => setManualArtist(e.target.value)}
                        placeholder="Artist Name"
                        className="rounded-lg border border-[#3D322A] bg-[#181412] px-3 py-2 text-sm text-[#F4EDE4] focus:border-[#D99B26] focus:outline-none"
                      />
                      <input
                        type="text"
                        required
                        value={manualAlbum}
                        onChange={(e) => setManualAlbum(e.target.value)}
                        placeholder="Album Title"
                        className="rounded-lg border border-[#3D322A] bg-[#181412] px-3 py-2 text-sm text-[#F4EDE4] focus:border-[#D99B26] focus:outline-none"
                      />
                      <input
                        type="number"
                        required
                        value={manualYear}
                        onChange={(e) => setManualYear(e.target.value)}
                        placeholder="Release Year"
                        className="rounded-lg border border-[#3D322A] bg-[#181412] px-3 py-2 font-mono text-sm text-[#F4EDE4] focus:border-[#D99B26] focus:outline-none"
                      />
                    </div>
                    <textarea
                      value={manualTracks}
                      onChange={(e) => setManualTracks(e.target.value)}
                      rows={4}
                      placeholder="One track title per line..."
                      className="w-full rounded-lg border border-[#3D322A] bg-[#181412] px-3 py-2 text-sm text-[#F4EDE4] focus:border-[#D99B26] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="flex items-center gap-2 rounded-lg bg-[#D99B26] px-4 py-2 text-sm font-semibold text-[#181412] hover:bg-[#e5aa36]"
                    >
                      <Plus className="h-4 w-4" />
                      Add to Archive
                    </button>
                  </form>
                </section>
              </div>
            )}

            {/* STATS VIEW */}
            {activeTab === 'stats' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="rounded-xl border border-[#3D322A] bg-[#221C18]/90 p-4">
                    <div className="font-mono text-[10px] uppercase text-[#A89A8E]">
                      Artists
                    </div>
                    <div className="mt-1 font-display text-2xl font-bold text-[#F4EDE4]">
                      {artists.length}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#3D322A] bg-[#221C18]/90 p-4">
                    <div className="font-mono text-[10px] uppercase text-[#A89A8E]">
                      Listened
                    </div>
                    <div className="mt-1 font-mono text-2xl font-bold text-[#7D8F69]">
                      {globalStats.listenedSongs}/{globalStats.totalSongs}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#3D322A] bg-[#221C18]/90 p-4">
                    <div className="font-mono text-[10px] uppercase text-[#A89A8E]">
                      Overall Avg
                    </div>
                    <div className="mt-1 font-mono text-2xl font-bold text-[#D99B26]">
                      {globalStats.overallAvg}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#3D322A] bg-[#221C18]/90 p-4">
                    <div className="font-mono text-[10px] uppercase text-[#A89A8E]">
                      Top Artist
                    </div>
                    <div className="mt-1 truncate font-display text-lg font-bold text-[#F4EDE4]">
                      {globalStats.leaderboard[0]?.name || '—'}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-[#3D322A] bg-[#221C18]/90 p-4">
                    <h3 className="font-display text-base font-semibold text-[#F4EDE4] mb-3">
                      Score Distribution
                    </h3>
                    <div className="h-56">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={globalStats.distribution}>
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#3D322A"
                          />
                          <XAxis
                            dataKey="score"
                            stroke="#A89A8E"
                            fontSize={12}
                          />
                          <YAxis
                            stroke="#A89A8E"
                            fontSize={12}
                            allowDecimals={false}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#181412',
                              borderColor: '#3D322A',
                            }}
                          />
                          <Bar
                            dataKey="count"
                            fill="#D99B26"
                            radius={[4, 4, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#3D322A] bg-[#221C18]/90 p-4">
                    <h3 className="font-display text-base font-semibold text-[#F4EDE4] mb-3">
                      Average Score by Release Year
                    </h3>
                    <div className="h-56">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={globalStats.byYear}>
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#3D322A"
                          />
                          <XAxis
                            dataKey="year"
                            stroke="#A89A8E"
                            fontSize={12}
                          />
                          <YAxis
                            domain={[0, 10]}
                            stroke="#A89A8E"
                            fontSize={12}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#181412',
                              borderColor: '#3D322A',
                            }}
                          />
                          <Line
                            type="monotone"
                            dataKey="avg"
                            stroke="#C85A32"
                            strokeWidth={2.5}
                            dot={{ r: 4 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 flex md:hidden border-t border-[#3D322A] bg-[#221C18]/95 backdrop-blur-md">
        {[
          { id: 'library', label: 'Library', icon: Disc3 },
          { id: 'lookup', label: 'Lookup', icon: Search },
          { id: 'stats', label: 'Stats', icon: BarChart3 },
        ].map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] ${
                active ? 'text-[#D99B26]' : 'text-[#A89A8E]'
              }`}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
