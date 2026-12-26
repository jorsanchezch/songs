import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/ui/password-input'
import { listPublicUsers } from '@/lib/api'

type Mode = 'login' | 'register' | 'reset' | 'users'

export function SignInGate({
  onEnter,
  onRegister,
  onResetPassword,
}: {
  onEnter: (username: string, password: string) => Promise<void>
  onRegister: (name: string, username: string, password: string) => Promise<void>
  onResetPassword: (username: string, password: string) => Promise<void>
}) {
  const [mode, setMode] = useState<Mode>('login')
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [people, setPeople] = useState<{ name: string; username: string }[]>([])

  useEffect(() => {
    if (mode !== 'users') return
    let cancel = false
    setBusy(true)
    setError('')
    void listPublicUsers()
      .then((users) => {
        if (!cancel) setPeople(users)
      })
      .catch((reason: unknown) => {
        if (!cancel) setError(reason instanceof Error ? reason.message : 'No pude cargar los usuarios.')
      })
      .finally(() => {
        if (!cancel) setBusy(false)
      })
    return () => {
      cancel = true
    }
  }, [mode])

  const submit = async () => {
    setBusy(true)
    setError('')
    try {
      if (mode === 'register') {
        if (password.trim() !== confirm.trim()) {
          setError('Las contraseñas no coinciden.')
          return
        }
        await onRegister(name, username, password)
      } else if (mode === 'reset') {
        if (password.trim() !== confirm.trim()) {
          setError('Las contraseñas no coinciden.')
          return
        }
        await onResetPassword(username, password)
      } else {
        await onEnter(username, password)
      }
    } catch (reason) {
      const fallback =
        mode === 'register' ? 'No pude crear la cuenta.' : mode === 'reset' ? 'No pude restablecer la contraseña.' : 'No pude entrar.'
      setError(reason instanceof Error ? reason.message : fallback)
    } finally {
      setBusy(false)
    }
  }

  const canSubmit =
    mode === 'register'
      ? Boolean(name.trim() && username.trim() && password.trim() && confirm.trim())
      : mode === 'reset'
        ? Boolean(username.trim() && password.trim() && confirm.trim())
        : Boolean(username.trim() && password.trim())

  const title =
    mode === 'register'
      ? 'Crear cuenta de lectura'
      : mode === 'reset'
        ? 'Restablecer contraseña'
        : mode === 'users'
          ? 'Usuarios'
          : 'Entrar a Songbook'

  const note =
    mode === 'register'
      ? 'Crea una cuenta de solo lectura. Un Admin puede darte otro rol después.'
      : mode === 'reset'
        ? 'Escribe tu usuario y una contraseña nueva. La cuenta de Admin no se restablece aquí.'
        : mode === 'users'
          ? 'Estos son los nombres y usuarios de Songbook.'
          : 'Entra con tu usuario y contraseña. Las cuentas de lectura se pueden crear aquí.'

  return (
    <div className="mx-auto flex min-h-svh max-w-md flex-col justify-center px-4 py-16">
      <h1 className="mb-1 text-lg font-semibold">{title}</h1>
      <p className="mb-4 text-sm text-muted-foreground">{note}</p>
      {mode === 'login' && (
        <div className="mb-3 flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => setMode('users')}>
            Ver usuarios
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => setMode('reset')}>
            Restablecer contraseña
          </Button>
        </div>
      )}
      {mode === 'users' ? (
        <>
          {busy && <p className="text-sm text-muted-foreground">Cargando usuarios…</p>}
          <ul className="divide-y overflow-hidden rounded-xl border bg-card">
            {people.map((person) => (
              <li key={person.username}>
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-accent/60"
                  onClick={() => {
                    setUsername(person.username)
                    setPassword('')
                    setMode('login')
                    setError('')
                  }}
                >
                  <span className="font-medium">{person.name}</span>
                  <span className="text-sm text-muted-foreground">{person.username}</span>
                </button>
              </li>
            ))}
          </ul>
          {!busy && people.length === 0 && !error && (
            <p className="py-8 text-center text-sm text-muted-foreground">Todavía no hay usuarios.</p>
          )}
        </>
      ) : (
        <form
          className="flex flex-col gap-2"
          onSubmit={(event) => {
            event.preventDefault()
            void submit()
          }}
        >
          {mode === 'register' && (
            <Input
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                if (error) setError('')
              }}
              placeholder="Nombre"
              aria-label="Nombre"
              autoComplete="name"
            />
          )}
          <Input
            value={username}
            onChange={(event) => {
              setUsername(event.target.value)
              if (error) setError('')
            }}
            placeholder="Usuario"
            aria-label="Usuario"
            autoComplete="username"
          />
          <PasswordInput
            value={password}
            onChange={(event) => {
              setPassword(event.target.value)
              if (error) setError('')
            }}
            placeholder={mode === 'reset' ? 'Contraseña nueva' : 'Contraseña'}
            aria-label={mode === 'reset' ? 'Contraseña nueva' : 'Contraseña'}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          />
          {(mode === 'register' || mode === 'reset') && (
            <PasswordInput
              value={confirm}
              onChange={(event) => {
                setConfirm(event.target.value)
                if (error) setError('')
              }}
              placeholder="Repite la contraseña"
              aria-label="Repite la contraseña"
              autoComplete="new-password"
            />
          )}
          <Button type="submit" disabled={busy || !canSubmit}>
            {mode === 'register' ? 'Crear cuenta' : mode === 'reset' ? 'Guardar contraseña' : 'Entrar'}
          </Button>
        </form>
      )}
      {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
      <button
        type="button"
        className="mt-4 text-left text-sm text-primary underline-offset-4 hover:underline"
        onClick={() => {
          setMode((current) => (current === 'login' ? 'register' : 'login'))
          setError('')
        }}
      >
        {mode === 'login' ? 'Crear cuenta de lectura' : 'Ya tengo cuenta'}
      </button>
    </div>
  )
}
