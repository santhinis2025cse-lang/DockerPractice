import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import {
  HeaderRow,
  Title,
  Muted,
  Grid,
  Card,
  StatNumber,
  Button,
  TaskGrid,
  Empty,
  Badge,
} from "../styles";
export default function Dashboard() {
  const [data, setData] = useState(null);
  const nav = useNavigate();
  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const response = await api.get("/tasks/stats");
        setData(response.data);
      } catch (err) {
        console.error("Could not load dashboard:", err);
      }
    };

    loadDashboard();
  }, []);
  if (!data) return <div>Loading dashboard...</div>;
  return (
    <>
      <HeaderRow>
        <div>
          <Title>Dashboard</Title>
          <Muted>Simple task management for your workspace.</Muted>
        </div>
        {data.role === "admin" && (
          <Button onClick={() => nav("/tasks/create")}>+ Create Task</Button>
        )}
      </HeaderRow>
      <Grid>
        <Card>
          <Muted>Total Tasks</Muted>
          <StatNumber>{data.total}</StatNumber>
        </Card>

        <Card>
          <Muted>Pending</Muted>
          <StatNumber>{data.pending}</StatNumber>
        </Card>

        <Card>
          <Muted>In Progress</Muted>
          <StatNumber>{data.inProgress}</StatNumber>
        </Card>

        <Card>
          <Muted>Completed</Muted>
          <StatNumber>{data.completed}</StatNumber>
        </Card>
      </Grid>
      <Card>
        <h3>Quick overview</h3>
        <p>
          Use Tasks to manage work. Admins create and assign tasks; users update
          only their task status.
        </p>
      </Card>
    </>
  );
}
