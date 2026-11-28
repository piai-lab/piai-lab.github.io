// Hero visual: the pre-rendered "doubling" film. One glass cell divides to a 64-cell cluster and returns to one cell
// in a 12 s seamless loop (desktop 2560x1600, portrait 1080x1920). Poster underneath until the video is really
// playing; the portrait file is chosen by viewport aspect; playback pauses off-screen and in hidden tabs;
// reduced motion keeps the poster only. The film is a rendered model, not laboratory data.
import React, {useEffect, useRef, useState} from 'react';
import desktopVideo from './media/hero-desktop.mp4';
import mobileVideo from './media/hero-mobile.mp4';
import desktopPoster from './media/poster-desktop.jpg';
import mobilePoster from './media/poster-mobile.jpg';

const portraitQuery = '(max-aspect-ratio: 9/10)';
const media = {
  desktop: {video: desktopVideo, poster: desktopPoster},
  mobile: {video: mobileVideo, poster: mobilePoster},
};

export default function HeroVisual({reduced}: {reduced: boolean; en?: boolean}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [kind, setKind] = useState<'desktop' | 'mobile'>(() => (matchMedia(portraitQuery).matches ? 'mobile' : 'desktop'));
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const query = matchMedia(portraitQuery);
    const update = () => setKind(query.matches ? 'mobile' : 'desktop');
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const video = ref.current;
    if (!video || reduced) return;
    const hero = video.closest('.hero') as HTMLElement;
    const resume = video.currentTime;
    setPlaying(false);
    video.muted = true;
    video.src = media[kind].video;
    // Switching files (rotation, resize across the aspect line) keeps the film's place in the loop.
    const seek = () => { try { if (resume) video.currentTime = resume % (video.duration || 12); } catch { /* ignore */ } };
    video.addEventListener('loadedmetadata', seek, {once: true});
    const onPlaying = () => setPlaying(true);
    video.addEventListener('playing', onPlaying);
    let visible = true;
    const sync = () => {
      if (visible && !document.hidden) video.play()?.catch(() => {});
      else video.pause();
    };
    const io = new IntersectionObserver(entries => { visible = entries[entries.length - 1].isIntersecting; sync(); }, {threshold: 0.02});
    io.observe(hero);
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
      video.removeEventListener('playing', onPlaying);
      video.removeEventListener('loadedmetadata', seek);
      video.pause();
    };
  }, [kind, reduced]);

  return (
    <div className={'hero-visual' + (playing ? ' is-playing' : '')} aria-hidden="true">
      <img className="hero-poster" src={media[kind].poster} alt="" width={kind === 'mobile' ? 1080 : 2560} height={kind === 'mobile' ? 1920 : 1600} decoding="async" fetchPriority="high"/>
      {!reduced && <video ref={ref} className="hero-film" muted loop playsInline preload="auto" tabIndex={-1} poster={media[kind].poster}/>}
    </div>
  );
}
