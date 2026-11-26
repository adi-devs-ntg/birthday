(() => {
  const screens = {
    intro: document.getElementById("screen-intro"),
    no: document.getElementById("screen-no"),
    main: document.getElementById("screen-main"),
  };

  const preloader = document.getElementById("preloader");
  const progressFill = document.getElementById("progress-fill");
  const progressText = document.getElementById("progress-text");
  const bgMusic = document.getElementById("bg-music");
  const btnMusic = document.getElementById("btn-music");
  const memoryVideo = document.getElementById("memory-video");
  let musicPlaying = false;

  // Preload all images, audio, and video before revealing the page
  async function preloadAllAssets() {
    const imagePaths = [
      "assets/cats/cat-surprise.png",
      "assets/cats/cat-angry.png",
      "assets/cats/cat-birthday.png",
      "assets/cats/cat-bouquets.png",
      "assets/cats/cat-cake.png",
      "assets/cats/cat-tulips.png",
      "assets/cats/cat-beluga.png",
      "assets/cats/cat-cool.png",
      "assets/photos/jayesh-photo.png",
    ];

    const mediaTargets = [
      { url: "assets/audio/bg-music.mp3", el: bgMusic, fallback: "assets/audio/bg-music.mp3" },
      { url: "assets/photos/jayesh-video.mp4", el: memoryVideo, fallback: "assets/photos/jayesh-video.mp4" },
    ];

    const totalItems = imagePaths.length + mediaTargets.length;
    const itemProgress = new Array(totalItems).fill(0);

    const updateBar = () => {
      const sum = itemProgress.reduce((acc, v) => acc + v, 0);
      const pct = Math.min(100, Math.round((sum / totalItems) * 100));
      progressFill.style.width = `${pct}%`;
      progressText.textContent = `${pct}%`;
    };

    const loadImage = (src, idx) =>
      new Promise((resolve) => {
        const img = new Image();
        img.onload = async () => {
          if (img.decode) {
            await img.decode().catch(() => {});
          }
          itemProgress[idx] = 1;
          updateBar();
          resolve();
        };
        img.onerror = () => {
          itemProgress[idx] = 1;
          updateBar();
          resolve();
        };
        img.src = src;
      });

    const loadMedia = async (target, idx) => {
      try {
        const res = await fetch(target.url);
        if (!res.ok || !res.body) {
          throw new Error("Fetch failed");
        }
        const contentLength = Number(res.headers.get("content-length")) || 0;
        const reader = res.body.getReader();
        const chunks = [];
        let received = 0;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
          received += value.length;
          if (contentLength > 0) {
            itemProgress[idx] = Math.min(0.99, received / contentLength);
            updateBar();
          }
        }

        const blob = new Blob(chunks, { type: res.headers.get("content-type") || undefined });
        target.el.src = URL.createObjectURL(blob);
      } catch {
        target.el.src = target.fallback;
      } finally {
        itemProgress[idx] = 1;
        updateBar();
      }
    };

    await Promise.all([
      ...imagePaths.map((src, i) => loadImage(src, i)),
      ...mediaTargets.map((m, i) => loadMedia(m, imagePaths.length + i)),
    ]);

    progressFill.style.width = "100%";
    progressText.textContent = "100%";
    showScreen("intro");
    preloader.classList.add("is-done");
    setTimeout(() => {
      preloader.hidden = true;
    }, 450);
  }

  function setMusicState(shouldPlay) {
    if (shouldPlay) {
      bgMusic.play().then(() => {
        musicPlaying = true;
        btnMusic.textContent = "🔊";
        btnMusic.setAttribute("aria-pressed", "true");
        btnMusic.setAttribute("aria-label", "Turn music off");
      }).catch(() => {
        musicPlaying = false;
        btnMusic.textContent = "🔇";
        btnMusic.setAttribute("aria-pressed", "false");
        btnMusic.setAttribute("aria-label", "Turn music on");
      });
    } else {
      bgMusic.pause();
      musicPlaying = false;
      btnMusic.textContent = "🔇";
      btnMusic.setAttribute("aria-pressed", "false");
      btnMusic.setAttribute("aria-label", "Turn music on");
    }
  }

  function showScreen(targetKey) {
    Object.entries(screens).forEach(([key, el]) => {
      const isTarget = key === targetKey;
      el.hidden = !isTarget;
      el.classList.toggle("screen--active", isTarget);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (targetKey === "main") {
      requestAnimationFrame(updateCinemaScroll);
    }
  }

  // Soft confetti burst in dusty-rose, blush, cream, and gold tones
  const canvas = document.getElementById("celebration-canvas");
  const ctx = canvas.getContext("2d");
  const palette = ["#9e3b52", "#ce7a86", "#f3c2c9", "#f7d996", "#ffffff"];
  let particles = [];
  let animationId = null;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function launchConfetti(count = 75) {
    resizeCanvas();
    for (let i = 0; i < count; i += 1) {
      particles.push({
        x: Math.random() * canvas.width,
        y: -12 - Math.random() * 60,
        vx: (Math.random() - 0.5) * 3.5,
        vy: 2.2 + Math.random() * 3.6,
        size: 5 + Math.random() * 6,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.16,
        color: palette[i % palette.length],
        alpha: 1,
      });
    }
    if (!animationId) {
      animationId = requestAnimationFrame(stepConfetti);
    }
  }

  function stepConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles = particles.filter((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.04;
      p.rotation += p.spin;
      if (p.y > canvas.height * 0.78) {
        p.alpha -= 0.025;
      }

      if (p.alpha <= 0 || p.y > canvas.height + 20) {
        return false;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
      ctx.restore();
      return true;
    });

    if (particles.length > 0) {
      animationId = requestAnimationFrame(stepConfetti);
    } else {
      animationId = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  // Scroll-driven cinematic video sequence
  const cinemaTrack = document.getElementById("cinema-track");
  const cinemaStage = document.getElementById("cinema-stage");
  const cinemaTitle = document.getElementById("cinema-title");
  const cinemaRotate = document.getElementById("cinema-rotate");
  const cinemaVideoWrap = document.getElementById("cinema-video-wrap");

  function updateCinemaScroll() {
    if (screens.main.hidden) return;

    const rect = cinemaTrack.getBoundingClientRect();
    const scrollable = Math.max(1, cinemaTrack.offsetHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, -rect.top / scrollable));

    const showTitle = progress < 0.28;
    const showRotate = progress >= 0.28 && progress < 0.50;
    const showVideo = progress >= 0.50 && progress < 0.90;

    cinemaTitle.classList.toggle("is-visible", showTitle);
    cinemaRotate.classList.toggle("is-visible", showRotate);
    cinemaVideoWrap.classList.toggle("is-fullscreen", showVideo);
    cinemaStage.classList.toggle("is-cinema-dark", showVideo);

    if (showVideo) {
      if (memoryVideo.paused) {
        memoryVideo.play().catch(() => {});
      }
    } else if (!memoryVideo.paused) {
      memoryVideo.pause();
    }
  }

  // Make all stickers draggable with mouse or touch
  function initDraggableStickers() {
    document.querySelectorAll(".draggable-cat").forEach((sticker) => {
      let startX = 0;
      let startY = 0;
      let offsetX = 0;
      let offsetY = 0;
      let dragging = false;

      sticker.addEventListener("pointerdown", (e) => {
        dragging = true;
        startX = e.clientX - offsetX;
        startY = e.clientY - offsetY;
        sticker.classList.add("is-dragging");
        sticker.setPointerCapture(e.pointerId);
      });

      sticker.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        offsetX = e.clientX - startX;
        offsetY = e.clientY - startY;
        sticker.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0)`;
      });

      const endDrag = () => {
        dragging = false;
        sticker.classList.remove("is-dragging");
      };

      sticker.addEventListener("pointerup", endDrag);
      sticker.addEventListener("pointercancel", endDrag);
    });
  }

  // Wire buttons
  document.getElementById("btn-yes").addEventListener("click", () => {
    showScreen("main");
    launchConfetti(85);
    btnMusic.hidden = false;
    setMusicState(true);
  });

  document.getElementById("btn-no").addEventListener("click", () => {
    showScreen("no");
  });

  document.getElementById("btn-try-again").addEventListener("click", () => {
    showScreen("intro");
  });

  document.getElementById("btn-confetti").addEventListener("click", () => {
    launchConfetti(65);
  });

  document.getElementById("btn-replay").addEventListener("click", () => {
    setMusicState(false);
    btnMusic.hidden = true;
    showScreen("intro");
  });

  btnMusic.addEventListener("click", () => {
    setMusicState(!musicPlaying);
  });

  window.addEventListener("scroll", updateCinemaScroll, { passive: true });
  window.addEventListener("resize", () => {
    resizeCanvas();
    updateCinemaScroll();
  });

  initDraggableStickers();
  preloadAllAssets();
})();
