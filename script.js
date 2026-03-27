document.addEventListener('DOMContentLoaded', () => {
    
    /* 1. Navbar Scroll Effect */
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    /* 2. Parallax Effect for Hero Image */
    const parallaxBg = document.querySelector('.parallax-bg');
    
    window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        // Limit parallax to top portions of page for performance
        if (scrolled < window.innerHeight) {
            parallaxBg.style.transform = `translateY(${scrolled * 0.4}px)`;
        }
    });

    /* 3. Intersection Observer for Scroll Animations */
    const revealElements = document.querySelectorAll('.block-reveal');
    
    const revealOptions = {
        root: null, // viewport
        rootMargin: '0px 0px -100px 0px', // trigger a bit before it comes into view
        threshold: 0.1 // 10% of element must be visible
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                // Optional: stop observing once revealed
                observer.unobserve(entry.target);
            }
        });
    }, revealOptions);

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    /* 4. Smooth Scrolling for Anchor Links */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                const navHeight = document.querySelector('.navbar').offsetHeight;
                const targetPosition = targetElement.getBoundingClientRect().top + window.scrollY - navHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    /* 5. Three.js Global Antigravity Bread Swarm */
    function initBreadSwarm() {
        const container = document.getElementById('global-antigravity-container');
        if (!container || typeof THREE === 'undefined') return;

        const config = {
            count: 300,
            magnetRadius: 10,  
            ringRadius: 10,
            waveSpeed: 0.4,
            waveAmplitude: 1,
            particleSize: 1.5,
            lerpSpeed: 0.05,
            autoAnimate: true,
            particleVariance: 1,
            rotationSpeed: 0,
            depthFactor: 1,
            pulseSpeed: 3,
            fieldStrength: 10
        };

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.z = 50;

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        container.appendChild(renderer.domElement);

        // Generate Bread Emojis as Textures
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');
        ctx.font = '80px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🍞', 64, 64);
        
        const breadTexture = new THREE.CanvasTexture(canvas);

        const geometry = new THREE.PlaneGeometry(0.8, 0.8);
        const material = new THREE.MeshBasicMaterial({ 
            map: breadTexture, 
            transparent: true,
            side: THREE.DoubleSide
        });

        const mesh = new THREE.InstancedMesh(geometry, material, config.count);
        scene.add(mesh);

        const particles = [];
        const dummy = new THREE.Object3D();
        
        const vFOV = THREE.MathUtils.degToRad(camera.fov);
        const visibleHeight = 2 * Math.tan(vFOV / 2) * camera.position.z;
        const visibleWidth = visibleHeight * camera.aspect;

        const viewport = {
            width: visibleWidth * 1.5, 
            height: visibleHeight * 1.5 
        };

        for (let i = 0; i < config.count; i++) {
            const x = (Math.random() - 0.5) * viewport.width;
            const y = (Math.random() - 0.5) * viewport.height;
            const z = (Math.random() - 0.5) * 20;

            particles.push({
                t: Math.random() * 100,
                speed: 0.01 + Math.random() / 200,
                mx: x,
                my: y,
                mz: z,
                cx: x,
                cy: y,
                cz: z,
                randomRadiusOffset: (Math.random() - 0.5) * 2
            });
        }

        const mouse = { x: 0, y: 0 };
        const virtualMouse = { x: 0, y: 0 };
        let lastMouseMoveTime = 0;

        document.addEventListener('mousemove', (e) => {
            mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
            mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
            lastMouseMoveTime = Date.now();
        });
        
        document.addEventListener('touchmove', (e) => {
            mouse.x = (e.touches[0].clientX / window.innerWidth) * 2 - 1;
            mouse.y = -(e.touches[0].clientY / window.innerHeight) * 2 + 1;
            lastMouseMoveTime = Date.now();
        }, { passive: true });

        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });

        const clock = new THREE.Clock();

        function animate() {
            requestAnimationFrame(animate);

            const time = clock.getElapsedTime();

            const currentVFOV = THREE.MathUtils.degToRad(camera.fov);
            const currentVisHeight = 2 * Math.tan(currentVFOV / 2) * camera.position.z;
            const currentVisWidth = currentVisHeight * camera.aspect;

            let destX = mouse.x * (currentVisWidth / 2); 
            let destY = mouse.y * (currentVisHeight / 2);

            if (config.autoAnimate && Date.now() - lastMouseMoveTime > 2000) {
                destX = Math.sin(time * 0.5) * (currentVisWidth / 4);
                destY = Math.cos(time * 0.5 * 2) * (currentVisHeight / 4);
            }

            virtualMouse.x += (destX - virtualMouse.x) * config.lerpSpeed;
            virtualMouse.y += (destY - virtualMouse.y) * config.lerpSpeed;

            const targetX = virtualMouse.x;
            const targetY = virtualMouse.y;
            const globalRotation = time * config.rotationSpeed;

            for (let i = 0; i < config.count; i++) {
                const p = particles[i];
                p.t += p.speed / 2;

                const projectionFactor = 1 - p.cz / 50;
                const projectedTargetX = targetX * projectionFactor;
                const projectedTargetY = targetY * projectionFactor;

                const dx = p.mx - projectedTargetX;
                const dy = p.my - projectedTargetY;
                const dist = Math.sqrt(dx * dx + dy * dy);

                let targetPos = { x: p.mx, y: p.my, z: p.mz * config.depthFactor };

                if (dist < config.magnetRadius) {
                    const angle = Math.atan2(dy, dx) + globalRotation;
                    const wave = Math.sin(p.t * config.waveSpeed + angle) * (0.5 * config.waveAmplitude);
                    const deviation = p.randomRadiusOffset * (5 / (config.fieldStrength + 0.1));
                    const currentRingRadius = config.ringRadius + wave + deviation;

                    targetPos.x = projectedTargetX + currentRingRadius * Math.cos(angle);
                    targetPos.y = projectedTargetY + currentRingRadius * Math.sin(angle);
                    targetPos.z = p.mz * config.depthFactor + Math.sin(p.t) * (1 * config.waveAmplitude * config.depthFactor);
                }

                p.cx += (targetPos.x - p.cx) * config.lerpSpeed;
                p.cy += (targetPos.y - p.cy) * config.lerpSpeed;
                p.cz += (targetPos.z - p.cz) * config.lerpSpeed;

                dummy.position.set(p.cx, p.cy, p.cz);
                
                dummy.rotation.set(0, 0, Math.sin(p.t) * 0.3);

                const currentDistToMouse = Math.sqrt(
                    Math.pow(p.cx - projectedTargetX, 2) + Math.pow(p.cy - projectedTargetY, 2)
                );

                const distFromRing = Math.abs(currentDistToMouse - config.ringRadius);
                let scaleFactor = 1 - distFromRing / 10;
                scaleFactor = Math.max(0, Math.min(1, scaleFactor));

                const finalScale = scaleFactor * (0.8 + Math.sin(p.t * config.pulseSpeed) * 0.2 * config.particleVariance) * config.particleSize;
                
                const safeScale = Math.max(0.01, finalScale);
                dummy.scale.set(safeScale, safeScale, safeScale);

                dummy.updateMatrix();
                mesh.setMatrixAt(i, dummy.matrix);
            }

            mesh.instanceMatrix.needsUpdate = true;
            renderer.render(scene, camera);
        }

        animate();
    }

    initBreadSwarm();

    /* Chatbot Logic */
    function initChatbot() {
        const toggleBtn = document.getElementById('chatbot-toggle');
        const closeBtn = document.getElementById('chatbot-close');
        const chatWindow = document.getElementById('chatbot-window');
        const chatForm = document.getElementById('chatbot-form');
        const chatInput = document.getElementById('chatbot-input');
        const messagesContainer = document.getElementById('chatbot-messages');

        if (!toggleBtn || !chatWindow) return;

        function toggleChat() {
            chatWindow.classList.toggle('active');
            if (chatWindow.classList.contains('active')) {
                setTimeout(() => chatInput.focus(), 300);
            }
        }

        toggleBtn.addEventListener('click', toggleChat);
        closeBtn.addEventListener('click', toggleChat);

        // Simple QA Dictionary
        const qaKnowledgeBase = [
            {
                keywords: ['price', 'cost', 'how much', 'money', 'buy'],
                answer: "The Sourdough Consistency System is currently available for just $27! You can get yours instantly by clicking the 'Get Your System Now' button above."
            },
            {
                keywords: ['free', 'discount'],
                answer: "We offer the system at a heavily discounted rate of $27 right now! It includes all the trackers and workbooks you'll ever need."
            },
            {
                keywords: ['what is it', 'what is the system', 'what do i get', 'workbook'],
                answer: "It is a comprehensive digital workbook and tracker blueprint. It helps you eliminate guesswork by tracking your starter health, feeding schedules, flour ratios, and bulk fermentation times."
            },
            {
                keywords: ['shipping', 'delivery', 'download', 'digital'],
                answer: "The Consistency System is a completely digital product. Once configured, you'll receive an instant download link so you can start tracking your bakes right away—no shipping required!"
            },
            {
                keywords: ['starter', 'dead', 'help', 'flat', 'sour'],
                answer: "If your sourdough is coming out flat or completely unpredictable, our System helps you identify exactly which variable went wrong in your fermentation process! We provide tracking sheets solely focused on starter vitality."
            },
            {
                keywords: ['refund', 'guarantee', 'return'],
                answer: "We believe in our method totally. If the system doesn't dramatically improve your sourdough consistency within 30 days, we'll gladly refund your purchase."
            },
            {
                keywords: ['hi', 'hello', 'hey', 'greetings', 'morning', 'afternoon', 'evening', 'fernandough'],
                answer: "Hey there! Looking absolutely fantastic today! 🍞 I'm Fernandough. Ask me anything about baking, or type 'play hangman' if you want a quick break!"
            },
            {
                keywords: ['beautiful', 'good', 'nice', 'cool', 'love', 'handsome', 'pretty', 'cute'],
                answer: "Awww, thanks buddy! You have great taste! By the way, you are doing a fantastic job, just keep baking with confidence!"
            },
            {
                keywords: ['friendly', 'friend', 'bot', 'smart'],
                answer: "You're pretty awesome yourself! I'm just a cheerful loaf here to help you get the best sourdough possible!"
            }
        ];

        function scrollToBottom() {
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }

        let hangmanActive = false;
        const hangmanWord = "sourdough";
        let guessedLetters = [];
        let wrongGuesses = 0;
        const maxWrong = 6;

        function getHangmanDisplay() {
            let display = "";
            for (let char of hangmanWord) {
                if (guessedLetters.includes(char)) {
                    display += char + " ";
                } else {
                    display += "_ ";
                }
            }
            return display.trim();
        }

        function determineBotResponse(userMsg) {
            const lowerMsg = userMsg.toLowerCase().trim();
            
            if (hangmanActive) {
                if (lowerMsg === 'quit' || lowerMsg === 'stop' || lowerMsg === 'exit') {
                    hangmanActive = false;
                    return "Game over! It was fun playing with you. Let me know if you need help with your sourdough!";
                }

                if (lowerMsg.length === 1 && lowerMsg.match(/[a-z]/i)) {
                    if (guessedLetters.includes(lowerMsg)) {
                        return "You already guessed that letter! Try another one. \n\n" + getHangmanDisplay();
                    }
                    guessedLetters.push(lowerMsg);
                    
                    if (!hangmanWord.includes(lowerMsg)) {
                        wrongGuesses++;
                        if (wrongGuesses >= maxWrong) {
                            hangmanActive = false;
                            return `Oh no, you ran out of guesses! The word was '${hangmanWord}' (of course!). Type 'play hangman' to try again, or ask me a baking question!`;
                        }
                        return `Oops, '${lowerMsg}' is not in the word! (Wrong guesses: ${wrongGuesses}/${maxWrong})\n\n` + getHangmanDisplay();
                    }
                    
                    const currentDisplay = getHangmanDisplay();
                    if (!currentDisplay.includes('_')) {
                        hangmanActive = false;
                        return `DING DING DING! 🎉 You got it! The word was '${hangmanWord}' (because what else would it be?). You're brilliant! Now, what can I help you bake?`;
                    }
                    
                    return "Good guess! \n\n" + currentDisplay;
                } else if (lowerMsg === hangmanWord) {
                    hangmanActive = false;
                    return `DING DING DING! 🎉 You got it! You're brilliant! Now, what can I help you bake?`;
                } else {
                    return "Please guess a single letter, or type 'quit' to stop playing.\n\n" + getHangmanDisplay();
                }
            } else {
                if (lowerMsg.includes('hangman') || lowerMsg.includes('play a game') || lowerMsg.includes('play game')) {
                    hangmanActive = true;
                    guessedLetters = [];
                    wrongGuesses = 0;
                    return "Ooh, I love games! Let's play Hangman. Guess a letter!\n\n" + getHangmanDisplay();
                }
                
                for (let item of qaKnowledgeBase) {
                    if (item.keywords.some(kw => lowerMsg.includes(kw))) {
                        return item.answer;
                    }
                }
                
                return "That's an amazing question! For specific baking advice or technical support, please reach out to our master bakers at hello@sourdoughsystem.com. Or type 'play hangman' if you want a little distraction!";
            }
        }

        chatForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const message = chatInput.value.trim();
            if (!message) return;

            // Add user message
            const userDiv = document.createElement('div');
            userDiv.className = 'chat-message user-message';
            userDiv.innerText = message;
            messagesContainer.appendChild(userDiv);
            
            chatInput.value = '';
            scrollToBottom();

            // Add typing indicator
            const typingDiv = document.createElement('div');
            typingDiv.className = 'typing-indicator';
            typingDiv.innerHTML = '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';
            messagesContainer.appendChild(typingDiv);
            scrollToBottom();

            // Simulate network delay
            setTimeout(() => {
                messagesContainer.removeChild(typingDiv);
                
                const botDiv = document.createElement('div');
                botDiv.className = 'chat-message bot-message';
                botDiv.innerHTML = determineBotResponse(message).replace(/\n/g, '<br>');
                messagesContainer.appendChild(botDiv);
                
                scrollToBottom();
            }, 1200 + Math.random() * 800);
        });
    }

    initChatbot();
});

