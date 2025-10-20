# 🌐 IPC Network Management System

Sistem manajemen jaringan berbasis web untuk monitoring dan automasi infrastruktur IT.

## ✨ Features

- **Device Management**: Monitor dan kelola network devices
- **Employee Management**: Manajemen karyawan dan asset assignment
- **SNMP Monitoring**: Real-time monitoring via SNMP
- **Automation**: VLAN, Routing, Backup automation
- **Alerts**: Real-time alert system
- **Dashboard**: Comprehensive analytics dashboard

## 🛠️ Tech Stack

**Frontend:**
- React 19 + Vite
- React Router DOM
- Axios
- Recharts
- TailwindCSS

**Backend:**
- Node.js + Express
- PostgreSQL
- JWT Authentication
- SNMP Monitoring
- Node-SSH

## 🚀 Deployment (Gratis!)

### Quick Start (5 menit)

Lihat: **[DEPLOYMENT_QUICKSTART.md](DEPLOYMENT_QUICKSTART.md)**

### Full Guide

Lihat: **[DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)**

### Platform Hosting

- **Backend + Database**: Render.com (Free)
- **Frontend**: Vercel (Free)
- **Total Cost**: **$0/bulan**

## 💻 Local Development

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm atau yarn

### Setup

**1. Clone repository**
```bash
git clone https://github.com/YOUR_USERNAME/ipc-network-management.git
cd ipc-network-management
```

**2. Setup Database**
```bash
# Create database
createdb ipc_network_management

# Run schema
psql ipc_network_management < docs/database/schema.sql
```

**3. Setup Backend**
```bash
cd backend
npm install

# Copy .env.example to .env and configure
cp .env.example .env

# Edit .env with your database credentials
# Start server
npm run dev
```

**4. Setup Frontend**
```bash
cd frontend
npm install

# Start dev server
npm run dev
```

**5. Access Application**
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000
- Default Login:
  - Username: `admin`
  - Password: `admin123`

## 📁 Project Structure

```
ipc-network-management/
├── backend/                    # Backend API
│   ├── src/
│   │   ├── modules/           # Feature modules
│   │   │   ├── auth/
│   │   │   ├── device/
│   │   │   ├── employee/
│   │   │   ├── monitoring/
│   │   │   └── automation/
│   │   ├── shared/            # Shared utilities
│   │   └── server.js          # Entry point
│   ├── package.json
│   └── setup-database.js      # DB setup script
│
├── frontend/                   # Frontend React App
│   ├── src/
│   │   ├── components/        # Reusable components
│   │   ├── pages/             # Page components
│   │   ├── services/          # API services
│   │   └── config/            # Configuration
│   ├── package.json
│   └── vercel.json            # Vercel config
│
├── docs/
│   └── database/
│       └── schema.sql         # Database schema
│
├── render.yaml                 # Render deployment config
├── DEPLOYMENT_GUIDE.md         # Full deployment guide
├── DEPLOYMENT_QUICKSTART.md    # Quick start guide
└── README.md                   # This file
```

## 🔐 Security

- JWT-based authentication
- Bcrypt password hashing
- Rate limiting
- CORS protection
- Helmet.js security headers
- SQL injection prevention
- Input validation

## 📊 Monitoring

- SNMP polling (configurable interval)
- Real-time device status
- Alert notifications
- Performance metrics
- Automated backups

## 🔄 CI/CD

- Auto-deploy on push to `master` branch
- Render auto-deploys backend
- Vercel auto-deploys frontend

## 📝 API Documentation

API berjalan di `/api` dengan endpoints:

- `/api/auth/*` - Authentication
- `/api/devices/*` - Device management
- `/api/employees/*` - Employee management
- `/api/snmp/*` - SNMP monitoring
- `/api/alerts/*` - Alert management
- `/api/automation/*` - Network automation

Untuk detail lengkap, lihat: `backend/src/modules/`

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

Jika ada masalah:
1. Check [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)
2. Review logs di Render/Vercel Dashboard
3. Open an issue on GitHub

## 👤 Author

Your Name
- GitHub: [@YOUR_USERNAME](https://github.com/YOUR_USERNAME)

---

**Built with ❤️ using React + Node.js + PostgreSQL**
