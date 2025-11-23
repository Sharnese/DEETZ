import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Upload, Image as ImageIcon, X } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface ImageUploadProps {
  title: string
  currentImage?: string
  onImageChange: (url: string) => void
  folder?: string
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  title,
  currentImage,
  onImageChange,
  folder = 'admin'
}) => {
  const [imageUrl, setImageUrl] = useState(currentImage || '')
  const { toast } = useToast()

  const handleUrlChange = (url: string) => {
    setImageUrl(url)
    onImageChange(url)
  }

  const removeImage = () => {
    setImageUrl('')
    onImageChange('')
  }

  const useDefaultImage = () => {
    const defaultUrl = folder === 'backgrounds' 
      ? 'https://d64gsuwffb70l.cloudfront.net/6849d05664f8b91449e7efa4_1750946656965_c393f5fd.png'
      : 'https://via.placeholder.com/200x100/374151/ffffff?text=LOGO'
    
    setImageUrl(defaultUrl)
    onImageChange(defaultUrl)
    toast({
      title: 'Success',
      description: `Default ${folder === 'backgrounds' ? 'background' : 'logo'} applied`
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ImageIcon className="h-5 w-5" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label>Enter Image URL</Label>
          <Input
            type="url"
            value={imageUrl}
            onChange={(e) => handleUrlChange(e.target.value)}
            placeholder="https://example.com/image.jpg"
          />
        </div>

        <div>
          <Button 
            onClick={useDefaultImage}
            variant="outline"
            className="w-full"
          >
            Use Default {folder === 'backgrounds' ? 'Background' : 'Logo'}
          </Button>
        </div>
        
        {imageUrl && (
          <div>
            <Label>Preview</Label>
            <div className="relative border rounded-lg overflow-hidden">
              <img 
                src={imageUrl} 
                alt={`${title} preview`}
                className={`w-full object-cover ${
                  folder === 'logos' ? 'h-20' : 'h-32'
                }`}
                onError={() => {
                  toast({
                    title: 'Error',
                    description: 'Failed to load image',
                    variant: 'destructive'
                  })
                }}
              />
              <Button
                onClick={removeImage}
                variant="destructive"
                size="sm"
                className="absolute top-2 right-2"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}