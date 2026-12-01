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
    playback.textContent = player.isPlaying() ? 'Pause' : 'Play';
    if (audio) audio.textContent = player.isMuted() ? 'Sound on' : 'Sound off';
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
if (youtube) {
  window.onYouTubeIframeAPIReady = () => {
    let sync = () => {};
    new window.YT.Player(youtube, {
      events: {
        onReady: ({ target }) => {
          target.mute();
          sync = addPlaybackControls(youtube.parentElement, {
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
      },
    });
  };
  const api = document.createElement('script');
  api.src = 'https://www.youtube.com/iframe_api';
  document.head.append(api);
}
