import React, { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Plus, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'

interface CreateEventButtonProps {
  className?: string
  size?: 'sm' | 'md' | 'lg'
  variant?: 'mobile' | 'desktop'
  onMobileMenuClose?: () => void
}

export const CreateEventButton: React.FC<CreateEventButtonProps> = ({ 
  className = '', 
  size = 'md',
  variant = 'desktop',
  onMobileMenuClose
}) => {
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)

  const handleClick = useCallback(async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (isLoading) return
    
    setIsLoading(true)
    
    try {
      // Check session validity
      const { data: { session }, error } = await supabase.auth.getSession()
      
      if (error || !session) {
        console.error('Session error:', error)
        // Could trigger re-auth here if needed
        return
      }
      
      console.log('Create event button clicked - navigating to create event page')
      
      // Close mobile menu first if applicable
      if (onMobileMenuClose) {
        onMobileMenuClose()
      }
      
      // Navigate after async operations complete
      await new Promise(resolve => setTimeout(resolve, 100)) // Small delay for UX
      navigate('/create-event')
    } catch (error) {
      console.error('Error in create event button:', error)
    } finally {
      setIsLoading(false)
    }
  }, [navigate, onMobileMenuClose, isLoading])

  const sizeClasses = {
    sm: 'h-10 text-sm px-4',
    md: 'h-12 text-base px-6',
    lg: 'h-16 text-lg px-8'
  }

  if (variant === 'mobile') {
    return (
      <Button 
        onClick={handleClick}
        disabled={isLoading}
        className={`
          w-full ${sizeClasses[size]} 
          bg-gradient-to-r from-modern-blue to-modern-blue/90 
          hover:from-modern-blue/90 hover:to-modern-blue 
          text-white shadow-lg rounded-xl 
          font-display font-bold 
          group transition-all duration-300
          ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}
          ${className}
        `}
        type="button"
      >
        <Plus className={`h-5 w-5 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
        {isLoading ? 'Creating...' : 'Create New Event'}
      </Button>
    )
  }

  return (
    <Button 
      onClick={handleClick}
      disabled={isLoading}
      className={`
        w-full ${sizeClasses[size]} 
        bg-gradient-to-r from-modern-blue to-modern-blue/90 
        hover:from-modern-blue/90 hover:to-modern-blue 
        text-white shadow-xl rounded-xl sm:rounded-2xl 
        font-display font-bold 
        group transition-all duration-300 hover-lift
        ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}
        ${className}
      `}
      type="button"
    >
      <div className="flex items-center space-x-3">
        <div className="p-2 bg-white/20 rounded-xl group-hover:bg-white/30 transition-colors">
          <Plus className={`h-5 w-5 sm:h-6 sm:w-6 ${isLoading ? 'animate-spin' : ''}`} />
        </div>
        <span>{isLoading ? 'Creating...' : 'Create New Event'}</span>
        <Sparkles className={`h-4 w-4 sm:h-5 sm:w-5 opacity-70 group-hover:opacity-100 transition-opacity ${isLoading ? 'animate-pulse' : ''}`} />
      </div>
    </Button>
  )
}
