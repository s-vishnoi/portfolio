const playbackIcons = {
  play: '<path d="m8 5 12 7-12 7z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M9 5v14M15 5v14"/>',
  sound: '<path d="M3 9v6h4l5 4V5L7 9H3zm12-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  muted: '<path d="M3 9v6h4l5 4V5L7 9H3zm13 0 5 6m0-6-5 6"/>',
};

function setPlaybackIcon(button, icon, label) {
  if (button.getAttribute('aria-label') === label) return;
  button.setAttribute('aria-label', label);
  button.title = label;
  button.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${playbackIcons[icon]}</svg>`;
}

function addPlaybackControls(container, player, { silent = false } = {}) {
  const controls = document.createElement('div');
  controls.className = 'video-actions';

  function addButton(action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.addEventListener('click', action);
    controls.append(button);
    return button;
  }

  const playback = addButton(() => {
    if (player.isPlaying()) player.pause();
    else player.play();
  });
  const audio = silent ? null : addButton(() => {
    player.setMuted(!player.isMuted());
    sync();
  });

  function sync() {
    const playing = player.isPlaying();
    setPlaybackIcon(playback, playing ? 'pause' : 'play', playing ? 'Pause video' : 'Play video');
    if (audio) {
      const muted = player.isMuted();
      setPlaybackIcon(audio, muted ? 'muted' : 'sound', muted ? 'Unmute video' : 'Mute video');
    }
  }

  sync();
  container.prepend(controls);
  return sync;
}

function playInView(element, play, pause) {
  let visible = !('IntersectionObserver' in window);
  let active = false;
  function update() {
    const shouldPlay = visible && !document.hidden;
    if (shouldPlay === active) return;
    active = shouldPlay;
    if (active) play(() => active);
    else pause();
  }
  if (!visible) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio > 0;
      update();
    }, { threshold: [0, .01] });
    observer.observe(element);
  }
  document.addEventListener('visibilitychange', update);
  update();
}

for (const video of document.querySelectorAll('video[data-loop-player]')) {
  const soundOn = video.hasAttribute('data-sound-on');
  video.muted = !soundOn;
  video.defaultMuted = !soundOn;
  const container = document.createElement('div');
  container.className = 'loop-player';
  video.before(container);
  container.append(video);

  const sync = addPlaybackControls(container, {
    isPlaying: () => !video.paused && !video.ended,
    play: () => video.play().catch(() => {}),
    pause: () => video.pause(),
    isMuted: () => video.muted,
    setMuted: muted => {
      video.muted = muted;
      video.defaultMuted = muted;
    },
  }, { silent: video.hasAttribute('data-silent') });

  for (const event of ['play', 'pause', 'ended', 'volumechange']) {
    video.addEventListener(event, sync);
  }
  video.addEventListener('click', () => {
    if (video.paused || video.ended) video.play().catch(() => {});
    else video.pause();
  });
  video.controls = false;
  playInView(video, async isActive => {
    try {
      await video.play();
    } catch (error) {
      if (error.name !== 'NotAllowedError' || video.muted || !isActive()) return;
      video.muted = true;
      video.defaultMuted = true;
      sync();
      await video.play().catch(() => {});
    } finally {
      sync();
    }
  }, () => video.pause());
}

const youtube = document.querySelector('[data-youtube-player]');
if (youtube?.dataset.src && ['http:', 'https:'].includes(window.location.protocol)) {
  const container = youtube.parentElement;
  const embedUrl = new URL(youtube.dataset.src);
  embedUrl.searchParams.set('origin', window.location.origin);
  youtube.src = embedUrl.href;

  window.onYouTubeIframeAPIReady = () => {
    let sync = () => {};
    let failed = false;
    new window.YT.Player(youtube, {
      events: {
        onReady: ({ target }) => {
          if (failed) return;
          container.classList.add('is-ready');
          target.mute();
          sync = addPlaybackControls(container, {
            isPlaying: () => target.getPlayerState() === window.YT.PlayerState.PLAYING,
            play: () => target.playVideo(),
            pause: () => target.pauseVideo(),
            isMuted: () => target.isMuted(),
            setMuted: muted => muted ? target.mute() : target.unMute(),
          });
          playInView(youtube, () => { if (!failed) target.playVideo(); }, () => { if (!failed) target.pauseVideo(); });
        },
        onError: () => {
          failed = true;
          container.classList.remove('is-ready');
          container.querySelector('.video-actions')?.remove();
        },
        onStateChange: () => sync(),
      },
    });
  };
  const api = document.createElement('script');
  api.src = 'https://www.youtube.com/iframe_api';
  document.head.append(api);
}
