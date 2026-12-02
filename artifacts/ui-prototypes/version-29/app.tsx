// v29: light-only site, English by default (?lang=zh switches to Chinese). Copy lives in content.ts; the hero film in hero.tsx.
// Below the hero: the approved product-page layout (version-30/home-apple, 2026-11-28): one idea and one clear-glass picture
// per band, no numbering, no diagrams; News flows continuously (pausing on hover/focus) while arrow buttons and dragging stay live.
import React, {Fragment, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore} from 'react';
import {createRoot} from 'react-dom/client';
import {ArrowUpRight, ArrowRight, ArrowLeft, Menu, X, Mail, Github} from 'lucide-react';
import {Sheet, SheetTrigger, SheetContent, SheetTitle, SheetDescription} from '../../../client/src/components/ui/sheet';
import Logo from '../../../client/src/components/Logo';
import data from '../discovery-data.json';
import HeroVisual from './hero';
import {copy, ICP, URLS, type L, type Lang} from './content';
import piGlass from './media/glass/pi.jpg';
import stackGlass from './media/glass/stack.jpg';
import omniknowledgePlate from './media/glass/plate-omniknowledge.jpg';
import omnischolarPlate from './media/glass/plate-omnischolar.jpg';
import ai4snewsPlate from './media/glass/plate-ai4snews.jpg';
import eulerPlate from './media/glass/plate-euler.jpg';

const plates: Record<string, string> = {omniknowledge: omniknowledgePlate, omnischolar: omnischolarPlate, ai4snews: ai4snewsPlate, euler: eulerPlate};
// Where each layer's plate sits in stack.jpg, top to bottom (percent of the picture's height).
const layerY = [19, 47, 75];
// Team members whose personal pages live under /people/<slug>/
const onSite: Record<string, string> = {'Zaoqu Liu': 'zaoqu-liu', 'Ronghao Chen': 'ronghao-chen', 'Yushuai Wu': 'yushuai-wu', 'Mingyang Yan': 'mingyang-yan'};
// Portraits whose source photo is wider than a head-and-shoulders crop.
const portraitCrop: Record<string, React.CSSProperties> = {'/team/collaborators/liu-jingping.png': {['--z' as string]: 1.8, ['--o' as string]: '49% 27%'}};

// Copy markup (see content.ts): names never break, '|' phrases stay whole, '\n' breaks the line, **x** is bold.
const inline = (text: string) => text.split(/(πAI Lab|π-HuB|Scaling Discovery|\*\*[^*]+\*\*)/).map((x, i) => i % 2
  ? (x.startsWith('**') ? <b key={i}>{x.slice(2, -2)}</b> : <span key={i} className={x === 'Scaling Discovery' ? 'nowrap sd' : 'nowrap'}>{x}</span>)
  : x);
const rich = (text: string) => text.split('\n').map((line, n) => <Fragment key={n}>{n > 0 && <br/>}{line.includes('|')
  ? line.split('|').map((x, i) => <Fragment key={i}><span className="keep">{inline(x.trimEnd())}</span>{/\s$/.test(x) ? ' ' : null}</Fragment>)
  : inline(line)}</Fragment>);

const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const longDate = (iso: string, en: boolean) => { const [y, m, d] = iso.split('-').map(Number); return en ? `${months[m - 1]} ${d}, ${y}` : `${y} 年 ${m} 月 ${d} 日`; };

// Only ?lang=zh selects Chinese; every other visit reads English.
const languageFromUrl = (): Lang => new URLSearchParams(location.search).get('lang') === 'zh' ? 'zh' : 'en';
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const subscribeMotion = (notify: () => void) => { motionPreference.addEventListener('change', notify); return () => motionPreference.removeEventListener('change', notify); };
const sectionIds = ['home', 'mission', 'research', 'work', 'news', 'team', 'contact'];
const navOwner: Record<string, string> = {research: 'research', work: 'work', news: 'news', team: 'team', contact: 'contact'};

