const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

app.use(cors({ origin: '*' }));
app.use(express.json());

const JWT_SECRET = 'teleconsult_secret_2024';

// ─── In-Memory Data Store ───────────────────────────────────────────────────

let users = [
  {
    id: 'u-patient-1',
    name: 'Alex Johnson',
    email: 'alex@docconnect.com',
    password: bcrypt.hashSync('patient123', 10),
    role: 'patient',
    avatar: 'AJ',
    phone: '+1-555-0101',
    dob: '1992-08-20',
    bloodGroup: 'O+',
  },
  {
    // id matches doctors[0].id = 'd1' so appointments filter correctly
    id: 'd1',
    name: 'Dr. Sarah Mitchell',
    email: 'sarah@docconnect.com',
    password: bcrypt.hashSync('doctor123', 10),
    role: 'doctor',
    avatar: 'SM',
    specialty: 'General Physician',
    experience: 12,
    rating: 4.9,
    reviewCount: 348,
    fee: 50,
    bio: 'Board-certified physician specializing in preventive care and chronic disease management.',
    languages: ['English', 'Spanish'],
    available: true,
    education: 'MD, Harvard Medical School',
  },
];

let doctors = [
  {
    id: 'd1',
    name: 'Dr. Sarah Mitchell',
    avatar: 'SM',
    specialty: 'General Physician',
    experience: 12,
    rating: 4.9,
    reviewCount: 348,
    fee: 50,
    bio: 'Board-certified physician specializing in preventive care and chronic disease management.',
    languages: ['English', 'Spanish'],
    available: true,
    education: 'MD, Harvard Medical School',
    nextAvailable: 'Today',
  },
  {
    id: 'd2',
    name: 'Dr. James Patel',
    avatar: 'JP',
    specialty: 'Cardiologist',
    experience: 18,
    rating: 4.8,
    reviewCount: 512,
    fee: 80,
    bio: 'Expert cardiologist with focus on heart failure, arrhythmia, and preventive cardiology.',
    languages: ['English', 'Hindi', 'Gujarati'],
    available: true,
    education: 'MD, Johns Hopkins School of Medicine',
    nextAvailable: 'Today',
  },
  {
    id: 'd3',
    name: 'Dr. Emily Chen',
    avatar: 'EC',
    specialty: 'Dermatologist',
    experience: 9,
    rating: 4.7,
    reviewCount: 215,
    fee: 70,
    bio: 'Specializes in medical and cosmetic dermatology, skin cancer screening, and acne treatment.',
    languages: ['English', 'Mandarin'],
    available: false,
    education: 'MD, Stanford University School of Medicine',
    nextAvailable: 'Tomorrow',
  },
  {
    id: 'd4',
    name: 'Dr. Michael Torres',
    avatar: 'MT',
    specialty: 'Psychiatrist',
    experience: 15,
    rating: 4.9,
    reviewCount: 189,
    fee: 90,
    bio: 'Compassionate psychiatrist focused on anxiety, depression, ADHD, and trauma-informed care.',
    languages: ['English', 'Portuguese'],
    available: true,
    education: 'MD, Yale School of Medicine',
    nextAvailable: 'Today',
  },
  {
    id: 'd5',
    name: 'Dr. Priya Sharma',
    avatar: 'PS',
    specialty: 'Pediatrician',
    experience: 11,
    rating: 4.8,
    reviewCount: 423,
    fee: 60,
    bio: 'Dedicated pediatrician providing comprehensive care for infants, children, and adolescents.',
    languages: ['English', 'Hindi'],
    available: true,
    education: 'MD, UCSF School of Medicine',
    nextAvailable: 'Today',
  },
  {
    id: 'd6',
    name: 'Dr. Robert Kim',
    avatar: 'RK',
    specialty: 'Orthopedic Surgeon',
    experience: 20,
    rating: 4.6,
    reviewCount: 167,
    fee: 100,
    bio: 'Orthopedic surgeon specializing in sports medicine, joint replacement, and spine surgery.',
    languages: ['English', 'Korean'],
    available: false,
    education: 'MD, Columbia University College of Physicians',
    nextAvailable: 'In 2 days',
  },
];

let appointments = [];

let notifications = {
  'u-patient-1': [
    { id: 'n1', message: 'Welcome to DocConnect, Alex! Browse doctors and book your first consultation.', time: 'just now', read: false },
  ],
  'd1': [
    { id: 'n2', message: 'Welcome to DocConnect, Dr. Mitchell! Your profile is live and ready for patients.', time: 'just now', read: false },
  ],
};

const chatMessages = {}; // roomId -> messages[]
const activeRooms = {};  // roomId -> { doctor, patient, socketIds }

