(function() {
    // Voice announcement
    function playVoice() {
        const msg = new SpeechSynthesisUtterance("FUCK R5WY Snipzer Ready!");
        msg.lang = 'en-US';
        window.speechSynthesis.speak(msg);
    }
    playVoice();

    // Remove existing GUI if any
    const existingGui = document.getElementById('r5wy-sniper-gui');
    if (existingGui) existingGui.remove();

    // State management
    let state = {
        isRunning: false,
        timerId: null,
        scanCount: 0,
        successClicks: 0,
        queueKeywords: ['join queue', 'join', 'accept', 'ready'],
        currentKeyword: 'join queue'
    };

    // Create GUI
    const ui = document.createElement('div');
    ui.id = 'r5wy-sniper-gui';
    ui.innerHTML = `
        <div style="
            background: linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 100%);
            color: #ffffff;
            padding: 24px;
            border-radius: 16px;
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 2147483647;
            width: 320px;
            font-family: 'Segoe UI', Arial, sans-serif;
            box-shadow: 0 8px 32px rgba(0,0,0,0.8), 0 0 0 1px rgba(200,180,255,0.2);
            backdrop-filter: blur(10px);
        ">
            <!-- Header -->
            <div style="text-align: center; margin-bottom: 20px;">
                <div style="
                    font-size: 28px;
                    font-weight: 900;
                    letter-spacing: 3px;
                    background: linear-gradient(135deg, #c8b4ff 0%, #ffffff 50%, #c8b4ff 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                    text-shadow: 0 0 30px rgba(200,180,255,0.5);
                    margin-bottom: 4px;
                ">R5WY</div>
                <div style="
                    font-size: 14px;
                    font-weight: 600;
                    letter-spacing: 4px;
                    color: #c8b4ff;
                    opacity: 0.8;
                ">SNIPZER</div>
                <div style="
                    width: 60px;
                    height: 2px;
                    background: linear-gradient(90deg, transparent, #c8b4ff, transparent);
                    margin: 12px auto;
                "></div>
            </div>

            <!-- Status Display -->
            <div style="
                background: rgba(200,180,255,0.05);
                border: 1px solid rgba(200,180,255,0.2);
                border-radius: 10px;
                padding: 14px;
                margin-bottom: 18px;
                display: flex;
                justify-content: space-between;
                align-items: center;
            ">
                <span style="font-size: 11px; font-weight: 700; letter-spacing: 1px; color: #999;">STATUS</span>
                <div style="display: flex; align-items: center; gap: 8px;">
                    <span id="r5wy-status-dot" style="
                        width: 10px;
                        height: 10px;
                        background: #666;
                        border-radius: 50%;
                        box-shadow: 0 0 10px rgba(102,102,102,0.5);
                        transition: all 0.3s ease;
                    "></span>
                    <span id="r5wy-status-text" style="
                        font-size: 12px;
                        font-weight: 900;
                        color: #666;
                        letter-spacing: 1px;
                    ">IDLE</span>
                </div>
            </div>

            <!-- Stats Grid -->
            <div style="
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 12px;
                margin-bottom: 18px;
            ">
                <div style="
                    background: rgba(255,255,255,0.03);
                    border: 1px solid rgba(255,255,255,0.1);
                    border-radius: 8px;
                    padding: 12px;
                    text-align: center;
                ">
                    <div style="font-size: 10px; color: #999; margin-bottom: 6px; font-weight: 600;">SCANS</div>
                    <div id="r5wy-scan-count" style="font-size: 20px; font-weight: 900; color: #c8b4ff;">0</div>
                </div>
                <div style="
                    background: rgba(255,255,255,0.03);
                    border: 1px solid rgba(255,255,255,0.1);
                    border-radius: 8px;
                    padding: 12px;
                    text-align: center;
                ">
                    <div style="font-size: 10px; color: #999; margin-bottom: 6px; font-weight: 600;">CLICKS</div>
                    <div id="r5wy-click-count" style="font-size: 20px; font-weight: 900; color: #c8b4ff;">0</div>
                </div>
            </div>

            <!-- Interval Control -->
            <div style="margin-bottom: 18px;">
                <label style="
                    display: block;
                    font-size: 10px;
                    color: #999;
                    margin-bottom: 8px;
                    font-weight: 700;
                    letter-spacing: 1px;
                ">SCAN INTERVAL (MS)</label>
                <input 
                    type="number" 
                    id="r5wy-interval" 
                    value="50" 
                    min="1"
                    style="
                        width: 100%;
                        background: rgba(0,0,0,0.5);
                        border: 1px solid rgba(200,180,255,0.3);
                        color: #c8b4ff;
                        padding: 12px;
                        border-radius: 8px;
                        font-size: 14px;
                        font-weight: 600;
                        outline: none;
                        transition: all 0.3s ease;
                        box-sizing: border-box;
                    "
                    onfocus="this.style.borderColor='#c8b4ff'; this.style.boxShadow='0 0 10px rgba(200,180,255,0.3)';"
                    onblur="this.style.borderColor='rgba(200,180,255,0.3)'; this.style.boxShadow='none';"
                >
            </div>

            <!-- Control Buttons -->
            <button id="r5wy-start" style="
                width: 100%;
                padding: 14px;
                cursor: pointer;
                background: linear-gradient(135deg, #c8b4ff 0%, #a88fff 100%);
                border: none;
                color: #000;
                border-radius: 10px;
                font-weight: 900;
                font-size: 13px;
                letter-spacing: 2px;
                transition: all 0.3s ease;
                box-shadow: 0 4px 15px rgba(200,180,255,0.3);
                margin-bottom: 10px;
            "
            onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 6px 20px rgba(200,180,255,0.5)';"
            onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 15px rgba(200,180,255,0.3)';"
            >START SNIPER</button>

            <button id="r5wy-stop" style="
                width: 100%;
                padding: 14px;
                cursor: pointer;
                background: rgba(0,0,0,0.5);
                border: 2px solid #ff4444;
                color: #ff4444;
                border-radius: 10px;
                font-weight: 900;
                font-size: 13px;
                letter-spacing: 2px;
                transition: all 0.3s ease;
                display: none;
            "
            onmouseover="this.style.background='rgba(255,68,68,0.1)'; this.style.transform='translateY(-2px)';"
            onmouseout="this.style.background='rgba(0,0,0,0.5)'; this.style.transform='translateY(0)';"
            >STOP SNIPER</button>

            <!-- Logs -->
            <div style="
                margin-top: 18px;
                padding-top: 18px;
                border-top: 1px solid rgba(255,255,255,0.1);
            ">
                <div style="
                    font-size: 10px;
                    color: #999;
                    margin-bottom: 8px;
                    font-weight: 700;
                    letter-spacing: 1px;
                ">ACTIVITY LOG</div>
                <div id="r5wy-logs" style="
                    font-size: 11px;
                    height: 120px;
                    background: rgba(0,0,0,0.5);
                    padding: 12px;
                    border-radius: 8px;
                    color: #c8b4ff;
                    font-family: 'Consolas', 'Monaco', monospace;
                    overflow-y: auto;
                    border: 1px solid rgba(200,180,255,0.1);
                    line-height: 1.6;
                ">
                    <div style="color: #666;">› System initialized...</div>
                    <div style="color: #666;">› Ready to snipe queues</div>
                    <div style="color: #00ff88;">› Auto-stop enabled!</div>
                </div>
            </div>

            <!-- Footer -->
            <div style="
                margin-top: 16px;
                padding-top: 16px;
                border-top: 1px solid rgba(255,255,255,0.1);
                text-align: center;
            ">
                <div style="
                    font-size: 11px;
                    color: #c8b4ff;
                    font-weight: 600;
                    letter-spacing: 1px;
                ">dev by r5wy &lt;3</div>
            </div>
        </div>
    `;
    document.body.appendChild(ui);

    // DOM references
    const dom = {
        start: document.getElementById('r5wy-start'),
        stop: document.getElementById('r5wy-stop'),
        statusText: document.getElementById('r5wy-status-text'),
        statusDot: document.getElementById('r5wy-status-dot'),
        interval: document.getElementById('r5wy-interval'),
        logs: document.getElementById('r5wy-logs'),
        scanCount: document.getElementById('r5wy-scan-count'),
        clickCount: document.getElementById('r5wy-click-count')
    };

    // Add log function
    function addLog(text, color = "#c8b4ff") {
        const timestamp = new Date().toLocaleTimeString('en-US', { 
            hour12: false, 
            hour: '2-digit', 
            minute: '2-digit', 
            second: '2-digit' 
        });
        const entry = document.createElement('div');
        entry.style.color = color;
        entry.style.marginBottom = "4px";
        entry.innerHTML = `<span style="color: #666;">[${timestamp}]</span> › ${text}`;
        dom.logs.appendChild(entry);
        dom.logs.scrollTop = dom.logs.scrollHeight;
        
        // Keep only last 50 logs
        while (dom.logs.children.length > 50) {
            dom.logs.removeChild(dom.logs.firstChild);
        }
    }

    // Play voice notification
    function playJoinVoice() {
        const msg = new SpeechSynthesisUtterance("Joining queue");
        msg.lang = 'en-US';
        msg.rate = 1.2;
        msg.pitch = 1.1;
        window.speechSynthesis.speak(msg);
    }

    // Stop sniper function
    function stopSniper() {
        state.isRunning = false;
        clearTimeout(state.timerId);
        
        // Update UI
        dom.start.style.display = 'block';
        dom.stop.style.display = 'none';
        dom.statusText.textContent = 'IDLE';
        dom.statusText.style.color = '#666';
        dom.statusDot.style.background = '#666';
        dom.statusDot.style.boxShadow = '0 0 10px rgba(102,102,102,0.5)';
    }

    // Main sniper engine
    function sniperEngine() {
        if (!state.isRunning) return;
        
        state.scanCount++;
        dom.scanCount.textContent = state.scanCount;

        try {
            // Find all clickable elements
            const elements = document.querySelectorAll('button, a, [role="button"], div[class*="button"]');
            
            let foundAndClicked = false;
            
            elements.forEach(el => {
                if (foundAndClicked) return; // Skip if already clicked
                
                const text = (el.innerText || el.textContent || '').toLowerCase().trim();
                
                // Check if element matches any queue keyword
                for (const keyword of state.queueKeywords) {
                    if (text.includes(keyword) && !el.disabled) {
                        // Click the element
                        el.click();
                        
                        state.successClicks++;
                        dom.clickCount.textContent = state.successClicks;
                        
                        // Play voice notification
                        playJoinVoice();
                        
                        addLog(`✅ Queue joined successfully!`, "#00ff88");
                        addLog(`🔊 Voice: "Joining queue"`, "#c8b4ff");
                        addLog(`🛑 Auto-stopping sniper...`, "#ffaa00");
                        
                        // Flash effect on click count
                        dom.clickCount.style.color = "#00ff88";
                        setTimeout(() => {
                            dom.clickCount.style.color = "#c8b4ff";
                        }, 200);
                        
                        foundAndClicked = true;
                        
                        // Auto-stop after successful click
                        setTimeout(() => {
                            stopSniper();
                            addLog(`Sniper stopped automatically`, "#ff4444");
                            addLog(`Ready for next queue!`, "#c8b4ff");
                        }, 500);
                        
                        return;
                    }
                }
            });
        } catch (e) {
            addLog(`Error: ${e.message}`, "#ff4444");
        }

        // Schedule next scan only if still running
        if (state.isRunning) {
            const interval = Math.max(1, parseInt(dom.interval.value) || 50);
            state.timerId = setTimeout(sniperEngine, interval);
        }
    }

    // Start button handler
    dom.start.onclick = () => {
        state.isRunning = true;
        state.scanCount = 0;
        state.successClicks = 0;
        
        // Update UI
        dom.start.style.display = 'none';
        dom.stop.style.display = 'block';
        dom.statusText.textContent = 'ACTIVE';
        dom.statusText.style.color = '#00ff88';
        dom.statusDot.style.background = '#00ff88';
        dom.statusDot.style.boxShadow = '0 0 15px rgba(0,255,136,0.8)';
        
        // Clear logs
        dom.logs.innerHTML = '';
        addLog('🚀 Sniper activated', "#00ff88");
        addLog(`⚡ Scanning every ${dom.interval.value}ms`, "#c8b4ff");
        addLog(`🎯 Will auto-stop after join`, "#c8b4ff");
        
        // Start engine
        sniperEngine();
    };

    // Stop button handler
    dom.stop.onclick = () => {
        stopSniper();
        addLog('Sniper stopped manually', "#ff4444");
        addLog(`Stats - Scans: ${state.scanCount}, Clicks: ${state.successClicks}`, "#c8b4ff");
    };

    // Make GUI draggable
    let isDragging = false;
    let currentX;
    let currentY;
    let initialX;
    let initialY;
    
    const container = ui.firstElementChild;
    
    container.addEventListener('mousedown', (e) => {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'BUTTON') return;
        isDragging = true;
        initialX = e.clientX - container.offsetLeft;
        initialY = e.clientY - container.offsetTop;
        container.style.cursor = 'move';
    });

    document.addEventListener('mousemove', (e) => {
        if (isDragging) {
            e.preventDefault();
            currentX = e.clientX - initialX;
            currentY = e.clientY - initialY;
            container.style.left = currentX + 'px';
            container.style.top = currentY + 'px';
            container.style.right = 'auto';
        }
    });

    document.addEventListener('mouseup', () => {
        isDragging = false;
        container.style.cursor = 'default';
    });

    console.log('%c R5WY SNIPZER ', 'background: linear-gradient(135deg, #c8b4ff, #ffffff); color: #000; font-size: 20px; font-weight: bold; padding: 10px 20px; border-radius: 5px;');
    console.log('%c Auto-Stop Enabled! ', 'background: #00ff88; color: #000; font-size: 14px; padding: 5px 10px;');
    console.log('%c dev by r5wy <3 ', 'color: #c8b4ff; font-size: 12px;');
})();
