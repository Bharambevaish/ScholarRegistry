const fs = require('fs');
const files = ['dashboard.html', 'mmse.html', 'moca.html', 'ace3.html', 'cdr.html', 'image_desc.html', 'feedback.html'];

const toggleBtnHtml = `
        <button id="themeToggleBtn" style="background: transparent; border: 1px solid var(--glass-border); color: var(--text-primary); padding: 4px 10px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; gap: 5px; font-size: 13px; margin: 0 10px;">
            ☀️ Light
        </button>`;

const scriptHtml = `
    <script>
        (function() {
            // Check immediately to prevent flicker if possible
            if(localStorage.getItem('smriti_theme') === 'light') {
                document.body.classList.add('light-theme');
            }
            
            window.addEventListener('DOMContentLoaded', () => {
                const themeBtn = document.getElementById('themeToggleBtn');
                if(themeBtn) {
                    if(document.body.classList.contains('light-theme')) {
                        themeBtn.innerHTML = '🌙 Dark';
                    }
                    themeBtn.addEventListener('click', () => {
                        document.body.classList.toggle('light-theme');
                        const isLight = document.body.classList.contains('light-theme');
                        localStorage.setItem('smriti_theme', isLight ? 'light' : 'dark');
                        themeBtn.innerHTML = isLight ? '🌙 Dark' : '☀️ Light';
                    });
                }
            });
        })();
    </script>
</body>`;

files.forEach(file => {
    try {
        let content = fs.readFileSync(file, 'utf8');
        let modified = false;

        // Add to nav
        if (content.includes('id="langToggle"')) {
            // Insert before langToggle
            content = content.replace(/(<button[^>]*id="langToggle"[^>]*>)/, toggleBtnHtml + '\n        $1');
            modified = true;
        } else if (content.includes('class="logout-btn"')) {
            // dashboard
            content = content.replace(/(<a[^>]*class="logout-btn"[^>]*>)/, toggleBtnHtml + '\n            $1');
            modified = true;
        } else if (content.includes('>Exit Assessment</a>')) {
            // fallback
            content = content.replace(/(<a [^>]*>Exit Assessment<\/a>)/, toggleBtnHtml + '\n        $1');
            modified = true;
        } else {
            // very fallback, just before </nav>
            content = content.replace('</nav>', toggleBtnHtml + '\n    </nav>');
            modified = true;
        }

        // Add script wrapper
        if (modified && !content.includes('smriti_theme')) {
            content = content.replace('</body>', scriptHtml);
            fs.writeFileSync(file, content);
            console.log("Updated " + file);
        } else {
            console.log("Skipped " + file + " (already updated or no nav found)");
        }
    } catch (e) {
        console.error("Error processing " + file + ":", e.message);
    }
});