// ─── Auth Middleware ─────────────────────────────────────────────────────────

function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// ─── Auth Routes ─────────────────────────────────────────────────────────────

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find((u) => u.email === email);
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
  const { password: _, ...safeUser } = user;
  res.json({ token, user: safeUser });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, password, role = 'patient', phone, dob } = req.body;
  if (users.find((u) => u.email === email)) {
    return res.status(400).json({ error: 'Email already registered' });
  }
  const id = uuidv4();
  const newUser = {
    id,
    name,
    email,
    password: bcrypt.hashSync(password, 10),
    role,
    avatar: name.split(' ').map((n) => n[0]).join('').toUpperCase(),
    phone,
    dob,
    bloodGroup: '',
  };
  users.push(newUser);

  // If registering as a doctor, also add them to the bookable doctors list
  // so patients can find and book them, and appointments link correctly
  if (role === 'doctor') {
    doctors.push({
      id,                   // same id as user — this is the key link
      name,
      avatar: newUser.avatar,
      specialty: 'General Physician',
      experience: 0,
      rating: 5.0,
      reviewCount: 0,
      fee: 50,
      bio: `${name} is a qualified doctor on DocConnect.`,
      languages: ['English'],
      available: true,
      education: 'Medical Degree',
      nextAvailable: 'Today',
    });
  }

  notifications[id] = [{ id: uuidv4(), message: 'Welcome to DocConnect! Your account is ready.', time: 'just now', read: false }];
  const token = jwt.sign({ id: newUser.id, role: newUser.role }, JWT_SECRET, { expiresIn: '7d' });
  const { password: _, ...safeUser } = newUser;
  res.json({ token, user: safeUser });
});

