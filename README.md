# Task Dependency Management System

A full-stack web application for managing tasks with dependencies, featuring automatic circular dependency detection, status updates, and interactive graph visualization.

## 🎯 Features

### Core Functionality
- ✅ **Task Management**: Create, update, delete tasks with title, description, and status
- ✅ **Multiple Dependencies**: Tasks can depend on multiple other tasks
- ✅ **Circular Dependency Detection**: DFS-based algorithm prevents circular dependencies
- ✅ **Auto Status Updates**: Task status automatically updates based on dependency completion
- ✅ **Interactive Graph Visualization**: Custom Canvas-based dependency graph (no external libraries)
- ✅ **Real-time Updates**: Instant UI updates with proper error handling

### Status Rules
- **Pending**: Default status when dependencies exist but aren't all completed
- **In Progress**: All dependencies are completed (ready to work on)
- **Completed**: Task is finished
- **Blocked**: One or more dependencies are blocked

## 🛠️ Tech Stack

### Backend
- **Django 4.x** - Web framework
- **Django REST Framework** - RESTful API
- **MySQL 8.0+** - Database
- **Python 3.10+** - Programming language

### Frontend
- **React 18+** - UI framework with functional components and hooks
- **Tailwind CSS** - Styling (no UI component libraries)
- **HTML5 Canvas** - Graph visualization (no D3.js, Cytoscape, etc.)
- **Custom State Management** - No Redux/Zustand

## 📁 Project Structure

```
task-dependency-system/
├── backend/                    # Django Backend
│   ├── manage.py
│   ├── requirements.txt
│   ├── task_system/           # Django project settings
│   └── tasks/                 # Tasks app
│       ├── models.py          # Task & TaskDependency models
│       ├── serializers.py     # DRF serializers
│       ├── views.py           # API viewsets
│       ├── services.py        # Business logic (DFS, status updates)
│       └── urls.py            # API routes
│
├── frontend/                  # React Frontend
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── src/
│       ├── api/               # API service layer
│       ├── components/        # React components
│       ├── graph/             # Graph visualization
│       ├── hooks/             # Custom React hooks
│       ├── utils/             # Constants and helpers
│       ├── App.jsx            # Main app component
│       └── main.jsx           # Entry point
│
├── README.md                  # This file
└── DECISIONS.md              # Circular dependency algorithm explanation
```

## 🚀 Setup Instructions

### Prerequisites
- Python 3.10+
- Node.js 18+
- MySQL 8.0+

### Backend Setup

1. **Create MySQL Database**
   ```bash
   mysql -u root -p
   CREATE DATABASE task_dependency_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   EXIT;
   ```

2. **Set up Python Environment**
   ```bash
   cd backend
   python3 -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

3. **Configure Database Credentials**
   
   Copy `.env.example` to `.env` and add your MySQL credentials:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your MySQL credentials:
   ```
   DB_NAME=task_dependency_db
   DB_USER=root
   DB_PASSWORD=your_mysql_root_password
   DB_HOST=localhost
   DB_PORT=3306
   ```
   
   **⚠️ Important**: `.env` is in `.gitignore` and won't be committed to version control.

4. **Run Migrations**

4. **Run Migrations**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

5. **Create Superuser** (Optional, for admin panel)
   ```bash
   python manage.py createsuperuser
   ```

6. **Start Backend Server**
   ```bash
   python manage.py runserver
   ```
   
   Backend will be available at: `http://localhost:8000`
   API endpoints: `http://localhost:8000/api/`
   Admin panel: `http://localhost:8000/admin/`

### Frontend Setup

1. **Install Dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm run dev
   ```
   
   Frontend will be available at: `http://localhost:5173`

## 📡 API Endpoints

### Tasks
- `GET /api/tasks/` - List all tasks
- `POST /api/tasks/` - Create a new task
- `GET /api/tasks/{id}/` - Get task details
- `PATCH /api/tasks/{id}/` - Update task
- `DELETE /api/tasks/{id}/` - Delete task

### Dependencies
- `POST /api/tasks/{id}/dependencies/` - Add dependency
- `GET /api/tasks/{id}/dependencies/` - Get task dependencies
- `DELETE /api/tasks/{id}/dependencies/{dep_id}/` - Remove dependency
- `GET /api/tasks/{id}/dependents/` - Get tasks that depend on this task

## 🎮 Usage

### Creating Tasks
1. Click "Add New Task" button
2. Enter title and optional description
3. Click "Create Task"

### Adding Dependencies
1. Expand a task card by clicking "Manage Dependencies"
2. Select a task from the dropdown
3. Click "Add" button
4. System will check for circular dependencies automatically

### Updating Task Status
1. Use the status dropdown in each task card
2. Status will auto-update when dependencies complete
3. Manual status changes are allowed

### Viewing Dependency Graph
- Graph automatically displays all tasks and their relationships
- Click on a node to highlight its dependencies
- Use zoom controls to adjust view
- Color coding: Pending (gray), In Progress (blue), Completed (green), Blocked (red)

### Deleting Tasks
1. Click "Delete" button on a task card
2. If other tasks depend on it, deletion will be prevented
3. System shows which tasks would be affected

## 🧪 Testing the Circular Dependency Detection

To test the circular dependency algorithm:

1. Create Task 1
2. Create Task 2
3. Create Task 3
4. Add dependency: Task 2 depends on Task 1
5. Add dependency: Task 3 depends on Task 2
6. Try to add dependency: Task 1 depends on Task 3
7. ❌ System will detect the cycle: [1 → 3 → 2 → 1] and prevent it

## 🐛 Troubleshooting

### Backend Issues
- **Database connection error**: Check MySQL is running and credentials are correct
- **Migration errors**: Delete `tasks/migrations` folder (keep `__init__.py`) and run migrations again
- **CORS errors**: Ensure `CORS_ALLOWED_ORIGINS` in `settings.py` includes your frontend URL

### Frontend Issues
- **API connection error**: Verify backend is running on port 8000
- **Build errors**: Delete `node_modules` and run `npm install` again
- **Graph not displaying**: Check browser console for Canvas errors

## 📝 Edge Cases Handled

✅ Self-dependency prevention  
✅ Circular dependency detection with DFS  
✅ Delete task with dependencies (shows affected tasks)  
✅ Empty state messages  
✅ Loading states for all API calls  
✅ Error messages for failed operations  
✅ Performance with 20-30 tasks  
✅ Concurrent updates (basic handling)  

## 🔐 Security Notes

- This is a development setup. For production:
  - Change `SECRET_KEY` in `settings.py`
  - Set `DEBUG = False`
  - Configure proper database credentials
  - Set up HTTPS
  - Add authentication/authorization
  - Implement rate limiting

## 📄 License

This project is for educational/assignment purposes.

## 👨‍💻 Development

For development:
- Backend runs on `http://localhost:8000`
- Frontend runs on `http://localhost:5173`
- API proxy configured in Vite

To build for production:
```bash
cd frontend
npm run build
```

## 🤝 Contributing

This is an assignment project. For improvements:
1. Follow the existing code structure
2. Add comments for complex logic
3. Test edge cases
4. Update documentation
