import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Users, Check, HelpCircle, X } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useToast } from '@/hooks/use-toast'

interface RSVPData {
  id: string
  rsvp_status: string | null
  status: string
  invitee: {
    username: string
  }
}

interface EventRSVPListProps {
  eventId: string
}

export const EventRSVPList: React.FC<EventRSVPListProps> = ({ eventId }) => {
  const [rsvps, setRSVPs] = useState<RSVPData[]>([])
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    fetchRSVPs()
  }, [eventId])

  const fetchRSVPs = async () => {
    try {
      const { data: invitesData, error } = await supabase
        .from('invites')
        .select('id, rsvp_status, status, invitee_id')
        .eq('event_id', eventId)
        .eq('status', 'accepted')

      if (error) throw error

      if (!invitesData || invitesData.length === 0) {
        setRSVPs([])
        return
      }

      const inviteeIds = invitesData.map(invite => invite.invitee_id)
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('id, username')
        .in('id', inviteeIds)

      if (profilesError) throw profilesError

      const profilesMap = new Map(profilesData?.map(profile => [profile.id, profile]) || [])

      const formattedRSVPs = invitesData.map(invite => ({
        id: invite.id,
        rsvp_status: invite.rsvp_status,
        status: invite.status,
        invitee: {
          username: profilesMap.get(invite.invitee_id)?.username || 'Unknown User'
        }
      }))

      setRSVPs(formattedRSVPs)
    } catch (error) {
      console.error('Error fetching RSVPs:', error)
      toast({
        title: 'Error',
        description: 'Failed to load RSVP data',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const getRSVPIcon = (status: string | null) => {
    switch (status) {
      case 'coming': return <Check className="h-4 w-4 text-green-600" />
      case 'maybe': return <HelpCircle className="h-4 w-4 text-yellow-600" />
      case 'not_coming': return <X className="h-4 w-4 text-red-600" />
      default: return <HelpCircle className="h-4 w-4 text-gray-400" />
    }
  }

  const getRSVPBadge = (status: string | null) => {
    const config = {
      coming: { text: 'Coming', class: 'bg-green-100 text-green-800' },
      maybe: { text: 'Maybe', class: 'bg-yellow-100 text-yellow-800' },
      not_coming: { text: 'Not Coming', class: 'bg-red-100 text-red-800' }
    }[status || 'pending'] || { text: 'No Response', class: 'bg-gray-100 text-gray-800' }
    
    return (
      <Badge className={`${config.class} border-0 font-medium`}>
        {config.text}
      </Badge>
    )
  }

  const getStatusCounts = () => {
    const counts = { coming: 0, maybe: 0, not_coming: 0, no_response: 0 }
    rsvps.forEach(rsvp => {
      if (rsvp.rsvp_status) {
        counts[rsvp.rsvp_status as keyof typeof counts]++
      } else {
        counts.no_response++
      }
    })
    return counts
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading RSVP data...</p>
        </CardContent>
      </Card>
    )
  }

  if (rsvps.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-gray-500">
          <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <p className="text-lg font-medium">No accepted invites yet</p>
          <p className="text-sm">RSVP responses will appear here once people accept invitations</p>
        </CardContent>
      </Card>
    )
  }

  const counts = getStatusCounts()

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          RSVP Responses ({rsvps.length})
        </CardTitle>
        <div className="flex gap-4 text-sm">
          <span className="flex items-center gap-1">
            <Check className="h-4 w-4 text-green-600" />
            Coming: {counts.coming}
          </span>
          <span className="flex items-center gap-1">
            <HelpCircle className="h-4 w-4 text-yellow-600" />
            Maybe: {counts.maybe}
          </span>
          <span className="flex items-center gap-1">
            <X className="h-4 w-4 text-red-600" />
            Not Coming: {counts.not_coming}
          </span>
          <span className="flex items-center gap-1">
            <HelpCircle className="h-4 w-4 text-gray-400" />
            No Response: {counts.no_response}
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {rsvps.map((rsvp) => (
            <div key={rsvp.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                {getRSVPIcon(rsvp.rsvp_status)}
                <span className="font-medium">@{rsvp.invitee.username}</span>
              </div>
              {getRSVPBadge(rsvp.rsvp_status)}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
