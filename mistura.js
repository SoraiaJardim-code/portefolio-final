let audioCtx = null;
        let isPlaying = false;
        let loopId = null;
        let step = 0;

        const mutes = { ritmo: false, baixo: false, acordes: false, melodia: false };
        const masterBtn = document.getElementById('masterPlayBtn');
        const statusText = document.getElementById('mixerStatus');

        document.querySelectorAll('.mute-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const canal = btn.getAttribute('data-mute');
                mutes[canal] = !mutes[canal];
                btn.classList.toggle('muted', mutes[canal]);
                if (mutes[canal]) {
                    document.getElementById('vu-' + canal).style.height = '0%';
                }
            });
        });

        function getVolume(canal) {
            if (mutes[canal]) return 0;
            return document.getElementById('vol-' + canal).value / 100;
        }

        function pulsarVU(canal, nivel) {
            const barra = document.getElementById('vu-' + canal);
            barra.style.height = (nivel * 100) + '%';
            setTimeout(() => {
                barra.style.height = '5%';
            }, 180);
        }

        function tocarSom(freq, duracao, tipo, ganho) {
            if (ganho <= 0.001) return;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = tipo;
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
            
            gain.gain.setValueAtTime(ganho, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duracao);
            
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + duracao);
        }

        function iniciarLoop() {
            const notasBaixo = [65.41, 65.41, 87.31, 73.42, 65.41, 65.41, 98.00, 87.31];
            const notasMelodia = [523.25, 0, 659.25, 587.33, 523.25, 0, 783.99, 659.25];

            loopId = setInterval(() => {
                const volRitmo = getVolume('ritmo');
                if (volRitmo > 0) {
                    if (step % 2 === 0) {
                        tocarSom(110, 0.14, 'triangle', volRitmo * 0.18);
                        pulsarVU('ritmo', volRitmo * 0.9);
                    } else {
                        tocarSom(240, 0.08, 'square', volRitmo * 0.04);
                        pulsarVU('ritmo', volRitmo * 0.6);
                    }
                }

                const volBaixo = getVolume('baixo');
                if (volBaixo > 0 && step % 2 === 0) {
                    tocarSom(notasBaixo[step], 0.35, 'sine', volBaixo * 0.22);
                    pulsarVU('baixo', volBaixo * 0.85);
                }

                const volAcordes = getVolume('acordes');
                if (volAcordes > 0 && step % 4 === 0) {
                    const acorde = step === 0 ? [261.63, 329.63, 392.00] : [220.00, 261.63, 329.63];
                    acorde.forEach(n => tocarSom(n, 0.9, 'sine', volAcordes * 0.045));
                    pulsarVU('acordes', volAcordes * 0.75);
                }

                const volMelodia = getVolume('melodia');
                if (volMelodia > 0 && notasMelodia[step] > 0) {
                    tocarSom(notasMelodia[step], 0.3, 'triangle', volMelodia * 0.06);
                    pulsarVU('melodia', volMelodia * 0.8);
                }

                step = (step + 1) % 8;
            }, 280);
        }

        function pararLoop() {
            clearInterval(loopId);
            step = 0;
        }
                masterBtn.textContent = '▶ INICIAR MISTURA';

                        masterBtn.addEventListener('click', () => {
            if (!audioCtx) {
                audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            }

            if (audioCtx.state === 'suspended') {
                audioCtx.resume();
            }

            isPlaying = !isPlaying;

            if (isPlaying) {
                masterBtn.textContent = '❚❚ PARAR MISTURA';
                statusText.textContent = 'Mesa ativa — experimente silenciar canais ou subir os faders';
                iniciarLoop();
            } else {
                masterBtn.textContent = '▶ INICIAR MISTURA';
                statusText.textContent = 'Ajuste os faders abaixo para equilibrar cada instrumento';
                pararLoop();
            }
        });