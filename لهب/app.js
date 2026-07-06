/* ==========================================================================
   Lahab Restaurant - Client Side Logic & Particle Physics Animations (Supabase)
   ========================================================================== */

// Initialize Supabase Client
const supabaseUrl = 'https://yhcomxncttnkqqddwtmf.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InloY29teG5jdHRua3FxZGR3dG1mIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMxNzg0NTYsImV4cCI6MjA5ODc1NDQ1Nn0.zfAg7kz5BDyTOcc_mVnBlywcGXEArDrGm_4q5_JVPaY';
const supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey);

document.addEventListener('DOMContentLoaded', async () => {
    initStickyNavbar();
    initMobileNav();
    initEmberParticles();
    initScrollReveal();
    initSplitText();
    initLightPillar();
    initCustomCursor();
    
    // Load dynamic data from Supabase
    await initDynamicData();
});

/* ==========================================================================
   1. Sticky Navbar Transitions
   ========================================================================== */
function initStickyNavbar() {
    const navbar = document.getElementById('navbar');
    const scrollThreshold = 50;

    const handleScroll = () => {
        if (window.scrollY > scrollThreshold) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    // Initial check in case page starts scrolled
    handleScroll();
}

/* ==========================================================================
   2. Mobile Drawer Navigation Toggle
   ========================================================================== */
function initMobileNav() {
    const mobileToggle = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (!mobileToggle || !navMenu) return;

    const toggleActive = () => {
        mobileToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
        // Prevent body scrolling when mobile menu is open
        document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : 'auto';
    };

    mobileToggle.addEventListener('click', toggleActive);

    // Close mobile menu when clicking a link or navigation items
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            // Update active state
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            if (navMenu.classList.contains('active')) {
                toggleActive();
            }
        });
    });
}

/* ==========================================================================
   3. Interactive Gourmet Menu Filtering
   ========================================================================== */
function initMenuFilter() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const menuCards = document.querySelectorAll('.menu-card');

    if (filterButtons.length === 0 || menuCards.length === 0) return;

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Active button class toggle
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const selectedCategory = button.getAttribute('data-category');

            menuCards.forEach(card => {
                const cardCategory = card.getAttribute('data-category');
                
                if (selectedCategory === 'all' || cardCategory === selectedCategory) {
                    // Reveal matching elements
                    card.classList.remove('hidden');
                    // Small delay to trigger CSS transition correctly
                    requestAnimationFrame(() => {
                        card.classList.remove('fade-out');
                    });
                } else {
                    // Fade out non-matching elements
                    card.classList.add('fade-out');
                    // Add hidden class after fade-out transition completes (400ms matching CSS)
                    setTimeout(() => {
                        if (card.classList.contains('fade-out')) {
                            card.classList.add('hidden');
                        }
                    }, 400);
                }
            });
            
            // Re-trigger scroll reveal for shown elements
            setTimeout(() => {
                window.dispatchEvent(new Event('scroll'));
            }, 100);
        });
    });
}

/* ==========================================================================
   4. Canvas Ember Particle System (High Performance)
   ========================================================================== */
