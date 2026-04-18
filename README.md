# TaskFlow: Student Task & Deadline Manager

TaskFlow is a modern, full-stack application designed to help students manage their academic tasks and deadlines efficiently. Built with a FastAPI backend and a premium vanilla JS/CSS frontend, it features automated overdue detection, real-time search, and a beautiful dashboard interface.

## 🚀 Features

- **Automated Overdue Detection**: Tasks are automatically flagged if the deadline passes.
- **Real-time Search**: Quickly find tasks using the integrated search bar.
- **Premium UI**: Modern typography, glassmorphism elements, and smooth animations.
- **Persistence**: Tasks are saved to a local JSON database.
- **Filtering**: View tasks by status (All, Pending, Overdue, Completed).
- **Notifications**: Instant feedback for all task actions.

## 🛠️ Tech Stack

- **Backend**: Python 3.9+, FastAPI
- **Frontend**: HTML5, Vanilla CSS3 (Outfit Font), Vanilla JavaScript
- **API**: RESTful architecture

## 🏗️ Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Shaz24/TaskFlow.git
   cd TaskFlow
   ```

2. **Install dependencies**:
   ```bash
   pip install fastapi uvicorn
   ```

3. **Run the application**:
   ```bash
   python3 main.py
   ```

4. **Access the Dashboard**:
   Open [http://localhost:8000](http://localhost:8000) in your browser.

## 📁 Project Structure

- `main.py`: The FastAPI application server.
- `static/`: Contains the frontend assets (HTML, CSS, JS).
- `tasks.json`: Local persistence storage (automatically created).
- `.gitignore`: Standard git exclusion rules.

---
Created with ❤️ for students.
