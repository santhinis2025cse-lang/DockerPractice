import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import {
  HeaderRow,
  Title,
  Muted,
  Button,
  TaskGrid,
  Card,
  Badge,
  Row,
  Select,
  SecondaryButton,
  Empty,
  ErrorText,
} from "../styles";
export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [role, setRole] = useState("");
  const [error, setError] = useState("");
  const nav = useNavigate();
  async function load() {
    try {
      const [tasksResponse, userResponse] = await Promise.all([
        api.get("/tasks"),
        api.get("/auth/me"),
      ]);
      setTasks(tasksResponse.data.tasks);
      setRole(userResponse.data.user.role);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not load tasks");
    }
  }
  useEffect(() => {
    load();
  }, []);
  async function status(id, status) {
    try {
      await api.patch(`/tasks/${id}/status`, { status });
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update task status");
    }
  }
  async function remove(id) {
    if (confirm("Delete this task?")) {
      try {
        await api.delete(`/tasks/${id}`);
        await load();
      } catch (err) {
        setError(err.response?.data?.message || "Could not delete task");
      }
    }
  }
  return (
    <>
      <HeaderRow>
        <div>
          <Title>{role === "admin" ? "All Tasks" : "My Tasks"}</Title>
          <Muted>
            {role === "admin"
              ? "Create, assign and manage work."
              : "Update the status of your assigned work."}
          </Muted>
        </div>
        {role === "admin" && (
          <Button onClick={() => nav("/tasks/create")}>+ Create Task</Button>
        )}
      </HeaderRow>
      {error && <ErrorText>{error}</ErrorText>}
      {tasks.length === 0 ? (
        <Empty>No tasks found.</Empty>
      ) : (
        <TaskGrid>
          {tasks.map((t) => (
            <Card key={t._id}>
              <Row>
                <Badge $type={t.priority}>{t.priority.toUpperCase()}</Badge>
                <Badge>{t.status.replace("_", " ").toUpperCase()}</Badge>
              </Row>
              <h3>{t.title}</h3>
              <p>{t.description}</p>
              <Muted>Assigned to: {t.assignedTo?.name || "—"}</Muted>
              {role === "admin" ? (
                <Row style={{ marginTop: 14 }}>
                  <SecondaryButton onClick={() => remove(t._id)}>
                    Delete
                  </SecondaryButton>
                </Row>
              ) : (
                <Row style={{ marginTop: 14 }}>
                  <Select
                    value={t.status}
                    onChange={(e) => status(t._id, e.target.value)}
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </Select>
                </Row>
              )}
            </Card>
          ))}
        </TaskGrid>
      )}
    </>
  );
}