function App() {
  const [lang, setLang] = useState<Lang>(languageFromUrl);
  const en = lang === 'en';
  const t = (l: L) => l[lang];
  const reduced = useSyncExternalStore(subscribeMotion, () => motionPreference.matches) || new URLSearchParams(location.search).get('motion') === 'reduce';
  const [menu, setMenu] = useState(false), [section, setSection] = useState('home'), [scrolled, setScrolled] = useState(false);
  const menuDestination = useRef<HTMLElement | null>(null);
  const readingAnchor = useRef<{element: HTMLElement; top: number} | null>(null);
  const gallery = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const ctlHover = useRef(false);
  const movedRecently = useRef(false);
  const marquee = useRef<{step: (dir: number) => void; togglePause: () => void; wake: () => void; measure: () => void} | null>(null);
  const [dragging, setDragging] = useState(false);
  const [galleryEnds, setGalleryEnds] = useState({start: true, end: false});

  useEffect(() => {
    document.title = t(copy.meta.title);
    document.querySelector('meta[name=description]')?.setAttribute('content', t(copy.meta.description));
  }, [lang]);
  // Language switch keeps the passage being read in place.
  useLayoutEffect(() => {
    document.documentElement.lang = en ? 'en' : 'zh-CN';
    const anchor = readingAnchor.current;
    if (anchor) { window.scrollBy({top: anchor.element.getBoundingClientRect().top - anchor.top, behavior: 'instant'}); readingAnchor.current = null; }
  }, [en]);
  const changeLanguage = () => {
    const candidates = Array.from(document.querySelectorAll<HTMLElement>('main h1, main h2, main h3, main p')).filter(el => { const r = el.getBoundingClientRect(); return r.bottom > 80 && r.top < innerHeight; });
    const element = candidates.sort((a, b) => Math.abs(a.getBoundingClientRect().top - 120) - Math.abs(b.getBoundingClientRect().top - 120))[0];
    if (element && scrollY > 1) readingAnchor.current = {element, top: element.getBoundingClientRect().top};
    const next: Lang = en ? 'zh' : 'en';
    setLang(next);
    const url = new URL(location.href);
    if (next === 'zh') url.searchParams.set('lang', 'zh'); else url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  };
  const go = (id: string, record = true) => {
    if (record && location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    setMenu(false);
    const el = document.getElementById(id);
    const heading = id === 'home' ? null : el?.querySelector<HTMLElement>('h2');
    (heading ?? el)?.scrollIntoView({behavior: reduced ? 'instant' : 'smooth', block: 'start'});
    if (heading) { heading.tabIndex = -1; if (menu) menuDestination.current = heading; else heading.focus({preventScroll: true}); }
  };
  useEffect(() => {
    const restore = () => { setLang(languageFromUrl()); const id = location.hash.slice(1); if (sectionIds.includes(id)) requestAnimationFrame(() => document.getElementById(id)?.querySelector('h2')?.scrollIntoView({behavior: 'instant'})); };
    document.fonts.ready.then(() => { const id = location.hash.slice(1); if (sectionIds.includes(id) && id !== 'home') document.getElementById(id)?.querySelector('h2')?.scrollIntoView({behavior: 'instant'}); });
    addEventListener('popstate', restore);
    return () => removeEventListener('popstate', restore);
  }, []);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(scrollY > 8);
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) { setSection('contact'); return; }
      const probe = innerHeight * 0.32;
      const current = sectionIds.find(id => { const r = document.getElementById(id)?.getBoundingClientRect(); return r && r.top <= probe && r.bottom > probe; });
      if (current) setSection(current);
    };
    const track = () => { if (!frame) frame = requestAnimationFrame(update); };
    addEventListener('scroll', track, {passive: true}); addEventListener('resize', track); track();
    return () => { removeEventListener('scroll', track); removeEventListener('resize', track); if (frame) cancelAnimationFrame(frame); };
  }, []);
  // News gallery: continuous seamless flow by default (paused on hover, keyboard focus, off-screen or hidden tab),
  // with arrow buttons, trackpad horizontal scroll and pointer dragging; falls back to static snap scroll under reduced motion.
  useEffect(() => {
    const g = gallery.current;
    if (!g || !reduced) return;
    const state = () => setGalleryEnds({start: g.scrollLeft <= 2, end: g.scrollLeft >= g.scrollWidth - g.clientWidth - 2});
    const trackScroll = () => requestAnimationFrame(state);
    g.addEventListener('scroll', trackScroll, {passive: true}); addEventListener('resize', trackScroll); state();
    return () => { g.removeEventListener('scroll', trackScroll); removeEventListener('resize', trackScroll); };
  }, [lang, reduced]);

  useEffect(() => {
    const g = gallery.current, tr = track.current;
    if (!g || !tr || reduced) {
      marquee.current = null;
      setDragging(false);
      if (tr) tr.style.transform = '';
      return;
    }
    const sets = tr.querySelectorAll<HTMLElement>('.gal-set');
    if (sets.length < 3) return;
    g.scrollLeft = 0;

    let cycle = 0, edge = 0, stride = 360, offset = 0, initialized = false;
    let speed = 0, glide = 0, inertia = 0;
    let visible = true, hovered = false, keyFocused = false, pointerActive = false, keyPaused = false;
    let holdUntil = 0, raf = 0, last = 0;

    const wrap = (v: number) => {
      if (cycle <= 0) return v;
      const min = edge - 2 * cycle;
      return ((((v - min) % cycle) + cycle) % cycle) + min;
    };
    const apply = () => { tr.style.transform = `translate3d(${offset}px,0,0)`; };

    const measure = () => {
      const nextCycle = sets[1].getBoundingClientRect().left - sets[0].getBoundingClientRect().left;
      const head = g.closest('section')?.querySelector<HTMLElement>('.head');
      const nextEdge = head ? Math.max(0, head.getBoundingClientRect().left - g.getBoundingClientRect().left) : 24;
      const firstLi = sets[1].querySelector<HTMLElement>('li');
      const gap = parseFloat(getComputedStyle(sets[1]).columnGap) || 20;
      stride = (firstLi?.getBoundingClientRect().width ?? 320) + gap;
      if (nextCycle <= 0) return;
      if (!initialized) {
        cycle = nextCycle;
        edge = nextEdge;
        offset = wrap(edge - nextCycle);
        initialized = true;
      } else {
        const progress = (offset - edge) / cycle;
        cycle = nextCycle;
        edge = nextEdge;
        offset = wrap(nextEdge + progress * nextCycle);
      }
      apply();
    };

    const tick = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) { last = 0; return; }
      const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
      last = now;
      if (cycle <= 0) measure();

      const baseSpeed = stride / 8.5;
      const paused = hovered || ctlHover.current || keyFocused || pointerActive || keyPaused || now < holdUntil;
      const targetSpeed = paused ? 0 : baseSpeed;
      speed += (targetSpeed - speed) * (1 - Math.exp(-dt * 10));
      if (Math.abs(speed - targetSpeed) < 0.05) speed = targetSpeed;

      let delta = -speed * dt;
      if (Math.abs(glide) > 0.2) {
        const step = glide * (1 - Math.exp(-dt * 9.5));
        delta += step;
        glide -= step;
      } else if (glide !== 0) {
        delta += glide;
        glide = 0;
      }
      if (!pointerActive && Math.abs(inertia) > 0.5) {
        delta += inertia * dt;
        inertia *= Math.exp(-dt * 5.5);
      } else if (!pointerActive) {
        inertia = 0;
      }

      if (delta !== 0) {
        offset = wrap(offset + delta);
        apply();
      }
      if (speed > 0 || glide !== 0 || Math.abs(inertia) > 0.5 || now < holdUntil) {
        raf = requestAnimationFrame(tick);
      } else {
        last = 0;
      }
    };

    const wake = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(tick); };

    marquee.current = {
      step(dir: number) {
        if (cycle <= 0) measure();
        const count = g.clientWidth < 600 ? 1 : 2;
        glide += -dir * count * stride;
        inertia = 0;
        holdUntil = performance.now() + 1100;
        wake();
      },
      togglePause() {
        keyPaused = !keyPaused;
        wake();
      },
      wake,
      measure,
    };

    measure();
    document.fonts.ready.then(measure);
    const ro = new ResizeObserver(measure);
    ro.observe(g);
    ro.observe(sets[0]);

    const io = new IntersectionObserver(entries => {
      visible = entries[entries.length - 1].isIntersecting;
      if (visible) wake();
      else if (raf) { cancelAnimationFrame(raf); raf = 0; last = 0; }
    }, {rootMargin: '160px 0px', threshold: 0});
    io.observe(g);

    const onVisibility = () => {
      if (document.hidden) { if (raf) { cancelAnimationFrame(raf); raf = 0; last = 0; } }
      else wake();
    };
    const onEnter = () => { hovered = true; wake(); };
    const onLeave = () => { hovered = false; wake(); };
    const onFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || !target.matches(':focus-visible')) return;
      keyFocused = true;
      g.scrollLeft = 0;
      if (target !== g && sets[1].contains(target)) {
        const gRect = g.getBoundingClientRect(), r = target.getBoundingClientRect();
        if (r.left < gRect.left + 16 || r.right > gRect.right - 16) {
          const leftInTrack = r.left - tr.getBoundingClientRect().left;
          offset = wrap(edge - leftInTrack);
          glide = 0;
          inertia = 0;
          apply();
        }
      }
      wake();
    };
    const onFocusOut = (e: FocusEvent) => {
      const next = e.relatedTarget as Node | null;
      if (!next || !g.contains(next)) { keyFocused = false; wake(); }
    };
    const onWheel = (e: WheelEvent) => {
      const dx = Math.abs(e.deltaX) >= Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
      if (!dx) return;
      e.preventDefault();
      glide = 0;
      inertia = 0;
      offset = wrap(offset - dx);
      apply();
      holdUntil = performance.now() + 900;
      wake();
    };

    let pid = -1, startX = 0, startY = 0, prevX = 0, prevT = 0, dragged = false;
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      pid = e.pointerId;
      startX = prevX = e.clientX;
      startY = e.clientY;
      prevT = performance.now();
      dragged = false;
      inertia = 0;
      if (e.pointerType !== 'mouse') { pointerActive = true; wake(); }
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerId !== pid) return;
      const dx = e.clientX - startX, dy = e.clientY - startY;
      if (!dragged) {
        if (Math.abs(dx) < 6) return;
        if (Math.abs(dy) > Math.abs(dx)) { pid = -1; pointerActive = false; wake(); return; }
        dragged = true;
        pointerActive = true;
        glide = 0;
        setDragging(true);
        try { g.setPointerCapture(pid); } catch { /* ignore */ }
        prevX = e.clientX;
        prevT = performance.now();
      }
      const now = performance.now();
      const stepX = e.clientX - prevX;
      const instV = (stepX / Math.max(1, now - prevT)) * 1000;
      inertia = inertia * 0.35 + instV * 0.65;
      prevX = e.clientX;
      prevT = now;
      offset = wrap(offset + stepX);
      apply();
    };
    const endPointer = (e: PointerEvent) => {
      if (e.pointerId !== pid) return;
      if (dragged) {
        if (performance.now() - prevT > 80) inertia = 0;
        inertia = Math.max(-1800, Math.min(1800, inertia));
        holdUntil = performance.now() + 900;
        setDragging(false);
        try { if (g.hasPointerCapture(pid)) g.releasePointerCapture(pid); } catch { /* ignore */ }
        movedRecently.current = true;
        setTimeout(() => { movedRecently.current = false; }, 80);
      }
      pid = -1;
      pointerActive = false;
      wake();
    };

    document.addEventListener('visibilitychange', onVisibility);
    g.addEventListener('mouseenter', onEnter);
    g.addEventListener('mouseleave', onLeave);
    g.addEventListener('focusin', onFocusIn);
    g.addEventListener('focusout', onFocusOut);
    g.addEventListener('wheel', onWheel, {passive: false});
    g.addEventListener('pointerdown', onPointerDown);
    g.addEventListener('pointermove', onPointerMove);
    g.addEventListener('pointerup', endPointer);
    g.addEventListener('pointercancel', endPointer);
    wake();

    return () => {
      marquee.current = null;
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      g.removeEventListener('mouseenter', onEnter);
      g.removeEventListener('mouseleave', onLeave);
      g.removeEventListener('focusin', onFocusIn);
      g.removeEventListener('focusout', onFocusOut);
      g.removeEventListener('wheel', onWheel);
      g.removeEventListener('pointerdown', onPointerDown);
      g.removeEventListener('pointermove', onPointerMove);
      g.removeEventListener('pointerup', endPointer);
      g.removeEventListener('pointercancel', endPointer);
      tr.style.transform = '';
    };
  }, [reduced]);

  useLayoutEffect(() => { marquee.current?.measure(); }, [lang]);

  const page = (dir: number) => {
    if (!reduced && marquee.current) { marquee.current.step(dir); return; }
    const g = gallery.current, tile = g?.querySelector('li');
    if (!g) return;
    const gap = parseFloat(getComputedStyle(tile!.parentElement!).columnGap) || 0;
    g.scrollBy({left: dir * 2 * ((tile?.getBoundingClientRect().width ?? 300) + gap), behavior: reduced ? 'instant' : 'smooth'});
  };

  const nav: [string, L][] = [['research', copy.nav.research], ['work', copy.nav.work], ['news', copy.nav.news], ['team', copy.nav.team]];
  const link = (id: string, label: L, className?: string) => <a key={id} className={className} href={'#' + id} aria-current={navOwner[section] === id ? 'location' : undefined} onClick={e => { e.preventDefault(); go(id); }}>{t(label)}</a>;
  const languageButton = <button className="language-switch" onClick={changeLanguage} lang={en ? 'zh-CN' : 'en'} aria-label={en ? '切换至中文' : 'Switch to English'}>{en ? '中文' : 'EN'}</button>;
  const research = copy.research, work = copy.work, news = copy.news, people = copy.people, contact = copy.contact;
  const newTab = t(work.newTab);

  const person = (key: string, name: string, alias: string, avatar: string, href: string | null, label?: string, external = false) => {
    const content = <>
      <div className="avatar"><img src={data.assets[avatar as keyof typeof data.assets]} alt={name} loading="lazy" decoding="async" width="480" height="600" style={portraitCrop[avatar]}/></div>
      <h4>{name}</h4>
      {!en && <p className="alias" lang="en">{alias}</p>}
    </>;
    return <li key={key} className="person">{href
      ? <a href={href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined} aria-label={label}>{content}</a>
      : content}</li>;
  };

  return <div className={'site v29' + (reduced ? ' reduced-motion' : '')}>
    <a className="skip-link" href="#mission">{t(copy.nav.skip)}</a>
    <header className={'site-nav' + (scrolled ? ' is-scrolled' : '')}>
      <div className="nav-inner">
        <a className="brand" href="#home" aria-label={t(copy.nav.home)} onClick={e => { e.preventDefault(); history.pushState(null, '', location.pathname + location.search); window.scrollTo({top: 0, behavior: reduced ? 'instant' : 'smooth'}); }}><Logo/></a>
        <nav aria-label={t(copy.nav.main)}>{nav.map(([id, label]) => link(id, label))}</nav>
        <div className="nav-actions">
          {link('contact', copy.nav.contact, 'contact-link')}
          {languageButton}
          <Sheet open={menu} onOpenChange={setMenu}>
            <SheetTrigger className="mobile-menu" aria-label={t(copy.nav.open)}><Menu size={20} strokeWidth={1.6}/></SheetTrigger>
            <SheetContent className="site-menu" onCloseAutoFocus={e => { if (menuDestination.current) { e.preventDefault(); menuDestination.current.focus({preventScroll: true}); menuDestination.current = null; } }}>
              <div className="site-menu-head"><SheetTitle><Logo/></SheetTitle><button onClick={() => setMenu(false)} aria-label={t(copy.nav.close)}><X size={20} strokeWidth={1.6}/></button></div>
              <SheetDescription className="sr-only">Scaling Discovery</SheetDescription>
              <nav aria-label={t(copy.nav.main)}>{[...nav, ['contact', copy.nav.contact] as [string, L]].map(([id, label]) => link(id, label))}</nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>

    <main>
      <section className="hero" id="home" aria-labelledby="hero-heading">
        <div className="hero-stage"><HeroVisual reduced={reduced} en={en}/></div>
        <div className="hero-copy shell">
          <h1 id="hero-heading" lang="en">Scaling Discovery</h1>
          <div className="hero-actions">
            <a className="button-primary" href="#research" onClick={e => { e.preventDefault(); go('research'); }}>{t(copy.hero.explore)}</a>
            <a className="text-link" href="#work" onClick={e => { e.preventDefault(); go('work'); }}>{t(copy.hero.work)}<ArrowRight size={17} strokeWidth={1.8} aria-hidden="true"/></a>
          </div>
        </div>
      </section>

      <section className="band mission" id="mission" aria-labelledby="mission-heading">
        <div className="shell mission-grid">
          <h2 id="mission-heading" className="mission-text">{copy.mission[lang].map((line, i) => <span key={i} className="l">{rich(line)}</span>)}</h2>
          <div className="mission-pi" aria-hidden="true"><img src={piGlass} alt="" width="1400" height="1200" loading="lazy" decoding="async"/></div>
        </div>
      </section>

      <section className="band alt research" id="research" aria-labelledby="research-heading">
        <div className="shell">
          <header className="head center">
            <h2 id="research-heading">{rich(t(research.heading))}</h2>
            <p className="lede">{rich(t(research.lede))}</p>
          </header>
          <div className="stack">
            <div className="stack-img" aria-hidden="true"><img src={stackGlass} alt="" width="1700" height="1400" loading="lazy" decoding="async"/></div>
            <ul className="layers" aria-label={t(research.label)}>{research.layers.map((layer, i) =>
              <li key={i} style={{['--y' as string]: `${layerY[i]}%`}}><h3>{t(layer.name)}</h3><p>{t(layer.text)}</p></li>)}</ul>
          </div>
        </div>
      </section>

      <section className="band work" id="work" aria-labelledby="work-heading">
        <div className="shell">
          <header className="head">
            <h2 id="work-heading">{t(work.heading)}</h2>
            <p className="lede">{t(work.intro)}</p>
          </header>
          <ul className="bento">{work.items.map(w => <li key={w.id}>
            <a className="card" href={w.url} target="_blank" rel="noopener noreferrer" aria-label={`${w.name}, ${t(w.tagline)} (${newTab})`}>
              <h3 lang="en">{w.name}</h3>
              <p>{t(w.tagline)}</p>
              <span className="go" aria-hidden="true"><ArrowUpRight size={16} strokeWidth={1.8}/></span>
              <div className="plate" aria-hidden="true"><img src={plates[w.id]} alt="" width="800" height="800" loading="lazy" decoding="async"/></div>
            </a>
          </li>)}</ul>
        </div>
      </section>

      <section className="band alt news" id="news" aria-labelledby="news-heading">
        <div className="shell">
          <header className="head row">
            <div><h2 id="news-heading">{t(news.heading)}</h2><p className="lede">{t(news.intro)}</p></div>
            <div className="gal-ctl" onMouseEnter={() => { ctlHover.current = true; marquee.current?.wake(); }} onMouseLeave={() => { ctlHover.current = false; marquee.current?.wake(); }}>
              <button type="button" className="gal-btn" onClick={() => page(-1)} disabled={reduced && galleryEnds.start} aria-label={t(news.previous)}><ArrowLeft size={18} strokeWidth={1.8}/></button>
              <button type="button" className="gal-btn" onClick={() => page(1)} disabled={reduced && galleryEnds.end} aria-label={t(news.next)}><ArrowRight size={18} strokeWidth={1.8}/></button>
            </div>
          </header>
        </div>
        <div
          className={'gallery' + (!reduced ? ' is-marquee' : '') + (dragging ? ' is-dragging' : '')}
          ref={gallery}
          tabIndex={0}
          aria-label={t(news.label)}
          onClickCapture={e => { if (movedRecently.current) { movedRecently.current = false; e.preventDefault(); e.stopPropagation(); } }}
          onDragStart={e => { if (!reduced) e.preventDefault(); }}
          onKeyDown={e => {
            if (e.key === 'ArrowLeft') { e.preventDefault(); page(-1); }
            else if (e.key === 'ArrowRight') { e.preventDefault(); page(1); }
            else if (!reduced && (e.key === 'p' || e.key === 'P') && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); marquee.current?.togglePause(); }
          }}
        >
          <div className="gal-track" ref={track}>
            {(reduced ? [1] : [0, 1, 2]).map(copyIdx => {
              const clone = copyIdx !== 1;
              return <ul key={copyIdx} className="gal-set" aria-hidden={clone || undefined}>{news.items.map(item => {
                const kind = t(item.kind === 'paper' ? news.paper : news.milestone);
                const kicker = item.date ? <time dateTime={item.date}>{longDate(item.date, en)}</time> : <span className="k" lang={item.venue ? 'en' : undefined}>{item.venue ?? kind}</span>;
                const body = <>{kicker}<h3>{inline(t(item.title))}</h3><div className="foot"><span>{item.date || item.venue ? kind : ''}</span>{item.url && <ArrowUpRight size={15} strokeWidth={1.8} aria-hidden="true"/>}</div></>;
                return <li key={item.title.en}>{item.url
                  ? <a className="tile" href={item.url} target="_blank" rel="noopener noreferrer" tabIndex={clone ? -1 : undefined} aria-label={clone ? undefined : `${t(item.title)} (${newTab})`}>{body}</a>
                  : <div className="tile">{body}</div>}</li>;
              })}</ul>;
            })}
          </div>
        </div>
      </section>

      <section className="band team" id="team" aria-labelledby="team-heading">
        <div className="shell">
          <header className="head"><h2 id="team-heading">{t(people.heading)}</h2></header>
          <ul className="people members">{data.members.map(p => {
            const slug = onSite[p.nameEn], president = p.nameEn === 'Fuchu He';
            const href = slug ? `/people/${slug}/?lang=${lang}&theme=light` : president ? URLS.heFuchu : null;
            const label = slug ? (en ? `${p.nameEn}’s personal website` : `${p.nameZh}的个人主页`) : president ? (en ? 'Fuchu He’s π-HuB profile (opens in a new tab)' : '贺福初院士的 π-HuB 官方介绍（新窗口）') : undefined;
            return person(p.nameEn, en ? p.nameEn : p.nameZh, p.nameEn, p.avatar, href, label, president);
          })}</ul>
          <h3 className="group">{t(people.collaborators)}</h3>
          <ul className="people collab">{data.collaborators.map(p => person(p.en, en ? p.en : p.zh, p.en, p.avatar, null))}</ul>
        </div>
      </section>
    </main>

    <footer className="band alt closing" id="contact" aria-labelledby="contact-heading">
      <div className="shell center">
        <h2 id="contact-heading">{rich(t(contact.heading))}</h2>
        <a className="button-primary mail" href={'mailto:' + URLS.email}><Mail size={18} strokeWidth={1.7} aria-hidden="true"/>{URLS.email}</a>
        <p className="about">{rich(t(contact.about))}</p>
      </div>
      <div className="shell footer-meta">
        <div className="footer-brand"><Logo/><span>© 2026 πAI Lab</span></div>
        <a className="icp-link" href={URLS.icp} target="_blank" rel="noopener noreferrer" lang="zh-CN">{ICP}</a>
        <a className="footer-github" href={URLS.github} target="_blank" rel="noopener noreferrer"><Github size={16} strokeWidth={1.7} aria-hidden="true"/>GitHub</a>
      </div>
    </footer>
  </div>;
}

createRoot(document.getElementById('root')!).render(<App/>);
