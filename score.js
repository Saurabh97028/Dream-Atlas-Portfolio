// Original, procedurally performed score. All instruments are synthesized locally.
(() => {
  function init() {
    const button = document.querySelector('#sound');
    const slider = document.querySelector('#volume');
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!button || !Context) return;
    let ctx, output, echo, noise, timer, nextBeat, enabled = false;
    let step = 0, mood = 0;
    const sceneNames = ['home', 'sky', 'about', 'experience', 'education', 'skills', 'projects', 'contact'];
    const tempos = [88, 74, 88, 92, 80, 70, 98, 72];
    const progression = [[50,57,62,66], [47,54,59,62], [43,50,59,62], [45,52,57,64]];
    const melody = [0, null, 2, 1, null, 3, 2, null, 1, null, 0, 2, 3, null, 1, null];
    const hz = note => 440 * 2 ** ((note - 69) / 12);
    function instrument(note, t, duration, level, wave, attack, cutoff) {
      const osc = ctx.createOscillator(), gain = ctx.createGain(), filter = ctx.createBiquadFilter();
      osc.type = wave;
      osc.frequency.value = hz(note);
      filter.type = 'lowpass';
      filter.frequency.value = cutoff;
      gain.gain.setValueAtTime(.0001, t);
      gain.gain.exponentialRampToValueAtTime(level, t + attack);
      gain.gain.exponentialRampToValueAtTime(.0001, t + duration);
      osc.connect(filter).connect(gain);
      gain.connect(output);
      gain.connect(echo);
      osc.start(t);
      osc.stop(t + duration + .01);
      osc.onended = () => { osc.disconnect(); filter.disconnect(); gain.disconnect(); };
    }
    function air(t, duration, frequency, level, type = 'bandpass') {
      const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
      src.buffer = noise;
      src.loop = true;
      filter.type = type;
      filter.frequency.value = frequency;
      gain.gain.setValueAtTime(.0001, t);
      gain.gain.exponentialRampToValueAtTime(level, t + duration * .2);
      gain.gain.exponentialRampToValueAtTime(.0001, t + duration);
      src.connect(filter).connect(gain).connect(output);
      src.start(t);
      src.stop(t + duration);
      src.onended = () => { src.disconnect(); filter.disconnect(); gain.disconnect(); };
    }
    function schedule() {
      if (!enabled || ctx.state !== 'running') return;
      nextBeat = Math.max(nextBeat, ctx.currentTime);
      while (nextBeat < ctx.currentTime + .22) {
        const t = nextBeat, pulse = 30 / tempos[mood];
        const chord = progression[Math.floor(step / 8) % progression.length];
        const key = melody[step % melody.length];
        if (step % 8 === 0) {
          chord.forEach(note => instrument(note, t, pulse * 9, .044, 'sawtooth', pulse * 1.4, mood === 5 ? 420 : 880));
          air(t, pulse * 8, mood === 3 ? 260 : 1100, .015);
        }
        if (key !== null) {
          const note = chord[key] + 12;
          instrument(note, t, pulse * 4, .15, 'triangle', .012, 2300);
          instrument(note + 12, t, pulse * .9, .032, 'sine', .008, 3600);
        }
        if ([0,2,3,6].includes(mood) && step % 2 === 0) {
          instrument(chord[0] - 12, t, pulse * 1.4, .15, 'sine', .018, 650);
          air(t, .095, step % 4 ? 1900 : 390, .07);
        }
        if (mood === 5 && step % 4 === 1) instrument(chord[2] + 24, t, 1.8, .065, 'sine', .03, 5000);
        if (mood === 4 && step % 16 === 3) {
          instrument(91, t, .12, .025, 'sine', .045, 5400);
          instrument(94, t + .14, .15, .025, 'sine', .05, 5400);
        }
        step++;
        nextBeat += pulse;
      }
    }
    function normalizedVolume() {
      if (!slider) return .45;
      return Math.min(1, Math.max(0, Number(slider.value) / Number(slider.max || 100)));
    }
    function setVolume() {
      if (output) output.gain.setTargetAtTime(enabled ? normalizedVolume() * .68 : 0, ctx.currentTime, .045);
    }
    function setup() {
      ctx = new Context();
      output = ctx.createGain();
      output.gain.value = 0;
      output.connect(ctx.destination);
      echo = ctx.createDelay(1);
      echo.delayTime.value = .32;
      const tail = ctx.createGain();
      tail.gain.value = .19;
      echo.connect(tail).connect(output);
      noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const samples = noise.getChannelData(0);
      for (let n = 0; n < samples.length; n++) samples[n] = Math.random() * 2 - 1;
    }
    function display() {
      button.setAttribute('aria-pressed', String(enabled));
      button.setAttribute('aria-label', enabled ? 'Turn sound off' : 'Turn sound on');
      const label = button.querySelector('[data-sound-label]') || [...button.querySelectorAll('span')].find(s => /sound/i.test(s.textContent));
      if (label) label.textContent = enabled ? 'Sound on' : 'Sound off';
    }
    button.addEventListener('click', async () => {
      if (!ctx) setup();
      enabled = !enabled;
      display();
      clearInterval(timer);
      setVolume();
      if (enabled) {
        try { await ctx.resume(); } catch { enabled = false; display(); return; }
        if (!enabled) return;
        nextBeat = ctx.currentTime + .03;
        schedule();
        timer = setInterval(schedule, 100);
      }
    });
    slider?.addEventListener('input', setVolume);
    document.addEventListener('visibilitychange', async () => {
      if (!ctx || !enabled) return;
      if (document.hidden) await ctx.suspend();
      else { await ctx.resume(); nextBeat = ctx.currentTime + .05; }
    });
    function chime() {
      if (!enabled || ctx.state !== 'running') return;
      [81, 88].forEach((n,i) => instrument(n, ctx.currentTime + i * .115, .9, .07, 'sine', .015, 5000));
    }
    document.addEventListener('click', e => {
      if (e.target.closest('[data-star],[data-station],[data-comet],[data-ribbon],.star,.station,.comet,.ribbon')) chime();
    });
    document.addEventListener('chapter', event => {
      mood = event.detail;
      if (enabled && ctx.state === 'running') air(ctx.currentTime, 1.8, 1700, .045);
    });
    display();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();
