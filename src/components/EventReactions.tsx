import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Heart, Flame, ThumbsUp, ThumbsDown } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

interface EventReactionsProps {
  eventId: string
}

interface Reaction {
  id: string
  user_id: string
  reaction_type: 'like' | 'dislike' | 'heart' | 'fire'
}

export const EventReactions: React.FC<EventReactionsProps> = ({ eventId }) => {
  const [reactions, setReactions] = useState<Reaction[]>([])
  const [userReaction, setUserReaction] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const { user } = useAuth()
  const { toast } = useToast()

  useEffect(() => {
    fetchReactions()
  }, [eventId])

  const fetchReactions = async () => {
    try {
      const { data, error } = await supabase
        .from('event_reactions')
        .select('*')
        .eq('event_id', eventId)

      if (error) throw error

      setReactions(data || [])
      
      if (user) {
        const myReaction = data?.find(r => r.user_id === user.id)
        setUserReaction(myReaction?.reaction_type || null)
      }
    } catch (error) {
      console.error('Error fetching reactions:', error)
    }
  }

  const handleReaction = async (type: 'like' | 'dislike' | 'heart' | 'fire') => {
    if (!user) {
      toast({
        title: 'Login Required',
        description: 'Please log in to react to events',
        variant: 'destructive'
      })
      return
    }

    setLoading(true)
    try {
      if (userReaction === type) {
        // Remove reaction
        const { error } = await supabase
          .from('event_reactions')
          .delete()
          .eq('event_id', eventId)
          .eq('user_id', user.id)

        if (error) throw error
        setUserReaction(null)
      } else {
        // Add or update reaction
        const { error } = await supabase
          .from('event_reactions')
          .upsert({
            event_id: eventId,
            user_id: user.id,
            reaction_type: type
          })

        if (error) throw error
        setUserReaction(type)
      }

      await fetchReactions()
    } catch (error: any) {
      console.error('Error updating reaction:', error)
      toast({
        title: 'Error',
        description: 'Failed to update reaction',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const getReactionCount = (type: string) => {
    return reactions.filter(r => r.reaction_type === type).length
  }

  return (
    <div className="flex items-center space-x-2">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleReaction('like')}
        disabled={loading}
        className={cn(
          "flex items-center space-x-1",
          userReaction === 'like' && "bg-green-100 text-green-700"
        )}
      >
        <ThumbsUp className="h-4 w-4" />
        <span>{getReactionCount('like')}</span>
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleReaction('dislike')}
        disabled={loading}
        className={cn(
          "flex items-center space-x-1",
          userReaction === 'dislike' && "bg-red-100 text-red-700"
        )}
      >
        <ThumbsDown className="h-4 w-4" />
        <span>{getReactionCount('dislike')}</span>
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleReaction('heart')}
        disabled={loading}
        className={cn(
          "flex items-center space-x-1",
          userReaction === 'heart' && "bg-pink-100 text-pink-700"
        )}
      >
        <Heart className="h-4 w-4" />
        <span>{getReactionCount('heart')}</span>
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleReaction('fire')}
        disabled={loading}
        className={cn(
          "flex items-center space-x-1",
          userReaction === 'fire' && "bg-orange-100 text-orange-700"
        )}
      >
        <Flame className="h-4 w-4" />
        <span>{getReactionCount('fire')}</span>
      </Button>
    </div>
  )
}
