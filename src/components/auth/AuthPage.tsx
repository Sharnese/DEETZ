import React, { useState, useEffect } from 'react'
import { SignInForm } from './SignInForm'
import { SignUpForm } from './SignUpForm'
import { Logo } from '../Logo'
import { useAppContext } from '@/contexts/AppContext'
import { supabase } from '@/lib/supabase'

export const AuthPage: React.FC = () => {
  const [isSignUp, setIsSignUp] = useState(false)
  const [authBackground, setAuthBackground] = useState('')
  const { themeSettings } = useAppContext()
  
  const toggleMode = () => setIsSignUp(!isSignUp)

  useEffect(() => {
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
        setAuthBackground(value || '')
      }
    } catch (error) {
      console.error('Error loading auth background:', error)
    }
  }

  const backgroundStyle = authBackground ? {
    backgroundImage: `url(${authBackground})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat'
  } : {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  }

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={backgroundStyle}
    >
      {/* Overlay for better text readability */}
      <div className="absolute inset-0 bg-black/20"></div>
      
      <div className="relative z-10 w-full max-w-md">
        {/* Logo Header */}
        <div className="text-center mb-8 animate-bounce-in">
          <Logo 
            size="xl" 
            className="justify-center mb-4" 
            showText={true}
          />
        </div>
        
        {/* Auth Form Container */}
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-8 shadow-xl animate-slide-in">
          {isSignUp ? (
            <SignUpForm onToggleMode={toggleMode} />
          ) : (
            <SignInForm onToggleMode={toggleMode} />
          )}
        </div>
        
        {/* Footer */}
        <div className="text-center mt-6 text-white/90 text-sm animate-fade-in drop-shadow-md">
          <p>Made with ❤️ for amazing events</p>
        </div>
      </div>
    </div>
  )
}