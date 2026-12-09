import React, { useEffect, useState } from "react";
import api from "../services/api";
import {
  Title,
  Muted,
  Card,
  Form,
  Field,
  Input,
  Button,
  Table,
  TableRow,
  DangerButton,
  SecondaryButton,
  ErrorText,
} from "../styles";
export default function Users() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  async function load() {
    try {
      const response = await api.get("/users");
      setUsers(response.data.users);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load users");
    }
  }
  useEffect(() => {
    load();
  }, []);
  async function add(e) {
    e.preventDefault();
    setError("");
    try {
      await api.post("/users", form);
      setForm({ name: "", email: "", password: "" });
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not create user");
    }
  }
  async function block(id, blocked) {
    setError("");
    try {
      await api.patch(`/users/${id}/block`, { blocked });
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update user");
    }
  }
  async function del(id) {
    if (confirm("Delete this user?")) {
      setError("");
      try {
        await api.delete(`/users/${id}`);
        await load();
      } catch (err) {
        setError(err.response?.data?.message || "Could not delete user");
      }
    }
  }
  return (
    <>
      <Title>Users</Title>
      <Muted>Create and manage workspace users.</Muted>
      <Card style={{ margin: "20px 0" }}>
        <h3>Add User</h3>
        <Form onSubmit={add}>
          <Field>
            Name
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </Field>
          <Field>
            Email
            <Input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </Field>
          <Field>
            Temporary Password
            <Input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </Field>
          {error && <ErrorText>{error}</ErrorText>}
          <Button>Add User</Button>
        </Form>
      </Card>
      <Table>
        <TableRow style={{ fontWeight: 800 }}>
          <div>Name</div>
          <div>Email</div>
          <div>Role</div>
          <div>Status</div>
          <div>Actions</div>
        </TableRow>
        {users.map((u) => (
          <TableRow key={u._id}>
            <div>{u.name}</div>
            <div>{u.email}</div>
            <div>{u.role}</div>
            <div>{u.blocked ? "Blocked" : "Active"}</div>
            <div>
              {u.role !== "admin" && (
                <>
                  <SecondaryButton onClick={() => block(u._id, !u.blocked)}>
                    {u.blocked ? "Unblock" : "Block"}
                  </SecondaryButton>{" "}
                  <DangerButton onClick={() => del(u._id)}>Delete</DangerButton>
                </>
              )}
            </div>
          </TableRow>
        ))}
      </Table>
    </>
  );
}