app.get('/api/auth/me', auth, (req, res) => {
  const user = users.find((u) => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const { password: _, ...safeUser } = user;
  res.json(safeUser);
});

// ─── Doctor Routes ────────────────────────────────────────────────────────────

app.get('/api/doctors', (req, res) => {
  const { specialty, search, available } = req.query;
  let result = [...doctors];
  if (specialty && specialty !== 'all') result = result.filter((d) => d.specialty.toLowerCase().includes(specialty.toLowerCase()));
  if (search) result = result.filter((d) => d.name.toLowerCase().includes(search.toLowerCase()) || d.specialty.toLowerCase().includes(search.toLowerCase()));
  if (available === 'true') result = result.filter((d) => d.available);
  res.json(result);
});

app.get('/api/doctors/:id', (req, res) => {
  const doctor = doctors.find((d) => d.id === req.params.id);
  if (!doctor) return res.status(404).json({ error: 'Doctor not found' });
  res.json(doctor);
});

app.get('/api/doctors/:id/slots', auth, (req, res) => {
  const slots = [];
  const times = ['9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
    '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM'];
  for (let i = 0; i < 7; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    const dateStr = date.toISOString().split('T')[0];
    const booked = appointments.filter((a) => a.doctorId === req.params.id && a.date === dateStr).map((a) => a.time);
    slots.push({
      date: dateStr,
      label: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
      slots: times.map((t) => ({ time: t, available: !booked.includes(t) })),
    });
  }
  res.json(slots);
});

// ─── Appointment Routes ───────────────────────────────────────────────────────

app.get('/api/appointments', auth, (req, res) => {
  const { role, id } = req.user;
  const result = appointments.filter((a) => role === 'patient' ? a.patientId === id : a.doctorId === id);
  res.json(result.sort((a, b) => new Date(b.date) - new Date(a.date)));
});

app.post('/api/appointments', auth, (req, res) => {
  const { doctorId, date, time, type = 'video', notes } = req.body;
  const doctor = doctors.find((d) => d.id === doctorId);
  const patient = users.find((u) => u.id === req.user.id);
  if (!doctor || !patient) return res.status(404).json({ error: 'Doctor or patient not found' });

  const conflict = appointments.find((a) => a.doctorId === doctorId && a.date === date && a.time === time && a.status !== 'cancelled');
  if (conflict) return res.status(409).json({ error: 'Slot already booked' });

  const apt = {
    id: uuidv4(),
    patientId: patient.id,
    patientName: patient.name,
    doctorId: doctor.id,
    doctorName: doctor.name,
    specialty: doctor.specialty,
    date,
    time,
    type,
    status: 'confirmed',
    roomId: uuidv4(),
    notes,
    fee: doctor.fee,
  };
  appointments.push(apt);

  // Add notifications
  if (!notifications[patient.id]) notifications[patient.id] = [];
  notifications[patient.id].unshift({ id: uuidv4(), message: `Appointment with ${doctor.name} confirmed for ${date} at ${time}`, time: 'just now', read: false });
  if (!notifications[doctorId]) notifications[doctorId] = [];
  notifications[doctorId].unshift({ id: uuidv4(), message: `New appointment booked by ${patient.name} for ${date} at ${time}`, time: 'just now', read: false });

  res.json(apt);
});

app.put('/api/appointments/:id/cancel', auth, (req, res) => {
  const apt = appointments.find((a) => a.id === req.params.id);
  if (!apt) return res.status(404).json({ error: 'Appointment not found' });
  apt.status = 'cancelled';
  res.json(apt);
});

app.post('/api/appointments/:id/prescription', auth, (req, res) => {
  const apt = appointments.find((a) => a.id === req.params.id);
  if (!apt) return res.status(404).json({ error: 'Appointment not found' });
  apt.prescription = req.body;
  apt.status = 'completed';
  if (!notifications[apt.patientId]) notifications[apt.patientId] = [];
  notifications[apt.patientId].unshift({ id: uuidv4(), message: `Prescription from ${apt.doctorName} is ready`, time: 'just now', read: false });
  res.json(apt);
});

// ─── Notifications ────────────────────────────────────────────────────────────

app.get('/api/notifications', auth, (req, res) => {
  res.json(notifications[req.user.id] || []);
});

app.put('/api/notifications/read', auth, (req, res) => {
  if (notifications[req.user.id]) {
    notifications[req.user.id].forEach((n) => (n.read = true));
  }
  res.json({ success: true });
});

// ─── Health ───────────────────────────────────────────────────────────────────

app.get('/api/health', (_, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// ─── Socket.io — Video + Chat ─────────────────────────────────────────────────

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('join-room', ({ roomId, userId, userName, role }) => {
    socket.join(roomId);
    if (!activeRooms[roomId]) activeRooms[roomId] = { participants: [] };
    activeRooms[roomId].participants.push({ socketId: socket.id, userId, userName, role });
    socket.to(roomId).emit('user-joined', { userId, userName, role });
    console.log(`${userName} joined room ${roomId}`);
  });

  // WebRTC signaling
  socket.on('offer', ({ roomId, offer, to }) => {
    socket.to(roomId).emit('offer', { offer, from: socket.id });
  });

  socket.on('answer', ({ roomId, answer, to }) => {
    socket.to(roomId).emit('answer', { answer, from: socket.id });
  });

  socket.on('ice-candidate', ({ roomId, candidate }) => {
    socket.to(roomId).emit('ice-candidate', { candidate, from: socket.id });
  });

  // Chat
  socket.on('chat-message', ({ roomId, message, sender, timestamp }) => {
    if (!chatMessages[roomId]) chatMessages[roomId] = [];
    const msg = { id: uuidv4(), message, sender, timestamp };
    chatMessages[roomId].push(msg);
    io.to(roomId).emit('chat-message', msg);
  });

  socket.on('get-chat-history', ({ roomId }) => {
    socket.emit('chat-history', chatMessages[roomId] || []);
  });

  // Call controls
  socket.on('toggle-audio', ({ roomId, muted }) => {
    socket.to(roomId).emit('peer-audio-toggle', { muted, from: socket.id });
  });

  socket.on('toggle-video', ({ roomId, hidden }) => {
    socket.to(roomId).emit('peer-video-toggle', { hidden, from: socket.id });
  });

  socket.on('end-call', ({ roomId }) => {
    socket.to(roomId).emit('call-ended');
    delete activeRooms[roomId];
  });

  socket.on('disconnect', () => {
    Object.keys(activeRooms).forEach((roomId) => {
      if (activeRooms[roomId]) {
        const idx = activeRooms[roomId].participants.findIndex((p) => p.socketId === socket.id);
        if (idx !== -1) {
          const participant = activeRooms[roomId].participants.splice(idx, 1)[0];
          socket.to(roomId).emit('user-left', { userId: participant.userId });
        }
      }
    });
    console.log('Client disconnected:', socket.id);
  });
});

// ─── Start ────────────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`\n🩺 DocConnect Server running on http://localhost:${PORT}`);
  console.log('─────────────────────────────────────────');
  console.log('👤 Patient  →  http://localhost:3001');
  console.log('   Email:    alex@docconnect.com');
  console.log('   Password: patient123');
  console.log('');
  console.log('👨‍⚕️ Doctor   →  http://localhost:3000');
  console.log('   Email:    sarah@docconnect.com');
  console.log('   Password: doctor123');
  console.log('─────────────────────────────────────────\n');
});
