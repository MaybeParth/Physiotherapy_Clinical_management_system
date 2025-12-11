'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import styles from './Navbar.module.css';

export default function Navbar() {
    const { user, logout } = useAuth();

    return (
        <nav className={styles.nav}>
            <div className={`container ${styles.container}`}>
                <Link href="/" className={styles.logo}>
                    Physio<span className={styles.highlight}>Flow</span>
                </Link>

                {user ? (
                    <div className={styles.links}>
                        <Link href="/" className={styles.link}>Dashboard</Link>
                        <Link href="/schedule" className={styles.link}>Schedule</Link>
                        <Link href="/patients" className={styles.link}>Patients</Link>
                        <Link href="/profile" className={styles.link}>My Profile</Link>
                        <button
                            onClick={logout}
                            className={`${styles.link}`}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem' }}
                        >
                            Logout
                        </button>
                        <Link href="/patients/new" className={`${styles.link} ${styles.cta}`}>New Patient</Link>
                    </div>
                ) : (
                    <div className={styles.links}>
                        <Link href="/login" className={styles.link}>Login</Link>
                    </div>
                )}
            </div>
        </nav>
    );
}
