import React, { useEffect, useState } from "react";
import api from "../services/api";
import { Title, Muted, Grid, Card, StatNumber } from "../styles";
export default function Analytics() {
  const [d, setD] = useState(null);
  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        const response = await api.get("/tasks/stats");
        setD(response.data);
      } catch (err) {
        console.error("Could not load analytics:", err);
      }
    };

    loadAnalytics();
  }, []);
  if (!d) return <div>Loading analytics...</div>;
  return (
    <>
      <Title>Analytics</Title>
      <Muted>Simple overview of task progress.</Muted>

      <Grid style={{ marginTop: 20 }}>
        <Card>
          <Muted>Total</Muted>
          <StatNumber>{d.total}</StatNumber>
        </Card>

        <Card>
          <Muted>Pending</Muted>
          <StatNumber>{d.pending}</StatNumber>
        </Card>

        <Card>
          <Muted>In Progress</Muted>
          <StatNumber>{d.inProgress}</StatNumber>
        </Card>

        <Card>
          <Muted>Completed</Muted>
          <StatNumber>{d.completed}</StatNumber>
        </Card>
      </Grid>
    </>
  );
}
