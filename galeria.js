const modal = document.getElementById("modal-galeria");
        const imgAmpliada = document.getElementById("imagem-ampliada");
        const legenda = document.getElementById("legenda");

    
        document.querySelectorAll('.work-item').forEach(item => {
            item.style.cursor = "pointer";
            item.addEventListener('click', () => {
                const img = item.querySelector('img');
                const titulo = item.querySelector('h3')?.innerText || '';
                const detalhes = item.querySelector('span')?.innerText || '';

                modal.style.display = "flex";
                imgAmpliada.src = img.src;
                legenda.innerHTML = `<strong>${titulo}</strong><br><span>${detalhes}</span>`;
            });
        });

        function fecharImagem() {
            modal.style.display = "none";
        }

  
        document.addEventListener("keydown", function(event) {
            if (event.key === "Escape") {
                fecharImagem();
            }
        });