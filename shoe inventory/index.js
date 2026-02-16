// ========================================
// SHOE STORE - APPLICATION LOGIC
// ========================================

// ========================================
// STATE MANAGEMENT
// ========================================

let products = [];
let sales = [];
let cart = [];
let editingProductId = null;

// ========================================
// DATA PERSISTENCE (localStorage)
// ========================================

function saveData() {
    localStorage.setItem('shoestore_products', JSON.stringify(products));
    localStorage.setItem('shoestore_sales', JSON.stringify(sales));
}

function loadData() {
    const savedProducts = localStorage.getItem('shoestore_products');
    const savedSales = localStorage.getItem('shoestore_sales');

    if (savedProducts) {
        products = JSON.parse(savedProducts);
    }
    if (savedSales) {
        sales = JSON.parse(savedSales);
    }
}

// ========================================
// UTILITY FUNCTIONS
// ========================================

function generateId() {
    return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function formatCurrency(amount) {
    return 'RS' + parseFloat(amount).toFixed(2);
}

function formatDate(date) {
    const d = new Date(date);
    return d.toLocaleDateString() + ' ' + d.toLocaleTimeString();
}

// ========================================
// NAVIGATION
// ========================================

function initNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');

    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const sectionId = btn.getAttribute('data-section');
            switchSection(sectionId);

            // Update active nav button
            navButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });
}

function switchSection(sectionId) {
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => {
        section.classList.remove('active');
    });

    const targetSection = document.getElementById('section-' + sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }

    // Refresh section content
    if (sectionId === 'dashboard') {
        updateDashboard();
    } else if (sectionId === 'inventory') {
        renderInventory();
    } else if (sectionId === 'billing') {
        updateProductSelect();
        renderSalesHistory();
    }
}

// ========================================
// INVENTORY MANAGEMENT
// ========================================

