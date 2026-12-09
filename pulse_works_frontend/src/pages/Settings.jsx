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
  ErrorText,
} from "../styles";
export default function Settings() {
  const [user, setUser] = useState(null);
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    const loadUser = async () => {
      try {
        const response = await api.get("/auth/me");
        setUser(response.data.user);
        setName(response.data.user.name);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load profile");
      }
    };

    loadUser();
  }, []);
  async function save(e) {
    e.preventDefault();
    setError("");
    try {
      await api.patch("/users/me", { name });
      setMsg("Profile updated successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not update profile");
    }
  }
  return (
    <>
      <Title>Settings</Title>
      <Muted>Manage your basic profile details.</Muted>
      <Card style={{ marginTop: 20 }}>
        {user && (
          <Form onSubmit={save}>
            <Field>
              Name
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </Field>
            <Field>
              Email
              <Input value={user.email} disabled />
            </Field>
            <Button>Save Changes</Button>
            {msg && <div>{msg}</div>}
          </Form>
        )}
        {error && <ErrorText>{error}</ErrorText>}
      </Card>
    </>
  );
}
