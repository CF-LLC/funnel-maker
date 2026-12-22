'use client'

import { trackEvent } from '@/lib/site-events/client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { authCallbackUrl } from '@/lib/auth-urls'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { GoogleButton } from '@/components/auth/google-button'
import { EmailCodeSignIn } from '@/components/auth/email-code-signin'
import { templates } from '@/data/templates'
import { Turnstile, turnstileSiteKeySet } from '@/components/turnstile'
import { TRIAL_NOTE } from '@/lib/trial/copy'
import { useCallback } from 'react'

export function RegisterForm({ trial = false }: { trial?: boolean }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [emailExists, setEmailExists] = useState(false)
  const [loading, setLoading] = useState(false)
  const [template, setTemplate] = useState<string>('book-call')
  const [wishTool, setWishTool] = useState('')
  const [captchaToken, setCaptchaToken] = useState('')
  const [showCode, setShowCode] = useState(false)
  const onToken = useCallback((t: string) => setCaptchaToken(t), [])
  const router = useRouter()
  const supabase = createClient()

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setEmailExists(false)
    setLoading(true)

    // Validate password strength
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.')
      setLoading(false)
      return
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.')
      setLoading(false)
      return
    }

    trackEvent('signup_started', { method: 'password' })
    try {
      setSuccess('Creating your account...')
      
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: authCallbackUrl(),
          // Turnstile token for Supabase Auth's built-in captcha (only sent when a site key is configured)
          ...(turnstileSiteKeySet ? { captchaToken } : {}),
          data: { template, ...(wishTool.trim() ? { wish_tool: wishTool.trim().slice(0, 500) } : {}) },
        },
      })

      if (error) {
        // Check for specific error types and provide helpful messages
        if (error.message.includes('already registered') || 
            error.message.includes('already exists') || 
            error.message.includes('User already registered')) {
          setEmailExists(true)
          setSuccess('')
        } else if (error.message.includes('Password should be at least')) {
          setError('Password must be at least 6 characters long.')
          setSuccess('')
        } else if (error.message.includes('invalid email')) {
          setError('Please enter a valid email address.')
          setSuccess('')
        } else if (error.message.includes('network')) {
          setError('Network error. Please check your internet connection and try again.')
          setSuccess('')
        } else if (error.message.includes('rate limit')) {
          setError('Too many signup attempts. Please wait a few minutes and try again.')
          setSuccess('')
        } else {
          setError(error.message || 'Failed to create account. Please try again.')
          setSuccess('')
        }
        setLoading(false)
        return
      }

      if (data.user) {
        // Supabase returns an empty identities list for an already-registered email: not a new signup.
        if ((data.user.identities?.length ?? 1) > 0) trackEvent('signup_completed', { method: 'password' })
        // The profile row is created server-side by the fm_on_auth_user_created DB trigger.
        // When email confirmation is on there is no session yet, so never write tables from the client here.
        if (!data.session) {
          setSuccess('Account created! Check your email and click the confirmation link, then sign in.')
          setLoading(false)
          return
        }
        try {
          setSuccess('Account created! Setting up your profile...')
          // Server-side, idempotent safety net (service role); never blocks signup.
          await fetch('/api/auth/ensure-profile', { method: 'POST' }).catch(() => null)

          // Send welcome email in the background
          fetch('/api/emails/welcome', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: data.user.email }),
          }).catch(console.error)

          setSuccess('Success! Redirecting to your dashboard...')
          await new Promise(resolve => setTimeout(resolve, 800))
          window.location.href = '/dashboard'
        } catch (setupError) {
          console.error('User setup error:', setupError)
          window.location.href = '/dashboard'
        }
      }
    } catch (err) {
      console.error('Registration error:', err)
      setError('An unexpected error occurred. Please try again later.')
      setSuccess('')
      setLoading(false)
    }
  }

return (
    <div className="min-h-screen flex items-center justify-center bg-app p-4">
      <Card className="w-full max-w-md overflow-hidden shadow-xl shadow-violet-500/10">
        <div className="h-1.5 bg-brand" />
        <CardHeader>
          <CardTitle className="text-2xl">Create your SaaS Nation account</CardTitle>
          <CardDescription>One account for every SaaS Nation tool</CardDescription>
          {trial && (
            <p data-trial-note className="pt-2 text-sm leading-relaxed text-muted-foreground">
              {TRIAL_NOTE}
            </p>
          )}
        </CardHeader>
        <form onSubmit={handleRegister}>
          <CardContent className="space-y-4">
            {emailExists && (
              <Alert variant="destructive">
                <AlertDescription>
                  This email is already registered.{' '}
                  <Link href="/auth/login" className="text-primary hover:underline font-semibold">
                    Sign in instead
                  </Link>
                </AlertDescription>
              </Alert>
            )}
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            {success && (
              <Alert className="bg-green-50 text-green-900 border-green-200">
                <AlertDescription>{success}</AlertDescription>
              </Alert>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="text-base"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                autoComplete="new-password"
                className="text-base"
              />
              <p className="text-xs text-muted-foreground">
                Must be at least 6 characters
              </p>
            </div>
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium mb-1">What do you want to build first?</legend>
              {templates.map((t) => (
                <label key={t.id} className={`flex gap-3 items-start border rounded-lg p-3 cursor-pointer ${template === t.id ? 'border-primary bg-primary/5' : ''}`}>
                  <input type="radio" name="template" value={t.id} checked={template === t.id} onChange={() => setTemplate(t.id)} className="mt-1" />
                  <span>
                    <span className="block font-medium text-sm">{t.name}</span>
                    <span className="block text-xs text-muted-foreground">{t.description}</span>
                  </span>
                </label>
              ))}
            </fieldset>
            <div className="space-y-2">
              <label htmlFor="wish_tool" className="text-sm font-medium">What tool do you wish you had? <span className="text-muted-foreground font-normal">(optional)</span></label>
              <textarea id="wish_tool" name="wish_tool" value={wishTool} onChange={(e) => setWishTool(e.target.value)} maxLength={500} rows={2}
                placeholder="e.g. simple invoices, a booking page, client check-ins…" className="w-full rounded-md border bg-background px-3 py-2 text-base" />
            </div>
            <Turnstile onToken={onToken} />
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </Button>
            <p className="text-sm text-center text-muted-foreground">
              Already have an account?{' '}
              <Link href="/auth/login" className="text-primary hover:underline">
                Sign in
              </Link>
            </p>
          </CardFooter>
        </form>
        <CardContent className="space-y-3 pt-0">
          <div className="flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
          <GoogleButton mode="signup" onError={setError} />
          {showCode ? (
            <EmailCodeSignIn mode="signup" initialEmail={email} metadata={{ template, ...(wishTool.trim() ? { wish_tool: wishTool.trim().slice(0, 500) } : {}) }} />
          ) : (
            <Button type="button" variant="outline" className="w-full" onClick={() => setShowCode(true)} data-testid="show-email-code">
              Sign up with an email code (no password)
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
