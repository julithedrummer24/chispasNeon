
// Global variables
let allProducts = [];
let categories = [];
let cart = [];
let currentFilter = 'todos';
let currentProduct = null;

// Load products from JSON
async function loadProducts() {
    try {
        const response = await fetch('catalogo-completo.json');
        const data = await response.json();
        allProducts = data.products;
        categories = data.categories;
        renderCategories();
        renderProducts();
    } catch (error) {
        console.error('Error loading products:', error);
    }
}

// Render category filters
function renderCategories() {
    const container = document.getElementById('categoryFilters');
    container.innerHTML = categories.map(cat => `
                <button class="category-btn ${cat.id === 'todos' ? 'active' : ''}" 
                        onclick="filterByCategory('${cat.id}')">
                    ${cat.name}
                </button>
            `).join('');
}

// Filter by category
function filterByCategory(categoryId) {
    currentFilter = categoryId;

    // Update active button
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    renderProducts();
}

// Filter products by search and category
function filterProducts() {
    renderProducts();
}

// Render products
function renderProducts() {
    const grid = document.getElementById('productsGrid');
    const noResults = document.getElementById('noResults');
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();

    let filtered = allProducts;

    // Filter by category
    if (currentFilter !== 'todos') {
        filtered = filtered.filter(p => p.category === currentFilter);
    }

    // Filter by search
    if (searchTerm) {
        filtered = filtered.filter(p =>
            p.name.toLowerCase().includes(searchTerm) ||
            p.description.toLowerCase().includes(searchTerm)
        );
    }

    if (filtered.length === 0) {
        grid.style.display = 'none';
        noResults.style.display = 'block';
        return;
    }

    grid.style.display = 'grid';
    noResults.style.display = 'none';

    grid.innerHTML = filtered.map((product, index) => `
                <div class="product-card" style="animation-delay: ${index * 0.05}s" onclick="openProductModal(${product.id})">
                    <div class="product-image">
                        <img src="${product.imageUrl}" alt="${product.name}" onerror="this.src='./assets/icon.png'">
                    </div>
                    <div class="product-info">
                        <span class="product-category">${getCategoryName(product.category)}</span>
                        <h3 class="product-title">${product.name}</h3>
                        <p class="product-description">${product.description}</p>
                        <div class="product-medidas">📏 ${product.medidas}</div>
                        <div class="product-price">$${product.price.toLocaleString('es-CO')}</div>
                        <button class="add-to-cart" onclick="event.stopPropagation(); addToCart(${product.id})">
                            Agregar al Carrito
                        </button>
                    </div>
                </div>
            `).join('');

    // Add hover effects
    addCardHoverEffects();
}

// Get category name
function getCategoryName(categoryId) {
    const cat = categories.find(c => c.id === categoryId);
    return cat ? cat.name : categoryId;
}

// Add card hover effects
function addCardHoverEffects() {
    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('mouseenter', () => {
            const randomColor = `hsl(${Math.floor(Math.random() * 360)}, 100%, 70%)`;
            card.style.boxShadow = `0 0 30px ${randomColor}, 0 0 60px ${randomColor}`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.boxShadow = '';
        });
    });
}

// Open product modal
function openProductModal(productId) {
    const product = allProducts.find(p => p.id === productId);
    if (!product) return;

    currentProduct = product;

    document.getElementById('modalImage').src = product.imageUrl;
    document.getElementById('modalCategory').textContent = getCategoryName(product.category);
    document.getElementById('modalTitle').textContent = product.name;
    document.getElementById('modalDescription').textContent = product.description;
    document.getElementById('modalMedidas').textContent = '📏 ' + product.medidas;
    document.getElementById('modalPrice').textContent = '$' + product.price.toLocaleString('es-CO');

    document.getElementById('productModal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close product modal
function closeProductModal() {
    document.getElementById('productModal').classList.remove('active');
    document.body.style.overflow = 'auto';
    currentProduct = null;
}

// Add to cart from modal
function addToCartFromModal() {
    if (currentProduct) {
        addToCart(currentProduct.id);
    }
}

// Add to cart
function addToCart(productId) {
    const product = allProducts.find(p => p.id === productId);
    if (!product) return;

    cart.push({
        ...product,
        cartId: Date.now()
    });

    updateCart();

    // Visual feedback
    const btn = event.target;
    const originalText = btn.textContent;
    btn.textContent = '✓ Agregado';
    btn.style.background = '#25D366';
    setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = '';
    }, 1000);
}

// Update cart
function updateCart() {
    const count = document.getElementById('cartCount');
    count.textContent = cart.length;
    renderCart();
}

// Render cart
function renderCart() {
    const cartItems = document.getElementById('cartItems');
    const cartEmpty = document.getElementById('cartEmpty');
    const cartSummary = document.getElementById('cartSummary');

    if (cart.length === 0) {
        cartItems.innerHTML = '';
        cartEmpty.style.display = 'block';
        cartSummary.style.display = 'none';
    } else {
        cartEmpty.style.display = 'none';
        cartSummary.style.display = 'block';

        cartItems.innerHTML = cart.map(item => `
                    <div class="cart-item">
                        <img src="${item.imageUrl}" alt="${item.name}" class="cart-item-image" onerror="this.src='./assets/icon.png'">
                        <div class="cart-item-info">
                            <div class="cart-item-name">${item.name}</div>
                            <div class="cart-item-medidas">${item.medidas}</div>
                        </div>
                        <div class="cart-item-price">$${item.price.toLocaleString('es-CO')}</div>
                        <button class="remove-item" onclick="removeFromCart(${item.cartId})">×</button>
                    </div>
                `).join('');

        const total = cart.reduce((sum, item) => sum + item.price, 0);
        document.getElementById('cartTotalPrice').textContent = `$${total.toLocaleString('es-CO')}`;
    }
}

// Remove from cart
function removeFromCart(cartId) {
    cart = cart.filter(item => item.cartId !== cartId);
    updateCart();
}

// Toggle cart modal
function toggleCart() {
    const modal = document.getElementById('cartModal');
    modal.classList.toggle('active');
    if (modal.classList.contains('active')) {
        document.body.style.overflow = 'hidden';
    } else {
        document.body.style.overflow = 'auto';
    }
}

// Checkout via WhatsApp
function checkoutWhatsApp() {
    if (cart.length === 0) return;

    let message = '¡Hola! Me gustaría ordenar los siguientes letreros:\n\n';

    cart.forEach((item, index) => {
        message += `${index + 1}. ${item.name}\n   Medidas: ${item.medidas}\n   Precio: $${item.price.toLocaleString('es-CO')}\n\n`;
    });

    const total = cart.reduce((sum, item) => sum + item.price, 0);
    message += `Total: $${total.toLocaleString('es-CO')}\n\n`;
    message += '¿Cuál es el proceso para finalizar mi compra?';

    const whatsappNumber = '573143895751'; // Reemplaza con tu número
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;

    window.open(whatsappUrl, '_blank');
}

// Close modals when clicking outside
document.getElementById('cartModal').addEventListener('click', function (e) {
    if (e.target === this) {
        toggleCart();
    }
});

document.getElementById('productModal').addEventListener('click', function (e) {
    if (e.target === this) {
        closeProductModal();
    }
});

// Close modals with ESC key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (document.getElementById('productModal').classList.contains('active')) {
            closeProductModal();
        }
        if (document.getElementById('cartModal').classList.contains('active')) {
            toggleCart();
        }
    }
});

// Initialize
loadProducts();