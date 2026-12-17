 let audioCtx = null;
        const display = document.getElementById('noteDisplay');
        const teclas = document.querySelectorAll('.key');

        function tocarNota(freq, nome, elemento) {
            if (!audioCtx) {
                audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            }

            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();

            // Som suave estilo piano elétrico
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

            gain.gain.setValueAtTime(0.25, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1.1);

            osc.connect(gain);
            gain.connect(audioCtx.destination);

            osc.start();
            osc.stop(audioCtx.currentTime + 1.1);

            // Mostra o nome da nota e ilumina a tecla
            display.textContent = nome;
            elemento.classList.add('active');
            setTimeout(() => elemento.classList.remove('active'), 200);
        }

        // Clique com o rato
        teclas.forEach(tecla => {
            tecla.addEventListener('mousedown', () => {
                const freq = parseFloat(tecla.getAttribute('data-freq'));
                const nome = tecla.getAttribute('data-note');
                tocarNota(freq, nome, tecla);
            });
        });

        // Suporte para teclado do computador
        document.addEventListener('keydown', (e) => {
            if (e.repeat) return;
            const teclaPressionada = document.querySelector(`.key[data-key="${e.key.toLowerCase()}"]`);
            if (teclaPressionada) {
                const freq = parseFloat(teclaPressionada.getAttribute('data-freq'));
                const nome = teclaPressionada.getAttribute('data-note');
                tocarNota(freq, nome, teclaPressionada);
            }
        });