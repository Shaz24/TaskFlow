from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional
import uuid

app = FastAPI(title="Student Task Manager API")

# Setup CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

import json
import os

# Persistence setup
TASKS_FILE = "tasks.json"

def load_tasks():
    if os.path.exists(TASKS_FILE):
        try:
            with open(TASKS_FILE, "r") as f:
                return json.load(f)
        except:
            return []
    return []

def save_tasks(tasks_list):
    with open(TASKS_FILE, "w") as f:
        json.dump(tasks_list, f, indent=4)

# In-memory storage synced with file
tasks = load_tasks()

class Task(BaseModel):
    id: str
    name: str
    deadline: str
    status: str  # "Pending", "Completed", "Overdue"

class TaskCreate(BaseModel):
    name: str
    deadline: str

def update_task_statuses():
    """Update status of untracked tasks to 'Overdue' if past deadline."""
    now = datetime.now()
    changed = False
    for task in tasks:
        if task["status"] != "Completed":
            deadline_dt = datetime.fromisoformat(task["deadline"])
            if deadline_dt < now and task["status"] != "Overdue":
                task["status"] = "Overdue"
                changed = True
    if changed:
        save_tasks(tasks)

@app.get("/tasks", response_model=List[Task])
async def get_tasks():
    update_task_statuses()
    return tasks

@app.post("/tasks", response_model=Task)
async def create_task(task_in: TaskCreate):
    new_task = {
        "id": str(uuid.uuid4()),
        "name": task_in.name,
        "deadline": task_in.deadline,
        "status": "Pending"
    }
    # Immediate check for overdue on creation
    deadline_dt = datetime.fromisoformat(task_in.deadline)
    if deadline_dt < datetime.now():
        new_task["status"] = "Overdue"
        
    tasks.append(new_task)
    save_tasks(tasks)
    return new_task

@app.put("/tasks/{task_id}", response_model=Task)
async def mark_complete(task_id: str):
    for task in tasks:
        if task["id"] == task_id:
            task["status"] = "Completed"
            save_tasks(tasks)
            return task
    raise HTTPException(status_code=404, detail="Task not found")

@app.delete("/tasks/{task_id}")
async def delete_task(task_id: str):
    global tasks
    tasks = [t for t in tasks if t["id"] != task_id]
    save_tasks(tasks)
    return {"message": "Task deleted"}

# Serve static files
app.mount("/", StaticFiles(directory="static", html=True), name="static")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