function renderInventory(filterText = '') {
    const tbody = document.getElementById('inventory-tbody');

    let filteredProducts = products;
    if (filterText) {
        const searchLower = filterText.toLowerCase();
        filteredProducts = products.filter(p =>
            p.name.toLowerCase().includes(searchLower) ||
            p.brand.toLowerCase().includes(searchLower) ||
            p.color.toLowerCase().includes(searchLower)
        );
    }

    if (filteredProducts.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" class="empty-state">
                    <div class="empty-state-icon">👟</div>
                    <p>${filterText ? 'No products match your search' : 'No products in inventory. Click "Add Product" to get started.'}</p>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = filteredProducts.map(product => {
        const stockStatus = getStockStatus(product.stock);
        return `
            <tr>
                <td>
                    ${product.image ?
                `<img src="${product.image}" alt="${product.name}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 0.5rem;">` :
                `<div style="width: 50px; height: 50px; background: var(--color-bg-tertiary); border-radius: 0.5rem; display: flex; align-items: center; justify-content: center; font-size: 1.5rem;">👟</div>`
            }
                </td>
                <td><strong>RS{product.name}</strong></td>
                <td>${product.brand}</td>
                <td>${product.size}</td>
                <td>${product.color}</td>
                <td><strong>${formatCurrency(product.price)}</strong></td>
                <td>${product.stock}</td>
                <td>${stockStatus}</td>
                <td>
                    <div style="display: flex; gap: 0.5rem;">
                        <button class="action-btn edit" onclick="editProduct('${product.id}')" title="Edit">✏️</button>
                        <button class="action-btn delete" onclick="deleteProduct('${product.id}')" title="Delete">🗑️</button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function getStockStatus(stock) {
    if (stock === 0) {
        return '<span class="badge badge-danger">Out of Stock</span>';
    } else if (stock <= 5) {
        return '<span class="badge badge-warning">Low Stock</span>';
    } else {
        return '<span class="badge badge-success">In Stock</span>';
    }
}

function openProductModal(isEdit = false, productId = null) {
    const modal = document.getElementById('product-modal');
    const modalTitle = document.getElementById('modal-title');
    const form = document.getElementById('product-form');

    if (isEdit && productId) {
        const product = products.find(p => p.id === productId);
        if (product) {
            modalTitle.textContent = 'Edit Product';
            document.getElementById('input-name').value = product.name;
            document.getElementById('input-brand').value = product.brand;
            document.getElementById('input-size').value = product.size;
            document.getElementById('input-color').value = product.color;
            document.getElementById('input-price').value = product.price;
            document.getElementById('input-stock').value = product.stock;
            document.getElementById('input-image').value = product.image || '';
            editingProductId = productId;
        }
    } else {
        modalTitle.textContent = 'Add Product';
        form.reset();
        editingProductId = null;
    }

    modal.classList.add('active');
}

function closeProductModal() {
    const modal = document.getElementById('product-modal');
    modal.classList.remove('active');
    editingProductId = null;
}

function saveProduct(e) {
    e.preventDefault();

    const productData = {
        name: document.getElementById('input-name').value.trim(),
        brand: document.getElementById('input-brand').value.trim(),
        size: document.getElementById('input-size').value.trim(),
        color: document.getElementById('input-color').value.trim(),
        price: parseFloat(document.getElementById('input-price').value),
        stock: parseInt(document.getElementById('input-stock').value),
        image: document.getElementById('input-image').value.trim()
    };

    if (editingProductId) {
        // Update existing product
        const index = products.findIndex(p => p.id === editingProductId);
        if (index !== -1) {
            products[index] = { ...products[index], ...productData };
        }
    } else {
        // Add new product
        productData.id = generateId();
        products.push(productData);
    }

    saveData();
    closeProductModal();
    renderInventory();
    updateDashboard();
}

function editProduct(productId) {
    openProductModal(true, productId);
}

function deleteProduct(productId) {
    if (confirm('Are you sure you want to delete this product?')) {
        products = products.filter(p => p.id !== productId);
        saveData();
        renderInventory();
        updateDashboard();
    }
}

// ========================================
// BILLING & CART
// ========================================

function updateProductSelect() {
    const select = document.getElementById('select-product');

    if (products.length === 0) {
        select.innerHTML = '<option value="">-- No products available --</option>';
        return;
    }

    const inStock = products.filter(p => p.stock > 0);

    if (inStock.length === 0) {
        select.innerHTML = '<option value="">-- All products out of stock --</option>';
        return;
    }

    select.innerHTML = '<option value="">-- Choose a product --</option>' +
        inStock.map(p =>
            `<option value="${p.id}">${p.name} - ${p.brand} (${p.size}) - ${formatCurrency(p.price)} [Stock: ${p.stock}]</option>`
        ).join('');
}

function addToCart() {
    const productId = document.getElementById('select-product').value;
    const quantity = parseInt(document.getElementById('product-quantity').value);

    if (!productId) {
        alert('Please select a product');
        return;
    }

    const product = products.find(p => p.id === productId);
    if (!product) {
        alert('Product not found');
        return;
    }

    if (quantity > product.stock) {
        alert(`Only ${product.stock} units available in stock`);
        return;
    }

    // Check if product already in cart
    const existingItem = cart.find(item => item.productId === productId);
    if (existingItem) {
        const newQuantity = existingItem.quantity + quantity;
        if (newQuantity > product.stock) {
            alert(`Cannot add more. Only ${product.stock} units available in stock`);
            return;
        }
        existingItem.quantity = newQuantity;
    } else {
        cart.push({
            productId: productId,
            name: product.name,
            brand: product.brand,
            price: product.price,
            quantity: quantity
        });
    }

    renderCart();

    // Reset form
    document.getElementById('select-product').value = '';
    document.getElementById('product-quantity').value = 1;
}

function renderCart() {
    const cartItemsDiv = document.getElementById('cart-items');
    const cartSummaryDiv = document.getElementById('cart-summary');

    if (cart.length === 0) {
        cartItemsDiv.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🛒</div>
                <p>Cart is empty</p>
            </div>
        `;
        cartSummaryDiv.style.display = 'none';
        return;
    }

    cartItemsDiv.innerHTML = cart.map((item, index) => `
        <div style="padding: 1rem; background: var(--color-bg-tertiary); border-radius: 0.5rem; margin-bottom: 0.5rem;">
            <div style="display: flex; justify-content: space-between; align-items: start;">
                <div style="flex: 1;">
                    <strong>${item.name}</strong>
                    <div style="color: var(--color-text-tertiary); font-size: 0.875rem;">${item.brand}</div>
                    <div style="margin-top: 0.5rem;">
                        <span>${formatCurrency(item.price)} × ${item.quantity} = <strong>${formatCurrency(item.price * item.quantity)}</strong></span>
                    </div>
                </div>
                <button class="action-btn delete" onclick="removeFromCart(${index})" title="Remove">✖</button>
            </div>
        </div>
    `).join('');

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    document.getElementById('cart-subtotal').textContent = formatCurrency(subtotal);
    document.getElementById('cart-total').textContent = formatCurrency(subtotal);
    cartSummaryDiv.style.display = 'block';
}

function removeFromCart(index) {
    cart.splice(index, 1);
    renderCart();
}

function clearCart() {
    if (cart.length > 0 && confirm('Clear all items from cart?')) {
        cart = [];
        renderCart();
    }
}

// ========================================
// INVOICE GENERATION
// ========================================

function generateInvoice() {
    const customerName = document.getElementById('customer-name').value.trim();
    const customerContact = document.getElementById('customer-contact').value.trim();

    if (!customerName) {
        alert('Please enter customer name');
        return;
    }

    if (cart.length === 0) {
        alert('Cart is empty. Add products to cart first.');
        return;
    }

    // Create sale record
    const sale = {
        id: generateId(),
        invoiceNumber: 'INV-' + Date.now().toString().slice(-8),
        date: new Date().toISOString(),
        customerName: customerName,
        customerContact: customerContact,
        items: [...cart],
        total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
    };

    // Update product stock
    cart.forEach(cartItem => {
        const product = products.find(p => p.id === cartItem.productId);
        if (product) {
            product.stock -= cartItem.quantity;
        }
    });

    sales.push(sale);
    saveData();

    // Show invoice modal
    displayInvoice(sale);

    // Clear cart and form
    cart = [];
    document.getElementById('customer-name').value = '';
    document.getElementById('customer-contact').value = '';
    renderCart();
    updateDashboard();
    renderInventory();
}

function displayInvoice(sale) {
    const invoiceContent = document.getElementById('invoice-content');

    const itemsHtml = sale.items.map(item => `
        <tr>
            <td>${item.name} - ${item.brand}</td>
            <td style="text-align: center;">${item.quantity}</td>
            <td style="text-align: right;">${formatCurrency(item.price)}</td>
            <td style="text-align: right;"><strong>${formatCurrency(item.price * item.quantity)}</strong></td>
        </tr>
    `).join('');

    invoiceContent.innerHTML = `
        <div style="background: white; color: #000; padding: 2rem; border-radius: 0.5rem;">
            <div style="text-align: center; margin-bottom: 2rem; padding-bottom: 1rem; border-bottom: 3px solid #6366f1;">
                <h1 style="font-size: 2.5rem; margin-bottom: 0.5rem; color: #6366f1;">👟 ShoeStore Pro</h1>
                <p style="color: #666;">Invoice</p>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin-bottom: 2rem;">
                <div>
                    <h3 style="color: #666; text-transform: uppercase; font-size: 0.875rem; margin-bottom: 0.5rem;">Invoice To:</h3>
                    <p style="margin: 0; font-size: 1.125rem;"><strong>${sale.customerName}</strong></p>
                    <p style="margin: 0.25rem 0 0 0; color: #666;">${sale.customerContact}</p>
                </div>
                <div style="text-align: right;">
                    <p style="margin: 0;"><strong>Invoice #:</strong> ${sale.invoiceNumber}</p>
                    <p style="margin: 0.5rem 0 0 0; color: #666;">${formatDate(sale.date)}</p>
                </div>
            </div>
            
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 2rem;">
                <thead>
                    <tr style="background: #f3f4f6; border-bottom: 2px solid #6366f1;">
                        <th style="padding: 1rem; text-align: left; color: #374151;">Item</th>
                        <th style="padding: 1rem; text-align: center; color: #374151;">Qty</th>
                        <th style="padding: 1rem; text-align: right; color: #374151;">Price</th>
                        <th style="padding: 1rem; text-align: right; color: #374151;">Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${itemsHtml}
                </tbody>
            </table>
            
            <div style="text-align: right; padding: 1rem; background: #f9fafb; border-radius: 0.5rem;">
                <div style="font-size: 1.5rem; margin-bottom: 0.5rem;">.
                    <strong>Total: <span style="color: #6366f1;">${formatCurrency(sale.total)}</span></strong>
                </div>
                <p style="color: #666; font-size: 0.875rem; margin: 0;">Thank you for Shopping!</p>
            </div>
        </div>
    `;

    const invoiceModal = document.getElementById('invoice-modal');
    invoiceModal.classList.add('active');
}

function closeInvoiceModal() {
    const invoiceModal = document.getElementById('invoice-modal');
    invoiceModal.classList.remove('active');
    renderSalesHistory();
}

function printInvoice() {
    window.print();
}

// ========================================
// SALES HISTORY
// ========================================

function renderSalesHistory() {
    const tbody = document.getElementById('sales-history-tbody');

    if (sales.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    <div class="empty-state-icon">📄</div>
                    <p>No sales history yet</p>
                </td>
            </tr>
        `;
        return;
    }

    // Show most recent sales first
    const recentSales = [...sales].reverse();

    tbody.innerHTML = recentSales.map(sale => `
        <tr>
            <td><strong>${sale.invoiceNumber}</strong></td>
            <td>${formatDate(sale.date)}</td>
            <td>${sale.customerName}</td>
            <td>${sale.items.length} item(s)</td>
            <td><strong>${formatCurrency(sale.total)}</strong></td>
            <td>
                <div style="display: flex; gap: 0.5rem;">
                    <button class="action-btn" onclick="viewInvoice('${sale.id}')" title="View Invoice">👁️</button>
                    <button class="action-btn delete" onclick="deleteInvoice('${sale.id}')" title="Delete Invoice">🗑️</button>
                </div>
            </td>
        </tr>
    `).join('');
}

function viewInvoice(saleId) {
    const sale = sales.find(s => s.id === saleId);
    if (sale) {
        displayInvoice(sale);
    }
}

function deleteInvoice(saleId) {
    if (confirm('Are you sure you want to delete this invoice? This action cannot be undone.')) {
        sales = sales.filter(s => s.id !== saleId);
        saveData();
        closeInvoiceModal();
        updateDashboard();
    }
}

// ========================================
// DASHBOARD
// ========================================

function updateDashboard() {
    // Update stats
    const totalProducts = products.length;
    const inventoryValue = products.reduce((sum, p) => sum + (p.price * p.stock), 0);
    const totalSales = sales.reduce((sum, s) => sum + s.total, 0);
    const lowStockItems = products.filter(p => p.stock <= 5 && p.stock > 0).length;

    document.getElementById('stat-total-products').textContent = totalProducts;
    document.getElementById('stat-inventory-value').textContent = formatCurrency(inventoryValue);
    document.getElementById('stat-total-sales').textContent = formatCurrency(totalSales);
    document.getElementById('stat-low-stock').textContent = lowStockItems;

    // Update recent sales
    renderRecentSales();

    // Update low stock alerts
    renderLowStockAlerts();
}

function renderRecentSales() {
    const container = document.getElementById('recent-sales-list');

    if (sales.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📊</div>
                <p>No sales yet</p>
            </div>
        `;
        return;
    }

    const recentSales = [...sales].reverse().slice(0, 5);

    container.innerHTML = recentSales.map(sale => `
        <div style="padding: 1rem; background: var(--color-bg-tertiary); border-radius: 0.5rem; margin-bottom: 0.5rem; cursor: pointer; transition: all 0.25s ease;" onclick="viewInvoice('${sale.id}')">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <strong>${sale.customerName}</strong>
                    <div style="color: var(--color-text-tertiary); font-size: 0.875rem;">${sale.invoiceNumber}</div>
                </div>
                <div style="text-align: right;">
                    <strong style="color: var(--color-success);">${formatCurrency(sale.total)}</strong>
                    <div style="color: var(--color-text-tertiary); font-size: 0.75rem;">${new Date(sale.date).toLocaleDateString()}</div>
                </div>
            </div>
        </div>
    `).join('');
}

function renderLowStockAlerts() {
    const container = document.getElementById('low-stock-list');

    const lowStockProducts = products.filter(p => p.stock <= 5);

    if (lowStockProducts.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">✓</div>
                <p>All items in stock</p>
            </div>
        `;
        return;
    }

    container.innerHTML = lowStockProducts.map(product => `
        <div style="padding: 1rem; background: var(--color-bg-tertiary); border-radius: 0.5rem; margin-bottom: 0.5rem; border-left: 3px solid ${product.stock === 0 ? 'var(--color-danger)' : 'var(--color-warning)'};">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <strong>${product.name}</strong>
                    <div style="color: var(--color-text-tertiary); font-size: 0.875rem;">${product.brand} - ${product.color}</div>
                </div>
                <div style="text-align: right;">
                    ${product.stock === 0 ?
            '<span class="badge badge-danger">Out of Stock</span>' :
            `<span class="badge badge-warning">${product.stock} left</span>`
        }
                </div>
            </div>
        </div>
    `).join('');
}

// ========================================
// EVENT LISTENERS
// ========================================

function initEventListeners() {
    // Product modal
    document.getElementById('btn-add-product').addEventListener('click', () => openProductModal(false));
    document.getElementById('modal-close').addEventListener('click', closeProductModal);
    document.getElementById('modal-cancel').addEventListener('click', closeProductModal);
    document.getElementById('product-form').addEventListener('submit', saveProduct);

    // Search
    document.getElementById('search-product').addEventListener('input', (e) => {
        renderInventory(e.target.value);
    });

    // Billing
    document.getElementById('btn-add-to-cart').addEventListener('click', addToCart);
    document.getElementById('btn-clear-cart').addEventListener('click', clearCart);
    document.getElementById('btn-generate-invoice').addEventListener('click', generateInvoice);

    // Invoice modal
    document.getElementById('invoice-close').addEventListener('click', closeInvoiceModal);
    document.getElementById('btn-close-invoice').addEventListener('click', closeInvoiceModal);
    document.getElementById('btn-print-invoice').addEventListener('click', printInvoice);

    // Close modals on outside click
    window.addEventListener('click', (e) => {
        const productModal = document.getElementById('product-modal');
        const invoiceModal = document.getElementById('invoice-modal');

        if (e.target === productModal) {
            closeProductModal();
        }
        if (e.target === invoiceModal) {
            closeInvoiceModal();
        }
    });
}

// ========================================
// INITIALIZATION
// ========================================

function init() {
    loadData();
    initNavigation();
    initEventListeners();
    updateDashboard();
    renderInventory();

    // Add sample data if no products exist (for demo purposes)
    if (products.length === 0) {
        addSampleData();
    }
}

function addSampleData() {
    products = [
        {
            id: generateId(),
            name: 'Air Max 270',
            brand: 'Nike',
            size: '9',
            color: 'Black',
            price: 150.00,
            stock: 12,
            image: ''
        },
        {
            id: generateId(),
            name: 'Ultraboost 21',
            brand: 'Adidas',
            size: '10',
            color: 'White',
            price: 180.00,
            stock: 8,
            image: ''
        },
        {
            id: generateId(),
            name: 'Classic Suede',
            brand: 'Puma',
            size: '8.5',
            color: 'Red',
            price: 75.00,
            stock: 3,
            image: ''
        },
        {
            id: generateId(),
            name: 'Chuck Taylor All Star',
            brand: 'Converse',
            size: '9',
            color: 'Blue',
            price: 55.00,
            stock: 15,
            image: ''
        },
        {
            id: generateId(),
            name: '574 Core',
            brand: 'New Balance',
            size: '10.5',
            color: 'Grey',
            price: 85.00,
            stock: 0,
            image: ''
        }
    ];

    saveData();
    renderInventory();
    updateDashboard();
}

// Start the application
document.addEventListener('DOMContentLoaded', init);
