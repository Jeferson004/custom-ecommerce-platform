import { useEffect, useRef, useState } from 'react';
import { supabase } from '../configs/supabase';
import { AuthContext } from '../contexts/AuthContext';

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [authError, setAuthError] = useState('');

    const currentUserIdRef = useRef(null);
    const requestIdRef = useRef(0);

    useEffect(() => {
        let active = true;

        async function syncSession(sessionUser) {
            const requestId = ++requestIdRef.current;
            const isLatest = () => active && requestId === requestIdRef.current;

            if (!sessionUser) {
                currentUserIdRef.current = null;
                setUser(null);
                setProfile(null);
                setLoading(false);
                return;
            }

            const { data, error } = await supabase
                .from('profiles')
                .select('id, role')
                .eq('id', sessionUser.id)
                .single();

            // A newer request exists, so let it finish and clear loading.
            if (!isLatest()) return;

            if (error) {
                console.error('Failed to load profile:', error.message);
                currentUserIdRef.current = null;
                setUser(null);
                setProfile(null);
                setAuthError('Unable to retrieve your account information.');
                setLoading(false);
                return;
            }

            currentUserIdRef.current = sessionUser.id;
            setUser(sessionUser);
            setProfile(data);
            setAuthError('');
            setLoading(false);
        }

        async function initializeAuth() {
            try {
                const { data, error } = await supabase.auth.getSession();

                if (error) throw error;

                await syncSession(data.session?.user ?? null);
            } catch (error) {
                console.error('Authentication initialization failed:', error);
                if (active) setLoading(false);
            }
        }

        initializeAuth();

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === 'INITIAL_SESSION') return;

            const nextUser = session?.user ?? null;

            // Same user re-confirmed or token refreshed: nothing to reload.
            if (nextUser && nextUser.id === currentUserIdRef.current) return;

            // Runs synchronously, before Login's await resolves, so route guards wait.
            if (nextUser) {
                setAuthError('');
                setLoading(true);
            }

            // Keep the callback fast; run Supabase calls after it returns.
            setTimeout(() => {
                syncSession(nextUser);
            }, 0);
        });

        return () => {
            active = false;
            subscription.unsubscribe();
        };
    }, []);

    async function logout() {
        const { error } = await supabase.auth.signOut();

        if (error) throw error;
    }

    const value = {
        user,
        profile,
        loading,
        authError,
        logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}