import React, { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Calendar } from 'lucide-react'
import { supabase } from '@/lib/supabase'

interface EventsButtonProps {
  isActive: boolean
  onClick: () => void
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

export const EventsButton: React.FC<EventsButtonProps> = ({ 
  isActive, 
  onClick, 
  className = '', 
  size = 'md' 
}) => {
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
      
      console.log('Events button clicked - switching to events view')
      onClick()
    } catch (error) {
      console.error('Error in events button:', error)
    } finally {
      setIsLoading(false)
    }
  }, [onClick, isLoading])

  const sizeClasses = {
    sm: 'h-10 text-sm px-3',
    md: 'h-12 text-base px-4',
    lg: 'h-14 text-lg px-6'
  }

  return (
    <Button 
      onClick={handleClick}
      disabled={isLoading}
      className={`
        ${sizeClasses[size]} 
        rounded-xl font-display font-semibold 
        transition-all duration-200 
        flex items-center justify-center 
        ${isActive 
          ? 'bg-modern-blue text-white shadow-lg hover:bg-modern-blue/90' 
          : 'hover:bg-modern-blue/10 bg-transparent'
        }
        ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}
        ${className}
      `}
      style={!isActive ? { color: 'var(--font-color)' } : {}}
      variant="ghost"
      type="button"
    >
      <Calendar className={`h-4 w-4 sm:h-5 sm:w-5 mr-2 ${isLoading ? 'animate-pulse' : ''}`} />
      Events
    </Button>
  )
}
