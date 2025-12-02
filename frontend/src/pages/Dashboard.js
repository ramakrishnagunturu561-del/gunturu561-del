import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Heart, Activity, Thermometer, TrendingUp, AlertTriangle, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = () => {
  const [vitals, setVitals] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const fetchLatestVitals = async () => {
    try {
      const response = await axios.get(`${API}/vitals/latest`);
      if (response.data) {
        setVitals(response.data);
      }
    } catch (error) {
      console.error('Error fetching vitals:', error);
    }
  };

  const fetchLatestAnalysis = async () => {
    try {
      const response = await axios.get(`${API}/analysis/latest`);
      if (response.data) {
        setAnalysis(response.data);
      }
    } catch (error) {
      console.error('Error fetching analysis:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/stats`);
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const generateMockReading = async () => {
    setLoading(true);
    try {
      await axios.post(`${API}/vitals/mock`);
      toast.success('New vital reading generated');
      await fetchLatestVitals();
      await fetchStats();
    } catch (error) {
      toast.error('Failed to generate reading');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const analyzeHealth = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${API}/analyze`);
      setAnalysis(response.data);
      toast.success('Health analysis complete');
    } catch (error) {
      if (error.response?.status === 404) {
        toast.error('No vital readings found. Generate some data first!');
      } else {
        toast.error('Failed to analyze health');
      }
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLatestVitals();
    fetchLatestAnalysis();
    fetchStats();
  }, []);

  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(() => {
        fetchLatestVitals();
        fetchStats();
      }, 10000);
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  const getVitalStatus = (type, value) => {
    switch (type) {
      case 'heart_rate':
        if (value < 60) return { color: 'text-yellow-500', bg: 'bg-yellow-500/10' };
        if (value > 100) return { color: 'text-red-500', bg: 'bg-red-500/10' };
        return { color: 'text-green-500', bg: 'bg-green-500/10' };
      case 'spo2':
        if (value < 95) return { color: 'text-red-500', bg: 'bg-red-500/10' };
        return { color: 'text-green-500', bg: 'bg-green-500/10' };
      case 'temperature':
        if (value < 36.0 || value > 37.5) return { color: 'text-yellow-500', bg: 'bg-yellow-500/10' };
        return { color: 'text-green-500', bg: 'bg-green-500/10' };
      default:
        return { color: 'text-blue-500', bg: 'bg-blue-500/10' };
    }
  };

  const getRiskLevelColor = (level) => {
    switch (level?.toLowerCase()) {
      case 'low':
        return 'text-green-500 bg-green-500/10';
      case 'moderate':
        return 'text-yellow-500 bg-yellow-500/10';
      case 'high':
        return 'text-orange-500 bg-orange-500/10';
      case 'critical':
        return 'text-red-500 bg-red-500/10';
      default:
        return 'text-gray-500 bg-gray-500/10';
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 fade-in" data-testid="dashboard-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold font-heading tracking-tight" data-testid="dashboard-title">
            Health Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">Real-time health monitoring and insights</p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={generateMockReading}
            disabled={loading}
            variant="outline"
            data-testid="generate-reading-btn"
          >
            <Activity className="h-4 w-4 mr-2" />
            Generate Reading
          </Button>
          <Button
            onClick={analyzeHealth}
            disabled={loading}
            data-testid="analyze-health-btn"
          >
            <Sparkles className="h-4 w-4 mr-2" />
            AI Analysis
          </Button>
        </div>
      </div>

      {/* Vital Signs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="vital-card" data-testid="heart-rate-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Heart Rate</CardTitle>
              <div className={`p-2 rounded-lg ${vitals ? getVitalStatus('heart_rate', vitals.heart_rate).bg : 'bg-muted'}`}>
                <Heart className={`h-4 w-4 ${vitals ? getVitalStatus('heart_rate', vitals.heart_rate).color : 'text-muted-foreground'}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-heading" data-testid="heart-rate-value">
                {vitals ? vitals.heart_rate : '--'}
              </div>
              <p className="text-xs text-muted-foreground mt-1">bpm</p>
              <p className="text-xs text-muted-foreground mt-2">Normal: 60-100 bpm</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="vital-card" data-testid="spo2-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Blood Oxygen</CardTitle>
              <div className={`p-2 rounded-lg ${vitals ? getVitalStatus('spo2', vitals.spo2).bg : 'bg-muted'}`}>
                <Activity className={`h-4 w-4 ${vitals ? getVitalStatus('spo2', vitals.spo2).color : 'text-muted-foreground'}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-heading" data-testid="spo2-value">
                {vitals ? vitals.spo2 : '--'}
              </div>
              <p className="text-xs text-muted-foreground mt-1">% SpO₂</p>
              <p className="text-xs text-muted-foreground mt-2">Normal: 95-100%</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="vital-card" data-testid="temperature-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Temperature</CardTitle>
              <div className={`p-2 rounded-lg ${vitals ? getVitalStatus('temperature', vitals.temperature).bg : 'bg-muted'}`}>
                <Thermometer className={`h-4 w-4 ${vitals ? getVitalStatus('temperature', vitals.temperature).color : 'text-muted-foreground'}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-heading" data-testid="temperature-value">
                {vitals ? vitals.temperature : '--'}
              </div>
              <p className="text-xs text-muted-foreground mt-1">°C</p>
              <p className="text-xs text-muted-foreground mt-2">Normal: 36.1-37.2°C</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="vital-card" data-testid="activity-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Activity Level</CardTitle>
              <div className="p-2 rounded-lg bg-blue-500/10">
                <TrendingUp className="h-4 w-4 text-blue-500" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-heading" data-testid="activity-value">
                {vitals ? vitals.motion_level : '--'}
              </div>
              <p className="text-xs text-muted-foreground mt-1">/ 100</p>
              <Progress value={vitals?.motion_level || 0} className="mt-3" />
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Health Score & Analysis */}
      {analysis && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          <Card className="lg:col-span-1" data-testid="health-score-card">
            <CardHeader>
              <CardTitle className="font-heading">Health Score</CardTitle>
              <CardDescription>AI-powered health assessment</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center py-8">
              <div className="relative w-48 h-48">
                <svg className="transform -rotate-90 w-48 h-48">
                  <circle
                    cx="96"
                    cy="96"
                    r="88"
                    stroke="hsl(var(--muted))"
                    strokeWidth="12"
                    fill="none"
                  />
                  <circle
                    cx="96"
                    cy="96"
                    r="88"
                    stroke="hsl(var(--primary))"
                    strokeWidth="12"
                    fill="none"
                    strokeDasharray={`${2 * Math.PI * 88}`}
                    strokeDashoffset={`${2 * Math.PI * 88 * (1 - analysis.health_score / 100)}`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-5xl font-bold font-heading" data-testid="health-score-value">{analysis.health_score}</span>
                  <span className="text-sm text-muted-foreground">/ 100</span>
                </div>
              </div>
              <div className={`mt-6 px-4 py-2 rounded-full text-sm font-medium ${getRiskLevelColor(analysis.risk_level)}`} data-testid="risk-level">
                {analysis.risk_level} Risk
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2" data-testid="insights-card">
            <CardHeader>
              <CardTitle className="font-heading">AI Insights</CardTitle>
              <CardDescription>Personalized health recommendations</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-lg bg-muted/50 border border-border">
                <p className="text-sm leading-relaxed" data-testid="insights-text">{analysis.insights}</p>
              </div>
              <div>
                <h4 className="font-medium mb-3 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-accent" />
                  Recommendations
                </h4>
                <ul className="space-y-2" data-testid="recommendations-list">
                  {analysis.recommendations.map((rec, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <span className="text-accent mt-1">•</span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* 24h Stats */}
      {stats && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card data-testid="stats-card">
            <CardHeader>
              <CardTitle className="font-heading">24-Hour Summary</CardTitle>
              <CardDescription>Average readings from the last 24 hours</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 rounded-lg bg-muted/30">
                  <p className="text-sm text-muted-foreground">Total Readings</p>
                  <p className="text-2xl font-bold font-heading mt-1">{stats.total_readings}</p>
                </div>
                <div className="p-4 rounded-lg bg-muted/30">
                  <p className="text-sm text-muted-foreground">Avg Heart Rate</p>
                  <p className="text-2xl font-bold font-heading mt-1">{stats.avg_heart_rate}</p>
                </div>
                <div className="p-4 rounded-lg bg-muted/30">
                  <p className="text-sm text-muted-foreground">Avg SpO₂</p>
                  <p className="text-2xl font-bold font-heading mt-1">{stats.avg_spo2}%</p>
                </div>
                <div className="p-4 rounded-lg bg-muted/30">
                  <p className="text-sm text-muted-foreground">Avg Temp</p>
                  <p className="text-2xl font-bold font-heading mt-1">{stats.avg_temperature}°C</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
};

export default Dashboard;