function initEmberParticles() {
    const canvas = document.getElementById('ember-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let width = canvas.width = canvas.offsetWidth;
    let height = canvas.height = canvas.offsetHeight;

    const particles = [];
    const maxParticles = 60; // Soft density, not overwhelming
    const particleColors = [
        'rgba(255, 90, 31, ',   /* Burning Orange */
        'rgba(255, 179, 71, ',  /* Warm Amber */
        'rgba(229, 57, 53, ',   /* Lava Red */
        'rgba(255, 235, 150, '  /* Bright Yellow Spark */
    ];

    class Particle {
        constructor() {
            this.reset(true);
        }

        reset(initAllY = false) {
            this.x = Math.random() * width;
            this.y = initAllY ? Math.random() * height : height + Math.random() * 20;
            this.size = Math.random() * 2.5 + 0.5; // Small points
            this.speedY = -(Math.random() * 1.2 + 0.4); // Upward velocity
            this.speedX = Math.random() * 0.8 - 0.4; // Light drift
            this.life = Math.random() * 150 + 100;
            this.maxLife = this.life;
            this.colorPrefix = particleColors[Math.floor(Math.random() * particleColors.length)];
            this.opacity = Math.random() * 0.5 + 0.3;
            this.sway = Math.random() * 10;
            this.swaySpeed = Math.random() * 0.02 + 0.005;
        }

        update() {
            this.y += this.speedY;
            // Introduce subtle side-to-side oscillation mimicking real heat embers
            this.x += this.speedX + Math.sin(this.sway) * 0.2;
            this.sway += this.swaySpeed;
            this.life--;

            // Fade out near end of life
            if (this.life <= 30) {
                this.opacity = (this.life / 30) * 0.5;
            }

            if (this.life <= 0 || this.y < 0 || this.x < 0 || this.x > width) {
                this.reset(false);
            }
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = this.colorPrefix + this.opacity + ')';
            
            // Subtle glowing shadow around each point
            ctx.shadowBlur = this.size * 2;
            ctx.shadowColor = 'rgba(255, 90, 31, 0.6)';
            
            ctx.fill();
            // Reset shadow to avoid bleed
            ctx.shadowBlur = 0;
        }
    }

    // Initialize particles
    for (let i = 0; i < maxParticles; i++) {
        particles.push(new Particle());
    }

    // Render loop
    const animate = () => {
        ctx.clearRect(0, 0, width, height);

        particles.forEach(particle => {
            particle.update();
            particle.draw();
        });

        animationFrameId = requestAnimationFrame(animate);
    };

    // Resize Handler
    const handleResize = () => {
        width = canvas.width = canvas.offsetWidth;
        height = canvas.height = canvas.offsetHeight;
        
        // Re-initialize particles coordinates to adapt to new size
        particles.forEach(p => p.reset(true));
    };

    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(handleResize, 150);
    });

    // Start Particle Animation
    animate();
}

/* ==========================================================================
   5. Interactive Scroll Reveal (Intersection Observer)
   ========================================================================== */
function initScrollReveal() {
    const revealElements = document.querySelectorAll('.reveal-on-scroll');
    
    if (revealElements.length === 0) return;

    const observerOptions = {
        root: null, // Viewport
        rootMargin: '0px',
        threshold: 0.12 // Trigger when 12% of the element is visible
    };

    const revealCallback = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                // Stop observing once revealed for better scroll performance
                observer.unobserve(entry.target);
            }
        });
    };

    const observer = new IntersectionObserver(revealCallback, observerOptions);

    revealElements.forEach(element => {
        observer.observe(element);
    });
}

/* ==========================================================================
   6. Custom SplitText Character Stagger Animations (Arabic & LTR support)
   ========================================================================== */
function initSplitText() {
    const targetElements = document.querySelectorAll('.hero-title, .hero-tagline, .section-title, .about-title');
    
    // Split each element's text content into individual character spans
    targetElements.forEach(element => {
        splitTextElement(element);
    });

    // Observer config matching: threshold={0.1} and rootMargin="-100px"
    const observerOptions = {
        root: null,
        rootMargin: '-100px 0px',
        threshold: 0.1
    };

    const handleLetterAnimationComplete = () => {
        console.log('All letters have animated!');
    };

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const chars = el.querySelectorAll('.split-char');
                
                // Stagger animate all characters: delay={50}
                chars.forEach((char, index) => {
                    setTimeout(() => {
                        char.style.opacity = '1';
                        char.style.transform = 'translateY(0)';
                    }, index * 50);
                });

                // Callback matching: onLetterAnimationComplete
                const totalDuration = (chars.length * 50) + 1250; // Delay + transition duration (1.25s)
                setTimeout(() => {
                    handleLetterAnimationComplete();
                }, totalDuration);

                obs.unobserve(el);
            }
        });
    }, observerOptions);

    targetElements.forEach(el => {
        observer.observe(el);
    });
}

