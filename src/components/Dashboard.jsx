import React, { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";
import "../styles/dashboard.css";

const API_URL = import.meta.env.VITE_API_URL;

export default function Dashboard() {
  const currentYear = new Date().getFullYear();

  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [stats, setStats] = useState({});
  const [salesData, setSalesData] = useState([]);
  const [userGrowth, setUserGrowth] = useState([]);
  const [gyms, setGyms] = useState([]);
  const [selectedGym, setSelectedGym] = useState("");

  const formatNumber = (num) => new Intl.NumberFormat("en-IN").format(num || 0);

  // Fetch gyms for dropdown
  useEffect(() => {
    fetch(`${API_URL}/v1/dashboard/gyms`)
      .then((res) => res.json())
      .then((data) => {
        setGyms(data.data);
      });
  }, []);

  // Fetch dashboard data
  useEffect(() => {
    let url = `${API_URL}/v1/dashboard`;

    if (selectedGym) {
      url += `?gymId=${selectedGym}`;
    }

    if (selectedYear) {
      url += `${selectedGym ? "&" : "?"}year=${selectedYear}`;
    }

    fetch(url)
      .then((res) => res.json())
      .then((response) => {
        const data = response.data;

        setStats(data.stats);
        setSalesData(data.sales);
        setUserGrowth(data.userGrowth);
      });
  }, [selectedGym, selectedYear]);

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Analytics Dashboard</h1>

        {/* Gym Dropdown */}
        <select
          className="gym-dropdown"
          value={selectedGym}
          onChange={(e) => setSelectedGym(e.target.value)}
        >
          <option value="">All Gyms</option>
          {gyms.map((gym) => (
            <option key={gym.id} value={gym.id}>
              {gym.name}
            </option>
          ))}
        </select>
        <select
          className="year-dropdown"
          value={selectedYear}
          onChange={(e) => setSelectedYear(e.target.value)}
        >
          <option value="2026">2026</option>
          <option value="2025">2025</option>
          <option value="2024">2024</option>
        </select>
      </div>

      {/* KPI Cards */}
      <div className="card-grid">
        <div className="card users">
          <h3>Total Gyms</h3>
          <p className="card-number">{formatNumber(stats.gyms)}</p>
        </div>

        <div className="card orders">
          <h3>Total Members</h3>
          <p className="card-number">{formatNumber(stats.members)}</p>
        </div>

        <div className="card active">
          <h3>Active Members</h3>
          <p className="card-number">{formatNumber(stats.activeMembers)}</p>
        </div>

        <div className="card plans">
          <h3>Active Plans</h3>
          <p className="card-number">{formatNumber(stats.activePlans)}</p>
        </div>

        <div className="card revenue">
          <h3>Total Revenue</h3>
          <p className="card-number">₹{formatNumber(stats.revenue)}</p>
        </div>

        <div className="card renewal">
          <h3>Renewal %</h3>
          <p className="card-number">{stats.renewalPercent || 0}%</p>
        </div>
      </div>

      {/* Charts */}
      <div className="chart-grid">
        <div className="chart-box">
          <h2>Monthly Revenue</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={salesData}
              margin={{ top: 10, right: 20, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis
                width={80}
                tickFormatter={(value) =>
                  new Intl.NumberFormat("en-IN", {
                    notation: "compact",
                  }).format(value)
                }
              />
              <Tooltip formatter={(value) => `₹${formatNumber(value)}`} />
              <Bar dataKey="amount" fill="#42a5f5" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-box">
          <h2>Member Growth</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={userGrowth}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="users"
                stroke="#66bb6a"
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
