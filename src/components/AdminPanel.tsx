import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { supabase } from '@/lib/supabase'
import { useToast } from '@/hooks/use-toast'
import { useAppContext } from '@/contexts/AppContext'
import { ImageUpload } from './ImageUpload'
import { BackgroundUpload } from './BackgroundUpload'
import { UserManagement } from './UserManagement'

type ThemeSettings = {
  background: string
  tiles: string
  divider: string
  header: string
}

type FontSettings = {
  family: string
  size: string
  color: string
}

export const AdminPanel = () => {
  const [themeColors, setThemeColors] = useState<ThemeSettings>({
    background: '#374151',
    tiles: '#1f2937', 
    divider: '#6b7280',
    header: '#111827'
  })
  
  const [fontSettings, setFontSettings] = useState<FontSettings>({
    family: 'Inter',
    size: '16',
    color: '#ffffff'
  })
  
  const [logoUrl, setLogoUrl] = useState('')
  const [backgroundImage, setBackgroundImage] = useState('')
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const { refreshTheme } = useAppContext()

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('global_settings')
        .select('*')
      
      if (error) throw error
      
      data?.forEach(setting => {
        if (setting.setting_key === 'theme_colors') {
          setThemeColors(setting.setting_value)
        } else if (setting.setting_key === 'font_settings') {
          setFontSettings(setting.setting_value)
        } else if (setting.setting_key === 'logo_url') {
          setLogoUrl(setting.setting_value)
        } else if (setting.setting_key === 'background_image') {
          setBackgroundImage(setting.setting_value)
        }
      })
    } catch (error) {
      console.error('Error loading settings:', error)
    }
  }

  const handleBackgroundChange = async (url: string) => {
    setBackgroundImage(url)
    
    try {
      const { error } = await supabase
        .from('global_settings')
        .upsert({ setting_key: 'background_image', setting_value: url }, { onConflict: 'setting_key' })
      
      if (error) throw error
      
      if (url) {
        document.body.style.backgroundImage = `url(${url})`
        document.body.style.backgroundSize = 'cover'
        document.body.style.backgroundPosition = 'center'
        document.body.style.backgroundAttachment = 'fixed'
        document.body.style.backgroundRepeat = 'no-repeat'
      } else {
        document.body.style.backgroundImage = 'none'
      }
      
      refreshTheme()
      
      toast({
        title: 'Background Updated',
        description: 'Dashboard background has been updated successfully'
      })
    } catch (error) {
      console.error('Error saving background:', error)
      toast({
        title: 'Error',
        description: 'Failed to update background image',
        variant: 'destructive'
      })
    }
  }

  const saveSettings = async () => {
    setLoading(true)
    try {
      const settings = [
        { setting_key: 'theme_colors', setting_value: themeColors },
        { setting_key: 'font_settings', setting_value: fontSettings },
        { setting_key: 'logo_url', setting_value: logoUrl }
      ]
      
      for (const setting of settings) {
        const { error } = await supabase.from('global_settings').upsert(setting, { onConflict: 'setting_key' })
        if (error) throw error
      }
      
      document.documentElement.style.setProperty('--bg-color', themeColors.background)
      document.documentElement.style.setProperty('--tiles-color', themeColors.tiles)
      document.documentElement.style.setProperty('--divider-color', themeColors.divider)
      document.documentElement.style.setProperty('--header-color', themeColors.header)
      document.documentElement.style.setProperty('--font-family', fontSettings.family)
      document.documentElement.style.setProperty('--font-size', fontSettings.size + 'px')
      document.documentElement.style.setProperty('--font-color', fontSettings.color)
      
      if (refreshTheme) refreshTheme()
      
      toast({ title: 'Settings saved successfully!' })
      
      setTimeout(() => window.location.reload(), 1000)
    } catch (error) {
      console.error('Save error:', error)
      toast({ title: 'Error saving settings', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold" style={{ color: 'var(--font-color)' }}>Admin Panel</h1>
        <p className="text-lg opacity-70" style={{ color: 'var(--font-color)' }}>Manage app settings and customization</p>
      </div>
      
      <Tabs defaultValue="appearance" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
        </TabsList>
        
        <TabsContent value="appearance" className="space-y-6">
          <BackgroundUpload 
            currentBackground={backgroundImage}
            onBackgroundChange={handleBackgroundChange}
          />
          
          <ImageUpload 
            title="Logo Image"
            currentImage={logoUrl}
            onImageChange={setLogoUrl}
            folder="logos"
          />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card style={{ backgroundColor: 'var(--tiles-color)', borderColor: 'var(--divider-color)' }}>
              <CardHeader>
                <CardTitle style={{ color: 'var(--font-color)' }}>Color Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label style={{ color: 'var(--font-color)' }}>Background Color</Label>
                  <Input
                    type="color"
                    value={themeColors.background}
                    onChange={(e) => setThemeColors({...themeColors, background: e.target.value})}
                  />
                </div>
                <div>
                  <Label style={{ color: 'var(--font-color)' }}>Tiles Color</Label>
                  <Input
                    type="color"
                    value={themeColors.tiles}
                    onChange={(e) => setThemeColors({...themeColors, tiles: e.target.value})}
                  />
                </div>
                <div>
                  <Label style={{ color: 'var(--font-color)' }}>Divider Color</Label>
                  <Input
                    type="color"
                    value={themeColors.divider}
                    onChange={(e) => setThemeColors({...themeColors, divider: e.target.value})}
                  />
                </div>
                <div>
                  <Label style={{ color: 'var(--font-color)' }}>Header Color</Label>
                  <Input
                    type="color"
                    value={themeColors.header}
                    onChange={(e) => setThemeColors({...themeColors, header: e.target.value})}
                  />
                </div>
              </CardContent>
            </Card>

            <Card style={{ backgroundColor: 'var(--tiles-color)', borderColor: 'var(--divider-color)' }}>
              <CardHeader>
                <CardTitle style={{ color: 'var(--font-color)' }}>Font Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label style={{ color: 'var(--font-color)' }}>Font Family</Label>
                  <Select value={fontSettings.family} onValueChange={(value) => setFontSettings({...fontSettings, family: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Inter">Inter</SelectItem>
                      <SelectItem value="Arial">Arial</SelectItem>
                      <SelectItem value="Helvetica">Helvetica</SelectItem>
                      <SelectItem value="Georgia">Georgia</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label style={{ color: 'var(--font-color)' }}>Font Size (px)</Label>
                  <Input
                    type="number"
                    value={fontSettings.size}
                    onChange={(e) => setFontSettings({...fontSettings, size: e.target.value})}
                  />
                </div>
                <div>
                  <Label style={{ color: 'var(--font-color)' }}>Font Color</Label>
                  <Input
                    type="color"
                    value={fontSettings.color}
                    onChange={(e) => setFontSettings({...fontSettings, color: e.target.value})}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          <Button onClick={saveSettings} disabled={loading} className="w-full">
            {loading ? 'Saving...' : 'Save Appearance Settings'}
          </Button>
        </TabsContent>
        
        <TabsContent value="users">
          <UserManagement />
        </TabsContent>
      </Tabs>
    </div>
  )
}