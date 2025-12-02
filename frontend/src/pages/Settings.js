import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { User, Bell, Shield, Database } from 'lucide-react';

const Settings = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-6 fade-in" data-testid="settings-page">
      <div>
        <h1 className="text-4xl font-bold font-heading tracking-tight" data-testid="settings-title">
          Settings
        </h1>
        <p className="text-muted-foreground mt-1">Manage your health monitoring preferences</p>
      </div>

      <Card data-testid="profile-settings">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-heading">
            <User className="h-5 w-5" />
            Profile Settings
          </CardTitle>
          <CardDescription>Your personal information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" placeholder="Demo User" defaultValue="Demo User" data-testid="name-input" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" placeholder="demo@health.ai" defaultValue="demo@health.ai" data-testid="email-input" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="age">Age</Label>
            <Input id="age" type="number" placeholder="30" data-testid="age-input" />
          </div>
          <Button className="w-full sm:w-auto" data-testid="save-profile-btn">Save Changes</Button>
        </CardContent>
      </Card>

      <Card data-testid="notification-settings">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-heading">
            <Bell className="h-5 w-5" />
            Notifications
          </CardTitle>
          <CardDescription>Configure your alert preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Critical Alerts</Label>
              <p className="text-sm text-muted-foreground">Receive alerts for critical health issues</p>
            </div>
            <Switch defaultChecked data-testid="critical-alerts-toggle" />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Daily Summary</Label>
              <p className="text-sm text-muted-foreground">Get a daily health summary report</p>
            </div>
            <Switch defaultChecked data-testid="daily-summary-toggle" />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Weekly Insights</Label>
              <p className="text-sm text-muted-foreground">Receive AI-powered weekly insights</p>
            </div>
            <Switch data-testid="weekly-insights-toggle" />
          </div>
        </CardContent>
      </Card>

      <Card data-testid="privacy-settings">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-heading">
            <Shield className="h-5 w-5" />
            Privacy & Security
          </CardTitle>
          <CardDescription>Manage your data and privacy settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Data Encryption</Label>
              <p className="text-sm text-muted-foreground">All your health data is encrypted</p>
            </div>
            <Switch defaultChecked disabled data-testid="encryption-toggle" />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Share Analytics</Label>
              <p className="text-sm text-muted-foreground">Help improve the app with anonymous data</p>
            </div>
            <Switch data-testid="analytics-toggle" />
          </div>
        </CardContent>
      </Card>

      <Card data-testid="data-settings">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-heading">
            <Database className="h-5 w-5" />
            Data Management
          </CardTitle>
          <CardDescription>Control your health data</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
            <div>
              <p className="font-medium">Export Data</p>
              <p className="text-sm text-muted-foreground">Download all your health data</p>
            </div>
            <Button variant="outline" data-testid="export-data-btn">Export</Button>
          </div>
          <div className="flex items-center justify-between p-4 rounded-lg bg-destructive/10 border border-destructive/20">
            <div>
              <p className="font-medium text-destructive">Delete All Data</p>
              <p className="text-sm text-muted-foreground">Permanently remove all your data</p>
            </div>
            <Button variant="destructive" data-testid="delete-data-btn">Delete</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Settings;
