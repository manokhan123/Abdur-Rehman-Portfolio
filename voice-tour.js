// Voice tour: the browser speaks about the portfolio (Web Speech API, no API key).
(() => {
  if (!("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;

  // Names are read from the page, so new projects and certificates are spoken automatically
  const list = selector => [...document.querySelectorAll(selector)].map(el => el.textContent.trim()).join(", ");

  // [section selector, title, sentences]
  const steps = [
    ["#home", "Intro", ["Hello! Welcome to the portfolio of Abdur Rehman, also known as Mano.", "He is a web developer who is open to opportunities."]],
    ["#about", "About", ["Mano is a BS Computer Science student working toward becoming a skilled full stack developer.", "He learns by building real projects and solving errors."]],
    ["#skills", "Skills", [`His main skills are ${list(".skill span")}.`, `He also works with ${list(".tech-chips span")}.`]],
    ["#projects", "Projects", [`His projects are ${list(".project-info h3")}.`]],
    ["#education", "Education", ["He completed a Frontend Development internship at CodeAlpha.", `His certificates include ${list(".cert-info h4")}.`]],
    ["#contact", "Contact", ["To work with Mano, send him a message using this form, or visit his GitHub.", "Thank you for listening!"]]
  ];

  const button = document.getElementById("playPauseBtn");
  const icon = document.getElementById("playIcon");
  if (!button) return;
  let step = 0, line = 0, playing = false, run = 0, current;

  const speak = () => {
    const id = ++run; // older utterances are ignored after this
    synth.cancel();
    const [selector, , lines] = steps[step];
    if (line === 0) document.querySelector(selector)?.scrollIntoView({ behavior: "smooth" });

    // One sentence at a time, because some browsers cut off long speech
    current = new SpeechSynthesisUtterance(lines[line]);
    current.lang = "en-US";
    const voice = synth.getVoices().find(v => v.lang.startsWith("en"));
    if (voice) current.voice = voice;
    current.rate = 0.95;
    current.onend = () => {
      if (id !== run) return;
      if (++line >= lines.length) { line = 0; step++; }
      step < steps.length ? speak() : stop();
    };
    synth.speak(current);
  };

  const setPlaying = on => {
    playing = on;
    icon.textContent = on ? "❚❚" : "▶";
    button.setAttribute("aria-label", on ? "Pause voice tour" : "Play voice tour");
  };

  const stop = () => {
    run++;
    synth.cancel();
    step = line = 0;
    setPlaying(false);
  };

  button.addEventListener("click", () => {
    if (playing) { // pause by cancelling: more reliable on phones
      run++;
      synth.cancel();
      return setPlaying(false);
    }
    setPlaying(true);
    speak(); // starts, or resumes from the same sentence
  });

  window.addEventListener("pagehide", stop);
})();
