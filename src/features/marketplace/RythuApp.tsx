import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowDownLeft, ArrowRight, AudioLines, BadgeCheck, Bell, Check, CheckCircle2, ChevronRight, CircleHelp, ClipboardList, FileText, Globe2, Handshake, Headphones, Leaf, MapPin, Mic, Package, Plus, RotateCcw, Search, ShieldCheck, ShoppingBag, Sprout, Tractor, TrendingUp, Users, Volume2, Wheat, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import fieldImage from '@/assets/paddy-fields.jpg';
import { acceptOffer, emptyDraft, labels, listingError, money, offerError, seedData, type DemoData, type Language, type Listing, type Order, type Role } from './model';
import { languageCodes, parseSpeech, recognitionConstructor, sampleSpeech, simulatedDraft, speak, type Recognition } from './voice';

type Page = 'home' | 'market' | 'orders' | 'offers' | 'listings';
const STORE = 'rythudirect-demo-v1';
const uid = (prefix: string) => `${prefix}-${Date.now().toString(36).toUpperCase()}-${crypto.randomUUID().slice(0, 4).toUpperCase()}`;
function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="form-field"><span>{label}</span>{children}</label>;
}
function CropIcon({ category }: { category: string }) {
  return <span className={`crop-icon ${category === 'Chilli' ? 'crop-chilli' : category === 'Turmeric' ? 'crop-turmeric' : ''}`}><Wheat size={25} /></span>;
}
function Detail({ label, value }: { label: string; value: ReactNode }) {
  return <div className="detail"><span>{label}</span><strong>{value}</strong></div>;
}
export default function RythuApp() {
  const [data, setData] = useState<DemoData>(seedData);
  const [ready, setReady] = useState(false);
  const [role, setRole] = useState<Role>('farmer');
  const [language, setLanguage] = useState<Language>('en');
  const [page, setPage] = useState<Page>('home');
  const [message, setMessage] = useState('');
  const [editor, setEditor] = useState(false);
  const [draft, setDraft] = useState<Listing>(emptyDraft);
  const [reviewing, setReviewing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [listening, setListening] = useState(false);
  const [selected, setSelected] = useState<Listing | null>(null);
  const [offerBuyer, setOfferBuyer] = useState('Sri Lakshmi Rice Mill');
  const [offerQuantity, setOfferQuantity] = useState(50);
  const [offerPrice, setOfferPrice] = useState(1600);
  const [confirmation, setConfirmation] = useState<Order | null>(null);
  const [help, setHelp] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All crops');
  const recognition = useRef<Recognition | null>(null);
  const t = labels[language];
  const owned = data.listings.filter(l => l.owner);
  const pending = data.offers.filter(o => o.status === 'Pending' && owned.some(l => l.id === o.listingId));
  const total = data.orders.reduce((sum, o) => sum + o.total, 0);
  const visible = data.listings.filter(l => l.quantity > 0 && (filter === 'All crops' || l.category === filter) && `${l.crop} ${l.farmer} ${l.location} ${l.id}`.toLowerCase().includes(search.toLowerCase()));
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORE);
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (parsed && typeof parsed === 'object' && 'listings' in parsed && 'offers' in parsed && 'orders' in parsed && Array.isArray(parsed.listings) && Array.isArray(parsed.offers) && Array.isArray(parsed.orders)) setData(parsed as DemoData);
      }
      const preferences = localStorage.getItem(`${STORE}-preferences`);
      if (preferences) {
        const prefs = JSON.parse(preferences) as { role?: Role; language?: Language };
        if (prefs.role && ['farmer', 'buyer', 'operator'].includes(prefs.role)) setRole(prefs.role);
        if (prefs.language && ['en', 'te', 'hi'].includes(prefs.language)) setLanguage(prefs.language);
      }
    } catch { setMessage('Saved demo data could not be opened. Sample data is ready.'); }
    setReady(true);
    return () => recognition.current?.stop();
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(STORE, JSON.stringify(data)); localStorage.setItem(`${STORE}-preferences`, JSON.stringify({ role, language })); }
    catch { setMessage('Browser storage is unavailable. Your demo works for this session, but will not survive a reload.'); }
  }, [data, ready, role, language]);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(''), 6500);
    return () => clearTimeout(timer);
  }, [message]);
  function switchRole(next: Role) { setRole(next); setPage('home'); setSearch(''); }
  function openEditor() { setDraft(emptyDraft()); setReviewing(false); setTranscript(''); setEditor(true); }
  function simulate() { setDraft(d => simulatedDraft(d)); setTranscript(sampleSpeech[language]); setMessage('Voice details captured. Review or edit your crop details.'); }
  function startVoice() {
    if (listening) { recognition.current?.stop(); return; }
    const Constructor = recognitionConstructor();
    if (!Constructor) { setMessage('Live voice is not supported here. Try simulated voice input or enter your details below.'); return; }
    const instance = new Constructor();
    instance.lang = languageCodes[language]; instance.continuous = false; instance.interimResults = false;
    instance.onresult = event => {
      const text = event.results[0]?.[0]?.transcript;
      if (text) { setTranscript(text); setDraft(d => parseSpeech(text, d)); setMessage('Speech captured. Please check every field before publishing.'); }
    };
    instance.onerror = () => { setListening(false); setMessage('Microphone unavailable. Simulated voice input and manual entry are ready.'); };
    instance.onend = () => setListening(false);
    recognition.current = instance;
    try { instance.start(); setListening(true); } catch { setMessage('Could not start the microphone. Try simulated voice input.'); }
  }
  function review(event: FormEvent) {
    event.preventDefault();
    const error = listingError(draft, role === 'operator');
    if (error) { setMessage(error); return; }
    setReviewing(true);
  }
  function publish() {
    const error = listingError(draft, role === 'operator');
    if (error) { setMessage(error); return; }
    const listing = { ...draft, id: uid('RD'), consent: role === 'operator' ? draft.consent : true };
    setData(d => ({ ...d, listings: [listing, ...d.listings] }));
    setEditor(false); setPage('listings'); setMessage(`Listing published! Reference: ${listing.id}`);
  }
  function submitOffer(event: FormEvent) {
    event.preventDefault();
    if (!selected) return;
    const current = data.listings.find(l => l.id === selected.id);
    if (!current) return;
    const error = offerError(current, offerQuantity, offerPrice, offerBuyer);
    if (error) { setMessage(error); return; }
    setData(d => ({ ...d, offers: [{ id: uid('OF'), listingId: selected.id, buyer: offerBuyer.trim(), quantity: offerQuantity, price: offerPrice, status: 'Pending' }, ...d.offers] }));
    setSelected(null); setMessage('Offer sent to the farmer. You can find it in Farmer View.');
  }
  function accept(id: string) {
    try {
      const updated = acceptOffer(data, id, uid('OR'));
      setData(updated); setConfirmation(updated.orders[0] ?? null);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not accept this offer.'); }
  }
  function listingText(l: Listing) { return `${l.crop}. ${l.quantity} bags, ${l.weight} kilograms each. ${money(l.price)} per bag. ${l.location}. ${l.quality} quality. Harvest ${l.availability}.`; }
  function orderText(o: Order) { return `Order ${o.id} confirmed. ${o.quantity} bags of ${o.crop} for ${o.buyer}. ${money(o.price)} per bag. Total ${money(o.total)}. ${o.location}.`; }
  function openListing(l: Listing) { setSelected(l); setOfferQuantity(Math.min(50, l.quantity)); setOfferPrice(l.price); }
  const nav = [
    { page: 'home' as const, label: role === 'buyer' ? t.marketplace : t.home, icon: role === 'buyer' ? ShoppingBag : Leaf },
    ...(role !== 'buyer' ? [{ page: 'listings' as const, label: 'My listings', icon: Wheat }, { page: 'offers' as const, label: 'Buyer offers', icon: Handshake }] : []),
    { page: 'orders' as const, label: t.orders, icon: Package },
  ];
  function cropCard(l: Listing) {
    return <article className="listing-card" key={l.id}>
      <div className="listing-top"><CropIcon category={l.category} /><span className="status-pill"><span />{l.availability === 'Ready' ? 'Ready to sell' : l.availability}</span></div>
      <h3>{l.crop}</h3><p className="location"><MapPin size={13} />{l.location}</p>
      <div className="listing-farmer"><span className="mini-avatar">{l.farmer.split(' ').map(n => n[0]).join('')}</span>{l.farmer}<BadgeCheck size={14} /></div>
      <div className="crop-facts"><Detail label="Available" value={`${l.quantity} bags`} /><Detail label="Bag weight" value={`${l.weight} kg`} /><Detail label="Quality" value={l.quality} /></div>
      <div className="listing-price"><div><strong>{money(l.price)}<small> / bag</small></strong><span>{money(l.price / l.weight)} / kg · Sample price</span></div><Button variant="outline" size="icon" title="View crop details" aria-label={`View ${l.crop} ${l.id}`} onClick={() => openListing(l)}><ArrowRight /></Button></div>
      <span className="listing-reference">{l.id}{l.owner ? ' · Your listing' : ''}</span>
    </article>;
  }
  function ordersView() {
    return <section className="content-section"><div className="section-heading"><div><span className="eyebrow">YOUR TRADE, AT A GLANCE</span><h1>{t.orders}</h1><p>Every agreement, in one place.</p></div><span className="count-label">{data.orders.length} confirmed</span></div>
      <div className="order-list">{data.orders.map(o => <article className="order-row" key={o.id}><CropIcon category="Paddy" /><div className="order-main"><span className="listing-reference">{o.id}</span><h3>{o.crop}</h3><p>{o.buyer} · {o.location}</p></div><div><strong>{money(o.total)}</strong><p>{o.quantity} bags × {money(o.price)}</p></div><span className="status-pill"><Check size={13} />Confirmed</span><Button variant="ghost" size="icon" title="Read order aloud" onClick={() => speak(orderText(o), language, setMessage)}><Volume2 /></Button><Button variant="outline" size="sm" onClick={() => setConfirmation(o)}>View order</Button></article>)}</div></section>;
  }
  function offersView() {
    const offers = data.offers.filter(o => owned.some(l => l.id === o.listingId));
    return <section className="content-section"><div className="section-heading"><div><span className="eyebrow">BETTER CONNECTIONS, FAIRER TRADE</span><h1>Buyer offers</h1><p>Review offers and choose what works for you.</p></div><span className="count-label">{pending.length} awaiting review</span></div>
      {!offers.length && <div className="empty-state"><Handshake /><h3>No offers yet</h3><p>Your published crops are visible to buyers.</p></div>}
      <div className="offer-list">{offers.map(o => { const listing = data.listings.find(l => l.id === o.listingId); return <article className="offer-card" key={o.id}><div className="offer-header"><span className="icon-tile"><Handshake /></span><div><h3>{o.buyer}</h3><p>{listing?.crop} · {o.listingId}</p></div><span className={`status-pill ${o.status === 'Pending' ? 'pending-pill' : ''}`}>{o.status}</span></div><div className="offer-facts"><Detail label="Quantity requested" value={`${o.quantity} bags`} /><Detail label="Offer per bag" value={money(o.price)} /><Detail label="Total offer" value={money(o.quantity * o.price)} /></div><div className="offer-actions"><Button variant="ghost" onClick={() => speak(`${o.buyer} offers ${money(o.price)} per bag for ${o.quantity} bags of ${listing?.crop}. Total ${money(o.quantity * o.price)}.`, language, setMessage)}><Volume2 />{t.aloud}</Button>{o.status === 'Pending' && <><Button variant="outline" onClick={() => setData(d => ({ ...d, offers: d.offers.map(item => item.id === o.id ? { ...item, status: 'Rejected' } : item) }))}>{t.reject}</Button><Button onClick={() => accept(o.id)}><Check />{t.accept}</Button></>}</div></article>; })}</div></section>;
  }
  const isMarket = page === 'market' || (role === 'buyer' && page === 'home');
  return <div className="app-shell">
    <header className="topbar"><div className="topbar-inner"><a className="brand" href="/" aria-label="RythuDirect home"><span className="brand-mark"><Sprout /></span><span>Rythu<span className="brand-direct">Direct</span><small>ROOTED IN TRUST.</small></span></a>
      <div className="role-switcher" aria-label="Application role">{(['farmer', 'buyer', 'operator'] as const).map(r => { const Icon = r === 'farmer' ? Tractor : r === 'buyer' ? ShoppingBag : Users; return <Button variant={role === r ? 'roleActive' : 'role'} key={r} onClick={() => switchRole(r)} aria-pressed={role === r}><Icon /><span>{t[r]}</span></Button>; })}</div>
      <div className="topbar-tools"><label className="language-select"><Globe2 size={16} /><select aria-label="Language" value={language} onChange={e => setLanguage(e.target.value as Language)}><option value="en">English</option><option value="te">తెలుగు</option><option value="hi">हिन्दी</option></select></label><Button variant="ghost" size="icon" title="Buyer notifications" aria-label="Buyer notifications" onClick={() => { setRole('farmer'); setPage('offers'); }} className="notification-button"><Bell />{pending.length > 0 && <i />}</Button><span className="avatar">RK</span></div>
    </div></header>
    <div className="subnav"><div className="subnav-inner"><nav>{nav.map(n => <Button key={n.page} variant="ghost" className={`nav-item ${page === n.page ? 'nav-current' : ''}`} onClick={() => setPage(n.page)}><n.icon />{n.label}{n.page === 'offers' && pending.length > 0 && <span className="nav-count">{pending.length}</span>}</Button>)}</nav><span className="demo-badge"><span />HACKATHON DEMO</span></div></div>
    <main className="main-content">
      {page === 'home' && role !== 'buyer' && <>
        <section className="greeting"><div><span className="eyebrow"><span className="little-sun">☀</span> A GOOD DAY TO GROW</span><h1>{role === 'operator' ? 'Welcome, service partner.' : 'Namaste, Rajesh.'}<span className="greeting-leaf"><Leaf /></span></h1><p>{role === 'operator' ? 'A little assistance. A world of opportunity for farmers.' : 'Your harvest. Your price. Your marketplace.'}</p></div><span className="location-tag"><MapPin size={15} /> Kakinada, Andhra Pradesh</span></section>
        <section className="harvest-banner"><img src={fieldImage} alt="Farmer overlooking green paddy fields in Andhra Pradesh" width={1536} height={1024} /><div className="banner-shade" /><div className="banner-content"><span className="banner-eyebrow"><AudioLines size={16} /> A VOICE FOR EVERY FARMER</span><h2>A better harvest<br />starts with your voice.</h2><p>Speak in your language. Connect with buyers.<br className="desktop-break" /> Sell your crop with confidence.</p><Button variant="harvest" size="lg" onClick={openEditor}><Mic />{role === 'operator' ? 'Create assisted listing' : 'Start selling'}<ArrowRight /></Button><span className="banner-languages">తెలుగు <i /> हिन्दी <i /> English</span></div><span className="banner-seal"><ShieldCheck size={18} />Direct connections. No middlemen.</span></section>
        <section className="quick-actions" aria-label="Farmer actions">{[
          { title: role === 'operator' ? 'Register & list crop' : t.sell, desc: 'Turn your harvest into opportunity', icon: Mic, action: openEditor, tone: 'green' },
          { title: t.buyers, desc: 'Connect with trusted crop buyers', icon: Users, action: () => setPage('market'), tone: 'gold' },
          { title: t.orders, desc: 'Keep track of your crop sales', icon: Package, action: () => setPage('orders'), tone: 'earth' },
          { title: t.help, desc: 'A helping hand, whenever you need', icon: Headphones, action: () => setHelp(true), tone: 'blue' },
        ].map(action => <Button variant="action" key={action.title} onClick={action.action}><span className={`action-icon ${action.tone}`}><action.icon /></span><span className="action-copy"><strong>{action.title}</strong><small>{action.desc}</small></span><ChevronRight className="action-arrow" /></Button>)}</section>
        <section className="activity-section"><div className="section-heading compact"><h2>Your farm at a glance</h2><span className="live-label"><span />All caught up, all connected</span></div><div className="stats-grid"><div className="stat"><span className="stat-icon"><Wheat /></span><div><span>Active listings</span><strong>{owned.filter(l => l.quantity > 0).length.toString().padStart(2, '0')}</strong></div><Button variant="ghost" size="icon" title="View listings" onClick={() => setPage('listings')}><ArrowRight /></Button></div><div className="stat"><span className="stat-icon gold"><Handshake /></span><div><span>New buyer offers</span><strong>{pending.length.toString().padStart(2, '0')}<small>Awaiting your review</small></strong></div><Button variant="ghost" size="icon" title="View offers" onClick={() => setPage('offers')}><ArrowRight /></Button></div><div className="stat"><span className="stat-icon earth"><BadgeCheck /></span><div><span>Confirmed orders</span><strong>{data.orders.length.toString().padStart(2, '0')}</strong></div><Button variant="ghost" size="icon" title="View orders" onClick={() => setPage('orders')}><ArrowRight /></Button></div><div className="stat"><span className="stat-icon"><TrendingUp /></span><div><span>Total trade value</span><strong className="money-stat">{money(total)}</strong><small>From confirmed orders</small></div></div></div></section>
        <section className="home-listings"><div className="section-heading compact"><div><h2>Your recent listings</h2><p>Fresh from your farm, ready for the market.</p></div><Button variant="link" onClick={() => setPage('listings')}>View all listings<ArrowRight /></Button></div><div className="listing-grid">{owned.slice(0, 2).map(cropCard)}<div className="new-listing"><span className="new-listing-icon"><Plus /></span><h3>Your next harvest belongs here.</h3><p>A few words can open new doors.</p><Button variant="outline" onClick={openEditor}><Plus />Add a crop listing</Button></div></div></section>
      </>}
      {(isMarket || page === 'listings') && <section className="content-section"><div className="section-heading"><div><span className="eyebrow">FRESH FROM THE FARM</span><h1>{page === 'listings' ? 'My crop listings' : t.marketplace}</h1><p>{page === 'listings' ? 'Your harvest, open for opportunity.' : 'Good crops. Real farmers. Direct connections.'}</p></div>{role !== 'buyer' && <Button onClick={openEditor}><Plus />{t.sell}</Button>}</div><div className="market-toolbar"><div className="search-input"><Search size={18} /><input aria-label="Search crops" placeholder="Search crops, farmers or locations…" value={search} onChange={e => setSearch(e.target.value)} /></div><div className="filter-tabs">{['All crops', 'Paddy', 'Chilli', 'Turmeric'].map(f => <Button key={f} variant={filter === f ? 'secondary' : 'ghost'} onClick={() => setFilter(f)}>{f}</Button>)}</div></div><div className="market-meta"><span>{(page === 'listings' ? visible.filter(l => l.owner) : visible).length} available listings</span><span><ShieldCheck size={14} />All prices are illustrative</span></div><div className="listing-grid">{(page === 'listings' ? visible.filter(l => l.owner) : visible).map(cropCard)}</div>{!(page === 'listings' ? visible.filter(l => l.owner) : visible).length && <div className="empty-state"><Wheat /><h3>No crops found</h3><p>Try another crop or location.</p><Button variant="outline" onClick={() => { setSearch(''); setFilter('All crops'); }}>Clear filters</Button></div>}</section>}
      {page === 'orders' && ordersView()}{page === 'offers' && offersView()}
    </main>
    <footer className="footer"><div><Sprout size={16} /><span>Growing trust. Connecting harvests.</span></div><span>Sample data & prices · Not live market information</span><Button variant="ghost" size="sm" onClick={() => setResetOpen(true)}><RotateCcw size={13} />Reset Demo</Button></footer>
    {message && <div className="toast-message" role="status"><CheckCircle2 size={20} /><span>{message}</span><Button variant="ghost" size="icon" onClick={() => setMessage('')} aria-label="Dismiss message"><X /></Button></div>}
    <Dialog open={editor} onOpenChange={open => { setEditor(open); if (!open) { recognition.current?.stop(); setListening(false); } }}><DialogContent className="editor-dialog"><DialogTitle>{reviewing ? 'Review your crop listing' : role === 'operator' ? 'Assisted farmer listing' : t.sell}</DialogTitle><DialogDescription>{reviewing ? 'One final check before your harvest meets the market.' : 'Your crop, in your words.'}</DialogDescription>
      {!reviewing ? <form onSubmit={review}><div className="voice-panel"><div className="voice-panel-heading"><span><AudioLines size={18} />Voice crop listing</span><select aria-label="Voice language" value={language} onChange={e => setLanguage(e.target.value as Language)}><option value="en">English</option><option value="te">తెలుగు</option><option value="hi">हिन्दी</option></select></div><Button type="button" onClick={startVoice} className={listening ? 'listening' : ''}><Mic />{listening ? 'Listening… tap to stop' : t.voice}</Button><Button type="button" variant="outline" onClick={simulate}><AudioLines />{t.simulate}</Button>{transcript && <p className="transcript">“{transcript}”</p>}</div>
        {role === 'operator' && <div className="assisted-fields"><Field label="Farmer name"><input required value={draft.farmer} onChange={e => setDraft(d => ({ ...d, farmer: e.target.value }))} /></Field><Field label="Farmer contact"><input required type="tel" value={draft.contact} onChange={e => setDraft(d => ({ ...d, contact: e.target.value }))} /></Field></div>}
        <div className="form-grid"><Field label="Crop & variety"><input required placeholder="e.g. Sona Masoori Paddy" value={draft.crop} onChange={e => setDraft(d => ({ ...d, crop: e.target.value }))} /></Field><Field label="Crop category"><select value={draft.category} onChange={e => setDraft(d => ({ ...d, category: e.target.value }))}><option>Paddy</option><option>Chilli</option><option>Turmeric</option><option>Other</option></select></Field><Field label="Quantity (bags)"><input required type="number" min="1" step="1" value={draft.quantity || ''} onChange={e => setDraft(d => ({ ...d, quantity: Number(e.target.value) }))} /></Field><Field label="Bag weight (kg)"><input required type="number" min="0.1" step="0.1" value={draft.weight || ''} onChange={e => setDraft(d => ({ ...d, weight: Number(e.target.value) }))} /></Field><Field label="Expected price (₹ / bag)"><input required type="number" min="1" step="0.01" value={draft.price || ''} onChange={e => setDraft(d => ({ ...d, price: Number(e.target.value) }))} /></Field><Field label="Location"><input required value={draft.location} onChange={e => setDraft(d => ({ ...d, location: e.target.value }))} /></Field><Field label="Quality"><select value={draft.quality} onChange={e => setDraft(d => ({ ...d, quality: e.target.value }))}><option>Premium</option><option>Standard</option></select></Field><Field label="Harvest availability"><select value={draft.availability} onChange={e => setDraft(d => ({ ...d, availability: e.target.value }))}><option>Ready</option><option>Within 7 days</option><option>Within 30 days</option></select></Field></div>
        {role === 'operator' && <label className="consent-label"><input type="checkbox" checked={draft.consent} onChange={e => setDraft(d => ({ ...d, consent: e.target.checked }))} required /><span>Farmer consents to publishing these details and receiving buyer offers.</span></label>}
        <div className="dialog-actions"><Button type="button" variant="ghost" onClick={() => speak(listingText(draft), language, setMessage)}><Volume2 />{t.aloud}</Button><Button type="submit">{t.review}<ArrowRight /></Button></div></form> : <><div className="review-header"><CropIcon category={draft.category} /><div><h3>{draft.crop}</h3><p><MapPin size={14} />{draft.location}</p></div></div><div className="review-grid"><Detail label="Quantity" value={`${draft.quantity} bags`} /><Detail label="Bag weight" value={`${draft.weight} kg`} /><Detail label="Expected price" value={`${money(draft.price)} / bag`} /><Detail label="Price per kilogram" value={money(draft.price / draft.weight)} /><Detail label="Quality" value={draft.quality} /><Detail label="Harvest" value={draft.availability} /><Detail label="Farmer" value={draft.farmer} />{role === 'operator' && <Detail label="Consent" value="Recorded" />}</div><p className="sample-notice"><ShieldCheck size={15} />Illustrative price. No payment is collected.</p><div className="dialog-actions"><Button variant="outline" onClick={() => setReviewing(false)}>Edit details</Button><Button variant="ghost" size="icon" title="Read listing aloud" onClick={() => speak(listingText(draft), language, setMessage)}><Volume2 /></Button><Button onClick={publish}><Check />{t.publish}</Button></div></>}
    </DialogContent></Dialog>
    <Dialog open={selected !== null} onOpenChange={open => { if (!open) setSelected(null); }}><DialogContent><DialogTitle>{selected?.crop ?? 'Crop details'}</DialogTitle><DialogDescription>{selected?.location} · {selected?.id}</DialogDescription>{selected && <><div className="review-grid"><Detail label="Farmer" value={selected.farmer} /><Detail label="Available quantity" value={`${selected.quantity} bags`} /><Detail label="Bag weight" value={`${selected.weight} kg`} /><Detail label="Quality" value={selected.quality} /><Detail label="Expected price" value={`${money(selected.price)} / bag`} /><Detail label="Per kilogram" value={money(selected.price / selected.weight)} /><Detail label="Harvest" value={selected.availability} /></div><Button variant="ghost" onClick={() => speak(listingText(selected), language, setMessage)}><Volume2 />{t.aloud}</Button>{role === 'buyer' ? <form onSubmit={submitOffer} className="offer-form"><h3>Make an offer</h3><Field label="Buyer / rice mill name"><input required value={offerBuyer} onChange={e => setOfferBuyer(e.target.value)} /></Field><div className="form-grid"><Field label="Quantity requested (bags)"><input required type="number" min="1" max={selected.quantity} step="1" value={offerQuantity || ''} onChange={e => setOfferQuantity(Number(e.target.value))} /></Field><Field label="Offered price (₹ / bag)"><input required type="number" min="1" step="0.01" value={offerPrice || ''} onChange={e => setOfferPrice(Number(e.target.value))} /></Field></div><div className="offer-total"><span>Total offer value</span><strong>{money(offerQuantity * offerPrice)}</strong></div><Button type="submit" className="w-full"><Handshake />Submit offer</Button></form> : <div className="sample-notice"><ShieldCheck size={16} />{selected.owner ? 'Your listing is visible in the buyer marketplace.' : 'Switch to Buyer / Rice Mill to make an offer.'}</div>}<p className="small-muted">Sample listing and illustrative prices. No live market data.</p></>}</DialogContent></Dialog>
    <Dialog open={confirmation !== null} onOpenChange={open => { if (!open) setConfirmation(null); }}><DialogContent>{confirmation && <><div className="confirmation-heading"><span><CheckCircle2 /></span><DialogTitle>Order confirmed!</DialogTitle><DialogDescription>A good harvest. A great connection.</DialogDescription></div><span className="confirmation-ref">{confirmation.id}</span><div className="review-grid"><Detail label="Crop" value={confirmation.crop} /><Detail label="Buyer" value={confirmation.buyer} /><Detail label="Quantity" value={`${confirmation.quantity} bags`} /><Detail label="Agreed price" value={`${money(confirmation.price)} / bag`} /><Detail label="Location" value={confirmation.location} /><Detail label="Status" value="Confirmed" /></div><div className="offer-total"><span>Total order value</span><strong>{money(confirmation.total)}</strong></div><div className="dialog-actions"><Button variant="ghost" onClick={() => speak(orderText(confirmation), language, setMessage)}><Volume2 />{t.aloud}</Button><Button onClick={() => { setConfirmation(null); setPage('orders'); }}><Package />{t.orders}</Button></div><p className="small-muted">Demo confirmation only. No payment or delivery is arranged.</p></>}</DialogContent></Dialog>
    <Dialog open={help} onOpenChange={setHelp}><DialogContent><DialogTitle>We’re here for your harvest.</DialogTitle><DialogDescription>A helping hand for every farmer.</DialogDescription><div className="help-option"><Mic /><div><h3>Voice or manual listing</h3><p>Telugu, Hindi and English are available. If your microphone is unavailable, use the sample voice input or fill in the crop details.</p></div></div><div className="help-option"><Users /><div><h3>Assisted farmer service</h3><p>A service centre operator can record your contact, consent and crop details with you.</p></div></div><Button onClick={() => { setHelp(false); setRole('operator'); setPage('home'); openEditor(); }}>Visit service centre<ArrowRight /></Button><p className="small-muted">Hackathon demo · Sample farmers, buyers and prices.</p></DialogContent></Dialog>
    <Dialog open={resetOpen} onOpenChange={setResetOpen}><DialogContent><DialogTitle>Reset the demo?</DialogTitle><DialogDescription>Your added listings, offers and orders will be removed from this browser. Original sample data will be restored.</DialogDescription><div className="dialog-actions"><Button variant="outline" onClick={() => setResetOpen(false)}>Keep my data</Button><Button onClick={() => { setData(seedData()); setRole('farmer'); setLanguage('en'); setPage('home'); setSearch(''); setFilter('All crops'); setResetOpen(false); setMessage('Demo reset. Fresh sample data is ready.'); }}><RotateCcw />Reset Demo</Button></div></DialogContent></Dialog>
  </div>;
}
