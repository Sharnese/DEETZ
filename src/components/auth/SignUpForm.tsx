import React, { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, Mail, Lock, User, CheckCircle } from 'lucide-react'

type SignUpFormProps = {
  onToggleMode: () => void
}

export const SignUpForm: React.FC<SignUpFormProps> = ({ onToggleMode }) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const { signUp } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    const { error } = await signUp(email, password, firstName, lastName)
    
    if (error) {
      setError(error)
    } else {
      setSuccess(true)
    }
    setLoading(false)
  }

  if (success) {
    return (
      <div className="text-center space-y-4 animate-bounce-in">
        <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-xl font-bold text-text mb-3">
          Check Your Email
        </h2>
        <p className="text-text/70 mb-4 text-sm leading-relaxed">
          We've sent you a confirmation link. Please check your email to complete registration!
        </p>
        <Button 
          onClick={onToggleMode} 
          className="bg-neutral hover:bg-gray-100 text-text border border-gray-200 rounded-xl h-10 px-6 font-medium"
        >
          Back to Sign In
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-text mb-1">
          Join DEETZ
        </h2>
        <p className="text-text/70 text-sm">
          Create your account
        </p>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="firstName" className="text-text font-medium text-sm">
              First Name
            </Label>
            <Input
              id="firstName"
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
              className="bg-neutral border-gray-200 text-text placeholder:text-text/50 focus:border-primary rounded-xl h-10"
              placeholder="John"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lastName" className="text-text font-medium text-sm">
              Last Name
            </Label>
            <Input
              id="lastName"
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
              className="bg-neutral border-gray-200 text-text placeholder:text-text/50 focus:border-primary rounded-xl h-10"
              placeholder="Doe"
            />
          </div>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="email" className="text-text font-medium text-sm">
            Email
          </Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="bg-neutral border-gray-200 text-text placeholder:text-text/50 focus:border-primary rounded-xl h-10"
            placeholder="john@example.com"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="password" className="text-text font-medium text-sm">
            Password
          </Label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="bg-neutral border-gray-200 text-text placeholder:text-text/50 focus:border-primary rounded-xl h-10"
            placeholder="Create password"
          />
        </div>
        
        {error && (
          <Alert className="bg-accent/10 border-accent/20 text-accent">
            <AlertDescription className="text-sm">{error}</AlertDescription>
          </Alert>
        )}
        
        <Button 
          type="submit" 
          disabled={loading} 
          className="w-full bg-primary hover:bg-primary/90 text-white font-semibold h-10 rounded-xl"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Creating...
            </>
          ) : (
            'Create Account'
          )}
        </Button>
        
        <div className="text-center pt-3">
          <button
            type="button"
            onClick={onToggleMode}
            className="text-text/70 hover:text-primary font-medium text-sm"
          >
            Have an account? <span className="text-primary font-semibold">Sign in</span>
          </button>
        </div>
      </form>
    </div>
  )
}