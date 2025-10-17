const cartItemsContainer = document.getElementById('cartItems');
const checkoutBtn = document.getElementById('checkoutBtn');

let cart = JSON.parse(localStorage.getItem('cart')) || [];

async function displayCart() {
    cartItemsContainer.innerHTML = '';
    for (const productId of cart) {
        const res = await fetch(`http://localhost:5000/api/products/${productId}`);
        const product = await res.json();
        const div = document.createElement('div');
        div.className = 'product-card';
        div.innerHTML = `<h3>${product.name}</h3><p>Price: ₹${product.price}</p>`;
        cartItemsContainer.appendChild(div);
    }
}

checkoutBtn.addEventListener('click', async () => {
    const token = localStorage.getItem('token');
    if (!token) { alert('Please login to checkout'); return; }

    let totalAmount = 0;
    const products = [];
    for (const productId of cart) {
        const res = await fetch(`http://localhost:5000/api/products/${productId}`);
        const product = await res.json();
        totalAmount += product.price;
        products.push({ product: product._id, quantity: 1 });
    }

    const res = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ products, totalAmount })
    });

    const data = await res.json();
    if (res.ok) {
        alert('Order placed successfully!');
        localStorage.removeItem('cart');
        window.location.href = 'index.html';
    } else {
        alert(data.message);
    }
});

displayCart();