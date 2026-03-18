const express = require('express');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(__dirname));

const usersFile = path.join(__dirname, 'users.json');

// Ensure users.json exists
if (!fs.existsSync(usersFile)) {
    fs.writeFileSync(usersFile, JSON.stringify([]));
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
