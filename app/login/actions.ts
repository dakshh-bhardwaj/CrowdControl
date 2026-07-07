'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { createClient } from '@/utils/supabase/server'

export async function login(formData: FormData) {
    const supabase = await createClient()

    const data = {
        email: (formData.get('email') as string).trim().replace(/['"]/g, ''),
        password: formData.get('password') as string,
    }

    const { error } = await supabase.auth.signInWithPassword(data)

    if (error) {
        console.error('Login Error:', error)
        redirect(`/login?error=${encodeURIComponent(error.message)}`)
    }

    let redirectPath = '/dashboard'
    const intendedRole = formData.get('intended_role') as string

    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
        const { data: userData } = await supabase.from('users').select('role').eq('id', user.id).single()
        
        // Strict role validation based on the portal they used
        if (intendedRole === 'admin' && userData?.role !== 'admin') {
            await supabase.auth.signOut()
            redirect(`/login?role=admin&error=${encodeURIComponent('Unauthorized. Admin credentials required.')}`)
        }
        if (intendedRole === 'staff' && userData?.role !== 'staff' && userData?.role !== 'admin') {
            await supabase.auth.signOut()
            redirect(`/login?role=staff&error=${encodeURIComponent('Unauthorized. Staff credentials required.')}`)
        }

        if (userData?.role === 'admin') {
            redirectPath = '/dashboard'
        } else if (userData?.role === 'staff') {
            redirectPath = '/staff/scan'
        } else {
            redirectPath = '/user/events'
        }
    }

    revalidatePath('/', 'layout')
    redirect(redirectPath)
}

export async function signup(formData: FormData) {
    const supabase = await createClient()

    const data = {
        email: (formData.get('email') as string).trim().replace(/['"]/g, ''),
        password: formData.get('password') as string,
    }
    const fullName = formData.get('full_name') as string

    const { error } = await supabase.auth.signUp({
        ...data,
        options: {
            data: {
                full_name: fullName || '',
            }
        }
    })

    if (error) {
        console.error('Signup Error:', error)
        redirect(`/login?error=${encodeURIComponent(error.message)}`)
    }

    let redirectPath = '/user/events' // default for new signups
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
        const { data: userData } = await supabase.from('users').select('role').eq('id', user.id).single()
        if (userData?.role === 'admin') {
            redirectPath = '/dashboard'
        } else if (userData?.role === 'staff') {
            redirectPath = '/staff/scan'
        }
    }

    revalidatePath('/', 'layout')
    redirect(redirectPath)
}

export async function signout() {
    const supabase = await createClient()
    await supabase.auth.signOut()
    revalidatePath('/', 'layout')
    redirect('/')
}
