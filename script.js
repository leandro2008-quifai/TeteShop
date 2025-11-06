// script.js - TETESHOP SISTEMA COMPLETO
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 TeteShop Sistema Iniciando...');

    // ========== ELEMENTOS DA APLICAÇÃO ==========
    // Telas
    const loginScreen = document.getElementById('login-screen');
    const adminPanel = document.getElementById('admin-panel');
    const userPanel = document.getElementById('user-panel');
    const alertContainer = document.getElementById('alert-container');

    // Login
    const adminLoginBtn = document.getElementById('admin-login');
    const userLoginBtn = document.getElementById('user-login');
    const adminLogoutBtn = document.getElementById('admin-logout');
    const userLogoutBtn = document.getElementById('user-logout');

    // Admin - Produtos
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    const productImageInput = document.getElementById('product-image');
    const imagePreview = document.getElementById('image-preview');
    const addProductBtn = document.getElementById('add-product');
    const adminProductsContainer = document.getElementById('admin-products-container');
    
    // Admin - Cupons
    const addCouponBtn = document.getElementById('add-coupon');
    const couponsContainer = document.getElementById('coupons-container');
    
    // Admin - Novas Funcionalidades
    const adminDashboardBtn = document.getElementById('admin-dashboard');
    const exportProductsBtn = document.getElementById('export-products');
    const productSearch = document.getElementById('product-search');
    const addCategoryBtn = document.getElementById('add-category');
    const categoriesContainer = document.getElementById('categories-container');
    const filterSalesBtn = document.getElementById('filter-sales');
    const salesContainer = document.getElementById('sales-container');

    // User
    const userProductsContainer = document.getElementById('user-products-container');
    const userProductSearch = document.getElementById('user-product-search');
    const categoryFilter = document.getElementById('category-filter');
    const sortFilter = document.getElementById('sort-filter');
    
    // Carrinho
    const cartToggle = document.getElementById('cart-toggle');
    const closeCart = document.getElementById('close-cart');
    const cartSidebar = document.getElementById('cart-sidebar');
    const cartItems = document.getElementById('cart-items');
    const cartCount = document.getElementById('cart-count');
    const applyCouponBtn = document.getElementById('apply-coupon-btn');
    const couponMessage = document.getElementById('coupon-message');
    const subtotalElement = document.getElementById('subtotal');
    const discountElement = document.getElementById('discount');
    const totalElement = document.getElementById('total');
    const checkoutBtn = document.getElementById('checkout');

    // Dashboard
    const totalProductsElement = document.getElementById('total-products');
    const totalSalesElement = document.getElementById('total-sales');
    const totalRevenueElement = document.getElementById('total-revenue');
    const lowStockElement = document.getElementById('low-stock');
    const topProductsChart = document.getElementById('top-products-chart');
    const salesByCategoryChart = document.getElementById('sales-by-category-chart');

    // ========== DADOS DA APLICAÇÃO ==========
    let products = JSON.parse(localStorage.getItem('teteshop-products')) || [];
    let coupons = JSON.parse(localStorage.getItem('teteshop-coupons')) || [];
    let cart = JSON.parse(localStorage.getItem('teteshop-cart')) || [];
    let appliedCoupon = null;
    
    let categories = JSON.parse(localStorage.getItem('teteshop-categories')) || [
        { id: '1', name: 'Eletrônicos', color: '#1E88E5', productCount: 0 },
        { id: '2', name: 'Roupas', color: '#43A047', productCount: 0 },
        { id: '3', name: 'Casa', color: '#FF9800', productCount: 0 }
    ];
    
    let orders = JSON.parse(localStorage.getItem('teteshop-orders')) || [];

    // ========== INICIALIZAÇÃO ==========
    function initApp() {
        console.log('📦 Carregando dados...');
        loadProducts();
        loadCoupons();
        loadCategories();
        updateCartUI();
        updateDashboard();
        updateDynamicTexts();
        
        setupEventListeners();
        
        // Atualizar textos a cada minuto
        setInterval(updateDynamicTexts, 60000);
        
        console.log('✅ Sistema inicializado com sucesso!');
    }

    function setupEventListeners() {
        console.log('🔗 Configurando event listeners...');
        
        // Login
        if (adminLoginBtn) {
            adminLoginBtn.addEventListener('click', () => login('admin'));
        }
        if (userLoginBtn) {
            userLoginBtn.addEventListener('click', () => login('user'));
        }
        if (adminLogoutBtn) {
            adminLogoutBtn.addEventListener('click', logout);
        }
        if (userLogoutBtn) {
            userLogoutBtn.addEventListener('click', logout);
        }
        
        // Admin Tabs
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const tabId = btn.getAttribute('data-tab');
                switchTab(tabId);
            });
        });
        
        // Upload de imagem
        if (productImageInput) {
            productImageInput.addEventListener('change', handleImageUpload);
        }
        
        // Produtos
        if (addProductBtn) {
            addProductBtn.addEventListener('click', addProduct);
        }
        
        // Cupons
        if (addCouponBtn) {
            addCouponBtn.addEventListener('click', addCoupon);
        }
        
        // Carrinho
        if (cartToggle) cartToggle.addEventListener('click', toggleCart);
        if (closeCart) closeCart.addEventListener('click', toggleCart);
        if (applyCouponBtn) applyCouponBtn.addEventListener('click', applyCoupon);
        if (checkoutBtn) checkoutBtn.addEventListener('click', sendWhatsAppOrder);
        
        // Novos listeners
        if (adminDashboardBtn) adminDashboardBtn.addEventListener('click', () => switchTab('dashboard'));
        if (exportProductsBtn) exportProductsBtn.addEventListener('click', exportProducts);
        if (productSearch) productSearch.addEventListener('input', filterAdminProducts);
        if (userProductSearch) userProductSearch.addEventListener('input', filterUserProducts);
        if (categoryFilter) categoryFilter.addEventListener('change', filterUserProducts);
        if (sortFilter) sortFilter.addEventListener('change', filterUserProducts);
        if (addCategoryBtn) addCategoryBtn.addEventListener('click', addCategory);
        if (filterSalesBtn) filterSalesBtn.addEventListener('click', filterSales);
    }

    // ========== SISTEMA DE LOGIN ==========
    function login(role) {
        console.log(`🔐 Login como: ${role}`);
        
        // Esconder todas as telas
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        
        // Mostrar tela correta
        if (role === 'admin') {
            if (adminPanel) {
                adminPanel.classList.add('active');
                switchTab('dashboard');
            }
        } else {
            if (userPanel) {
                userPanel.classList.add('active');
                loadUserProducts();
            }
        }
        
        // Fechar carrinho se estiver aberto
        if (cartSidebar) {
            cartSidebar.classList.remove('active');
        }
        
        showAlert(`Bem-vindo(a) ao TeteShop ${role === 'admin' ? 'Admin' : ''}!`, 'success');
    }

    function logout() {
        console.log('🚪 Saindo do sistema...');
        
        // Esconder painéis
        if (adminPanel) adminPanel.classList.remove('active');
        if (userPanel) userPanel.classList.remove('active');
        
        // Mostrar login
        if (loginScreen) loginScreen.classList.add('active');
        
        // Fechar carrinho
        if (cartSidebar) cartSidebar.classList.remove('active');
        
        showAlert('Sessão terminada com sucesso!', 'success');
    }

    function switchTab(tabId) {
        console.log(`📑 Mudando para aba: ${tabId}`);
        
        // Atualizar botões das abas
        tabBtns.forEach(btn => {
            btn.classList.remove('active');
            if (btn.getAttribute('data-tab') === tabId) {
                btn.classList.add('active');
            }
        });
        
        // Atualizar conteúdo das abas
        tabContents.forEach(content => {
            content.classList.remove('active');
            if (content.id === `${tabId}-tab`) {
                content.classList.add('active');
            }
        });
        
        // Carregar dados específicos da aba
        if (tabId === 'products') {
            loadProducts();
        } else if (tabId === 'promotions') {
            loadCoupons();
        } else if (tabId === 'categories') {
            loadCategories();
        } else if (tabId === 'sales') {
            filterSales();
        } else if (tabId === 'dashboard') {
            updateDashboard();
        }
    }

    // ========== SISTEMA DE PRODUTOS ==========
    function handleImageUpload(e) {
        const file = e.target.files[0];
        if (file && imagePreview) {
            const reader = new FileReader();
            reader.onload = function(e) {
                imagePreview.innerHTML = `<img src="${e.target.result}" alt="Pré-visualização">`;
            };
            reader.readAsDataURL(file);
        }
    }

    function addProduct() {
        const name = document.getElementById('product-name')?.value.trim();
        const price = parseFloat(document.getElementById('product-price')?.value);
        const stock = parseInt(document.getElementById('product-stock')?.value) || 0;
        const category = document.getElementById('product-category')?.value;
        const description = document.getElementById('product-description')?.value.trim();
        const image = imagePreview?.querySelector('img') ? imagePreview.querySelector('img').src : '';
        
        if (!name || isNaN(price) || price <= 0) {
            showAlert('Por favor, preencha todos os campos corretamente!', 'error');
            return;
        }

        const product = {
            id: Date.now().toString(),
            name,
            price,
            stock,
            category,
            description,
            image,
            createdAt: new Date().toISOString()
        };

        products.push(product);
        saveProducts();
        loadProducts();
        updateDashboard();
        
        // Limpar formulário
        const productNameInput = document.getElementById('product-name');
        const productPriceInput = document.getElementById('product-price');
        const productStockInput = document.getElementById('product-stock');
        const productCategoryInput = document.getElementById('product-category');
        const productDescriptionInput = document.getElementById('product-description');
        
        if (productNameInput) productNameInput.value = '';
        if (productPriceInput) productPriceInput.value = '';
        if (productStockInput) productStockInput.value = '0';
        if (productCategoryInput) productCategoryInput.value = '';
        if (productDescriptionInput) productDescriptionInput.value = '';
        if (productImageInput) productImageInput.value = '';
        if (imagePreview) imagePreview.innerHTML = '';
        
        showAlert('Produto adicionado com sucesso!', 'success');
    }

    function loadProducts() {
        if (adminProductsContainer) {
            adminProductsContainer.innerHTML = '';
            
            if (products.length === 0) {
                adminProductsContainer.innerHTML = '<p class="message">Nenhum produto cadastrado.</p>';
                return;
            }
            
            products.forEach(product => {
                const productCard = createProductCard(product, true);
                adminProductsContainer.appendChild(productCard);
            });
        }
    }

    function loadUserProducts() {
        if (userProductsContainer) {
            userProductsContainer.innerHTML = '';
            
            if (products.length === 0) {
                userProductsContainer.innerHTML = '<p class="message">Nenhum produto disponível.</p>';
                return;
            }
            
            products.forEach(product => {
                const productCard = createProductCard(product, false);
                userProductsContainer.appendChild(productCard);
            });
            updateProductsCount();
        }
    }

    function createProductCard(product, isAdmin = false) {
        const card = document.createElement('div');
        card.className = 'product-card';
        
        const stockInfo = getStockInfo(product.stock);
        const category = categories.find(c => c.id === product.category);
        const status = getProductStatus(product.stock);
        
        card.innerHTML = `
            ${product.image ? `<img src="${product.image}" alt="${product.name}" class="product-image">` : 
            `<div class="product-image" style="display:flex;align-items:center;justify-content:center;color:var(--text-secondary);">Sem imagem</div>`}
            
            <div class="product-info">
                <div class="product-name">
                    ${product.name}
                    <span class="product-status ${status.class}">${status.text}</span>
                </div>
                
                ${product.description ? `
                    <div class="product-description">
                        ${product.description.length > 60 ? product.description.substring(0, 60) + '...' : product.description}
                    </div>
                ` : ''}
                
                ${category ? `
                    <div class="product-category" style="color: ${category.color}; font-size: 12px; margin: 5px 0;">
                        ${category.name}
                    </div>
                ` : ''}
                
                <div class="product-price">${formatPrice(product.price)}</div>
                
                ${isAdmin ? `
                    <div class="stock-info ${stockInfo.class}">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            ${stockInfo.icon}
                        </svg>
                        Estoque: ${product.stock} unidades
                    </div>
                ` : ''}
                
                ${isAdmin ? 
                    `<div class="product-actions">
                        <button class="btn-secondary edit-product" data-id="${product.id}">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                            </svg>
                            Editar
                        </button>
                        <button class="btn-secondary delete-product" data-id="${product.id}">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3,6 5,6 21,6"></polyline>
                                <path d="M19,6v14a2,2,0,0,1-2,2H7a2,2,0,0,1-2-2V6m3,0V4a2,2,0,0,1,2-2h4a2,2,0,0,1,2,2V6"></path>
                            </svg>
                            Excluir
                        </button>
                    </div>` : 
                    `<div class="product-actions">
                        <button class="btn-primary add-to-cart" data-id="${product.id}" ${product.stock === 0 ? 'disabled' : ''}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <circle cx="9" cy="21" r="1"></circle>
                                <circle cx="20" cy="21" r="1"></circle>
                                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                            </svg>
                            ${product.stock === 0 ? 'Sem Estoque' : (product.stock < 10 ? 'Últimas Unidades' : 'Adicionar')}
                        </button>
                    </div>`
                }
            </div>
        `;

        if (isAdmin) {
            const editBtn = card.querySelector('.edit-product');
            const deleteBtn = card.querySelector('.delete-product');
            
            editBtn.addEventListener('click', () => editProduct(product.id));
            deleteBtn.addEventListener('click', () => deleteProduct(product.id));
        } else {
            const addToCartBtn = card.querySelector('.add-to-cart');
            addToCartBtn.addEventListener('click', () => addToCart(product.id));
        }
        
        return card;
    }

    function getProductStatus(stock) {
        if (stock === 0) {
            return { class: 'status-out-of-stock', text: 'Esgotado' };
        } else if (stock < 5) {
            return { class: 'status-low-stock', text: 'Últimas' };
        } else {
            return { class: 'status-available', text: 'Disponível' };
        }
    }

    function getStockInfo(stock) {
        if (stock === 0) {
            return {
                class: 'stock-out',
                icon: '<circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line>'
            };
        } else if (stock < 10) {
            return {
                class: 'stock-low',
                icon: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line>'
            };
        } else {
            return {
                class: 'stock-ok',
                icon: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22,4 12,14.01 9,11.01"></polyline>'
            };
        }
    }

    function editProduct(id) {
        const product = products.find(p => p.id === id);
        if (!product) return;
        
        const productNameInput = document.getElementById('product-name');
        const productPriceInput = document.getElementById('product-price');
        const productStockInput = document.getElementById('product-stock');
        const productCategoryInput = document.getElementById('product-category');
        const productDescriptionInput = document.getElementById('product-description');
        
        if (productNameInput) productNameInput.value = product.name;
        if (productPriceInput) productPriceInput.value = product.price;
        if (productStockInput) productStockInput.value = product.stock;
        if (productCategoryInput) productCategoryInput.value = product.category;
        if (productDescriptionInput) productDescriptionInput.value = product.description || '';
        
        if (product.image && imagePreview) {
            imagePreview.innerHTML = `<img src="${product.image}" alt="Pré-visualização">`;
        }
        
        deleteProduct(id, false);
        showAlert('Produto carregado para edição!', 'success');
    }

    function deleteProduct(id, showMessage = true) {
        products = products.filter(p => p.id !== id);
        saveProducts();
        loadProducts();
        updateDashboard();
        
        if (showMessage) {
            showAlert('Produto excluído com sucesso!', 'success');
        }
    }

    function saveProducts() {
        localStorage.setItem('teteshop-products', JSON.stringify(products));
    }

    // ========== SISTEMA DE CUPONS ==========
    function addCoupon() {
        const code = document.getElementById('coupon-code')?.value.trim().toUpperCase();
        const discount = parseInt(document.getElementById('coupon-discount')?.value);
        const maxUses = document.getElementById('coupon-uses')?.value ? parseInt(document.getElementById('coupon-uses').value) : null;
        const expiry = document.getElementById('coupon-expiry')?.value;
        
        if (!code || isNaN(discount) || discount <= 0 || discount > 100) {
            showAlert('Por favor, preencha todos os campos corretamente!', 'error');
            return;
        }
        
        if (coupons.find(c => c.code === code)) {
            showAlert('Já existe um cupom com este código!', 'error');
            return;
        }
        
        const coupon = {
            id: Date.now().toString(),
            code,
            discount,
            maxUses,
            expiry,
            usedCount: 0,
            createdAt: new Date().toISOString()
        };
        
        coupons.push(coupon);
        saveCoupons();
        loadCoupons();
        
        // Limpar formulário
        const couponCodeInput = document.getElementById('coupon-code');
        const couponDiscountInput = document.getElementById('coupon-discount');
        const couponUsesInput = document.getElementById('coupon-uses');
        const couponExpiryInput = document.getElementById('coupon-expiry');
        
        if (couponCodeInput) couponCodeInput.value = '';
        if (couponDiscountInput) couponDiscountInput.value = '';
        if (couponUsesInput) couponUsesInput.value = '';
        if (couponExpiryInput) couponExpiryInput.value = '';
        
        showAlert('Cupom criado com sucesso!', 'success');
    }

    function loadCoupons() {
        if (couponsContainer) {
            couponsContainer.innerHTML = '';
            
            if (coupons.length === 0) {
                couponsContainer.innerHTML = '<p class="message">Nenhum cupom cadastrado.</p>';
                return;
            }
            
            coupons.forEach(coupon => {
                const couponCard = document.createElement('div');
                couponCard.className = 'coupon-card';
                couponCard.innerHTML = `
                    <div class="coupon-info">
                        <div class="product-name">${coupon.code}</div>
                        <div class="product-price">${coupon.discount}% de desconto</div>
                        <div class="coupon-details">
                            ${coupon.maxUses ? `<span>Usos: ${coupon.usedCount || 0}/${coupon.maxUses}</span>` : ''}
                            ${coupon.expiry ? `<span>Expira: ${new Date(coupon.expiry).toLocaleDateString('pt-PT')}</span>` : ''}
                        </div>
                        <div class="coupon-actions">
                            <button class="btn-secondary delete-coupon" data-id="${coupon.id}">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <polyline points="3,6 5,6 21,6"></polyline>
                                    <path d="M19,6v14a2,2,0,0,1-2,2H7a2,2,0,0,1-2-2V6m3,0V4a2,2,0,0,1,2-2h4a2,2,0,0,1,2,2V6"></path>
                                </svg>
                                Excluir
                            </button>
                        </div>
                    </div>
                `;
                
                const deleteBtn = couponCard.querySelector('.delete-coupon');
                deleteBtn.addEventListener('click', () => deleteCoupon(coupon.id));
                
                couponsContainer.appendChild(couponCard);
            });
        }
    }

    function deleteCoupon(id) {
        coupons = coupons.filter(c => c.id !== id);
        saveCoupons();
        loadCoupons();
        showAlert('Cupom excluído com sucesso!', 'success');
    }

    function saveCoupons() {
        localStorage.setItem('teteshop-coupons', JSON.stringify(coupons));
    }

    // ========== SISTEMA DE CARRINHO ==========
    function addToCart(productId) {
        const product = products.find(p => p.id === productId);
        if (!product) return;
        
        if (product.stock <= 0) {
            showAlert('Produto sem estoque disponível!', 'error');
            return;
        }
        
        const existingItem = cart.find(item => item.id === productId);
        
        if (existingItem) {
            if (existingItem.quantity + 1 > product.stock) {
                showAlert('Quantidade solicitada excede o estoque disponível!', 'error');
                return;
            }
            existingItem.quantity += 1;
        } else {
            cart.push({
                ...product,
                quantity: 1
            });
        }
        
        saveCart();
        updateCartUI();
        showAlert('Produto adicionado ao carrinho!', 'success');
    }

    function removeFromCart(productId) {
        cart = cart.filter(item => item.id !== productId);
        saveCart();
        updateCartUI();
        showAlert('Produto removido do carrinho!', 'success');
    }

    function updateQuantity(productId, change) {
        const item = cart.find(item => item.id === productId);
        if (!item) return;
        
        const product = products.find(p => p.id === productId);
        const newQuantity = item.quantity + change;
        
        if (newQuantity > product.stock) {
            showAlert('Quantidade solicitada excede o estoque disponível!', 'error');
            return;
        }
        
        item.quantity = newQuantity;
        
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCart();
            updateCartUI();
        }
    }

    function updateCartUI() {
        // Atualizar contador do carrinho
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        if (cartCount) cartCount.textContent = totalItems;
        
        // Atualizar itens do carrinho
        if (cartItems) {
            cartItems.innerHTML = '';
            
            if (cart.length === 0) {
                cartItems.innerHTML = '<p class="message">Seu carrinho está vazio.</p>';
                if (subtotalElement) subtotalElement.textContent = '0 MZN';
                if (discountElement) discountElement.textContent = '0 MZN';
                if (totalElement) totalElement.textContent = '0 MZN';
                return;
            }
            
            cart.forEach(item => {
                const cartItem = document.createElement('div');
                cartItem.className = 'cart-item';
                cartItem.innerHTML = `
                    ${item.image ? `<img src="${item.image}" alt="${item.name}" class="cart-item-image">` : 
                    `<div class="cart-item-image" style="display:flex;align-items:center;justify-content:center;color:var(--text-secondary);background:var(--background);">Sem imagem</div>`}
                    <div class="cart-item-details">
                        <div class="cart-item-name">${item.name}</div>
                        <div class="cart-item-price">${formatPrice(item.price)}</div>
                        <div class="cart-item-actions">
                            <div class="quantity-control">
                                <button class="quantity-btn decrease" data-id="${item.id}">-</button>
                                <span>${item.quantity}</span>
                                <button class="quantity-btn increase" data-id="${item.id}">+</button>
                            </div>
                            <button class="remove-item" data-id="${item.id}">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <polyline points="3,6 5,6 21,6"></polyline>
                                    <path d="M19,6v14a2,2,0,0,1-2,2H7a2,2,0,0,1-2-2V6m3,0V4a2,2,0,0,1,2-2h4a2,2,0,0,1,2,2V6"></path>
                                </svg>
                            </button>
                        </div>
                    </div>
                `;
                
                const decreaseBtn = cartItem.querySelector('.decrease');
                const increaseBtn = cartItem.querySelector('.increase');
                const removeBtn = cartItem.querySelector('.remove-item');
                
                decreaseBtn.addEventListener('click', () => updateQuantity(item.id, -1));
                increaseBtn.addEventListener('click', () => updateQuantity(item.id, 1));
                removeBtn.addEventListener('click', () => removeFromCart(item.id));
                
                cartItems.appendChild(cartItem);
            });
        }
        
        // Atualizar totais
        updateCartTotals();
    }

    function updateCartTotals() {
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        let discount = 0;
        if (appliedCoupon) {
            discount = subtotal * (appliedCoupon.discount / 100);
        }
        
        const total = subtotal - discount;
        
        if (subtotalElement) subtotalElement.textContent = `${formatPrice(subtotal)}`;
        if (discountElement) discountElement.textContent = `${formatPrice(discount)}`;
        if (totalElement) totalElement.textContent = `${formatPrice(total)}`;
    }

    function applyCoupon() {
        const couponCode = document.getElementById('apply-coupon')?.value.trim().toUpperCase();
        
        if (!couponCode) {
            showAlert('Por favor, insira um código de cupom!', 'error');
            return;
        }
        
        if (cart.length === 0) {
            showAlert('Adicione produtos ao carrinho antes de aplicar um cupom!', 'error');
            return;
        }
        
        const coupon = coupons.find(c => c.code === couponCode);
        
        if (!coupon) {
            if (couponMessage) {
                couponMessage.innerHTML = `
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline; margin-right:5px;">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="15" y1="9" x2="9" y2="15"></line>
                        <line x1="9" y1="9" x2="15" y2="15"></line>
                    </svg>
                    Cupom inválido ou não encontrado!
                `;
                couponMessage.className = 'message error';
            }
            showAlert('Cupom inválido! Verifique o código e tente novamente.', 'error');
            return;
        }
        
        // Verificar expiração
        if (coupon.expiry && new Date(coupon.expiry) < new Date()) {
            if (couponMessage) {
                couponMessage.innerHTML = `
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline; margin-right:5px;">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="8" x2="12" y2="12"></line>
                        <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                    Este cupom está expirado!
                `;
                couponMessage.className = 'message error';
            }
            showAlert('Este cupom está expirado!', 'error');
            return;
        }
        
        // Verificar limite de usos
        if (coupon.maxUses && (coupon.usedCount || 0) >= coupon.maxUses) {
            if (couponMessage) {
                couponMessage.innerHTML = `
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline; margin-right:5px;">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="8" x2="12" y2="12"></line>
                        <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                    Este cupom atingiu o limite de usos!
                `;
                couponMessage.className = 'message error';
            }
            showAlert('Este cupom atingiu o limite de usos!', 'error');
            return;
        }
        
        // Verificar se já está aplicado
        if (appliedCoupon && appliedCoupon.code === couponCode) {
            if (couponMessage) {
                couponMessage.innerHTML = `
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline; margin-right:5px;">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="8" x2="12" y2="12"></line>
                        <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                    Este cupom já está aplicado no seu pedido!
                `;
                couponMessage.className = 'message warning';
            }
            showAlert('Este cupom já está aplicado no seu pedido!', 'warning');
            return;
        }
        
        // Aplicar cupom
        appliedCoupon = coupon;
        saveCart();
        updateCartTotals();
        
        // Mensagem de sucesso
        if (couponMessage) {
            couponMessage.innerHTML = `
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline; margin-right:5px;">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                    <polyline points="22,4 12,14.01 9,11.01"></polyline>
                </svg>
                Cupom "${coupon.code}" aplicado com sucesso! Você ganhou ${coupon.discount}% de desconto.
            `;
            couponMessage.className = 'message success';
        }
        
        // Limpar campo
        const applyCouponInput = document.getElementById('apply-coupon');
        if (applyCouponInput) applyCouponInput.value = '';
        
        showAlert(`Cupom "${coupon.code}" aplicado! Desconto de ${coupon.discount}% aplicado.`, 'success');
        highlightDiscount();
    }

    function highlightDiscount() {
        if (discountElement) {
            discountElement.style.color = 'var(--accent)';
            discountElement.style.fontWeight = 'bold';
            discountElement.style.transition = 'all 0.3s ease';
            
            setTimeout(() => {
                discountElement.style.transform = 'scale(1.1)';
                setTimeout(() => {
                    discountElement.style.transform = 'scale(1)';
                }, 300);
            }, 100);
        }
    }

    function sendWhatsAppOrder() {
        if (cart.length === 0) {
            showAlert('Seu carrinho está vazio!', 'error');
            return;
        }
        
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const discount = appliedCoupon ? subtotal * (appliedCoupon.discount / 100) : 0;
        const total = subtotal - discount;
        
        // Registrar venda
        const order = {
            id: Date.now().toString(),
            date: new Date().toISOString(),
            items: [...cart],
            subtotal: subtotal,
            discount: discount,
            total: total,
            coupon: appliedCoupon ? appliedCoupon.code : null
        };

        orders.push(order);
        localStorage.setItem('teteshop-orders', JSON.stringify(orders));

        // Atualizar contador de cupom
        if (appliedCoupon) {
            const coupon = coupons.find(c => c.code === appliedCoupon.code);
            if (coupon) {
                coupon.usedCount = (coupon.usedCount || 0) + 1;
                saveCoupons();
            }
        }

        // Atualizar estoque
        cart.forEach(cartItem => {
            const product = products.find(p => p.id === cartItem.id);
            if (product && product.stock !== undefined) {
                product.stock -= cartItem.quantity;
                if (product.stock < 0) product.stock = 0;
            }
        });

        saveProducts();
        updateDashboard();

        // Criar mensagem WhatsApp
        let message = `*PEDIDO TETESHOP*\n\n`;
        message += `*Detalhes do Pedido:*\n`;
        message += `══════════════════\n\n`;
        
        cart.forEach((item, index) => {
            message += `*${index + 1}. ${item.name}*\n`;
            message += `   Quantidade: ${item.quantity}\n`;
            message += `   Preço unitário: ${formatPrice(item.price)}\n`;
            message += `   Subtotal: ${formatPrice(item.price * item.quantity)}\n\n`;
        });
        
        message += `══════════════════\n`;
        message += `*Resumo do Pedido:*\n`;
        message += `Subtotal: ${formatPrice(subtotal)}\n`;
        
        if (appliedCoupon) {
            message += `Cupom aplicado: ${appliedCoupon.code} (-${appliedCoupon.discount}%)\n`;
            message += `Desconto: ${formatPrice(discount)}\n`;
        }
        
        message += `*TOTAL: ${formatPrice(total)}*\n\n`;
        message += `Data: ${new Date().toLocaleString('pt-PT')}\n\n`;
        message += `*Informações de Contacto:*\n`;
        message += `Por favor, confirme este pedido e forneça os seus dados para entrega.`;
        
        // Abrir WhatsApp
        const encodedMessage = encodeURIComponent(message);
        const phoneNumber = '258869254538';
        const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
        
        window.open(whatsappUrl, '_blank');
        showAlert('Redirecionando para WhatsApp...', 'success');
        
        // Limpar carrinho
        setTimeout(() => {
            cart = [];
            appliedCoupon = null;
            saveCart();
            updateCartUI();
            toggleCart();
            
            if (couponMessage) {
                couponMessage.textContent = '';
                couponMessage.className = 'message';
            }
        }, 2000);
    }

    function toggleCart() {
        if (cartSidebar) {
            cartSidebar.classList.toggle('active');
        }
    }

    function saveCart() {
        const cartData = {
            items: cart,
            appliedCoupon
        };
        localStorage.setItem('teteshop-cart', JSON.stringify(cartData));
    }

    // ========== SISTEMA DE CATEGORIAS ==========
    function loadCategories() {
        updateCategorySelects();
        renderCategories();
    }

    function updateCategorySelects() {
        const categorySelects = [
            document.getElementById('product-category'),
            document.getElementById('category-filter')
        ];

        categorySelects.forEach(select => {
            if (select) {
                const defaultOption = select.options[0];
                select.innerHTML = '';
                if (defaultOption) select.appendChild(defaultOption);
                
                categories.forEach(category => {
                    const option = document.createElement('option');
                    option.value = category.id;
                    option.textContent = category.name;
                    select.appendChild(option);
                });
            }
        });
    }

    function renderCategories() {
        if (!categoriesContainer) return;
        
        categoriesContainer.innerHTML = '';
        
        if (categories.length === 0) {
            categoriesContainer.innerHTML = '<p class="message">Nenhuma categoria cadastrada.</p>';
            return;
        }

        categories.forEach(category => {
            const categoryCard = document.createElement('div');
            categoryCard.className = 'category-card';
            categoryCard.style.borderColor = category.color;
            
            const productCount = products.filter(p => p.category === category.id).length;
            
            categoryCard.innerHTML = `
                <div class="category-header">
                    <div class="category-name">${category.name}</div>
                    <div class="category-product-count">${productCount} produtos</div>
                </div>
                <div class="category-actions">
                    <button class="btn-secondary edit-category" data-id="${category.id}">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                        Editar
                    </button>
                    <button class="btn-secondary delete-category" data-id="${category.id}">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3,6 5,6 21,6"></polyline>
                            <path d="M19,6v14a2,2,0,0,1-2,2H7a2,2,0,0,1-2-2V6m3,0V4a2,2,0,0,1,2-2h4a2,2,0,0,1,2,2V6"></path>
                        </svg>
                        Excluir
                    </button>
                </div>
            `;

            const editBtn = categoryCard.querySelector('.edit-category');
            const deleteBtn = categoryCard.querySelector('.delete-category');
            
            editBtn.addEventListener('click', () => editCategory(category.id));
            deleteBtn.addEventListener('click', () => deleteCategory(category.id));
            
            categoriesContainer.appendChild(categoryCard);
        });
    }

    function addCategory() {
        const name = document.getElementById('category-name')?.value.trim();
        const color = document.getElementById('category-color')?.value;

        if (!name) {
            showAlert('Por favor, insira um nome para a categoria!', 'error');
            return;
        }

        const category = {
            id: Date.now().toString(),
            name,
            color,
            productCount: 0
        };

        categories.push(category);
        saveCategories();
        loadCategories();
        
        const categoryNameInput = document.getElementById('category-name');
        if (categoryNameInput) categoryNameInput.value = '';
        
        showAlert('Categoria adicionada com sucesso!', 'success');
    }

    function editCategory(id) {
        const category = categories.find(c => c.id === id);
        if (!category) return;

        const categoryNameInput = document.getElementById('category-name');
        const categoryColorInput = document.getElementById('category-color');
        
        if (categoryNameInput) categoryNameInput.value = category.name;
        if (categoryColorInput) categoryColorInput.value = category.color;
        
        deleteCategory(id, false);
        showAlert('Categoria carregada para edição!', 'success');
    }

    function deleteCategory(id, showMessage = true) {
        const productsUsingCategory = products.filter(p => p.category === id);
        
        if (productsUsingCategory.length > 0) {
            showAlert('Não é possível excluir esta categoria pois existem produtos vinculados a ela!', 'error');
            return;
        }

        categories = categories.filter(c => c.id !== id);
        saveCategories();
        loadCategories();
        
        if (showMessage) {
            showAlert('Categoria excluída com sucesso!', 'success');
        }
    }

    function saveCategories() {
        localStorage.setItem('teteshop-categories', JSON.stringify(categories));
    }

    // ========== SISTEMA DE VENDAS ==========
    function filterSales() {
        const startDate = document.getElementById('sales-date-start')?.value;
        const endDate = document.getElementById('sales-date-end')?.value;
        
        let filteredOrders = [...orders];
        
        if (startDate) {
            filteredOrders = filteredOrders.filter(order => 
                new Date(order.date) >= new Date(startDate)
            );
        }
        
        if (endDate) {
            filteredOrders = filteredOrders.filter(order => 
                new Date(order.date) <= new Date(endDate + 'T23:59:59')
            );
        }
        
        renderSales(filteredOrders);
        updateSalesSummary();
    }

    function renderSales(ordersToRender = orders) {
        if (!salesContainer) return;
        
        salesContainer.innerHTML = '';
        
        if (ordersToRender.length === 0) {
            salesContainer.innerHTML = '<p class="message">Nenhuma venda encontrada no período selecionado.</p>';
            return;
        }

        ordersToRender.sort((a, b) => new Date(b.date) - new Date(a.date))
            .forEach(order => {
                const saleItem = document.createElement('div');
                saleItem.className = 'sale-item';
                
                saleItem.innerHTML = `
                    <div class="sale-header">
                        <div class="sale-id">Pedido #${order.id.slice(-6)}</div>
                        <div class="sale-date">${new Date(order.date).toLocaleString('pt-PT')}</div>
                    </div>
                    <div class="sale-products">
                        ${order.items.map(item => `
                            <div class="sale-product">
                                <span>${item.quantity}x ${item.name}</span>
                                <span>${formatPrice(item.price * item.quantity)}</span>
                            </div>
                        `).join('')}
                    </div>
                    <div class="sale-total">
                        <span>TOTAL</span>
                        <span>${formatPrice(order.total)}</span>
                    </div>
                    ${order.coupon ? `
                        <div class="sale-coupon">
                            <small>Cupom aplicado: ${order.coupon}</small>
                        </div>
                    ` : ''}
                `;
                
                salesContainer.appendChild(saleItem);
            });
    }

    // ========== DASHBOARD ==========
    function updateDashboard() {
        updateStats();
        updateCharts();
        updateDynamicTexts();
    }

    function updateStats() {
        // Total de produtos
        if (totalProductsElement) totalProductsElement.textContent = products.length;
        
        // Total de vendas
        const totalSales = orders.reduce((sum, order) => sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0);
        if (totalSalesElement) totalSalesElement.textContent = totalSales;
        
        // Receita total
        const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
        if (totalRevenueElement) totalRevenueElement.textContent = `${totalRevenue.toFixed(2)} MZN`;
        
        // Produtos com estoque baixo
        const lowStockCount = products.filter(p => p.stock < 10 && p.stock > 0).length;
        if (lowStockElement) lowStockElement.textContent = lowStockCount;
    }

    function updateCharts() {
        updateTopProductsChart();
        updateSalesByCategoryChart();
    }

    function updateTopProductsChart() {
        if (!topProductsChart) return;
        
        const productSales = {};
        
        orders.forEach(order => {
            order.items.forEach(item => {
                if (!productSales[item.name]) {
                    productSales[item.name] = 0;
                }
                productSales[item.name] += item.quantity;
            });
        });

        const topProducts = Object.entries(productSales)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5);

        topProductsChart.innerHTML = '';
        
        if (topProducts.length === 0) {
            topProductsChart.innerHTML = '<p class="message">Nenhuma venda registrada</p>';
            return;
        }
        
        const maxSales = Math.max(...topProducts.map(p => p[1]));
        
        topProducts.forEach(([productName, salesCount]) => {
            const barHeight = (salesCount / maxSales) * 100;
            const bar = document.createElement('div');
            bar.className = 'chart-bar';
            bar.style.height = `${barHeight}%`;
            bar.innerHTML = `
                <div class="chart-label">${productName}</div>
            `;
            bar.title = `${productName}: ${salesCount} vendas`;
            topProductsChart.appendChild(bar);
        });
    }

    function updateSalesByCategoryChart() {
        if (!salesByCategoryChart) return;
        
        const categorySales = {};
        
        categories.forEach(category => {
            categorySales[category.name] = 0;
        });

        orders.forEach(order => {
            order.items.forEach(item => {
                const product = products.find(p => p.id === item.id);
                if (product && product.category) {
                    const category = categories.find(c => c.id === product.category);
                    if (category) {
                        categorySales[category.name] += item.quantity;
                    }
                }
            });
        });

        salesByCategoryChart.innerHTML = '';
        
        const salesValues = Object.values(categorySales);
        const maxSales = Math.max(...salesValues);
        
        if (maxSales === 0) {
            salesByCategoryChart.innerHTML = '<p class="message">Nenhuma venda por categoria</p>';
            return;
        }
        
        Object.entries(categorySales).forEach(([categoryName, salesCount]) => {
            if (salesCount > 0) {
                const barHeight = (salesCount / maxSales) * 100;
                const bar = document.createElement('div');
                bar.className = 'chart-bar';
                bar.style.height = `${barHeight}%`;
                bar.innerHTML = `
                    <div class="chart-label">${categoryName}</div>
                `;
                bar.title = `${categoryName}: ${salesCount} vendas`;
                salesByCategoryChart.appendChild(bar);
            }
        });
    }

    // ========== BUSCA E FILTROS ==========
    function filterAdminProducts() {
        if (!productSearch || !adminProductsContainer) return;
        
        const searchTerm = productSearch.value.toLowerCase();
        const productCards = adminProductsContainer.querySelectorAll('.product-card');
        
        productCards.forEach(card => {
            const productName = card.querySelector('.product-name')?.textContent.toLowerCase();
            const shouldShow = productName?.includes(searchTerm);
            card.style.display = shouldShow ? 'block' : 'none';
        });
    }

    function filterUserProducts() {
        if (!userProductSearch || !categoryFilter || !sortFilter) return;
        
        const searchTerm = userProductSearch.value.toLowerCase();
        const categoryId = categoryFilter.value;
        const sortBy = sortFilter.value;
        
        let filteredProducts = products.filter(product => {
            const matchesSearch = product.name.toLowerCase().includes(searchTerm) || 
                                (product.description && product.description.toLowerCase().includes(searchTerm));
            const matchesCategory = !categoryId || product.category === categoryId;
            return matchesSearch && matchesCategory;
        });

        // Ordenação
        filteredProducts.sort((a, b) => {
            switch (sortBy) {
                case 'name':
                    return a.name.localeCompare(b.name);
                case 'name-desc':
                    return b.name.localeCompare(a.name);
                case 'price':
                    return a.price - b.price;
                case 'price-desc':
                    return b.price - a.price;
                case 'stock':
                    return b.stock - a.stock;
                default:
                    return 0;
            }
        });

        renderFilteredUserProducts(filteredProducts);
        updateProductsCount();
    }

    function renderFilteredUserProducts(filteredProducts) {
        if (!userProductsContainer) return;
        
        userProductsContainer.innerHTML = '';
        
        if (filteredProducts.length === 0) {
            userProductsContainer.innerHTML = `
                <div class="no-products-message">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="11" cy="11" r="8"></circle>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                    <h3>Nenhum produto encontrado</h3>
                    <p>Tente ajustar os filtros ou termos de busca</p>
                </div>
            `;
            return;
        }

        filteredProducts.forEach(product => {
            const productCard = createProductCard(product, false);
            userProductsContainer.appendChild(productCard);
        });
    }

    // ========== EXPORTAÇÃO ==========
    function exportProducts() {
        const dataStr = JSON.stringify(products, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `teteshop-produtos-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        showAlert('Produtos exportados com sucesso!', 'success');
    }

    // ========== FUNÇÕES UTILITÁRIAS ==========
    function updateDynamicTexts() {
        updateLastUpdateTime();
        updateProductsCount();
        updateSalesSummary();
    }

    function updateLastUpdateTime() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('pt-PT');
        const lastUpdateElement = document.getElementById('last-update-time');
        if (lastUpdateElement) {
            lastUpdateElement.textContent = timeString;
        }
    }

    function updateProductsCount() {
        const visibleProducts = document.querySelectorAll('#user-products-container .product-card:not([style*="display: none"])').length;
        const countElement = document.getElementById('visible-products-count');
        
        if (countElement) {
            countElement.textContent = visibleProducts;
        }
    }

    function updateSalesSummary() {
        const totalOrders = orders.length;
        const startDate = document.getElementById('sales-date-start')?.value;
        const endDate = document.getElementById('sales-date-end')?.value;
        
        const totalOrdersElement = document.getElementById('total-orders');
        const selectedPeriodElement = document.getElementById('selected-period');
        
        if (totalOrdersElement) {
            totalOrdersElement.textContent = totalOrders;
        }
        
        if (selectedPeriodElement) {
            if (startDate && endDate) {
                selectedPeriodElement.textContent = `${formatDate(startDate)} à ${formatDate(endDate)}`;
            } else if (startDate) {
                selectedPeriodElement.textContent = `A partir de ${formatDate(startDate)}`;
            } else if (endDate) {
                selectedPeriodElement.textContent = `Até ${formatDate(endDate)}`;
            } else {
                selectedPeriodElement.textContent = 'Todos os períodos';
            }
        }
    }

    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('pt-PT');
    }

    function formatPrice(price) {
        return `${price.toFixed(2)} MZN`;
    }
    
    function showAlert(message, type = 'success') {
        if (!alertContainer) return;
        
        const alert = document.createElement('div');
        alert.className = `alert ${type}`;
        alert.textContent = message;
        
        alertContainer.appendChild(alert);
        
        // Remover alerta após 5 segundos
        setTimeout(() => {
            if (alert.parentNode === alertContainer) {
                alert.remove();
            }
        }, 5000);
    }

    // ========== CARREGAR DADOS SALVOS ==========
    function loadCart() {
        try {
            const cartData = JSON.parse(localStorage.getItem('teteshop-cart'));
            if (cartData) {
                cart = cartData.items || [];
                appliedCoupon = cartData.appliedCoupon || null;
            }
        } catch (error) {
            console.error('Erro ao carregar carrinho:', error);
            cart = [];
            appliedCoupon = null;
        }
    }

    // ========== INICIALIZAR APLICAÇÃO ==========
    console.log('🎯 Inicializando TeteShop...');
    loadCart();
    initApp();
    console.log('🎉 TeteShop pronto para uso!');
});
