import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import {
  Title,
  Muted,
  Card,
  Form,
  Field,
  Input,
  Textarea,
  Select,
  Button,
  ErrorText,
} from "../styles";
export default function CreateTask() {
  const nav = useNavigate();
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "medium",
    assignedTo: "",
  });
  const [error, setError] = useState("");
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const response = await api.get("/users");
        setUsers(response.data.users);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load users");
      }
    };

    loadUsers();
  }, []);
  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }
  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      await api.post("/tasks", form);
      nav("/tasks");
    } catch (err) {
      setError(err.response?.data?.message || "Could not create task");
    }
  }
  return (
    <>
      <Title>Create Task</Title>
      <Muted>Assign a task to a user.</Muted>
      <Card style={{ marginTop: 20 }}>
        <Form onSubmit={submit}>
          <Field>
            Title
            <Input
              name="title"
              value={form.title}
              onChange={change}
              minLength="3"
              required
            />
          </Field>
          <Field>
            Description
            <Textarea
              name="description"
              value={form.description}
              onChange={change}
              required
            />
          </Field>
          <Field>
            Priority
            <Select name="priority" value={form.priority} onChange={change}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </Select>
          </Field>
          <Field>
            Assign to
            <Select
              name="assignedTo"
              value={form.assignedTo}
              onChange={change}
              required
            >
              <option value="">Select user</option>
              {users
                .filter((u) => !u.blocked)
                .map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name} ({u.email})
                  </option>
                ))}
            </Select>
          </Field>
          {error && <ErrorText>{error}</ErrorText>}
          <Button>Create & Assign Task</Button>
        </Form>
      </Card>
    </>
  );
}
