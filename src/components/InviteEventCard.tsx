import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Calendar, MapPin, Clock, User } from 'lucide-react'
import { RSVPButtons } from './RSVPButtons'

interface InviteEventCardProps {
  invite: {
    id: string
    status: string
    rsvp_status: string | null
    created_at: string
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
  onViewEvent: (eventId: string) => void
  onRSVPUpdate: () => void
}

export const InviteEventCard: React.FC<InviteEventCardProps> = ({
  invite,
  onViewEvent,
  onRSVPUpdate
}) => {
  const formatDate = (dateString: string) => {
    if (!dateString) return 'Date TBD'
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    } catch {
      return 'Invalid Date'
    }
  }

  const getRSVPBadge = (rsvpStatus: string | null) => {
    if (!rsvpStatus) return null
    const config = {
      coming: { text: 'Coming', class: 'bg-modern-blue text-white' },
      maybe: { text: 'Maybe', class: 'bg-peach text-charcoal' },
      not_coming: { text: 'Not Coming', class: 'bg-charcoal text-white' }
    }[rsvpStatus]
    
    return config ? (
      <Badge className={`${config.class} border-0 font-semibold rounded-full px-3 py-1`}>
        {config.text}
      </Badge>
    ) : null
  }

  return (
    <Card className="glass-effect border-l-4 border-l-modern-blue hover-lift rounded-2xl overflow-hidden group animate-slide-in">
      <div className="absolute inset-0 bg-gradient-to-br from-modern-blue/5 to-peach/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      <CardHeader className="relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between space-y-3 sm:space-y-0">
          <div className="flex-1">
            <CardTitle className="text-xl font-display font-bold text-charcoal mb-2">
              {invite.event.title}
            </CardTitle>
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <User className="h-4 w-4 text-modern-blue" />
              <span>Invited by <span className="font-semibold text-modern-blue">@{invite.inviter.username}</span></span>
            </div>
          </div>
          <div className="flex items-center flex-wrap gap-2">
            <Badge className="bg-green-500 text-white border-0 font-semibold rounded-full px-3 py-1">
              Auto-Accepted
            </Badge>
            {getRSVPBadge(invite.rsvp_status)}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="relative z-10 space-y-4">
        <p className="text-muted-foreground leading-relaxed">{invite.event.description}</p>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-modern-blue/10 rounded-lg">
              <Calendar className="h-4 w-4 text-modern-blue" />
            </div>
            <div>
              <div className="font-semibold text-charcoal">{formatDate(invite.event.start_date)}</div>
              {invite.event.end_date && (
                <div className="text-xs text-muted-foreground">to {formatDate(invite.event.end_date)}</div>
              )}
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-peach/20 rounded-lg">
              <MapPin className="h-4 w-4 text-charcoal" />
            </div>
            <span className="font-semibold text-charcoal">{invite.event.location}</span>
          </div>
        </div>

        <div className="flex items-center space-x-2 text-xs text-muted-foreground pt-2 border-t border-silver/30">
          <Clock className="h-3 w-3" />
          <span>Invited on {formatDate(invite.created_at)}</span>
        </div>
        
        <div className="space-y-4 pt-2">
          <Button
            onClick={() => onViewEvent(invite.event.id)}
            variant="outline"
            size="sm"
            className="w-full border-modern-blue/30 text-modern-blue hover:bg-modern-blue hover:text-white rounded-xl font-semibold transition-all duration-200"
          >
            View Event Details
          </Button>
          
          <div className="bg-muted/30 rounded-xl p-4 space-y-3">
            <p className="text-sm font-semibold text-charcoal">Will you be attending?</p>
            <RSVPButtons
              inviteId={invite.id}
              currentStatus={invite.rsvp_status}
              onStatusUpdate={onRSVPUpdate}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}