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

for (const video of document.querySelectorAll('video[data-loop-player]')) {
  const container = document.createElement('div');
  container.className = 'loop-player';
  video.before(container);
  container.append(video);

  const sync = addPlaybackControls(container, {
    isPlaying: () => !video.paused && !video.ended,
    play: () => video.play().catch(() => {}),
    pause: () => video.pause(),
    isMuted: () => video.muted,
    setMuted: muted => { video.muted = muted; },
  }, { silent: video.hasAttribute('data-silent') });

  for (const event of ['play', 'pause', 'ended', 'volumechange']) {
    video.addEventListener(event, sync);
  }
  video.controls = false;
}

const youtube = document.querySelector('[data-youtube-loop]');
if (youtube && ['http:', 'https:'].includes(window.location.protocol)) {
  const container = youtube.parentElement;
  const embedUrl = new URL(youtube.dataset.src);
  embedUrl.searchParams.set('origin', window.location.origin);
  youtube.src = embedUrl.href;
  container.hidden = false;

  function useYouTubeLink() {
    container.hidden = true;
  }

  window.onYouTubeIframeAPIReady = () => {
    let sync = () => {};
    new window.YT.Player(youtube, {
      events: {
        onReady: ({ target }) => {
          target.mute();
          sync = addPlaybackControls(container, {
            isPlaying: () => target.getPlayerState() === window.YT.PlayerState.PLAYING,
            play: () => target.playVideo(),
            pause: () => target.pauseVideo(),
            isMuted: () => target.isMuted(),
            setMuted: muted => muted ? target.mute() : target.unMute(),
          });
          target.playVideo();
        },
        onStateChange: ({ data, target }) => {
          if (data === window.YT.PlayerState.ENDED) {
            target.seekTo(Number(youtube.dataset.youtubeLoop), true);
            target.playVideo();
          }
          sync();
        },
        onError: useYouTubeLink,
      },
    });
  };
  const api = document.createElement('script');
  api.src = 'https://www.youtube.com/iframe_api';
  api.addEventListener('error', useYouTubeLink);
  document.head.append(api);
}
