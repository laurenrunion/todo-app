import logging
from datetime import date, timedelta

from flask import Flask, jsonify, request
from flask_cors import CORS

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

# In-memory store. Not persistent; resets on restart.
todos = []
next_id = 1


def find_todo(todo_id):
    return next((t for t in todos if t["id"] == todo_id), None)


@app.get("/todos")
def list_todos():
    return jsonify(todos)


@app.get("/todos/<int:todo_id>")
def get_todo(todo_id):
    todo = find_todo(todo_id)
    if todo is None:
        return jsonify({"error": "Todo not found"}), 404
    return jsonify(todo)


@app.post("/todos")
def create_todo():
    global next_id
    data = request.get_json(silent=True) or {}
    logger.info("Create todo request data: %s", data)

    title = (data.get("title") or "").strip()
    if not title:
        return jsonify({"error": "title is required"}), 400

    due_date = (data.get("due_date") or "").strip()
    if not due_date:
        due_date = (date.today() + timedelta(days=7)).strftime("%m-%d")
        logger.info("No due_date provided; applied default due_date=%s", due_date)

    priority = (data.get("priority") or "medium").strip() or "medium"

    todo = {
        "id": next_id,
        "title": title,
        "completed": bool(data.get("completed", False)),
        "due_date": due_date,
        "priority": priority,
    }
    todos.append(todo)
    next_id += 1
    logger.info(
        "Created todo id=%s due_date=%s priority=%s",
        todo["id"],
        todo["due_date"],
        todo["priority"],
    )

    return jsonify(todo), 201


@app.put("/todos/<int:todo_id>")
def update_todo(todo_id):
    todo = find_todo(todo_id)
    if todo is None:
        return jsonify({"error": "Todo not found"}), 404

    data = request.get_json(silent=True) or {}
    logger.info("Update todo id=%s request data: %s", todo_id, data)

    if "title" in data:
        title = (data.get("title") or "").strip()
        if not title:
            return jsonify({"error": "title cannot be empty"}), 400
        todo["title"] = title
    if "completed" in data:
        todo["completed"] = bool(data["completed"])
    if "due_date" in data:
        due_date = (data.get("due_date") or "").strip()
        if not due_date:
            due_date = (date.today() + timedelta(days=7)).strftime("%m-%d")
            logger.info("Empty due_date on update; applied default due_date=%s", due_date)
        todo["due_date"] = due_date
    if "priority" in data:
        todo["priority"] = (data.get("priority") or "medium").strip() or "medium"

    logger.info(
        "Updated todo id=%s priority=%s", todo["id"], todo.get("priority")
    )

    return jsonify(todo)


@app.delete("/todos/<int:todo_id>")
def delete_todo(todo_id):
    todo = find_todo(todo_id)
    if todo is None:
        return jsonify({"error": "Todo not found"}), 404
    todos.remove(todo)
    return "", 204


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
