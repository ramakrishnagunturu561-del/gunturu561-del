import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Brain, TrendingUp, Shield, Activity } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Insights = () => {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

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

  const runNewAnalysis = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${API}/analyze`);
      setAnalysis(response.data);
      toast.success('Health analysis updated');
    } catch (error) {
      if (error.response?.status === 404) {
        toast.error('No vital readings found');
      } else {
        toast.error('Failed to analyze health');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLatestAnalysis();
  }, []);

  const getRiskIcon = (level) => {
    switch (level?.toLowerCase()) {
      case 'low':
        return <Shield className="h-8 w-8 text-green-500" />;
      case 'moderate':
        return <Activity className="h-8 w-8 text-yellow-500" />;
      case 'high':
      case 'critical':
        return <TrendingUp className="h-8 w-8 text-red-500" />;
      default:
        return <Brain className="h-8 w-8 text-blue-500" />;
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 fade-in" data-testid="insights-page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold font-heading tracking-tight" data-testid="insights-title">
            Health Insights
          </h1>
          <p className="text-muted-foreground mt-1">AI-powered health analysis and recommendations</p>
        </div>
        <Button onClick={runNewAnalysis} disabled={loading} data-testid="refresh-analysis-btn">
          <Brain className="h-4 w-4 mr-2" />
          Refresh Analysis
        </Button>
      </div>

      {analysis ? (
        <>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            <Card data-testid="score-card">
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">Health Score</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-5xl font-bold font-heading text-primary" data-testid="score-value">
                  {analysis.health_score}
                </div>
                <p className="text-sm text-muted-foreground mt-2">out of 100</p>
              </CardContent>
            </Card>

            <Card data-testid="risk-card">
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">Risk Level</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  {getRiskIcon(analysis.risk_level)}
                  <span className="text-2xl font-bold font-heading" data-testid="risk-value">{analysis.risk_level}</span>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="timestamp-card">
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">Last Updated</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-lg font-medium">
                  {new Date(analysis.timestamp).toLocaleString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card data-testid="insights-details-card">
              <CardHeader>
                <CardTitle className="font-heading">Detailed Insights</CardTitle>
                <CardDescription>AI analysis of your current health status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="p-6 rounded-lg bg-muted/30 border border-border">
                  <p className="text-base leading-relaxed" data-testid="insights-content">{analysis.insights}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card data-testid="recommendations-card">
              <CardHeader>
                <CardTitle className="font-heading">Personalized Recommendations</CardTitle>
                <CardDescription>Actions you can take to improve your health</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4" data-testid="recommendations-container">
                  {analysis.recommendations.map((rec, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + index * 0.1 }}
                      className="flex items-start gap-4 p-4 rounded-lg bg-card border border-border hover:border-primary/50 transition-colors"
                      data-testid={`recommendation-${index}`}
                    >
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-sm font-bold text-primary">{index + 1}</span>
                      </div>
                      <p className="text-sm flex-1">{rec}</p>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Brain className="h-16 w-16 text-muted-foreground mb-4" />
            <p className="text-lg font-medium mb-2">No analysis available</p>
            <p className="text-sm text-muted-foreground mb-6">Generate some vital readings and run an analysis</p>
            <Button onClick={runNewAnalysis} disabled={loading}>
              Run Analysis
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Insights;