function splitTextElement(element) {
    // Save original text for accessibility screen readers
    const originalText = element.textContent.trim();
    element.setAttribute('aria-label', originalText);
    element.setAttribute('role', 'text');
    
    // Check if the element contains Arabic text
    const hasArabic = /[\u0600-\u06FF]/.test(originalText);
    
    const nodes = Array.from(element.childNodes);
    element.innerHTML = '';
    
    // Wrap animations in an aria-hidden span so screen readers do not read letters one-by-one
    const animationWrapper = document.createElement('span');
    animationWrapper.setAttribute('aria-hidden', 'true');
    element.appendChild(animationWrapper);
    
    nodes.forEach(node => {
        if (node.nodeType === Node.TEXT_NODE) {
            const text = node.textContent;
            const words = text.split(/(\s+)/); // Keep spaces as separate tokens
            words.forEach(token => {
                if (token.trim() === '') {
                    // Spaces/tabs are appended directly to maintain standard flow layout
                    animationWrapper.appendChild(document.createTextNode(token));
                } else {
                    // Words are wrapped in a split-word span
                    const wordSpan = document.createElement('span');
                    wordSpan.className = 'split-word';
                    
                    if (hasArabic) {
                        // For Arabic, animate the whole word at once to preserve cursive letter shaping
                        wordSpan.textContent = token;
                        wordSpan.style.display = 'inline-block';
                        wordSpan.classList.add('split-char'); // Reuse class for animation targeting
                        wordSpan.style.opacity = '0';
                        wordSpan.style.transform = 'translateY(40px)';
                        wordSpan.style.transition = 'opacity 1.25s cubic-bezier(0.215, 0.61, 0.355, 1), transform 1.25s cubic-bezier(0.215, 0.61, 0.355, 1)';
                        animationWrapper.appendChild(wordSpan);
                    } else {
                        // For LTR/English, split into characters
                        wordSpan.style.display = 'inline-block';
                        wordSpan.style.whiteSpace = 'nowrap';
                        
                        Array.from(token).forEach(char => {
                            const charSpan = document.createElement('span');
                            charSpan.className = 'split-char';
                            charSpan.textContent = char;
                            charSpan.style.display = 'inline-block';
                            
                            // Custom styles matching target from={{ opacity: 0, y: 40 }} and ease="power3.out"
                            charSpan.style.opacity = '0';
                            charSpan.style.transform = 'translateY(40px)';
                            charSpan.style.transition = 'opacity 1.25s cubic-bezier(0.215, 0.61, 0.355, 1), transform 1.25s cubic-bezier(0.215, 0.61, 0.355, 1)';
                            wordSpan.appendChild(charSpan);
                        });
                        animationWrapper.appendChild(wordSpan);
                    }
                }
            });
        } else if (node.nodeType === Node.ELEMENT_NODE) {
            // If it's a child element tag (e.g. <span class="highlight-text">), clone and parse recursively
            const clone = node.cloneNode(true);
            splitTextElement(clone);
            animationWrapper.appendChild(clone);
        }
    });
}

/* ==========================================================================
   7. WebGL LightPillar Dynamic Shader Background
   ========================================================================== */
