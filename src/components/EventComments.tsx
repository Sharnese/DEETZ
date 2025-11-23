import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { MessageCircle } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/hooks/use-toast'

interface Comment {
  id: string
  content: string
  created_at: string
  user_id: string
  username?: string
  email?: string
}

interface EventCommentsProps {
  eventId: string
  onAuthRequired?: () => boolean
}

export const EventComments: React.FC<EventCommentsProps> = ({ eventId, onAuthRequired }) => {
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const { user } = useAuth()
  const { toast } = useToast()

  useEffect(() => {
    fetchComments()
  }, [eventId])

  const fetchComments = async () => {
    setLoading(true)
    try {
      const { data: commentsData, error: commentsError } = await supabase
        .from('event_comments')
        .select('*')
        .eq('event_id', eventId)
        .order('created_at', { ascending: true })

      if (commentsError) throw commentsError

      const commentsWithProfiles = await Promise.all(
        (commentsData || []).map(async (comment) => {
          const { data: profile } = await supabase
            .from('profiles')
            .select('username, email')
            .eq('id', comment.user_id)
            .single()
          
          return {
            ...comment,
            username: profile?.username,
            email: profile?.email
          }
        })
      )

      setComments(commentsWithProfiles)
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load comments',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!user) {
      if (onAuthRequired) {
        onAuthRequired()
      }
      return
    }
    
    if (!newComment.trim() || submitting) return

    setSubmitting(true)
    try {
      const commentData = {
        event_id: eventId,
        user_id: user.id,
        content: newComment.trim()
      }
      
      const { error } = await supabase
        .from('event_comments')
        .insert(commentData)

      if (error) throw error

      setNewComment('')
      await fetchComments()
      
      toast({
        title: 'Success',
        description: 'Comment added successfully'
      })
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to add comment. Please try again.',
        variant: 'destructive'
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleCommentClick = () => {
    if (!user && onAuthRequired) {
      onAuthRequired()
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <MessageCircle className="h-5 w-5" />
            <span>Comments</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4">Loading comments...</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <MessageCircle className="h-5 w-5" />
          <span>Comments ({comments.length})</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSubmitComment} className="space-y-2">
          <Textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            onClick={handleCommentClick}
            placeholder={user ? "Write a comment..." : "Sign in to write a comment..."}
            rows={3}
            disabled={submitting}
            readOnly={!user}
          />
          <Button 
            type="submit" 
            disabled={submitting || !newComment.trim() || !user}
            className="w-full sm:w-auto"
            onClick={!user ? handleCommentClick : undefined}
          >
            {!user ? 'Sign in to Comment' : submitting ? 'Posting...' : 'Post Comment'}
          </Button>
        </form>

        <div className="space-y-3">
          {comments.map((comment) => (
            <div key={comment.id} className="flex space-x-3 p-3 bg-muted rounded-lg">
              <Avatar className="h-8 w-8">
                <AvatarFallback>
                  {(comment.username || comment.email || 'U')[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center space-x-2 text-sm">
                  <span className="font-medium">
                    {comment.username || comment.email || 'Unknown User'}
                  </span>
                  <span className="text-muted-foreground">
                    {new Date(comment.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="mt-1 text-sm">{comment.content}</p>
              </div>
            </div>
          ))}
          {comments.length === 0 && (
            <p className="text-muted-foreground text-center py-4">
              No comments yet. Be the first to comment!
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}