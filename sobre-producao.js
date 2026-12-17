const botoes = document.querySelectorAll('.tab-btn');
        const conteudos = document.querySelectorAll('.tab-content');
        let abaAtiva = 'definicao';
             botoes.forEach(botao => {
             botao.addEventListener('click', () => {
                botoes.forEach(b => b.classList.remove('active'));
                conteudos.forEach(c => c.classList.remove('active'));

                botao.classList.add('active');
                abaAtiva = botao.getAttribute('data-tab');
                document.getElementById(abaAtiva).classList.add('active');

      
                if (isPlaying) {
                    tocarAcordeTema(abaAtiva);
                }
            });
        });

      
        let audioCtx = null;
        let osciladoresAtivos = [];
        let isPlaying = false;

        const soundBtn = document.getElementById('soundBtn');
        const soundLabel = document.getElementById('soundLabel');
        const playIcon = document.getElementById('playIcon');
        const equalizer = document.getElementById('equalizer');

        // Acordes diferentes para cada separador (frequências em Hz)
        const acordesPorTema = {
            definicao: [261.63, 329.63, 392.00, 493.88], // Dó Maior com 7ª (harmonioso)
            evolucao: [220.00, 261.63, 329.63, 392.00],  // Lá Menor com 7ª (nostálgico)
            formatos: [196.00, 246.94, 293.66, 369.99],  // Sol Maior com 7ª (caloroso)
            aplicacoes: [174.61, 220.00, 261.63, 329.63] // Fá Maior com 7ª (cinematográfico)
        };

        function pararSom() {
            osciladoresAtivos.forEach(item => {
                item.gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.5);
                setTimeout(() => item.osc.stop(), 520);
            });
            osciladoresAtivos = [];
        }

        function tocarAcordeTema(tema) {
            if (!audioCtx) {
                audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            }
            pararSom();

            const notas = acordesPorTema[tema];
            notas.forEach(freq => {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();

                // Onda triangular suavizada para parecer um teclado elétrico/pad
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

                gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.03, audioCtx.currentTime + 0.8);

                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start();

                osciladoresAtivos.push({ osc, gain });
            });
        }

        soundBtn.addEventListener('click', () => {
            if (!isPlaying) {
                isPlaying = true;
                tocarAcordeTema(abaAtiva);
                soundBtn.classList.add('playing');
                equalizer.classList.add('active');
                playIcon.textContent = '❚❚';
                soundLabel.textContent = 'PAUSAR AMBIENTE SONORO';
            } else {
                isPlaying = false;
                pararSom();
                soundBtn.classList.remove('playing');
                equalizer.classList.remove('active');
                playIcon.textContent = '▶';
                soundLabel.textContent = 'ATIVAR AMBIENTE SONORO';
            }
        });