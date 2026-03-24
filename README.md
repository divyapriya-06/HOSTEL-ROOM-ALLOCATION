# Hostel Room Allocation System 🏠🚀

A comprehensive Hostel Management System with real-time updates, room change requests, and a professional Admin/Warden/Student dashboard. 

## 🛠️ Tech Stack
- **Frontend**: Expo (React Native) with 3D Premium UI.
- **Backend**: Node.js & Express.
- **Database**: MongoDB.
- **Real-time**: Socket.io.

---

## 🔐 Admin Login (Access Dashboard)
To access the Super-Admin panel and manage all hostels, users, and requests, use the following credentials:

- **Email**: `admin@gmail.com`
- **Password**: `admin123`

---

## 🚀 Getting Started

### 1. Setup Backend
```bash
cd HostelServer
npm install
node index.js
```

### 2. Setup Frontend
Ensure your laptop and phone are on the same WiFi.
```bash
cd HostelApp
npm install
npx expo start
```

---

## ✨ Key Features
- **Admin Dashboard**: Real-time metrics overview, user management (Approve/Reject/Hold/Delete), and bulk upload management.
- **Bulk Upload**: Import Student and Warden data easily via CSV, JSON, PNG, or PDF.
- **Room Allocation**: Intelligent automated room and floor assignment upon student registration.
- **Real-time Notifications**: Instant alerts for new registrations and room requests across all roles.
- **Request Workflows**: Dedicated status tracking for room change and vacate requests.
- **3D Sidebar Designs**: Spacious, modern drawer navigation with distinct branding for Admin, Warden, and Students.
- **Automated Vacate**: Physical data deletion when a student vacates their room for data privacy and security.

---

## 📂 Project Structure
- `HostelApp/` - React Native mobile and web frontend.
- `HostelServer/` - Express API and MongoDB handling.
