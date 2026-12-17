const produtores = [
            {
                imagem: "Catarina-Branco.jpg", 
                legenda: "Catarina Branco - produtora musical<br> tradicional"
            },
            {
                imagem: "Luísa-Sobral.jpg",
                legenda: "Luísa Sobral - produtora musical<br> tradicional"
            },
            {
                imagem: "João-Borsch.jpg",
                legenda: "João Borsch - produtor musical<br> tradicional"
            },
            {
                imagem: "Tiago.jpg",
                legenda: "Tiago Pais Dias - produtor musical<br> tradicional"

                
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