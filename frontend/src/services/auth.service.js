import { supabase } from './supabase'

export async function signIn(email, password) {
  const { data, error } =
    await supabase.auth.signInWithPassword({
      email: email.trim(),
      password
    })

  if (error) {
    throw new Error(error.message)
  }

  return data
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()

  if (error) {
    throw new Error(error.message)
  }
}

export async function getProfile(userId) {
  console.log('Fetching profile for:', userId)

  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, role, created_at')
    .eq('id', userId)
    .maybeSingle()

  if (error) {
    console.error('Supabase profile error:', error)

    throw new Error(
      `Profile error: ${error.message} (${error.code})`
    )
  }

  console.log('Fetched profile:', data)

  if (!data) {
    throw new Error(
      'No accessible staff profile found for this user.'
    )
  }

  if (!['coordinator', 'clinician'].includes(data.role)) {
    throw new Error(
      `Invalid staff role: ${data.role}`
    )
  }

  return data
}