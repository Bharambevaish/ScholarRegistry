const fs = require('fs');
const files = ['mmse.html', 'moca.html', 'ace3.html', 'cdr.html', 'image_desc.html', 'feedback.html'];

files.forEach(file => {
    try {
        let content = fs.readFileSync(file, 'utf8');
        // use regex to remove the themeToggleBtn completely
        const btnRegex = /<button id="themeToggleBtn"[^>]*>[\s\S]*?<\/button>/g;
        
        if (btnRegex.test(content)) {
            content = content.replace(btnRegex, '');
            fs.writeFileSync(file, content);
            console.log("Cleaned " + file);
        } else {
            console.log("No button found in " + file);
        }
    } catch (e) {
        console.error("Error processing " + file + ": " + e.message);
    }
});
