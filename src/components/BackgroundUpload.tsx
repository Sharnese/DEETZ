import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Image as ImageIcon } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { supabase } from '@/lib/supabase'

interface BackgroundUploadProps {
  currentBackground?: string
  onBackgroundChange: (url: string) => void
}

export const BackgroundUpload: React.FC<BackgroundUploadProps> = ({
  currentBackground,
  onBackgroundChange
}) => {
  const [dashboardUrl, setDashboardUrl] = useState(currentBackground || '')
  const [authUrl, setAuthUrl] = useState('')
  const { toast } = useToast()

  React.useEffect(() => {
    loadAuthBackground()
  }, [])

  const loadAuthBackground = async () => {
    try {
      const { data, error } = await supabase
        .from('global_settings')
        .select('setting_value')
        .eq('setting_key', 'auth_background')
        .single()
      
      if (data && !error) {
        const value = typeof data.setting_value === 'string' 
          ? JSON.parse(data.setting_value)
          : data.setting_value
        setAuthUrl(value || '')
      }
    } catch (error) {
      console.error('Error loading auth background:', error)
    }
  }

  const handleDashboardChange = (url: string) => {
    setDashboardUrl(url)
    onBackgroundChange(url)
  }

  const handleAuthChange = async (url: string) => {
    setAuthUrl(url)
    try {
      const { error } = await supabase
        .from('global_settings')
        .upsert({ 
          setting_key: 'auth_background', 
          setting_value: JSON.stringify(url)
        }, { onConflict: 'setting_key' })
      
      if (error) throw error
      
      toast({
        title: 'Success',
        description: 'Auth background updated successfully'
      })
    } catch (error) {
      console.error('Error saving auth background:', error)
      toast({
        title: 'Error',
        description: 'Failed to update auth background',
        variant: 'destructive'
      })
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ImageIcon className="h-5 w-5" />
          Background Images
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="dashboard" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="auth">Login/Signup</TabsTrigger>
          </TabsList>
          
          <TabsContent value="dashboard" className="space-y-4">
            <div>
              <Label>Dashboard Background URL</Label>
              <Input
                type="url"
                value={dashboardUrl}
                onChange={(e) => handleDashboardChange(e.target.value)}
                placeholder="https://example.com/dashboard-bg.jpg"
              />
            </div>
            
            {dashboardUrl && (
              <div>
                <Label>Preview</Label>
                <div className="border rounded-lg overflow-hidden">
                  <img 
                    src={dashboardUrl} 
                    alt="Dashboard background preview" 
                    className="w-full h-32 object-cover"
                  />
                </div>
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="auth" className="space-y-4">
            <div>
              <Label>Login/Signup Background URL</Label>
              <Input
                type="url"
                value={authUrl}
                onChange={(e) => handleAuthChange(e.target.value)}
                placeholder="https://example.com/auth-bg.jpg"
              />
            </div>
            
            {authUrl && (
              <div>
                <Label>Preview</Label>
                <div className="border rounded-lg overflow-hidden">
                  <img 
                    src={authUrl} 
                    alt="Auth background preview" 
                    className="w-full h-32 object-cover"
                  />
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}