/* Quiz Modal Flow Logic */
const qQuestions = [
  { q: "It's Saturday morning. What's your vibe?", emoji: "☀️", opts: [
    { text: "Slow coffee, jazz, a good book", scores: [3,0,1,1,2] },
    { text: "Farmers market at 7am sharp", scores: [1,3,2,1,0] },
    { text: "Brunch with the whole crew", scores: [0,1,3,2,1] },
    { text: "Still figuring it out… maybe a hike?", scores: [1,2,1,3,1] }
  ]},
  { q: "Pick your ideal vacation destination:", emoji: "✈️", opts: [
    { text: "A tiny village in Tuscany", scores: [3,1,0,1,2] },
    { text: "A cabin in Scandinavia", scores: [1,3,1,2,0] },
    { text: "Tokyo — food, culture, chaos!", scores: [0,1,3,1,2] },
    { text: "A remote mountain trail", scores: [1,2,0,3,1] }
  ]},
  { q: "How do you feel about rules in the kitchen?", emoji: "👩‍🍳", opts: [
    { text: "Recipes are sacred — follow them!", scores: [2,3,0,1,1] },
    { text: "Guidelines, not laws. I improvise.", scores: [3,0,2,1,2] },
    { text: "What recipe? I throw things together!", scores: [0,1,3,2,1] },
    { text: "I research deeply, then create my own", scores: [1,1,1,3,2] }
  ]},
  { q: "Your friends would describe you as:", emoji: "💬", opts: [
    { text: "The wise, calm one with great taste", scores: [3,1,0,1,2] },
    { text: "Reliable, grounded, always shows up", scores: [1,3,1,1,0] },
    { text: "The life of every party!", scores: [0,0,3,1,2] },
    { text: "The curious deep thinker", scores: [1,1,1,3,1] }
  ]},
  { q: "What's your relationship with mornings?", emoji: "⏰", opts: [
    { text: "I need 2 hours and silence before I'm human", scores: [3,1,0,1,2] },
    { text: "Up at dawn, no alarm needed", scores: [1,3,1,1,0] },
    { text: "Mornings are for snooze buttons", scores: [0,0,3,2,1] },
    { text: "Depends — every day is different", scores: [1,1,1,3,2] }
  ]},
  { q: "Pick a drink that speaks to your soul:", emoji: "🥂", opts: [
    { text: "Natural wine, ideally orange", scores: [3,1,0,1,2] },
    { text: "Black coffee, no frills", scores: [1,3,0,2,0] },
    { text: "Aperol Spritz — always festive!", scores: [0,0,3,1,2] },
    { text: "A weird herbal tea nobody's heard of", scores: [1,1,1,3,1] }
  ]},
  { q: "How do you handle a stressful week?", emoji: "🧘", opts: [
    { text: "Bake something elaborate. Therapeutic.", scores: [3,1,0,1,2] },
    { text: "Long walk, fresh air, done.", scores: [1,3,1,2,0] },
    { text: "Call everyone I know to vent and laugh", scores: [0,0,3,1,1] },
    { text: "Deep dive into a new obsession", scores: [1,1,1,3,2] }
  ]},
  { q: "Finally — what matters most in food?", emoji: "🍽️", opts: [
    { text: "Depth of flavour. Complexity. Soul.", scores: [3,1,0,1,2] },
    { text: "Honest ingredients, nothing fancy", scores: [1,3,1,2,0] },
    { text: "It has to look incredible AND taste great", scores: [0,0,3,1,2] },
    { text: "Origin story. Heritage. Craft.", scores: [1,1,0,3,2] }
  ]}
];

