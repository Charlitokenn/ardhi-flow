import { useSignIn } from '@clerk/react'
import { useNavigate } from 'react-router-dom'
import { AppConfig } from '@renderer/config'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, Controller } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@renderer/components/ui/button'
import { Input } from '@renderer/components/ui/input'
import {
  Field,
  FieldLabel,
  FieldError,
} from '@renderer/components/ui/field'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@renderer/components/ui/card'
import { Loader2 } from 'lucide-react'
import { AppLogo } from '@renderer/components/logo'

const signInSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(1, 'Password is required').min(8, 'Password must be at least 8 characters'),
})

type SignInFormValues = z.infer<typeof signInSchema>

export default function SignInPage() {
  const { signIn, errors, fetchStatus } = useSignIn()
  const navigate = useNavigate()

  const form = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const onSubmit = async (values: SignInFormValues) => {
    const { error } = await signIn.password({
      emailAddress: values.email,
      password: values.password,
    })

    if (error) {
      console.error(JSON.stringify(error, null, 2))
      return
    }

    if (signIn.status === 'complete') {
      await signIn.finalize({
        navigate: ({ session, decorateUrl }) => {
          if (session?.currentTask) {
            console.log(session?.currentTask)
            return
          }
          const url = decorateUrl('/')
          if (url.startsWith('http')) {
            window.location.href = url
          } else {
            navigate(url, { replace: true })
          }
        },
      })
    } else if (signIn.status === 'needs_second_factor') {
      // MFA handling
    } else if (signIn.status === 'needs_client_trust') {
      const emailCodeFactor = signIn.supportedSecondFactors?.find(
        (factor) => factor.strategy === 'email_code',
      )
      if (emailCodeFactor) {
        await signIn.mfa.sendEmailCode()
      }
    } else {
      console.error('Sign-in attempt not complete:', signIn)
    }
  }

  if (signIn.status === 'needs_client_trust') {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-secondary flex items-center justify-center px-4">
        <div className="relative w-full max-w-sm">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -bottom-3 -left-2 rounded-xl bg-primary opacity-60 -rotate-6"
          />
          <Card className="relative">
            <CardHeader>
              <CardTitle>Verify your account</CardTitle>
              <CardDescription>Enter the verification code sent to your email.</CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  const formData = new FormData(e.currentTarget)
                  const code = formData.get('code') as string
                  signIn.mfa.verifyEmailCode({ code }).then(() => {
                    if (signIn.status === 'complete') {
                      signIn.finalize({
                        navigate: ({ session, decorateUrl }) => {
                          if (session?.currentTask) return
                          const url = decorateUrl('/')
                          url.startsWith('http')
                            ? (window.location.href = url)
                            : navigate(url, { replace: true })
                        },
                      })
                    }
                  })
                }}
                className="space-y-4"
              >
                <Field>
                  <FieldLabel htmlFor="code">Code</FieldLabel>
                  <Input id="code" name="code" type="text" placeholder="123456" />
                  {errors?.fields?.code && <FieldError errors={[errors.fields.code]} />}
                </Field>
                <Button type="submit" disabled={fetchStatus === 'fetching'} className="w-full">
                  {fetchStatus === 'fetching' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Verify
                </Button>
              </form>
              <div className="mt-4 flex gap-2">
                <Button variant="outline" onClick={() => signIn.mfa.sendEmailCode()} className="flex-1">
                  Resend code
                </Button>
                <Button variant="ghost" onClick={() => signIn.reset()} className="flex-1">
                  Start over
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-secondary flex items-center justify-center px-4">
      <div className="w-full max-w-6xl">
        <div className="flex items-center justify-between gap-16">
          <section className="flex-1 max-w-xl">
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-accent-foreground">
              Log in to track your finances efficiently
            </h1>
            <p className="mt-6 text-base text-slate-500 dark:text-accent-foreground leading-relaxed">
              {AppConfig.app.name} lets you keep track of your incomes without any hassle.
            </p>
          </section>

          <section className="flex-1 flex justify-center">
            <div className="relative w-full max-w-sm">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -bottom-3 -left-2 rounded-xl bg-primary opacity-60 -rotate-6"
              />
              <Card className="relative">
                <CardHeader>
                  <CardTitle className="flex items-center justify-center text-2xl font-extrabold tracking-tight text-slate-900 dark:text-accent-foreground">
                    <AppLogo className="w-36 h-auto"/>
                  </CardTitle>
                  <CardDescription className="py-2 flex items-center justify-center">
                    Sign In to your Workspace.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <Controller
                      name="email"
                      control={form.control}
                      render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel htmlFor={field.name} className="text-xs">
                            Email
                          </FieldLabel>
                          <Input
                            {...field}
                            id={field.name}
                            aria-label="email"
                            type="email"
                            placeholder="you@example.com"
                            className="py-4"
                            aria-invalid={fieldState.invalid}
                          />
                          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </Field>
                      )}
                    />
                    <Controller
                      name="password"
                      control={form.control}
                      render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel htmlFor={field.name} className="text-xs">
                            Password
                          </FieldLabel>
                          <Input
                            {...field}
                            id={field.name}
                            aria-label="password"
                            type="password"
                            placeholder="••••••••"
                            className="py-4"
                            aria-invalid={fieldState.invalid}
                          />
                          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </Field>
                      )}
                    />
                    <Button
                      type="submit"
                      disabled={fetchStatus === 'fetching'}
                      className="w-full py-2"
                    >
                      {fetchStatus === 'fetching' && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Sign In
                    </Button>
                  </form>

                  {errors && (
                    <div className="mt-4 space-y-2">
                      {errors.fields?.identifier && (
                        <p className="text-sm text-destructive">
                          {errors.fields.identifier.message}
                        </p>
                      )}
                      {errors.fields?.password && (
                        <p className="text-sm text-destructive">{errors.fields.password.message}</p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
