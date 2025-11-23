import React, { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Mail } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/hooks/use-toast'
import { useNavigate } from 'react-router-dom'
import { InviteEventCard } from './InviteEventCard'

interface Invite {
  id: string
  status: string
  rsvp_status: string | null
  created_at: string
  event_id: string
  inviter_id: string
  event: {
    id: string
    title: string
    description: string
    start_date: string
    end_date: string
    location: string
  }
  inviter: {
    username: string
  }
}

export const InvitesList: React.FC = () => {
  const [invites, setInvites] = useState<Invite[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()

  useEffect(() => {
    if (user) {
      fetchInvites()
    }
  }, [user])

  const fetchInvites = async () => {
    try {
      const { data: invitesData, error } = await supabase
        .from('invites')
        .select('*')
        .eq('invitee_id', user?.id)
        .order('created_at', { ascending: false })

      if (error) throw error

      if (!invitesData || invitesData.length === 0) {
        setInvites([])
        return
      }

      // Auto-accept pending invites
      const pendingInvites = invitesData.filter(invite => invite.status === 'pending')
      if (pendingInvites.length > 0) {
        const { error: updateError } = await supabase
          .from('invites')
          .update({ status: 'accepted', updated_at: new Date().toISOString() })
          .in('id', pendingInvites.map(invite => invite.id))

        if (updateError) {
          console.error('Failed to auto-accept invites:', updateError)
        } else {
          // Update local data
          invitesData.forEach(invite => {
            if (invite.status === 'pending') {
              invite.status = 'accepted'
            }
          })
        }
      }

      const eventIds = [...new Set(invitesData.map(invite => invite.event_id))]
      const inviterIds = [...new Set(invitesData.map(invite => invite.inviter_id))]

      const [eventsResult, profilesResult] = await Promise.all([
        supabase.from('events').select('*').in('id', eventIds),
        supabase.from('profiles').select('id, username').in('id', inviterIds)
      ])

      const eventsMap = new Map(eventsResult.data?.map(event => [event.id, event]) || [])
      const profilesMap = new Map(profilesResult.data?.map(profile => [profile.id, profile]) || [])

      const formattedInvites = invitesData.map(invite => ({
        id: invite.id,
        status: invite.status,
        rsvp_status: invite.rsvp_status,
        created_at: invite.created_at,
        event_id: invite.event_id,
        inviter_id: invite.inviter_id,
        event: {
          id: invite.event_id,
          title: eventsMap.get(invite.event_id)?.title || 'Untitled Event',
          description: eventsMap.get(invite.event_id)?.description || 'No description',
          start_date: eventsMap.get(invite.event_id)?.start_date || '',
          end_date: eventsMap.get(invite.event_id)?.end_date || '',
          location: eventsMap.get(invite.event_id)?.location || 'Location TBD'
        },
        inviter: {
          username: profilesMap.get(invite.inviter_id)?.username || 'Unknown User'
        }
      }))

      setInvites(formattedInvites)
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load invites',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleViewEvent = (eventId: string) => {
    navigate(`/events/${eventId}`)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-modern-blue"></div>
      </div>
    )
  }

  if (invites.length === 0) {
    return (
      <Card className="glass-effect border-silver/30 hover-lift rounded-2xl">
        <CardContent className="py-12 text-center">
          <div className="p-4 bg-peach/20 rounded-2xl w-fit mx-auto mb-6">
            <Mail className="h-12 w-12 text-modern-blue" />
          </div>
          <h3 className="text-xl font-display font-semibold text-charcoal mb-2">
            No invites yet
          </h3>
          <p className="text-muted-foreground">
            Event invitations will appear here when you receive them
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {invites.map((invite) => (
        <InviteEventCard
          key={invite.id}
          invite={invite}
          onViewEvent={handleViewEvent}
          onRSVPUpdate={fetchInvites}
        />
      ))}
    </div>
  )
}