$(document).ready(function() {
    let products = [];
    let cartCount = 0;
    let filteredProducts = [];
    let displayedProducts = 0;
    const productsPerLoad = 12;

    // Load products from JSON using AJAX
    function loadProducts() {
        $('#product-grid').empty();
        
        $.ajax({
            url: 'products.json',
            dataType: 'json',
            cache: false,
            success: function(data) {
                products = data;
                filteredProducts = [...products];
                displayedProducts = 0;
                displayProducts();
                updateLoadMoreButton();
            },
            error: function(xhr, status, error) {
                console.error('Error loading products:', error);
                $('#no-products').show();
                $('#no-products').html(`
                    <h4>Error loading products</h4>
                    <p class="text-muted">Please check your connection and try again</p>
                `);
            }
        });
    }

    // Display products with load more functionality
    function displayProducts(loadMore = false) {
        const productGrid = $('#product-grid');
        
        if (!loadMore) {
            productGrid.empty();
            displayedProducts = 0;
        }

        if (filteredProducts.length === 0) {
            $('#no-products').show();
            $('#load-more-btn').hide();
            return;
        } else {
            $('#no-products').hide();
        }

        // Calculate products to show
        const startIndex = displayedProducts;
        const endIndex = Math.min(startIndex + productsPerLoad, filteredProducts.length);
        const productsToShow = filteredProducts.slice(startIndex, endIndex);

        productsToShow.forEach(function(product, index) {
            const productCard = createProductCard(product);
            productGrid.append(productCard);
            
            // Add animation delay
            setTimeout(() => {
                $(productCard).find('.product-card').addClass('fadeIn');
            }, index * 50);
        });

        displayedProducts = endIndex;
        updateLoadMoreButton();
    }

    // Create product card HTML
    function createProductCard(product) {
        const truncatedTitle = product.title.length > 50 ? 
            product.title.substring(0, 50) + '...' : 
            product.title;

        const cardHtml = `
            <div class="col-12 col-sm-6 col-md-4 col-lg-3" data-product-id="${product.id}">
                <div class="card product-card h-100">
                    <div class="product-image-wrapper" data-product='${JSON.stringify(product).replace(/'/g, "&apos;")}'>
                        <img src="${product.image}" class="card-img-top" alt="${product.title}" loading="lazy">
                    </div>
                    <div class="card-body d-flex flex-column">
                        <h6 class="product-title">${truncatedTitle}</h6>
                        <p class="product-category"><small class="text-muted">${product.category}</small></p>
                        <p class="product-price">$${product.price.toFixed(2)}</p>
                        <div class="product-rating">
                            <i class="bi bi-star-fill"></i>
                            <span>${product.rating.rate}</span>
                            <span class="text-muted">(${product.rating.count})</span>
                        </div>
                        <div class="button-group mt-auto">
                            <button class="btn btn-add-to-cart" data-product-id="${product.id}" data-product-name="${product.title}" data-product-price="${product.price}">
                                <i class="bi bi-cart-plus"></i> Add to Cart
                            </button>
                            <button class="btn btn-remove" data-product-id="${product.id}">
                                <i class="bi bi-trash"></i> Remove
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        return cardHtml;
    }

    // Update load more button visibility
    function updateLoadMoreButton() {
        const loadMoreBtn = $('#load-more-btn');
        
        if (displayedProducts >= filteredProducts.length) {
            loadMoreBtn.hide();
        } else {
            loadMoreBtn.show();
            loadMoreBtn.html(`<i class="bi bi-plus-circle"></i> Load More`);
        }
    }

    // Add to cart functionality
    $(document).on('click', '.btn-add-to-cart', function(e) {
        e.stopPropagation();
        const button = $(this);
        const productName = button.data('product-name');
        const productPrice = button.data('product-price');
        
        // Update cart count
        cartCount++;
        updateCartCount();
        
        // Animate button
        button.html('<i class="bi bi-check-circle"></i> Added!');
        button.addClass('btn-success').removeClass('btn-primary');
        
        // Show notification
        showNotification(`Added "${productName.substring(0, 30)}..." to cart!`, 'success');
        
        // Reset button after delay
        setTimeout(function() {
            button.html('<i class="bi bi-cart-plus"></i> Add to Cart');
            button.addClass('btn-primary').removeClass('btn-success');
        }, 1500);
    });

    // Modal add to cart functionality
    $(document).on('click', '.modal-add-to-cart', function(e) {
        e.stopPropagation();
        const button = $(this);
        
        // Update cart count
        cartCount++;
        updateCartCount();
        
        // Animate button
        button.html('<i class="bi bi-check-circle"></i> Added!');
        button.addClass('btn-success').removeClass('btn-primary');
        
        // Show notification
        showNotification('Product added to cart!', 'success');
        
        // Reset button after delay
        setTimeout(function() {
            button.html('<i class="bi bi-cart-plus"></i> Add to Cart');
            button.addClass('btn-primary').removeClass('btn-success');
        }, 1500);
    });

    // Remove product functionality with animation
    $(document).on('click', '.btn-remove', function(e) {
        e.stopPropagation();
        const productCard = $(this).closest('.col-12');
        const productId = $(this).data('product-id');
        
        // Animate removal
        productCard.fadeOut(500, function() {
            $(this).remove();
            
            // Remove from filtered products
            filteredProducts = filteredProducts.filter(p => p.id !== productId);
            
            // Check if grid is empty
            if ($('.product-card').length === 0) {
                $('#no-products').show();
            }
        });
        
        showNotification('Product removed!', 'warning');
    });

    // Search functionality
    $('#product-search').on('input', function() {
        const searchTerm = $(this).val().toLowerCase().trim();
        
        if (searchTerm === '') {
            filteredProducts = [...products];
        } else {
            filteredProducts = products.filter(function(product) {
                return product.title.toLowerCase().includes(searchTerm) ||
                       product.category.toLowerCase().includes(searchTerm) ||
                       product.description.toLowerCase().includes(searchTerm);
            });
        }
        
        displayedProducts = 0;
        displayProducts();
        updateLoadMoreButton();
    });

    // Clear search on escape key
    $('#product-search').on('keyup', function(e) {
        if (e.key === 'Escape') {
            $(this).val('');
            filteredProducts = [...products];
            displayedProducts = 0;
            displayProducts();
            updateLoadMoreButton();
        }
    });

    // Load More button functionality
    $(document).on('click', '#load-more-btn', function(e) {
        e.preventDefault();
        const button = $(this);
        
        // Show loading state
        button.html('<i class="bi bi-hourglass-split"></i> Loading...');
        button.prop('disabled', true);
        
        // Simulate loading delay for better UX
        setTimeout(() => {
            displayProducts(true);
            button.prop('disabled', false);
        }, 500);
    });

    // Product modal functionality
    $(document).on('click', '.product-image-wrapper', function() {
        const productData = $(this).data('product');
        showProductModal(productData);
    });

    // Show product modal
    function showProductModal(product) {
        $('#modal-product-image').attr('src', product.image);
        $('#modal-product-title').text(product.title);
        $('#modal-product-category').text(product.category);
        $('#modal-product-price').text(product.price.toFixed(2));
        $('#modal-product-rating').text(product.rating.rate);
        $('#modal-product-reviews').text(product.rating.count);
        $('#modal-product-description').text(product.description);
        
        // Set data for add to cart button
        $('.modal-add-to-cart').data({
            'product-id': product.id,
            'product-name': product.title,
            'product-price': product.price
        });
        
        $('#productModal').modal('show');
    }

    // Update cart count display
    function updateCartCount() {
        $('#cart-count').text(cartCount);
        
        // Animate cart icon
        const cartIcon = $('.bi-cart3').parent();
        cartIcon.addClass('animate__animated animate__bounce');
        setTimeout(function() {
            cartIcon.removeClass('animate__animated animate__bounce');
        }, 1000);
    }

    // Show notification
    function showNotification(message, type) {
        const alertClass = type === 'success' ? 'alert-success' : 
                          type === 'warning' ? 'alert-warning' : 
                          'alert-info';
        
        const notification = $(`
            <div class="alert ${alertClass} alert-dismissible fade show position-fixed" 
                 style="top: 80px; right: 20px; z-index: 9999; min-width: 250px;">
                ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        `);
        
        $('body').append(notification);
        
        // Auto dismiss after 3 seconds
        setTimeout(function() {
            notification.fadeOut(function() {
                $(this).remove();
            });
        }, 3000);
    }

    // Smooth scroll to products section
    $('a[href="#products"]').on('click', function(e) {
        e.preventDefault();
        $('html, body').animate({
            scrollTop: $('#product-grid').offset().top - 100
        }, 800);
    });

    // Add scroll to top button functionality
    $(window).scroll(function() {
        if ($(this).scrollTop() > 200) {
            $('#scroll-to-top').fadeIn();
        } else {
            $('#scroll-to-top').fadeOut();
        }
    });

    // Initialize tooltips
    $('[data-bs-toggle="tooltip"]').tooltip();

    // Cart persistence using localStorage
    function saveCartToStorage() {
        localStorage.setItem('cartCount', cartCount);
    }

    function loadCartFromStorage() {
        const savedCount = localStorage.getItem('cartCount');
        if (savedCount) {
            cartCount = parseInt(savedCount);
            updateCartCount();
        }
    }

    // Update cart count on add/remove
    $(document).on('click', '.btn-add-to-cart, .modal-add-to-cart', function() {
        saveCartToStorage();
    });

    // Initialize
    loadCartFromStorage();
    loadProducts();

    // Add keyboard navigation for modal
    $('#productModal').on('shown.bs.modal', function() {
        $('.modal-add-to-cart').focus();
    });

    // Prevent page jump on anchor clicks
    $('a[href="#"]').on('click', function(e) {
        e.preventDefault();
    });

    // Add loading state for AJAX calls
    $(document).ajaxStart(function() {
        $('body').css('cursor', 'progress');
    }).ajaxStop(function() {
        $('body').css('cursor', 'default');
    });
});