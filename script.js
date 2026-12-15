
const opening = document.getElementById("opening");
const letterScene = document.getElementById("letterScene");

const openButton = document.getElementById("openLetter");
const backButton = document.getElementById("backButton");

const letterCopy = document.getElementById("letterCopy");
const signature = document.getElementById("signature");
const closingCaption = document.getElementById("closingCaption");

const soundToggle = document.getElementById("soundToggle");
const soundLabel = document.getElementById("soundLabel");

const paragraphs = [
  "I wanted to leave you with something small, something that could express what words sometimes struggle to convey.",

  "Thank you for the conversations, the laughter, the little moments, and the happiness you brought into my days.",

  "I'm grateful that our paths crossed. Even if our time together was shorter than I might have imagined, it was still a part of my life that I will remember with fondness.",

  "I sincerely hope life brings you happiness, peace, and all the beautiful things you deserve.",

  "Thank you for having been part of my story."
];

let audioContext = null;
let noiseSource = null;
let noiseGain = null;
let soundOn = false;

let typingSession = 0;

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/* TYPEWRITER LETTER */

async function typeLetter() {
  const currentSession = ++typingSession;

  letterCopy.innerHTML = "";

  signature.classList.remove("visible");
  closingCaption.classList.remove("visible");

  const cursor = document.createElement("span");
  cursor.className = "cursor";

  letterCopy.appendChild(cursor);

  for (let p = 0; p < paragraphs.length; p++) {
    if (currentSession !== typingSession) return;

    const paragraph = document.createElement("span");
    paragraph.className = "typed-paragraph";

    letterCopy.insertBefore(paragraph, cursor);

    const text = paragraphs[p];

    if (reducedMotion) {
      paragraph.textContent = text;
    } else {
      for (let i = 0; i < text.length; i++) {
        if (currentSession !== typingSession) return;

        paragraph.textContent += text[i];

        const punctuation =
          text[i] === "," || text[i] === ".";

        await wait(punctuation ? 145 : 25);
      }
    }

    if (p < paragraphs.length - 1) {
      paragraph.appendChild(document.createElement("br"));
      paragraph.appendChild(document.createElement("br"));

      if (!reducedMotion) {
        await wait(430);
      }
    }
  }

  if (currentSession !== typingSession) return;

  cursor.remove();

  await wait(reducedMotion ? 0 : 350);

  if (currentSession !== typingSession) return;

  signature.textContent = "I love you, Aki.";
  signature.classList.add("visible");

  await wait(reducedMotion ? 0 : 500);

  if (currentSession !== typingSession) return;

  closingCaption.classList.add("visible");
}

/* OPEN LETTER */

openButton.addEventListener("click", () => {
  opening.hidden = true;

  letterScene.classList.add("visible");
  letterScene.setAttribute("aria-hidden", "false");

  window.scrollTo({
    top: 0,
    behavior: reducedMotion ? "auto" : "smooth"
  });

  typeLetter();
});

/* RETURN TO BOUQUET */

backButton.addEventListener("click", () => {
  typingSession++;

  letterScene.classList.remove("visible");
  letterScene.setAttribute("aria-hidden", "true");

  opening.hidden = false;

  window.scrollTo({
    top: 0,
    behavior: reducedMotion ? "auto" : "smooth"
  });
});

/* AMBIENT SOUND */

function createNoiseBuffer(context) {
  const bufferSize = context.sampleRate * 3;

  const buffer = context.createBuffer(
    1,
    bufferSize,
    context.sampleRate
  );

  const data = buffer.getChannelData(0);

  let last = 0;

  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;

    last = (last + (0.025 * white)) / 1.025;

    data[i] = last * 3.5;
  }

  return buffer;
}

async function enableAmbient() {
  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    soundLabel.textContent = "Audio unavailable";
    return;
  }

  if (!audioContext) {
    audioContext = new AudioContextClass();

    const filter = audioContext.createBiquadFilter();

    filter.type = "lowpass";
    filter.frequency.value = 520;
    filter.Q.value = 0.5;

    noiseGain = audioContext.createGain();
    noiseGain.gain.value = 0;

    noiseSource = audioContext.createBufferSource();
    noiseSource.buffer = createNoiseBuffer(audioContext);
    noiseSource.loop = true;

    noiseSource.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(audioContext.destination);

    noiseSource.start();
  }

  await audioContext.resume();

  noiseGain.gain.cancelScheduledValues(
    audioContext.currentTime
  );

  noiseGain.gain.setTargetAtTime(
    0.075,
    audioContext.currentTime,
    0.8
  );

  soundOn = true;

  soundToggle.setAttribute("aria-pressed", "true");
  soundToggle.setAttribute(
    "aria-label",
    "Turn ambient sounds off"
  );

  soundLabel.textContent = "Sound on";
}

async function disableAmbient() {
  if (audioContext && noiseGain) {
    noiseGain.gain.cancelScheduledValues(
      audioContext.currentTime
    );

    noiseGain.gain.setTargetAtTime(
      0,
      audioContext.currentTime,
      0.25
    );
  }

  soundOn = false;

  soundToggle.setAttribute("aria-pressed", "false");
  soundToggle.setAttribute(
    "aria-label",
    "Turn ambient sounds on"
  );

  soundLabel.textContent = "Sound off";
}

soundToggle.addEventListener("click", async () => {
  if (soundOn) {
    await disableAmbient();
  } else {
    await enableAmbient();
  }
});
