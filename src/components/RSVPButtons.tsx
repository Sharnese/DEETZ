import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Check, HelpCircle, X } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useToast } from '@/hooks/use-toast'

interface RSVPButtonsProps {
  inviteId: string
  currentStatus: string | null
  onStatusUpdate: () => void
}

export const RSVPButtons: React.FC<RSVPButtonsProps> = ({
  inviteId,
  currentStatus,
  onStatusUpdate
}) => {
  const [updating, setUpdating] = useState(false)
  const { toast } = useToast()

  const updateRSVP = async (status: 'coming' | 'maybe' | 'not_coming') => {
    setUpdating(true)
    try {
      const { error } = await supabase
        .from('invites')
        .update({ rsvp_status: status })
        .eq('id', inviteId)

      if (error) throw error

      const statusText = {
        coming: 'Coming',
        maybe: 'Maybe',
        not_coming: 'Not Coming'
      }[status]

      toast({
        title: 'RSVP Updated',
        description: `You marked yourself as "${statusText}"`
      })

      onStatusUpdate()
    } catch (error) {
      console.error('Error updating RSVP:', error)
      toast({
        title: 'Error',
        description: 'Failed to update RSVP status',
        variant: 'destructive'
      })
    } finally {
      setUpdating(false)
    }
  }

  const getButtonVariant = (status: string) => {
    return currentStatus === status ? 'default' : 'outline'
  }

  const getButtonClass = (status: string) => {
    if (currentStatus === status) {
      switch (status) {
        case 'coming': return 'bg-blue-600 hover:bg-blue-700 text-white'
        case 'maybe': return 'bg-yellow-600 hover:bg-yellow-700 text-white'
        case 'not_coming': return 'bg-black hover:bg-gray-800 text-white'
      }
    } else {
      // For outline variants, ensure proper colors
      switch (status) {
        case 'coming': return 'border-blue-600 text-blue-600 hover:bg-blue-50'
        case 'maybe': return 'border-yellow-600 text-yellow-600 hover:bg-yellow-50'
        case 'not_coming': return 'border-black text-black hover:bg-gray-50'
      }
    }
    return ''
  }

  return (
    <div className="flex gap-2 flex-wrap">
      <Button
        onClick={() => updateRSVP('coming')}
        disabled={updating}
        size="sm"
        variant={getButtonVariant('coming')}
        className={getButtonClass('coming')}
      >
        <Check className="h-4 w-4 mr-1" />
        Going
      </Button>
      <Button
        onClick={() => updateRSVP('maybe')}
        disabled={updating}
        size="sm"
        variant={getButtonVariant('maybe')}
        className={getButtonClass('maybe')}
      >
        <HelpCircle className="h-4 w-4 mr-1" />
        Maybe
      </Button>
      <Button
        onClick={() => updateRSVP('not_coming')}
        disabled={updating}
        size="sm"
        variant={getButtonVariant('not_coming')}
        className={getButtonClass('not_coming')}
      >
        <X className="h-4 w-4 mr-1" />
        Can't Go
      </Button>
    </div>
  )
}