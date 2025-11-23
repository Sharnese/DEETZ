import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { UserPlus } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/hooks/use-toast'
import { UserAutocomplete } from '@/components/UserAutocomplete'

interface User {
  id: string;
  username: string | null;
  email: string;
}

interface InviteFormProps {
  eventId: string
}

export const InviteForm: React.FC<InviteFormProps> = ({ eventId }) => {
  const [selectedUsers, setSelectedUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const { user } = useAuth()
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedUsers.length === 0 || !user) return

    setLoading(true)
    try {
      // Get event details for notification
      const { data: eventData } = await supabase
        .from('events')
        .select('title, event_date')
        .eq('id', eventId)
        .single()

      // Get inviter name
      const { data: inviterData } = await supabase
        .from('profiles')
        .select('first_name, last_name')
        .eq('id', user.id)
        .single()

      const inviterName = `${inviterData?.first_name || ''} ${inviterData?.last_name || ''}`.trim() || 'Someone'
      
      // Check for existing invites
      const { data: existingInvites } = await supabase
        .from('invites')
        .select('invitee_id')
        .eq('event_id', eventId)
        .in('invitee_id', selectedUsers.map(u => u.id))

      const existingIds = existingInvites?.map(i => i.invitee_id) || []
      const newUsers = selectedUsers.filter(u => !existingIds.includes(u.id))

      if (newUsers.length === 0) {
        toast({
          title: 'Already invited',
          description: 'All selected users have already been invited',
          variant: 'destructive'
        })
        setLoading(false)
        return
      }

      // Create invites
      const invites = newUsers.map(invitedUser => ({
        event_id: eventId,
        inviter_id: user.id,
        invitee_id: invitedUser.id,
        invitee_username: invitedUser.username,
        status: 'pending'
      }))

      const { error: inviteError } = await supabase
        .from('invites')
        .insert(invites)

      if (inviteError) throw inviteError

      // Create notifications for each invited user
      for (const invitedUser of newUsers) {
        try {
          await fetch('https://bmozoyxutqtnpzlxwamg.supabase.co/functions/v1/af3fe3ab-b9cb-4e7c-895e-e636a7ad113b', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              invitedUserId: invitedUser.id,
              eventId: eventId,
              inviterName: inviterName,
              eventName: eventData?.title || 'Event',
              eventDate: eventData?.event_date
            })
          })
        } catch (notifError) {
          console.error('Failed to create notification:', notifError)
        }
      }

      toast({
        title: 'Invites sent!',
        description: `${newUsers.length} invitation(s) sent successfully`
      })
      setSelectedUsers([])
    } catch (error) {
      console.error('Error sending invites:', error)
      toast({
        title: 'Error',
        description: 'Failed to send invites',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <UserPlus className="h-5 w-5" />
          <span>Invite Users</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Select Users to Invite</Label>
            <UserAutocomplete
              selectedUsers={selectedUsers}
              onUsersChange={setSelectedUsers}
              placeholder="Search and select users to invite..."
            />
          </div>
          <Button type="submit" disabled={loading || selectedUsers.length === 0}>
            {loading ? 'Sending...' : `Send ${selectedUsers.length} Invite${selectedUsers.length !== 1 ? 's' : ''}`}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}