const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs').promises;

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Helper functions to read/write data
async function readData() {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    if (err.code === 'ENOENT') {
      const initialData = { users: [], bookings: [], services: [] };
      await fs.writeFile(DATA_FILE, JSON.stringify(initialData, null, 2));
      return initialData;
    }
    throw err;
  }
}

async function writeData(data) {
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
}

// Routes
app.get('/api/services', async (req, res) => {
  const data = await readData();
  res.json(data.services);
});

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, role } = req.body;
  
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  const data = await readData();
  
  if (data.users.find(u => u.email === email)) {
    return res.status(400).json({ message: 'Email already exists' });
  }

  const newUser = {
    id: Date.now().toString(),
    name,
    email,
    password, // In a real app, hash this!
    role: role || 'user' // 'user' or 'admin'
  };

  data.users.push(newUser);
  await writeData(data);

  res.status(201).json({ 
    message: 'Registration successful',
    user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role }
  });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const data = await readData();

  const user = data.users.find(u => u.email === email && u.password === password);
  
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  res.json({
    message: 'Login successful',
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
});

// Bookings endpoints
app.get('/api/bookings', async (req, res) => {
  const { userId } = req.query; // If specified, filter by user
  const data = await readData();

  if (userId) {
    const userBookings = data.bookings.filter(b => b.userId === userId);
    return res.json(userBookings);
  }

  res.json(data.bookings);
});

app.post('/api/bookings', async (req, res) => {
  const { userId, name, phone, address, serviceId, date, time } = req.body;
  
  if (!name || !phone || !address || !serviceId || !date || !time) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  const data = await readData();
  const service = data.services.find(s => s.id == serviceId);
  
  if (!service) {
    return res.status(404).json({ message: 'Service not found' });
  }

  const newBooking = {
    id: Date.now().toString(),
    userId: userId || null, // Allow guest bookings if no userId? We'll require it or just store it.
    name,
    phone,
    address,
    serviceId: Number(serviceId),
    serviceName: service.name,
    price: service.price,
    date,
    time,
    status: 'Pending',
    createdAt: new Date().toISOString()
  };

  data.bookings.push(newBooking);
  await writeData(data);

  res.status(201).json({ message: 'Booking Success', booking: newBooking });
});

app.put('/api/bookings/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // e.g., 'Completed', 'Cancelled'
  
  const data = await readData();
  const bookingIndex = data.bookings.findIndex(b => b.id === id);

  if (bookingIndex === -1) {
    return res.status(404).json({ message: 'Booking not found' });
  }

  data.bookings[bookingIndex].status = status;
  await writeData(data);

  res.json({ message: 'Booking updated', booking: data.bookings[bookingIndex] });
});

app.delete('/api/bookings/:id', async (req, res) => {
  const { id } = req.params;
  const data = await readData();
  
  const initialLength = data.bookings.length;
  data.bookings = data.bookings.filter(b => b.id !== id);

  if (data.bookings.length === initialLength) {
    return res.status(404).json({ message: 'Booking not found' });
  }

  await writeData(data);
  res.json({ message: 'Booking deleted' });
});

// Fallback to index.html for undefined routes (SPA behavior if needed)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