const qBreads = [
  { name: "Sourdough Rye", emoji: "🍞", traits: ["Patient","Complex","Soulful","Old Soul","Depth-seeker"],
    desc: `<strong>Oh, you magnificent, tangy creature.</strong><br><br>You're the Sourdough Rye of this world — and that is NOT a bread you grab mindlessly off a shelf. You move through life with a depth that most people only pretend to have. While others rush, you ferment. You let things develop. Your taste in music, food, art — it's all been curated through years of genuine curiosity, not trends.`},
  { name: "Artisan Whole Wheat", emoji: "🌾", traits: ["Grounded","Dependable","Wholesome","Honest","Steady"],
    desc: `<strong>Hello, you beautiful pillar of reliability.</strong><br><br>You're Artisan Whole Wheat — the bread that doesn't need a gimmick because its substance speaks for itself. You're the person who shows up. Not fashionably late — actually on time, probably with something homemade. Your handshake is firm, your word is gold, and your fridge is always stocked with vegetables you'll actually eat.`},
  { name: "Spelt, Rye & Wheat Mix", emoji: "🥖", traits: ["Social","Adaptable","Joyful","Connector","Dynamic"],
    desc: `<strong>YOU! You absolute party of a bread!</strong><br><br>You're the Mix — Spelt, Rye AND Wheat all in one gorgeous loaf. And honestly? It makes total sense. Because you've never been just one thing, and you never will be. You contain multitudes. You're the person who can talk to the CEO AND the barista AND the random dog on the street, all within five minutes, and make each of them feel like the most important being alive.`},
  { name: "Ancient Einkorn Special", emoji: "🌿", traits: ["Unique","Curious","Deep","Researcher","Visionary"],
    desc: `<strong>Well well well… look at you, you rare, magnificent grain.</strong><br><br>You're EINKORN — one of the oldest cultivated wheats on Earth. You're the person who reads the footnotes. Who has a "current obsession" that rotates every 3-6 months but always goes DEEP. When you're into something, you don't just Google it. You order the book.`},
  { name: "Crispy White Artisan Baguette", emoji: "🥐", traits: ["Elegant","Bold","Creative","Aesthetic","Magnetic"],
    desc: `<strong>Ooh la la, you SHOWSTOPPER.</strong><br><br>You're the Crispy White Artisan Baguette. Just flour, water, salt, yeast — and yet the result is absolute art. You make the difficult look effortless. You have an aesthetic sensibility that borders on spiritual. Your home looks curated (it is). Your outfits have an "effortless" quality that took 25 minutes to achieve (worth it).`}
];

