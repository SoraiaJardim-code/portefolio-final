let audioCtx = null;
let isPlaying = false;
let loopTimer = null;
let bassFilter, highFilter, compressor, masterGain, analyser;
let animId = null;

function initAudio() {
    if (audioCtx) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContext();

    bassFilter = audioCtx.createBiquadFilter();
    bassFilter.type = "lowshelf";
    bassFilter.frequency.value = 120;
    bassFilter.gain.value = 0;

    highFilter = audioCtx.createBiquadFilter();
    highFilter.type = "highshelf";
    highFilter.frequency.value = 4500;
    highFilter.gain.value = 0;

    compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.value = -6;
    compressor.ratio.value = 1.5;
    compressor.attack.value = 0.02;
    compressor.release.value = 0.2;

    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.35;

    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;

    bassFilter.connect(highFilter);
    highFilter.connect(compressor);
    compressor.connect(masterGain);
    masterGain.connect(analyser);
    analyser.connect(audioCtx.destination);
}

function playSynthChord(freqs, duration) {
    if (!audioCtx || !isPlaying) return;
    const now = audioCtx.currentTime;

    freqs.forEach((f, idx) => {
        const osc = audioCtx.createOscillator();
        const noteGain = audioCtx.createGain();
        osc.type = idx === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(f, now);

        noteGain.gain.setValueAtTime(0.001, now);
        noteGain.gain.exponentialRampToValueAtTime(idx === 0 ? 0.28 : 0.14, now + 0.06);
        noteGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        osc.connect(noteGain);
        noteGain.connect(bassFilter);

        osc.start(now);
        osc.stop(now + duration);
    });
}

function startLoop() {
    const chords = [
        [110.00, 220.00, 261.63, 329.63],
        [87.31,  174.61, 220.00, 261.63],
        [130.81, 261.63, 329.63, 392.00],
        [98.00,  196.00, 246.94, 293.66]
    ];
    let step = 0;
    playSynthChord(chords[0], 1.1);
    loopTimer = setInterval(() => {
        step = (step + 1) % chords.length;
        playSynthChord(chords[step], 1.1);
    }, 1150);
}

function toggleAudio() {
    initAudio();
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }

    const btn = document.getElementById('btn-play');
    if (!isPlaying) {
        isPlaying = true;
        btn.innerText = "■ PARAR EXEMPLO";
        btn.classList.add('playing');
        startLoop();
        updateMeter();
    } else {
        isPlaying = false;
        btn.innerText = "▶ TOCAR EXEMPLO";
        btn.classList.remove('playing');
        clearInterval(loopTimer);
        cancelAnimationFrame(animId);
        document.getElementById('meter-fill').style.width = '0%';
    }
}

function setMode(mode) {
    const btnRaw = document.getElementById('btn-raw');
    const btnMaster = document.getElementById('btn-master');
    const eq = document.getElementById('eq-slider');
    const comp = document.getElementById('comp-slider');
    const limit = document.getElementById('limit-slider');

    if (mode === 'raw') {
        btnRaw.classList.add('active');
        btnMaster.classList.remove('active');
        eq.value = 0;
        comp.value = 0;
        limit.value = 0;
    } else {
        btnMaster.classList.add('active');
        btnRaw.classList.remove('active');
        eq.value = 75;
        comp.value = 80;
        limit.value = 85;
    }
    updateProcessing();
}

function updateProcessing() {
    const eq = parseInt(document.getElementById('eq-slider').value);
    const comp = parseInt(document.getElementById('comp-slider').value);
    const limit = parseInt(document.getElementById('limit-slider').value);

    document.getElementById('eq-val').innerText = eq + "%";
    document.getElementById('comp-val').innerText = comp + "%";
    document.getElementById('limit-val').innerText = limit + "%";

    const lufs = (-16 + (limit * 0.08) + (comp * 0.02)).toFixed(1);
    document.getElementById('db-readout').innerText = lufs + " LUFS";

    const tip = document.getElementById('status-tip');
    if (eq === 0 && comp === 0 && limit === 0) {
        tip.innerHTML = 'Modo atual: <strong>Sem Master</strong> — Som mais baixo, dinâmico e com menos brilho nos agudos.';
        document.getElementById('btn-raw').classList.add('active');
        document.getElementById('btn-master').classList.remove('active');
    } else {
        tip.innerHTML = 'Modo atual: <strong>Masterização Ativa</strong> — Mais presença nos graves/agudos, maior coesão e volume comercial.';
        document.getElementById('btn-master').classList.add('active');
        document.getElementById('btn-raw').classList.remove('active');
    }

    if (!audioCtx) return;

    bassFilter.gain.setTargetAtTime((eq / 100) * 5.5, audioCtx.currentTime, 0.05);
    highFilter.gain.setTargetAtTime((eq / 100) * 6.5, audioCtx.currentTime, 0.05);

    compressor.threshold.setTargetAtTime(-6 - (comp / 100) * 20, audioCtx.currentTime, 0.05);
    compressor.ratio.setTargetAtTime(1.5 + (comp / 100) * 6, audioCtx.currentTime, 0.05);

    masterGain.gain.setTargetAtTime(0.35 + (limit / 100) * 0.55, audioCtx.currentTime, 0.05);
}

function updateMeter() {
    if (!isPlaying || !analyser) return;
    const data = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteTimeDomainData(data);

    let sum = 0;
    for (let i = 0; i < data.length; i++) {
        const v = (data[i] - 128) / 128;
        sum += v * v;
    }
    const rms = Math.sqrt(sum / data.length);
    const percent = Math.min(100, Math.round(rms * 320));
    document.getElementById('meter-fill').style.width = percent + "%";

    animId = requestAnimationFrame(updateMeter);
}