function initLightPillar() {
    const container = document.getElementById('light-pillar-container');
    if (!container) return;

    // Check WebGL Support
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) {
        container.innerHTML = '<div class="light-pillar-fallback">WebGL not supported</div>';
        return;
    }

    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    // Performance adaptation for mobile / low-end devices
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const isLowEndDevice = isMobile || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);

    let effectiveQuality = 'high';
    if (isLowEndDevice) effectiveQuality = 'medium';
    if (isMobile) effectiveQuality = 'low';

    const qualitySettings = {
        low: { iterations: 24, waveIterations: 1, pixelRatio: 0.5, precision: 'mediump', stepMultiplier: 1.5 },
        medium: { iterations: 40, waveIterations: 2, pixelRatio: 0.65, precision: 'mediump', stepMultiplier: 1.2 },
        high: {
            iterations: 80,
            waveIterations: 4,
            pixelRatio: Math.min(window.devicePixelRatio, 2),
            precision: 'highp',
            stepMultiplier: 1.0
        }
    };

    const settings = qualitySettings[effectiveQuality];

    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({
            antialias: false,
            alpha: true,
            powerPreference: effectiveQuality === 'high' ? 'high-performance' : 'low-power',
            precision: settings.precision,
            stencil: false,
            depth: false
        });
    } catch (e) {
        container.innerHTML = '<div class="light-pillar-fallback">WebGL initialization failed</div>';
        return;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(settings.pixelRatio);
    container.appendChild(renderer.domElement);

    const parseColor = hex => {
        const color = new THREE.Color(hex);
        return new THREE.Vector3(color.r, color.g, color.b);
    };

    // Colors from React Bits usage example
    const topColor = '#000000';      // Pure black
    const bottomColor = '#fd0000';   // Glowing lava red

    const vertexShader = `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position, 1.0);
      }
    `;

    const fragmentShader = `
      precision ${settings.precision} float;

      uniform float uTime;
      uniform vec2 uResolution;
      uniform vec2 uMouse;
      uniform vec3 uTopColor;
      uniform vec3 uBottomColor;
      uniform float uIntensity;
      uniform bool uInteractive;
      uniform float uGlowAmount;
      uniform float uPillarWidth;
      uniform float uPillarHeight;
      uniform float uNoiseIntensity;
      uniform float uRotCos;
      uniform float uRotSin;
      uniform float uPillarRotCos;
      uniform float uPillarRotSin;
      uniform float uWaveSin;
      uniform float uWaveCos;
      varying vec2 vUv;

      const float STEP_MULT = ${settings.stepMultiplier.toFixed(1)};
      const int MAX_ITER = ${settings.iterations};
      const int WAVE_ITER = ${settings.waveIterations};

      void main() {
        vec2 uv = (vUv * 2.0 - 1.0) * vec2(uResolution.x / uResolution.y, 1.0);
        uv = vec2(uPillarRotCos * uv.x - uPillarRotSin * uv.y, uPillarRotSin * uv.x + uPillarRotCos * uv.y);

        vec3 ro = vec3(0.0, 0.0, -10.0);
        vec3 rd = normalize(vec3(uv, 1.0));

        float rotC = uRotCos;
        float rotS = uRotSin;
        if(uInteractive && (uMouse.x != 0.0 || uMouse.y != 0.0)) {
          float a = uMouse.x * 6.283185;
          rotC = cos(a);
          rotS = sin(a);
        }

        vec3 col = vec3(0.0);
        float t = 0.1;
        
        for(int i = 0; i < MAX_ITER; i++) {
          vec3 p = ro + rd * t;
          p.xz = vec2(rotC * p.x - rotS * p.z, rotS * p.x + rotC * p.z);

          vec3 q = p;
          q.y = p.y * uPillarHeight + uTime;
          
          float freq = 1.0;
          float amp = 1.0;
          for(int j = 0; j < WAVE_ITER; j++) {
            q.xz = vec2(uWaveCos * q.x - uWaveSin * q.z, uWaveSin * q.x + uWaveCos * q.z);
            q += cos(q.zxy * freq - uTime * float(j) * 2.0) * amp;
            freq *= 2.0;
            amp *= 0.5;
          }
          
          float d = length(cos(q.xz)) - 0.2;
          float bound = length(p.xz) - uPillarWidth;
          float k = 4.0;
          float h = max(k - abs(d - bound), 0.0);
          d = max(d, bound) + h * h * 0.0625 / k;
          d = abs(d) * 0.15 + 0.01;

          float grad = clamp((15.0 - p.y) / 30.0, 0.0, 1.0);
          col += mix(uBottomColor, uTopColor, grad) / d;

          t += d * STEP_MULT;
          if(t > 50.0) break;
        }

        float widthNorm = uPillarWidth / 3.0;
        col = tanh(col * uGlowAmount / widthNorm);
        
        col -= fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) / 15.0 * uNoiseIntensity;
        
        gl_FragColor = vec4(col * uIntensity, 1.0);
      }
    `;

    const pillarRotation = 54;
    const pillarRotRad = (pillarRotation * Math.PI) / 180;
    const waveSin = Math.sin(0.4);
    const waveCos = Math.cos(0.4);
    const mouse = new THREE.Vector2(0, 0);

    const material = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
            uTime: { value: 0 },
            uResolution: { value: new THREE.Vector2(width, height) },
            uMouse: { value: mouse },
            uTopColor: { value: parseColor(topColor) },
            uBottomColor: { value: parseColor(bottomColor) },
            uIntensity: { value: 0.5 },
            uInteractive: { value: false },
            uGlowAmount: { value: 0.001 },
            uPillarWidth: { value: 3.2 },
            uPillarHeight: { value: 0.4 },
            uNoiseIntensity: { value: 0.5 },
            uRotCos: { value: 1.0 },
            uRotSin: { value: 0.0 },
            uPillarRotCos: { value: Math.cos(pillarRotRad) },
            uPillarRotSin: { value: Math.sin(pillarRotRad) },
            uWaveSin: { value: waveSin },
            uWaveCos: { value: waveCos }
        },
        transparent: true,
        depthWrite: false,
        depthTest: false
    });

    const geometry = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    // Mouse interactivity is disabled for this configuration (interactive: false)

    let time = 0;
    let lastTime = performance.now();
    const targetFPS = effectiveQuality === 'low' ? 30 : 60;
    const frameTime = 1000 / targetFPS;
    let rafId;

    const animate = currentTime => {
        const deltaTime = currentTime - lastTime;

        if (deltaTime >= frameTime) {
            time += 0.016 * 0.2; // rotationSpeed = 0.2
            material.uniforms.uTime.value = time;
            material.uniforms.uRotCos.value = Math.cos(time * 0.3);
            material.uniforms.uRotSin.value = Math.sin(time * 0.3);
            renderer.render(scene, camera);
            lastTime = currentTime - (deltaTime % frameTime);
        }

        rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    // Resize tracking
    let resizeTimeout;
    const handleResize = () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            const newWidth = container.clientWidth;
            const newHeight = container.clientHeight;
            renderer.setSize(newWidth, newHeight);
            material.uniforms.uResolution.value.set(newWidth, newHeight);
        }, 150);
    };

    window.addEventListener('resize', handleResize, { passive: true });
}

