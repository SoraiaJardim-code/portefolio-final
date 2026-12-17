const canvas = document.getElementById('waveCanvas');
        const ctxCanvas = canvas.getContext('2d');
        const gainSlider = document.getElementById('gainSlider');
        const gainValue = document.getElementById('gainValue');
        const dbFill = document.getElementById('dbFill');
        const signalBadge = document.getElementById('signalBadge');

        const simModeBtn = document.getElementById('simModeBtn');
        const micModeBtn = document.getElementById('micModeBtn');

        let modoMic = false;
        let audioCtx = null;
        let analyser = null;
        let dataArray = null;
        let micStream = null;
        let fase = 0;

        // Atualiza o valor visual do Ganho
        gainSlider.addEventListener('input', () => {
            gainValue.textContent = gainSlider.value + '%';
        });

        // Alternar para Modo Simulado
        simModeBtn.addEventListener('click', () => {
            modoMic = false;
            simModeBtn.classList.add('active');
            micModeBtn.classList.remove('active');
            if (micStream) {
                micStream.getTracks().forEach(track => track.stop());
                micStream = null;
            }
        });

        // Alternar para Microfone Real
        micModeBtn.addEventListener('click', async () => {
            try {
                micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
                audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                const source = audioCtx.createMediaStreamSource(micStream);
                analyser = audioCtx.createAnalyser();
                analyser.fftSize = 256;
                source.connect(analyser);
                dataArray = new Uint8Array(analyser.frequencyBinCount);

                modoMic = true;
                micModeBtn.classList.add('active');
                simModeBtn.classList.remove('active');
            } catch (err) {
                alert('Não foi possível aceder ao microfone. A manter o modo de sinal simulado.');
            }
        });

        // Atualiza o medidor de dB e o alerta de Clipping
        function atualizarMedidor(nivelPercentagem) {
            const clamped = Math.min(100, Math.max(2, nivelPercentagem));
            dbFill.style.width = clamped + '%';

            if (clamped < 30) {
                dbFill.style.background = '#f4b6c6';
                signalBadge.textContent = 'SINAL MUITO BAIXO (RUÍDO)';
                signalBadge.className = 'signal-badge low';
            } else if (clamped <= 82) {
                dbFill.style.background = '#7ce0a3';
                signalBadge.textContent = 'NÍVEL IDEAL (-12 dB)';
                signalBadge.className = 'signal-badge ideal';
            } else {
                dbFill.style.background = '#ff4d6d';
                signalBadge.textContent = 'ALERTA: DISTORÇÃO (CLIPPING)';
                signalBadge.className = 'signal-badge clip';
            }
        }

        // Loop de animação da onda sonora
        function desenharOnda() {
            requestAnimationFrame(desenharOnda);
            ctxCanvas.clearRect(0, 0, canvas.width, canvas.height);

            const ganho = gainSlider.value / 100;
            const centroY = canvas.height / 2;

            // Linha central de referência
            ctxCanvas.strokeStyle = 'rgba(244, 182, 198, 0.15)';
            ctxCanvas.lineWidth = 1;
            ctxCanvas.beginPath();
            ctxCanvas.moveTo(0, centroY);
            ctxCanvas.lineTo(canvas.width, centroY);
            ctxCanvas.stroke();

            ctxCanvas.lineWidth = 2.5;
            ctxCanvas.beginPath();

            if (modoMic && analyser) {
                analyser.getByteTimeDomainData(dataArray);
                let soma = 0;
                const sliceWidth = canvas.width / dataArray.length;
                let x = 0;

                for (let i = 0; i < dataArray.length; i++) {
                    const v = (dataArray[i] - 128) / 128;
                    const amplificado = v * (ganho * 2.5);
                    soma += Math.abs(amplificado);

                    // Corta o topo se passar do limite (efeito visual de clipping)
                    const limitado = Math.max(-0.95, Math.min(0.95, amplificado));
                    const y = centroY + limitado * (centroY - 8);

                    if (i === 0) ctxCanvas.moveTo(x, y);
                    else ctxCanvas.lineTo(x, y);
                    x += sliceWidth;
                }

                const nivelMedio = (soma / dataArray.length) * 280;
                atualizarMedidor(nivelMedio);
                ctxCanvas.strokeStyle = nivelMedio > 82 ? '#ff4d6d' : '#f4b6c6';

                             } else {
                // Onda simulada orgânica
                fase += 0.06;
                const amplitude = ganho * (centroY - 6);
                const isClipping = ganho > 0.82;

                for (let x = 0; x < canvas.width; x++) {
                    const ondaBase = Math.sin(x * 0.03 + fase) * Math.cos(x * 0.012 - fase * 0.5);
                    let deslocamento = ondaBase * amplitude;

                    // Simula o corte quadrado na onda quando há excesso de ganho
                    const limite = centroY - 10;
                    if (deslocamento > limite) deslocamento = limite;
                    if (deslocamento < -limite) deslocamento = -limite;

                    const y = centroY + deslocamento;
                    if (x === 0) ctxCanvas.moveTo(x, y);
                    else ctxCanvas.lineTo(x, y);
                }

                atualizarMedidor(ganho * 100);
                ctxCanvas.strokeStyle = isClipping ? '#ff4d6d' : '#f4b6c6';
            }

            ctxCanvas.stroke();
        }

        desenharOnda();