const produtores = [
            {
                imagem: "Pedro.jpg", 
                legenda: "Pedro Joaquim Borges - produtor engenheiro de<br>mistura e masterização"
            },
            {
                imagem: "Vitor.jpg",
                legenda: "Vitor Carraca Teixeira - produtor engenheiro de<br>mistura e masterização"
            },
            {
                imagem: "João.jpg",
                legenda: "João André - produtor engenheiro de<br>mistura e masterização"
            },
            {
                imagem: "Clara-Araújo.jpg",
                legenda: "Clara Araújo - produtora engenheira de<br>masterização"
            }
        ];

        let indiceAtual = 0;
        const imgElemento = document.getElementById("producerImg");
        const legendaElemento = document.getElementById("producerCaption");

        function atualizarCarrossel() {
            imgElemento.style.opacity = 0;
            setTimeout(() => {
                imgElemento.src = produtores[indiceAtual].imagem;
                legendaElemento.innerHTML = produtores[indiceAtual].legenda;
                imgElemento.style.opacity = 1;
            }, 180);
        }

        document.getElementById("nextBtn").addEventListener("click", () => {
            indiceAtual = (indiceAtual + 1) % produtores.length;
            atualizarCarrossel();
        });

        document.getElementById("prevBtn").addEventListener("click", () => {
            indiceAtual = (indiceAtual - 1 + produtores.length) % produtores.length;
            atualizarCarrossel();
        });