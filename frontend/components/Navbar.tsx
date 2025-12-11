import Link from 'next/link';
import styles from './Navbar.module.css';

export default function Navbar() {
    return (
        <nav className={styles.nav}>
            <div className={`container ${styles.container}`}>
                <Link href="/" className={styles.logo}>
                    Physio<span className={styles.highlight}>Flow</span>
                </Link>
                <div className={styles.links}>
                    <Link href="/" className={styles.link}>Dashboard</Link>
                    <Link href="/patients" className={styles.link}>Patients</Link>
                    <Link href="/patients/new" className={`${styles.link} ${styles.cta}`}>New Patient</Link>
                </div>
            </div>
        </nav>
    );
}