/* ==========================================================================
   9. Premium Custom Cursor Follower
   ========================================================================== */
function initCustomCursor() {
    const cursor = document.getElementById('custom-cursor');
    const cursorDot = document.getElementById('custom-cursor-dot');
    if (!cursor || !cursorDot) return;

    let mouseX = -100;
    let mouseY = -100;
    let cursorX = -100;
    let cursorY = -100;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        // Move the inner dot immediately
        cursorDot.style.left = mouseX + 'px';
        cursorDot.style.top = mouseY + 'px';
    });

    // Smooth lerp lag animation for outer cursor circle
    const animateCursor = () => {
        const lerpFactor = 0.15;
        cursorX += (mouseX - cursorX) * lerpFactor;
        cursorY += (mouseY - cursorY) * lerpFactor;

        cursor.style.left = cursorX + 'px';
        cursor.style.top = cursorY + 'px';

        requestAnimationFrame(animateCursor);
    };
    animateCursor();

    // Event delegation on hover states
    document.addEventListener('mouseover', (e) => {
        const target = e.target;
        const interactive = target.closest('a, button, select, input, textarea, .filter-btn, .nav-link');
        if (interactive) {
            cursor.classList.add('hover');
            cursorDot.classList.add('hover');
        } else {
            cursor.classList.remove('hover');
            cursorDot.classList.remove('hover');
        }
    });

    // Hide cursor when leaving window
    document.addEventListener('mouseleave', () => {
        cursor.style.opacity = '0';
        cursorDot.style.opacity = '0';
    });
    
    document.addEventListener('mouseenter', () => {
        cursor.style.opacity = '1';
        cursorDot.style.opacity = '1';
    });
}

