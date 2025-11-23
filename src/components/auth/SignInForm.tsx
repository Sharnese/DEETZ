import React, { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, Mail, Lock } from 'lucide-react'

type SignInFormProps = {
  onToggleMode: () => void
}

export const SignInForm: React.FC<SignInFormProps> = ({ onToggleMode }) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { signIn } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    const { error } = await signIn(email, password)
    
    if (error) {
      setError(error)
    }
    setLoading(false)
  }

  return (
    <div className="space-y-5">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-text mb-1">
          Welcome Back
        </h2>
        <p className="text-text/70 text-sm">
          Sign in to continue
        </p>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email" className="text-text font-medium flex items-center gap-2">
            <Mail className="w-4 h-4 text-primary" />
            Email
          </Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="bg-neutral border-gray-200 text-text placeholder:text-text/50 focus:border-primary focus:ring-primary/20 rounded-xl h-11"
            placeholder="Enter your email"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="password" className="text-text font-medium flex items-center gap-2">
            <Lock className="w-4 h-4 text-primary" />
            Password
          </Label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="bg-neutral border-gray-200 text-text placeholder:text-text/50 focus:border-primary focus:ring-primary/20 rounded-xl h-11"
            placeholder="Enter your password"
          />
        </div>
        
        {error && (
          <Alert className="bg-accent/10 border-accent/20 text-accent">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        
        <Button 
          type="submit" 
          disabled={loading} 
          className="w-full bg-primary hover:bg-primary/90 text-white font-semibold h-11 rounded-xl shadow-sm transition-all duration-200"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Signing In...
            </>
          ) : (
            'Sign In'
          )}
        </Button>
        
        <div className="text-center pt-3">
          <button
            type="button"
            onClick={onToggleMode}
            className="text-text/70 hover:text-primary font-medium transition-colors duration-200 text-sm"
          >
            Don't have an account? <span className="text-primary font-semibold">Sign up</span>
          </button>
        </div>
      </form>
    </div>
  )
}