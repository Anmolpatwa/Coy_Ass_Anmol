import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useTransform } from "framer-motion";
import { Compass, Heart, House, X, MapPin, Sparkles, RotateCcw } from "lucide-react";
import { getFeed, getMatches, swipeProfile } from "./api";

function ProfileCard({ profile, onSwipe, disabled }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-16, 16]);
  const likeOpacity = useTransform(x, [30, 130], [0, 1]);
  const passOpacity = useTransform(x, [-130, -30], [1, 0]);
  return <motion.div className="profile-card" style={{ x, rotate }}
    drag={!disabled ? "x" : false} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.8}
    onDragEnd={(_, info) => {
      if (info.offset.x > 110) onSwipe("like");
      else if (info.offset.x < -110) onSwipe("pass");
    }}
    initial={{ scale: .96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
    exit={{ x: 500, opacity: 0, rotate: 20 }} transition={{ duration: .22 }}>
    <img className="profile-photo" src={profile.photo} alt={profile.name} />
    <motion.div className="stamp like-stamp" style={{ opacity: likeOpacity }}>LIKE</motion.div>
    <motion.div className="stamp pass-stamp" style={{ opacity: passOpacity }}>PASS</motion.div>
    <div className="photo-shade" />
    <div className="profile-info">
      <div className="name-line"><h2>{profile.name}, {profile.age}</h2><span className="verified">✓</span></div>
      <p className="location"><MapPin size={15}/>{profile.city}</p>
      <p className="bio">{profile.bio}</p>
      <div className="tags">{profile.interests?.map(tag => <span key={tag}>{tag}</span>)}</div>
    </div>
  </motion.div>;
}

export default function App() {
  const [tab, setTab] = useState("discover");
  const [feed, setFeed] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [matchPopup, setMatchPopup] = useState(null);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [profiles, mutualMatches] = await Promise.all([getFeed(), getMatches()]);
      setFeed(profiles); setMatches(mutualMatches);
    } catch (e) { setError(e.response?.data?.message || "Could not connect to the API. Is the server running?"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const handleSwipe = async action => {
    if (!feed.length || busy) return;
    const current = feed[0];
    setBusy(true);
    try {
      const result = await swipeProfile(current._id, action);
      setFeed(old => old.filter(p => p._id !== current._id));
      if (result.isMatch) {
        setMatchPopup(result.match);
        setMatches(await getMatches());
      }
    } catch (e) {
      setError(e.response?.data?.message || "Swipe could not be saved.");
    } finally { setBusy(false); }
  };

  const current = feed[0];
  return <div className="app-shell">
    <header className="topbar"><div className="brand"><span className="brand-mark">c</span> coy</div><div className="top-note"><Sparkles size={16}/> Discover something real</div></header>
    <main>
      {tab === "home" && <section className="placeholder"><House size={34}/><h2>Home</h2><p>Your Home tab is ready for future Coy features.</p></section>}
      {tab === "discover" && <section className="discover-view">
        <div className="section-heading"><div><span className="eyebrow">YOUR NEXT CONNECTION</span><h1>Discover</h1></div><span className="count">{feed.length} profiles left</span></div>
        {error && <div className="error">{error}<button onClick={refresh}>Retry</button></div>}
        {loading ? <div className="empty"><div className="loader"/><p>Finding people for you…</p></div> :
          current ? <><div className="card-stage"><AnimatePresence mode="wait"><ProfileCard key={current._id} profile={current} onSwipe={handleSwipe} disabled={busy}/></AnimatePresence></div>
            <div className="actions">
              <button className="action pass" aria-label="Pass" disabled={busy} onClick={() => handleSwipe("pass")}><X/></button>
              <button className="action like" aria-label="Like" disabled={busy} onClick={() => handleSwipe("like")}><Heart fill="currentColor"/></button>
            </div><p className="hint">Drag right to like · Drag left to pass</p></> :
            <div className="empty"><div className="empty-icon"><Compass/></div><h2>You've seen everyone</h2><p>Check back later for more profiles.</p><button className="secondary" onClick={refresh}><RotateCcw size={16}/> Refresh feed</button></div>}
      </section>}
      {tab === "matches" && <section className="matches-view"><span className="eyebrow">THE FEELING IS MUTUAL</span><h1>Your matches</h1>
        {matches.length ? <div className="match-grid">{matches.map(m => <article className="match-card" key={m.id}><img src={m.profile?.photo} alt=""/><div><strong>{m.profile?.name}</strong><p>{m.profile?.city}</p></div></article>)}</div> : <div className="empty"><div className="empty-icon"><Heart/></div><h2>No matches yet</h2><p>When someone you like likes you back, you'll see them here.</p></div>}
      </section>}
    </main>
    <nav className="bottom-nav">
      <button className={tab === "home" ? "active" : ""} onClick={() => setTab("home")}><House/><span>Home</span></button>
      <button className={tab === "discover" ? "active" : ""} onClick={() => setTab("discover")}><Compass/><span>Discover</span></button>
      <button className={tab === "matches" ? "active" : ""} onClick={() => setTab("matches")}><Heart/><span>Matches</span>{matches.length > 0 && <i>{matches.length}</i>}</button>
    </nav>
    <AnimatePresence>{matchPopup && <motion.div className="modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
      <motion.div className="match-modal" initial={{scale:.8,y:25}} animate={{scale:1,y:0}} exit={{scale:.8}}>
        <button className="close" onClick={() => setMatchPopup(null)}>×</button><div className="sparkle">✦</div><span className="eyebrow">IT'S MUTUAL</span><h2>It's a match!</h2><p>You and {matchPopup.users?.find(u => u._id !== undefined)?.name || "someone"} liked each other.</p><button className="primary" onClick={() => {setMatchPopup(null);setTab("matches");}}>See your matches</button>
      </motion.div>
    </motion.div>}</AnimatePresence>
    <footer>Made for meaningful connections.</footer>
  </div>;
}