let qCurrent = 0, qScores = [0,0,0,0,0];

function switchQuizScreen(activeId) {
    document.querySelectorAll('.quiz-screen').forEach(el => el.classList.remove('active'));
    document.getElementById(activeId).classList.add('active');
}

function startQuizFlow() {
    qCurrent = 0; qScores = [0,0,0,0,0];
    switchQuizScreen('q-screen-ask');
    loadQuestion();
}

function loadQuestion() {
    const q = qQuestions[qCurrent];
    document.getElementById('qq-counter').textContent = `${qCurrent+1} / 8`;
    document.getElementById('qq-emoji').textContent = q.emoji;
    document.getElementById('qq-text').textContent = q.q;
    document.getElementById('qq-progress').style.width = ((qCurrent+1)/8*100)+'%';

    const container = document.getElementById('qq-options');
    container.innerHTML = '';
    q.opts.forEach((o, i) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = o.text;
        btn.onclick = () => pickQ(i, btn);
        container.appendChild(btn);
    });
}

function pickQ(idx, btn) {
    const q = qQuestions[qCurrent];
    q.opts[idx].scores.forEach((s, i) => qScores[i] += s);
    
    document.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');

    setTimeout(() => {
        qCurrent++;
        if (qCurrent >= 8) {
            showQuizResult();
        } else {
            loadQuestion();
        }
    }, 400);
}

