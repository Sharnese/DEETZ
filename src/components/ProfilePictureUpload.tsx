import React, { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Camera, Upload, X } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { supabase } from '@/lib/supabase'

type ProfilePictureUploadProps = {
  currentAvatarUrl?: string
  userId: string
  firstName?: string
  lastName?: string
  onUploadComplete: (url: string) => void
}

export const ProfilePictureUpload: React.FC<ProfilePictureUploadProps> = ({
  currentAvatarUrl,
  userId,
  firstName = '',
  lastName = '',
  onUploadComplete
}) => {
  const [avatarUrl, setAvatarUrl] = useState(currentAvatarUrl || '')
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    event.preventDefault()
    event.stopPropagation()
    
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: 'Invalid file type',
        description: 'Please select an image file',
        variant: 'destructive'
      })
      return
    }

    // Validate file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: 'File too large',
        description: 'Please select an image under 5MB',
        variant: 'destructive'
      })
      return
    }

    await uploadFile(file)
  }

  const uploadFile = async (file: File) => {
    setUploading(true)
    try {
      // Convert file to base64 and store in profiles table directly
      const reader = new FileReader()
      reader.onload = async (e) => {
        const base64 = e.target?.result as string
        
        // Update profile in database with base64 image
        const { error: updateError } = await supabase
          .from('profiles')
          .update({ avatar_url: base64 })
          .eq('id', userId)

        if (updateError) {
          console.error('Update error:', updateError)
          toast({
            title: 'Upload failed',
            description: 'Failed to update profile picture. Please try again.',
            variant: 'destructive'
          })
        } else {
          setAvatarUrl(base64)
          onUploadComplete(base64)
          toast({
            title: 'Success',
            description: 'Profile picture updated successfully!'
          })
        }
        setUploading(false)
      }
      reader.onerror = () => {
        toast({
          title: 'Upload failed',
          description: 'Failed to read image file. Please try again.',
          variant: 'destructive'
        })
        setUploading(false)
      }
      reader.readAsDataURL(file)
    } catch (error) {
      console.error('Upload error:', error)
      toast({
        title: 'Upload failed',
        description: 'Failed to upload image. Please try again.',
        variant: 'destructive'
      })
      setUploading(false)
    }
  }

  const handleRemovePhoto = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ avatar_url: null })
        .eq('id', userId)

      if (error) throw error

      setAvatarUrl('')
      onUploadComplete('')
      toast({
        title: 'Success',
        description: 'Profile picture removed'
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to remove profile picture',
        variant: 'destructive'
      })
    }
  }

  const handleUploadClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    fileInputRef.current?.click()
  }

  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="relative">
        <Avatar className="h-24 w-24">
          <AvatarImage src={avatarUrl} />
          <AvatarFallback className="text-lg">{initials || 'U'}</AvatarFallback>
        </Avatar>
        
        {avatarUrl && (
          <Button
            type="button"
            variant="destructive"
            size="sm"
            className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
            onClick={handleRemovePhoto}
          >
            <X className="h-3 w-3" />
          </Button>
        )}
      </div>

      <div className="flex flex-col items-center space-y-2">
        <Button
          type="button"
          variant="outline"
          onClick={handleUploadClick}
          disabled={uploading}
          className="flex items-center space-x-2"
        >
          {uploading ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
          <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
        </Button>
        
        <p className="text-sm text-muted-foreground text-center">
          Click to select an image from your device
        </p>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />
    </div>
  )
}