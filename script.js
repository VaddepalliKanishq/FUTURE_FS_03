// Aura Artisan Café & Bakery Interactive Logic

// Global State
let preorderCart = {};
const TAX_RATE = 0.085; // 8.5% Sales Tax

document.addEventListener('DOMContentLoaded', () => {
    // 1. Theme Configuration (Dark / Light Mode)
    initTheme();
    
    // 2. Mobile Menu Toggler
    initMobileMenu();
    
    // 3. Category Filter Tabs
    initMenuFilters();
    
    // 4. Form Summary Interactive Binding
    initFormBindings();
    
    // 5. Testimonial Carousel
    initTestimonials();
    
    // 6. Scroll Entrance Animations (Intersection Observer)
    initScrollReveal();
    
    // 7. Scroll Indicator Fade Out
    initScrollIndicator();
    
    // Initialize Pre-order state
    updatePreorderDisplay();
});

// Theme Management
function initTheme() {
    const themeToggleBtn = document.getElementById('theme-toggle');
    const savedTheme = localStorage.getItem('theme') || 'light';
    
    document.documentElement.setAttribute('data-theme', savedTheme);
    
    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        showToast(`<i class="fa-solid fa-circle-check"></i> Switched to ${newTheme} mode!`, 'info');
    });
}

// Mobile Menu
function initMobileMenu() {
    const navToggleBtn = document.getElementById('nav-toggle');
    const navLinks = document.getElementById('nav-links');
    const navLinksItems = document.querySelectorAll('.nav-links a');
    
    navToggleBtn.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        const icon = navToggleBtn.querySelector('i');
        if (navLinks.classList.contains('active')) {
            icon.className = 'fa-solid fa-xmark';
        } else {
            icon.className = 'fa-solid fa-bars';
        }
    });
    
    // Close mobile menu when a link is clicked
    navLinksItems.forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            navToggleBtn.querySelector('i').className = 'fa-solid fa-bars';
        });
    });
}