function showQuizResult() {
    switchQuizScreen('q-screen-result');

    const maxI = qScores.indexOf(Math.max(...qScores));
    const bread = qBreads[maxI];

    document.getElementById('qq-result-emoji').textContent = bread.emoji;
    document.getElementById('qq-result-name').textContent = bread.name;
    document.getElementById('qq-result-desc').innerHTML = bread.desc;

    const traitContainer = document.getElementById('qq-result-traits');
    traitContainer.innerHTML = '';
    bread.traits.forEach(t => {
        const span = document.createElement('span');
        span.style = 'padding: 0.25rem 0.75rem; border-radius: 99px; font-size: 0.8rem; font-weight: bold; background: rgba(212, 167, 106, 0.15); color: #D4A76A; margin: 0 4px; display: inline-block;';
        span.textContent = t;
        traitContainer.appendChild(span);
    });

    // Simulate saving to Canva Form / Webhook
    const payload = { character: bread.name, scores: qScores };
    console.log("Saving quiz result to Canva / Collection Backend:", payload);
}

function openQuizOverlay() {
    const overlay = document.getElementById('quiz-overlay');
    overlay.style.display = 'flex';
    document.body.style.overflow = 'hidden'; 
    
    // reset visual state
    switchQuizScreen('q-screen-start');
    
    setTimeout(() => {
        overlay.classList.remove('fade-out');
    }, 10);
}

function closeQuizOverlay() {
    const overlay = document.getElementById('quiz-overlay');
    overlay.classList.add('fade-out');
    document.body.style.overflow = 'auto'; // Re-enable main website scroll
    setTimeout(() => { overlay.style.display = 'none'; }, 500);
}

document.addEventListener('DOMContentLoaded', () => {
    // Generate random background crumbs for the quiz overlay
    const decor = document.getElementById('q-bg-decor');
    if(decor) {
        for(let i=0; i<15; i++) {
            const d = document.createElement('div');
            d.className = 'crumb-elem';
            d.style.left = Math.random()*100 + '%';
            d.style.top = Math.random()*100 + '%';
            d.style.animationDelay = Math.random()*3 + 's';
            d.style.animationDuration = (2+Math.random()*2) + 's';
            decor.appendChild(d);
        }
    }

    // Bind Skip Event
    const closeBtn = document.getElementById('close-quiz-btn');
    if(closeBtn) closeBtn.addEventListener('click', closeQuizOverlay);

    // Stop body from scrolling initially since quiz takes over screen
    if(document.getElementById('quiz-overlay')) {
        document.body.style.overflow = 'hidden';
    }
});