/* ==========================================================================
   10. Dynamic Data Fetching and Rendering (Supabase)
   ========================================================================== */
async function initDynamicData() {
    try {
        // 1. Fetch settings
        const { data: settings, error: settingsError } = await supabaseClient
            .from('settings')
            .select('*')
            .eq('id', 1)
            .single();
            
        if (settingsError) throw settingsError;

        // Apply settings to DOM
        if (settings) {
            document.title = `${settings.name} | ${settings.description}`;
            
            // Update brand logo texts
            const brandTexts = document.querySelectorAll('.brand-text');
            brandTexts.forEach(el => el.textContent = settings.name);
            
            // Update footer copyright
            const copyrightEl = document.querySelector('.copyright');
            if (copyrightEl) {
                copyrightEl.innerHTML = `&copy; ٢٠٢٦ ${settings.name}. جميع الحقوق محفوظة. صُمم بفخامة نارية.`;
            }
        }

        const currencySymbol = settings ? settings.currency : '$';

        // 2. Fetch categories
        const { data: categories, error: categoriesError } = await supabaseClient
            .from('categories')
            .select('*')
            .order('created_at', { ascending: true });

        if (categoriesError) throw categoriesError;

        // Render category filters
        const filtersContainer = document.getElementById('category-filters');
        if (filtersContainer && categories) {
            // Keep the "الكل" (All) button
            filtersContainer.innerHTML = `<button class="filter-btn active" data-category="all">الكل</button>`;
            
            categories.forEach(cat => {
                const btn = document.createElement('button');
                btn.className = 'filter-btn';
                btn.setAttribute('data-category', cat.id);
                btn.textContent = cat.name;
                filtersContainer.appendChild(btn);
            });
        }

        // 3. Fetch food items
        const { data: items, error: itemsError } = await supabaseClient
            .from('food_items')
            .select('*')
            .eq('in_stock', true) // only fetch in stock items for the client menu
            .order('created_at', { ascending: false });

        if (itemsError) throw itemsError;

        // Render food items menu cards
        const menuGrid = document.getElementById('menu-grid');
        if (menuGrid && items) {
            menuGrid.innerHTML = items.map(item => `
                <div class="menu-card" data-category="${item.category}">
                    <div class="menu-card-details">
                        <div class="menu-card-header">
                            <h3 class="menu-card-title">${item.name}</h3>
                            <span class="menu-card-price">${parseFloat(item.price).toFixed(2)} ${currencySymbol}</span>
                        </div>
                        <p class="menu-card-description">${item.description}</p>
                    </div>
                </div>
            `).join('');
        }

        // 4. Initialize menu filter events now that elements are rendered
        initMenuFilter();
        
        // Dispatch window scroll event to trigger scroll reveal animations on loaded cards
        setTimeout(() => {
            window.dispatchEvent(new Event('scroll'));
        }, 200);

    } catch (err) {
        console.error('Error initializing dynamic data:', err);
        // Render fallback message in menu grid
        const menuGrid = document.getElementById('menu-grid');
        if (menuGrid) {
            menuGrid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--color-text-muted); direction: rtl;">عذراً، حدث خطأ أثناء تحميل قائمة الطعام. يرجى المحاولة لاحقاً.</div>`;
        }
    }
}

