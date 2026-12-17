function copiarEmail() {
            const email = document.getElementById("email-texto").innerText;
            navigator.clipboard.writeText(email);
            const btn = document.getElementById("btn-copiar");
            btn.innerText = "COPIADO!";
            setTimeout(() => {
                btn.innerText = "COPIAR";
            }, 2000);
        }

        function enviarFormulario(event) {
            event.preventDefault();
            const nome = document.getElementById("nome").value;
            const feedback = document.getElementById("form-feedback");
            feedback.innerText = `Obrigada, ${nome}! A tua mensagem foi registada.`;
            document.getElementById("contactForm").reset();
        }