// Menu Category Filtering
function initMenuFilters() {
    const filterBtns = document.querySelectorAll('.tab-btn');
    const menuCards = document.querySelectorAll('.menu-card');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from other buttons
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const category = btn.getAttribute('data-category');
            
            menuCards.forEach(card => {
                const cardCategory = card.getAttribute('data-category');
                
                if (category === 'all' || category === cardCategory) {
                    card.style.display = 'flex';
                    // Trigger reflow for animation
                    card.style.opacity = '0';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                    }, 50);
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
}

// Form Tabs Widget Switcher
function switchWidgetTab(tabName) {
    const reserveBtn = document.getElementById('tab-btn-reserve');
    const preorderBtn = document.getElementById('tab-btn-preorder');
    const reservePane = document.getElementById('pane-reserve');
    const preorderPane = document.getElementById('pane-preorder');
    
    const reserveSummary = document.getElementById('reservation-summary-content');
    const preorderSummary = document.getElementById('preorder-summary-content');
    const summaryTitle = document.getElementById('summary-panel-title');
    
    if (tabName === 'reserve') {
        reserveBtn.classList.add('active');
        preorderBtn.classList.remove('active');
        reservePane.classList.add('active');
        preorderPane.classList.remove('active');
        
        reserveSummary.style.display = 'block';
        preorderSummary.style.display = 'none';
        summaryTitle.textContent = 'Reservation Summary';
    } else {
        preorderBtn.classList.add('active');
        reserveBtn.classList.remove('active');
        preorderPane.classList.add('active');
        reservePane.classList.remove('active');
        
        preorderSummary.style.display = 'flex';
        reserveSummary.style.display = 'none';
        summaryTitle.textContent = 'Pre-order Estimation';
    }
}

// Live Bindings between inputs and the side summary panel
function initFormBindings() {
    const resGuests = document.getElementById('res-guests');
    const resDate = document.getElementById('res-date');
    const resTime = document.getElementById('res-time');
    const resSeating = document.getElementById('res-seating');
    
    // Set default reservation date to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateString = tomorrow.toISOString().split('T')[0];
    resDate.value = dateString;
    document.getElementById('pre-date').value = dateString;
    
    // Bind UI
    const sumGuests = document.getElementById('sum-guests');
    const sumDate = document.getElementById('sum-date');
    const sumTime = document.getElementById('sum-time');
    const sumSeating = document.getElementById('sum-seating');
    
    // Initial sync
    sumGuests.textContent = resGuests.options[resGuests.selectedIndex].text;
    sumDate.textContent = formatDateString(resDate.value);
    sumTime.textContent = resTime.options[resTime.selectedIndex].text;
    sumSeating.textContent = resSeating.options[resSeating.selectedIndex].text;
    
    // Event listeners for reservation inputs
    resGuests.addEventListener('change', () => {
        sumGuests.textContent = resGuests.options[resGuests.selectedIndex].text;
    });
    resDate.addEventListener('change', () => {
        sumDate.textContent = formatDateString(resDate.value);
    });
    resTime.addEventListener('change', () => {
        sumTime.textContent = resTime.options[resTime.selectedIndex].text;
    });
    resSeating.addEventListener('change', () => {
        sumSeating.textContent = resSeating.options[resSeating.selectedIndex].text;
    });
}

function formatDateString(str) {
    if (!str) return 'Not Selected';
    const date = new Date(str);
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

// Preorder Cart Logic
function addToPreorder(name, price) {
    if (preorderCart[name]) {
        preorderCart[name].qty += 1;
    } else {
        preorderCart[name] = { price: price, qty: 1 };
    }
    
    // Automatically switch to preorder tab in the widget to show addition
    switchWidgetTab('preorder');
    updatePreorderDisplay();
    
    // Pulse animation on the cost calculator summary to draw attention
    const summaryTotal = document.getElementById('sum-total');
    summaryTotal.style.transform = 'scale(1.1)';
    summaryTotal.style.color = 'var(--secondary)';
    setTimeout(() => {
        summaryTotal.style.transform = 'scale(1)';
        summaryTotal.style.color = 'var(--primary)';
    }, 200);
    
    showToast(`<i class="fa-solid fa-cart-plus"></i> Added ${name} to Preorder!`, 'success');
}

function adjustQty(name, amount) {
    if (!preorderCart[name]) return;
    
    preorderCart[name].qty += amount;
    
    if (preorderCart[name].qty <= 0) {
        delete preorderCart[name];
        showToast(`<i class="fa-solid fa-trash-can"></i> Removed ${name}`, 'info');
    }
    
    updatePreorderDisplay();
}

function updatePreorderDisplay() {
    const listContainer = document.getElementById('preorder-items-list');
    const submitBtn = document.getElementById('preorder-submit-btn');
    
    listContainer.innerHTML = '';
    
    const items = Object.keys(preorderCart);
    
    if (items.length === 0) {
        listContainer.innerHTML = `
            <div class="preorder-empty-msg">
                <i class="fa-solid fa-basket-shopping"></i>
                <p>Your preorder list is empty.</p>
                <p style="font-size: 0.85rem; margin-top: 4px;">Click "+ Add Preorder" on menu cards above.</p>
            </div>
        `;
        submitBtn.disabled = true;
        
        // Reset summary costs
        document.getElementById('sum-subtotal').textContent = '₹0.00';
        document.getElementById('sum-tax').textContent = '₹0.00';
        document.getElementById('sum-total').textContent = '₹0.00';
        return;
    }
    
    submitBtn.disabled = false;
    let subtotal = 0;
    
    items.forEach(name => {
        const item = preorderCart[name];
        const itemCost = item.price * item.qty;
        subtotal += itemCost;
        
        const row = document.createElement('div');
        row.className = 'preorder-item-row';
        row.innerHTML = `
            <span class="preorder-item-name">${name}</span>
            <div class="preorder-item-controls">
                <span style="font-size: 0.9rem; margin-right: 8px; color: var(--text-muted); font-family: var(--font-body);">₹${itemCost.toFixed(2)}</span>
                <button class="qty-btn" onclick="adjustQty('${name}', -1)">-</button>
                <span class="qty-val">${item.qty}</span>
                <button class="qty-btn" onclick="adjustQty('${name}', 1)">+</button>
            </div>
        `;
        listContainer.appendChild(row);
    });
    
    const tax = subtotal * TAX_RATE;
    const total = subtotal + tax;
    
    document.getElementById('sum-subtotal').textContent = `₹${subtotal.toFixed(2)}`;
    document.getElementById('sum-tax').textContent = `₹${tax.toFixed(2)}`;
    document.getElementById('sum-total').textContent = `₹${total.toFixed(2)}`;
}

// Form Submissions
function handleReservationSubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('res-name').value;
    const guests = document.getElementById('res-guests').value;
    const dateVal = document.getElementById('res-date').value;
    const timeVal = document.getElementById('res-time').value;
    const seating = document.getElementById('res-seating').options[document.getElementById('res-seating').selectedIndex].text;
    
    // Simulate booking submission
    const dateFormatted = formatDateString(dateVal);
    
    showToast(`
        <div style="text-align: left;">
            <strong style="color: var(--accent);"><i class="fa-solid fa-circle-check"></i> Booking Confirmed!</strong><br>
            <span style="font-size: 0.85rem;">
                Table for ${guests} guests reserved for ${name}<br>
                on ${dateFormatted} at ${timeVal} (${seating}).
            </span>
        </div>
    `, 'success');
    
    // Reset Form & summary
    document.getElementById('reservation-form').reset();
    initFormBindings(); // reload bindings to reset values
}

function handlePreorderSubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('pre-name').value;
    const dateVal = document.getElementById('pre-date').value;
    const timeVal = document.getElementById('pre-time').value;
    const totalEst = document.getElementById('sum-total').textContent;
    
    const dateFormatted = formatDateString(dateVal);
    
    showToast(`
        <div style="text-align: left;">
            <strong style="color: var(--accent);"><i class="fa-solid fa-circle-check"></i> Preorder Submitted!</strong><br>
            <span style="font-size: 0.85rem;">
                Hi ${name}, your order totaling ${totalEst} is scheduled for pickup<br>
                on ${dateFormatted} at ${timeVal}. Thank you!
            </span>
        </div>
    `, 'success');
    
    // Clear preorder cart
    preorderCart = {};
    updatePreorderDisplay();
    
    document.getElementById('preorder-details-form').reset();
}

function handleContactSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('contact-name').value;
    showToast(`<i class="fa-solid fa-paper-plane"></i> Thank you, ${name}! Your inquiry has been sent.`, 'success');
    document.getElementById('contact-form').reset();
}

function handleNewsletterSubmit(e) {
    e.preventDefault();
    const email = document.getElementById('newsletter-email').value;
    showToast(`<i class="fa-solid fa-envelope-circle-check"></i> Scribed! ${email} added to weekly specials list.`, 'success');
    document.getElementById('newsletter-email').value = '';
}

// Testimonials Slideshow
function initTestimonials() {
    const track = document.getElementById('testimonial-track');
    const prevBtn = document.getElementById('prev-slide');
    const nextBtn = document.getElementById('next-slide');
    const slides = document.querySelectorAll('.testimonial-slide');
    
    let currentIndex = 0;
    
    function updateSlide() {
        track.style.transform = `translateX(-${currentIndex * 100}%)`;
    }
    
    prevBtn.addEventListener('click', () => {
        currentIndex = (currentIndex === 0) ? slides.length - 1 : currentIndex - 1;
        updateSlide();
    });
    
    nextBtn.addEventListener('click', () => {
        currentIndex = (currentIndex === slides.length - 1) ? 0 : currentIndex + 1;
        updateSlide();
    });
    
    // Auto slide every 8 seconds
    setInterval(() => {
        currentIndex = (currentIndex === slides.length - 1) ? 0 : currentIndex + 1;
        updateSlide();
    }, 8000);
}

// Scroll Entrance Animations
function initScrollReveal() {
    const reveals = document.querySelectorAll('.reveal');
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // stop observing once animate triggers
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });
    
    reveals.forEach(element => {
        revealObserver.observe(element);
    });
}

// Dynamic Toast Notifications
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = message;
    
    container.appendChild(toast);
    
    // Trigger reflow for slide in
    setTimeout(() => {
        toast.classList.add('show');
    }, 50);
    
    // Remove toast after 5 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            container.removeChild(toast);
        }, 400);
    }, 5000);
}

// Fade out scroll indicator when user scrolls away from top
function initScrollIndicator() {
    const scrollIndicator = document.querySelector('.scroll-indicator');
    if (!scrollIndicator) return;
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 40) {
            scrollIndicator.classList.add('hidden');
        } else {
            scrollIndicator.classList.remove('hidden');
        }
    });
}
