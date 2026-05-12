"use client";

import React, { useState } from 'react';
import { Calendar, Mail, Settings, CheckCircle, XCircle, Plus, Edit, Trash2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function Integrations() {
  const [integrations, setIntegrations] = useState([
    {
      id: 1,
      name: 'Google Calendar',
      description: 'Sync company events and meetings with Google Calendar',
      status: 'Connected',
      lastSync: '2024-01-15 14:30:25',
      type: 'Calendar',
      icon: Calendar,
      color: 'bg-blue-500/20 text-blue-700'
    },
    {
      id: 2,
      name: 'Microsoft Graph',
      description: 'Integrate with Microsoft 365 for user management and calendar sync',
      status: 'Connected',
      lastSync: '2024-01-15 13:15:10',
      type: 'Office 365',
      icon: Settings,
      color: 'bg-orange-500/20 text-orange-700'
    },
    {
      id: 3,
      name: 'Gmail Integration',
      description: 'Send automated emails and notifications via Gmail',
      status: 'Disconnected',
      lastSync: '2024-01-10 09:00:00',
      type: 'Email',
      icon: Mail,
      color: 'bg-red-500/20 text-red-700'
    },
    {
      id: 4,
      name: 'Outlook Integration',
      description: 'Sync with Outlook for email and calendar management',
      status: 'Pending',
      lastSync: null,
      type: 'Email',
      icon: Mail,
      color: 'bg-purple-500/20 text-purple-700'
    }
  ]);

  const [showAddIntegration, setShowAddIntegration] = useState(false);
  const [newIntegration, setNewIntegration] = useState({
    name: '',
    description: '',
    type: '',
    apiKey: '',
    webhookUrl: ''
  });

  const availableIntegrations = [
    {
      name: 'Slack',
      description: 'Send notifications and updates to Slack channels',
      type: 'Communication',
      icon: Settings,
      color: 'bg-purple-500/20 text-purple-700'
    },
    {
      name: 'Zoom',
      description: 'Automatically create and manage Zoom meetings',
      type: 'Video Conferencing',
      icon: Calendar,
      color: 'bg-blue-500/20 text-blue-700'
    },
    {
      name: 'Microsoft Teams',
      description: 'Integrate with Teams for notifications and calendar sync',
      type: 'Communication',
      icon: Settings,
      color: 'bg-blue-500/20 text-blue-700'
    },
    {
      name: 'WhatsApp Business',
      description: 'Send notifications via WhatsApp Business API',
      type: 'Messaging',
      icon: Mail,
      color: 'bg-green-500/20 text-green-700'
    }
  ];

  // const getStatusIcon = (status: string) => { // Removed as unused
  //   switch (status) {
  //     case 'Connected':
  //       return <CheckCircle className="w-4 h-4 text-green-600" />;
  //     case 'Disconnected':
  //       return <XCircle className="w-4 h-4 text-red-600" />;
  //     case 'Pending':
  //       return <RefreshCw className="w-4 h-4 text-yellow-600" />;
  //     default:
  //       return <XCircle className="w-4 h-4 text-gray-600" />;
  //   }
  // };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      'Connected': 'text-green-700',
      'Disconnected': 'text-red-700',
      'Pending': 'text-yellow-700'
    };
    
    return <Badge variant="outline" className={`border-transparent bg-transparent font-bold shadow-none hover:bg-transparent ${variants[status] || 'text-gray-700'}`}>{status}</Badge>;
  };

  const addIntegration = () => {
    if (newIntegration.name && newIntegration.type) {
      const integration = {
        id: integrations.length + 1,
        ...newIntegration,
        status: 'Pending',
        lastSync: null,
        icon: Settings,
        color: 'bg-gray-500/20 text-gray-700'
      };
      setIntegrations([...integrations, integration]);
      setNewIntegration({ name: '', description: '', type: '', apiKey: '', webhookUrl: '' });
      setShowAddIntegration(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Integrations</h1>
          <p className="text-foreground/70 mt-2">Connect external services to enhance your HR system</p>
        </div>
        <Button onClick={() => setShowAddIntegration(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Integration
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="frosted-glass">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                <Settings className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{integrations.length}</p>
                <p className="text-sm text-foreground/70">Total Integrations</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="frosted-glass">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {integrations.filter(i => i.status === 'Connected').length}
                </p>
                <p className="text-sm text-foreground/70">Connected</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="frosted-glass">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {integrations.filter(i => i.status === 'Disconnected').length}
                </p>
                <p className="text-sm text-foreground/70">Disconnected</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="frosted-glass">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-yellow-500/20 rounded-full flex items-center justify-center">
                <RefreshCw className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {integrations.filter(i => i.status === 'Pending').length}
                </p>
                <p className="text-sm text-foreground/70">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Current Integrations */}
      <Card className="frosted-glass">
        <CardHeader>
          <CardTitle>Current Integrations</CardTitle>
          <CardDescription>Manage your connected services and their configurations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {integrations.map((integration) => (
              <div key={integration.id} className="flex items-center justify-between p-6 bg-muted/20 rounded-lg border border-white/10">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 ${integration.color} rounded-full flex items-center justify-center`}>
                    <integration.icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-semibold text-foreground">{integration.name}</h4>
                      {getStatusBadge(integration.status)}
                    </div>
                    <p className="text-sm text-foreground/70 mb-2">{integration.description}</p>
                    <div className="flex items-center gap-4 text-xs text-foreground/60">
                      <span>Type: {integration.type}</span>
                      {integration.lastSync && (
                        <>
                          <span>•</span>
                          <span>Last sync: {integration.lastSync}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Edit className="w-4 h-4 mr-2" />
                    Configure
                  </Button>
                  <Button variant="outline" size="sm">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Sync
                  </Button>
                  <Button variant="outline" size="sm">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Available Integrations */}
      <Card className="frosted-glass">
        <CardHeader>
          <CardTitle>Available Integrations</CardTitle>
          <CardDescription>Discover new services to integrate with your HR system</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {availableIntegrations.map((integration, index) => (
              <div key={index} className="p-4 border border-white/20 rounded-lg hover:bg-muted/10 transition-colors">
                <div className="flex items-center gap-3 mb-3">
                  <div className={`w-10 h-10 ${integration.color} rounded-full flex items-center justify-center`}>
                    <integration.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-medium">{integration.name}</h4>
                    <p className="text-xs text-foreground/70">{integration.type}</p>
                  </div>
                </div>
                <p className="text-sm text-foreground/70 mb-3">{integration.description}</p>
                <Button variant="outline" size="sm" className="w-full">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Integration
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Integration Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="frosted-glass">
          <CardHeader>
            <CardTitle>API Configuration</CardTitle>
            <CardDescription>Configure API settings for integrations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="apiBaseUrl">API Base URL</Label>
              <Input
                id="apiBaseUrl"
                placeholder="https://api.example.com"
                defaultValue="https://api.hrmony.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="webhookUrl">Webhook URL</Label>
              <Input
                id="webhookUrl"
                placeholder="https://webhook.example.com"
                defaultValue="https://webhook.hrmony.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="rateLimit">Rate Limit (requests/minute)</Label>
              <Input
                id="rateLimit"
                type="number"
                placeholder="100"
                defaultValue="100"
              />
            </div>
            <Button className="w-full">
              Save Configuration
            </Button>
          </CardContent>
        </Card>

        <Card className="frosted-glass">
          <CardHeader>
            <CardTitle>Sync Settings</CardTitle>
            <CardDescription>Configure automatic synchronization settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="syncInterval">Sync Interval</Label>
              <select className="w-full px-3 py-2 border border-input rounded-md">
                <option value="15">Every 15 minutes</option>
                <option value="30">Every 30 minutes</option>
                <option value="60">Every hour</option>
                <option value="240">Every 4 hours</option>
                <option value="1440">Daily</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="retryAttempts">Retry Attempts</Label>
              <Input
                id="retryAttempts"
                type="number"
                placeholder="3"
                defaultValue="3"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="timeout">Timeout (seconds)</Label>
              <Input
                id="timeout"
                type="number"
                placeholder="30"
                defaultValue="30"
              />
            </div>
            <Button className="w-full">
              Update Settings
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Add Integration Modal */}
      {showAddIntegration && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-2xl mx-4">
            <CardHeader>
              <CardTitle>Add New Integration</CardTitle>
              <CardDescription>Configure a new service integration</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="integrationName">Integration Name</Label>
                <Input
                  id="integrationName"
                  placeholder="Enter integration name"
                  value={newIntegration.name}
                  onChange={(e) => setNewIntegration({...newIntegration, name: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="integrationDescription">Description</Label>
                <Input
                  id="integrationDescription"
                  placeholder="Enter description"
                  value={newIntegration.description}
                  onChange={(e) => setNewIntegration({...newIntegration, description: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="integrationType">Type</Label>
                <select
                  id="integrationType"
                  className="w-full px-3 py-2 border border-input rounded-md"
                  value={newIntegration.type}
                  onChange={(e) => setNewIntegration({...newIntegration, type: e.target.value})}
                >
                  <option value="">Select type</option>
                  <option value="Calendar">Calendar</option>
                  <option value="Email">Email</option>
                  <option value="Communication">Communication</option>
                  <option value="Office 365">Office 365</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="apiKey">API Key</Label>
                <Input
                  id="apiKey"
                  placeholder="Enter API key"
                  value={newIntegration.apiKey}
                  onChange={(e) => setNewIntegration({...newIntegration, apiKey: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="webhookUrl">Webhook URL</Label>
                <Input
                  id="webhookUrl"
                  placeholder="Enter webhook URL"
                  value={newIntegration.webhookUrl}
                  onChange={(e) => setNewIntegration({...newIntegration, webhookUrl: e.target.value})}
                />
              </div>
              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setShowAddIntegration(false)}>
                  Cancel
                </Button>
                <Button onClick={addIntegration}>
                  Add Integration
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
