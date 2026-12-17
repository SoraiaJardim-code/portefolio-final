const produtores = [
            {
                imagem: "Emmy-Curl.jpg", 
                legenda: "Emmy Curl - produtora de música<br>eletrónica"
            },
            {
                imagem: "Ana-Lua-Caiano.jpg",
                legenda: "Ana Lua Caiano - produtora de <br>música eletrónica"
            },
            {
                imagem: "Moullinex.jpg",
                legenda: "Moullinex - produtor de<br>música eletrónica"
            },
            {
                imagem: "Agir.jpg",
                legenda: "Agir - produtor de<br>música eletrónica"
            },
            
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