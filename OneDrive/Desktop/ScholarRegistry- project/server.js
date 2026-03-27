const express = require('express');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(__dirname));

const usersFile = path.join(__dirname, 'users.json');
const testResultsFile = path.join(__dirname, 'test_results.json');
const feedbackFile = path.join(__dirname, 'feedback.json');

// Ensure json files exist
if (!fs.existsSync(usersFile)) {
    fs.writeFileSync(usersFile, JSON.stringify([]));
}
if (!fs.existsSync(testResultsFile)) {
    fs.writeFileSync(testResultsFile, JSON.stringify([]));
}
if (!fs.existsSync(feedbackFile)) {
    fs.writeFileSync(feedbackFile, JSON.stringify([]));
}

// Helper to read users
function getUsers() {
    try {
        const data = fs.readFileSync(usersFile, 'utf8');
        return JSON.parse(data);
    } catch(err) {
        console.error(err);
        return [];
    }
}

// Endpoint: Signup
app.post('/api/signup', (req, res) => {
    const { email, fullname, contact, age, password } = req.body;
    
    let users = getUsers();

    if (users.find(u => u.email === email)) {
        return res.status(400).json({ message: 'User with this email already exists' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const newUser = { email, fullname, contact, age, password: hashedPassword };
    users.push(newUser);

    fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
    res.status(201).json({ success: true, message: 'User created' });
});

// Endpoint: Login
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    
    const users = getUsers();
    const user = users.find(u => u.email === email);
    
    if (user && bcrypt.compareSync(password, user.password)) {
        res.status(200).json({ success: true, message: 'Login successful' });
    } else {
        res.status(401).json({ message: 'Invalid email or password' });
    }
});

// Endpoint: Submit Test Results
app.post('/api/submit-test', (req, res) => {
    try {
        const data = fs.readFileSync(testResultsFile, 'utf8');
        const results = JSON.parse(data);
        results.push(req.body);
        fs.writeFileSync(testResultsFile, JSON.stringify(results, null, 2));
        res.status(200).json({ success: true, message: 'Test submitted successfully' });
    } catch(err) {
        console.error(err);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Endpoint: Submit Platform Feedback
app.post('/api/submit-feedback', (req, res) => {
    try {
        const data = fs.readFileSync(feedbackFile, 'utf8');
        const feedbackList = JSON.parse(data);
        feedbackList.push(req.body);
        fs.writeFileSync(feedbackFile, JSON.stringify(feedbackList, null, 2));
        res.status(200).json({ success: true, message: 'Feedback submitted successfully' });
    } catch(err) {
        console.error(err);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Endpoint: Get all users (Admin)
app.get('/api/users', (req, res) => {
    const users = getUsers().map(u => ({ email: u.email, fullname: u.fullname, contact: u.contact, age: u.age }));
    res.status(200).json(users);
});

// Serve index.html by default
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
