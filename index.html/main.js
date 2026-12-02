
document.addEventListener("DOMContentLoaded", () => {

    // =========================
    // MENU MOBILE
    // =========================

    const mobileBtn = document.getElementById("mobile_btn");
    const mobileMenu = document.getElementById("mobile_menu");

    if (mobileBtn && mobileMenu) {
        mobileBtn.addEventListener("click", () => {
            mobileMenu.classList.toggle("active");

            const icon = mobileBtn.querySelector("i");

            if (icon) {
                icon.classList.toggle("fa-bars");
                icon.classList.toggle("fa-x");
            }
        });
    }


    // =========================
    // NAVBAR - SEÇÃO ATIVA
    // =========================

    const sections = document.querySelectorAll("main section");

    function atualizarNav() {
        let secaoAtual = "";

        sections.forEach(section => {
            const sectionTop = section.offsetTop - 150;
            const sectionHeight = section.offsetHeight;

            if (
                window.scrollY >= sectionTop &&
                window.scrollY < sectionTop + sectionHeight
            ) {
                secaoAtual = section.id;
            }
        });

        document.querySelectorAll(".nav-item").forEach(item => {
            item.classList.remove("active");

            const link = item.querySelector("a");

            if (
                link &&
                link.getAttribute("href") === `#${secaoAtual}`
            ) {
                item.classList.add("active");
            }
        });
    }

    window.addEventListener("scroll", atualizarNav);
    atualizarNav();


    // =========================
    // CARRINHO
    // =========================

    const cartCountSpan = document.getElementById("cart-count");

    function getCartAtual() {
        try {
            return JSON.parse(localStorage.getItem("cart")) || [];
        } catch (error) {
            console.error("Erro ao carregar carrinho:", error);
            return [];
        }
    }

    function updateCartCount() {
        if (!cartCountSpan) return;

        const cartAtual = getCartAtual();

        let quantidadeTotal = 0;

        cartAtual.forEach(item => {
            quantidadeTotal += Number(item.qtd) || 1;
        });

        cartCountSpan.textContent = quantidadeTotal;
        cartCountSpan.style.display =
            quantidadeTotal === 0 ? "none" : "";
    }


    // =========================
    // ADICIONAR PRODUTOS
    // =========================

    document.querySelectorAll(".add-cart").forEach(button => {

        button.addEventListener("click", () => {

            const cart = getCartAtual();

            const price = parseFloat(
                (button.dataset.price || "0").replace(",", ".")
            );

            const product = {
                name: button.dataset.name || "Produto",
                price: price,
                img: button.dataset.img || "",
                color: button.dataset.color || "",
                qtd: 1
            };

            cart.push(product);

            localStorage.setItem("cart", JSON.stringify(cart));

            updateCartCount();

            window.dispatchEvent(new Event("cartUpdated"));

            const mensagem = document.createElement("div");

            mensagem.textContent = "✅ Produto adicionado ao carrinho!";
            mensagem.style.position = "fixed";
            mensagem.style.top = "20px";
            mensagem.style.right = "20px";
            mensagem.style.background = "#222";
            mensagem.style.color = "#fff";
            mensagem.style.padding = "14px 20px";
            mensagem.style.borderRadius = "10px";
            mensagem.style.fontSize = "14px";
            mensagem.style.fontWeight = "500";
            mensagem.style.zIndex = "99999";
            mensagem.style.boxShadow = "0 4px 15px rgba(0,0,0,0.25)";

            document.body.appendChild(mensagem);

            setTimeout(() => mensagem.remove(), 2000);
        });

    });

    updateCartCount();

    window.addEventListener("cartUpdated", updateCartCount);

    window.addEventListener("storage", event => {
        if (event.key === "cart") {
            updateCartCount();
        }
    });


    // =========================
    // BUSCA DE PRODUTOS
    // =========================

    const searchBtn = document.getElementById("search-btn");
    const searchInput = document.getElementById("search-input");

    function normalizarTexto(texto) {
        return texto
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim();
    }

    function pesquisarProdutos() {

        if (!searchInput) return;

        const query = normalizarTexto(searchInput.value);

        if (query === "") {
            document.querySelectorAll(".dish").forEach(dish => {
                dish.style.display = "";
            });
            return;
        }

        const palavrasPesquisa = query.split(/\s+/);

        document.querySelectorAll(".dish").forEach(dish => {

            const button = dish.querySelector(".add-cart");

            if (!button) {
                dish.style.display = "none";
                return;
            }

            const nome = normalizarTexto(button.dataset.name || "");
            const cor = normalizarTexto(button.dataset.color || "");

            const descricaoElemento = dish.querySelector(".dish-description");

            const descricao = descricaoElemento
                ? normalizarTexto(descricaoElemento.textContent)
                : "";

            const produtoCompleto = `${nome} ${cor} ${descricao}`;

            const encontrou = palavrasPesquisa.every(palavra =>
                produtoCompleto.includes(palavra)
            );

            dish.style.display = encontrou ? "" : "none";
        });
    }

    if (searchBtn) {
        searchBtn.addEventListener("click", pesquisarProdutos);
    }

    if (searchInput) {
        searchInput.addEventListener("input", pesquisarProdutos);

        searchInput.addEventListener("keydown", event => {
            if (event.key === "Enter") {
                pesquisarProdutos();
            }
        });
    }


    // =========================
    // SLIDER DE IMAGENS
    // =========================

    document.querySelectorAll(".dish-slider").forEach(slider => {

        const images = Array.from(slider.querySelectorAll("img"));
        const prev = slider.querySelector(".prev");
        const next = slider.querySelector(".next");
        const indicators = slider.querySelector(".slider-indicators");

        let index = 0;
        let startX = 0;

        if (images.length === 0) return;

        // Cria os indicadores automaticamente
        if (indicators) {

            indicators.innerHTML = "";

            images.forEach((_, i) => {

                const dot = document.createElement("span");

                dot.addEventListener("click", event => {
                    event.stopPropagation();
                    index = i;
                    updateSlider();
                });

                indicators.appendChild(dot);
            });
        }

        const dots = indicators
            ? Array.from(indicators.querySelectorAll("span"))
            : [];

        // Atualiza o carrossel
        function updateSlider() {

            images.forEach((img, i) => {
                img.classList.toggle("active", i === index);
            });

            dots.forEach((dot, i) => {
                dot.classList.toggle("active", i === index);
            });

            // Esconde setas se existir apenas uma foto
            if (prev) {
                prev.style.display = images.length > 1 ? "" : "none";
            }

            if (next) {
                next.style.display = images.length > 1 ? "" : "none";
            }
        }

        // Próxima foto
        if (next) {
            next.addEventListener("click", event => {
                event.preventDefault();
                event.stopPropagation();

                index = (index + 1) % images.length;
                updateSlider();
            });
        }

        // Foto anterior
        if (prev) {
            prev.addEventListener("click", event => {
                event.preventDefault();
                event.stopPropagation();

                index = (index - 1 + images.length) % images.length;
                updateSlider();
            });
        }

        // Arrastar no celular
        slider.addEventListener("touchstart", event => {
            startX = event.touches[0].clientX;
        }, { passive: true });

        slider.addEventListener("touchend", event => {

            const endX = event.changedTouches[0].clientX;
            const diff = startX - endX;

            if (Math.abs(diff) < 40 || images.length < 2) return;

            if (diff > 0) {
                index = (index + 1) % images.length;
            } else {
                index = (index - 1 + images.length) % images.length;
            }

            updateSlider();

        }, { passive: true });

        updateSlider();
    });

});


// =========================
// MODAL DE IMAGEM
// =========================

window.abrirModal = function(img) {

    const modal = document.getElementById("imageModal");
    const modalImg = document.getElementById("modalImg");

    if (!modal || !modalImg) return;

    modal.style.display = "flex";
    modalImg.src = img.src;
};


// =========================
// FECHAR MODAL
// =========================

window.fecharModal = function() {

    const modal = document.getElementById("imageModal");

    if (!modal) return;

    modal.style.display = "none";
};
