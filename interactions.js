async function initializePlayer() {
  const scene = document.querySelector(".scene");
  const audio = scene.querySelector("audio");
  const controls = scene.querySelector(".enhanced-controls");
  const play = scene.querySelector(".play");
  const playLabel = play.querySelector(".play-label");
  const seek = scene.querySelector(".seek");
  const clock = scene.querySelector(".timer b");
  const notice = scene.querySelector(".player-status");
  const hint = document.querySelector(".seek-hint");
  const events = [...scene.querySelectorAll(".event")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let animation = 0;
  let requestedTime = null;

  function renderTime() {
    const time = requestedTime ?? audio.currentTime;
    const seconds = Math.min(Number(seek.max), Math.max(0, time));
    scene.style.setProperty("--progress", (seconds * 100 / Number(seek.max)) + "%");
    seek.value = seconds;
    seek.setAttribute("aria-valuetext", seconds.toFixed(1) + " s");
    clock.textContent = seconds.toFixed(1);
    events.forEach(event => {
      const active = seconds >= Number(event.dataset.start) && seconds < Number(event.dataset.end);
      event.classList.toggle("is-active", active);
    });
  }

  function animate() {
    renderTime();
    if (!audio.paused && !audio.ended && !reducedMotion.matches) {
      animation = requestAnimationFrame(animate);
    }
  }

  function refreshPlayback() {
    cancelAnimationFrame(animation);
    const playing = !audio.paused && !audio.ended;
    scene.classList.toggle("playing", playing);
    playLabel.textContent = playing ? play.dataset.pause : (audio.ended ? play.dataset.ended : play.dataset.play);
    animate();
  }

  function seekTo(time) {
    if (audio.readyState >= HTMLMediaElement.HAVE_METADATA) {
      requestedTime = null;
      audio.currentTime = time;
    } else {
      requestedTime = time;
      audio.preload = "auto";
    }
    renderTime();
  }

  function useNativeControls() {
    cancelAnimationFrame(animation);
    controls.hidden = true;
    audio.hidden = false;
    hint.hidden = true;
    notice.textContent = notice.dataset.error;
    events.forEach(event => { event.disabled = true; });
  }

  // A local Blob lets this short clip seek on static hosts without byte ranges.
  // Direct file previews use the browser's native file access.
  if (location.protocol === "http:" || location.protocol === "https:") {
    try {
      const response = await fetch(audio.getAttribute("src"));
      if (response.ok) {
        const clip = await response.blob();
        if (audio.paused && !audio.played.length && audio.currentTime === 0) {
          audio.src = URL.createObjectURL(clip);
        }
      }
    } catch {
      // The original media URL also works when a host restricts Fetch.
    }
  }
  audio.preload = "auto";
  audio.addEventListener("loadedmetadata", () => {
    if (Number.isFinite(audio.duration)) seek.max = audio.duration;
    if (requestedTime !== null) seekTo(requestedTime);
    renderTime();
  });
  audio.addEventListener("error", useNativeControls);
  audio.addEventListener("timeupdate", renderTime);
  ["play", "pause", "ended"].forEach(name => audio.addEventListener(name, refreshPlayback));
  play.addEventListener("click", async () => {
    if (!audio.paused && !audio.ended) {
      audio.pause();
      return;
    }
    if (audio.ended) seekTo(0);
    try {
      await audio.play();
    } catch (error) {
      if (error.name !== "AbortError") useNativeControls();
    }
  });
  seek.addEventListener("input", () => seekTo(Number(seek.value)));
  events.forEach(event => {
    event.disabled = false;
    event.addEventListener("click", () => seekTo(Number(event.dataset.start)));
  });
  audio.hidden = true;
  controls.hidden = false;
  hint.hidden = false;
  if (audio.error) useNativeControls();
}

function initializeResults() {
  const picker = document.querySelector(".result-picker");
  const tabs = [...picker.querySelectorAll("a")];
  const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
  picker.setAttribute("role", "tablist");
  function select(index) {
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", i === index);
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
  }
  function selectHash() {
    const index = tabs.findIndex(tab => tab.hash === location.hash);
    if (index >= 0) select(index);
    return index;
  }
  function activate(index) {
    select(index);
    const hash = tabs[index].hash;
    try {
      history.replaceState(null, "", hash);
    } catch {
      location.hash = hash;
    }
  }
  tabs.forEach((tab, index) => {
    const panel = panels[index];
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panel.id);
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
    panel.tabIndex = 0;
    tab.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      activate(index);
    });
    tab.addEventListener("keydown", event => {
      let next;
      switch (event.key) {
        case "ArrowRight": next = (index + 1) % tabs.length; break;
        case "ArrowLeft": next = (index + tabs.length - 1) % tabs.length; break;
        case "Home": next = 0; break;
        case "End": next = tabs.length - 1; break;
        default: return;
      }
      event.preventDefault();
      tabs[next].focus();
      activate(next);
    });
  });
  if (selectHash() < 0) select(0);
  window.addEventListener("hashchange", selectHash);
}

function initializeCitation() {
  const button = document.querySelector(".copy");
  const label = button.lastElementChild;
  const original = label.textContent;
  const citation = document.querySelector("#bibtex");
  const status = document.querySelector(".copy-status");
  let reset;
  button.hidden = false;
  button.addEventListener("click", async () => {
    clearTimeout(reset);
    let copied = false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(citation.textContent + "\n");
        copied = true;
      } catch {
        // File previews and some browser contexts use the selection fallback.
      }
    }
    if (!copied) {
      const range = document.createRange();
      range.selectNodeContents(citation);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      try { copied = document.execCommand("copy"); } catch { /* Keep the selection available. */ }
      if (copied) selection.removeAllRanges();
    }
    label.textContent = copied ? button.dataset.copied : original;
    status.textContent = copied ? button.dataset.copied : button.dataset.manual;
    reset = setTimeout(() => {
      label.textContent = original;
      status.textContent = "";
    }, 3200);
  });
}

function initializeNavigation() {
  const links = [...document.querySelectorAll(".masthead nav a")];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  const language = document.querySelector(".language");
  const alternate = language.getAttribute("href");
  let current = null;
  let scheduled = false;
  function update() {
    const anchor = document.querySelector(".masthead").offsetHeight + 40;
    current = null;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= anchor) current = i;
    });
    links.forEach((link, i) => {
      if (i === current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    const requested = location.hash;
    const section = current === null ? "" : links[current].hash;
    let hash = requested && requested !== "#top" && requested !== "#main" ? requested : section;
    if (hash === "#results") hash = document.querySelector('.result-picker [aria-selected="true"]').hash;
    language.setAttribute("href", alternate + hash);
    scheduled = false;
  }
  function scheduleUpdate() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(update);
  }
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("hashchange", scheduleUpdate);
  window.addEventListener("resize", scheduleUpdate);
  document.querySelector(".result-picker").addEventListener("click", scheduleUpdate);
  document.querySelector(".result-picker").addEventListener("keydown", scheduleUpdate);
  language.addEventListener("click", update);
  update();
}

initializePlayer();
initializeResults();
initializeCitation();
initializeNavigation();
