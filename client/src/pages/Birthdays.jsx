import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import api from '../utils/api';

const MONTHS = [
    { value: 'all', label: 'All Months' },
    { value: 'this_month', label: 'This Month' },
    { value: 1, label: 'Jan' },
    { value: 2, label: 'Feb' },
    { value: 3, label: 'Mar' },
    { value: 4, label: 'Apr' },
    { value: 5, label: 'May' },
    { value: 6, label: 'Jun' },
    { value: 7, label: 'Jul' },
    { value: 8, label: 'Aug' },
    { value: 9, label: 'Sep' },
    { value: 10, label: 'Oct' },
    { value: 11, label: 'Nov' },
    { value: 12, label: 'Dec' },
];

const Birthdays = () => {
    const [birthdays, setBirthdays] = useState([]);
    const [currentMonthName, setCurrentMonthName] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [monthFilter, setMonthFilter] = useState('all');

    useEffect(() => {
        const fetchBirthdays = async () => {
            try {
                const res = await api.get('/leave/birthdays');
                setBirthdays(res.data.birthdays || []);
                setCurrentMonthName(res.data.currentMonthName || '');
            } catch (err) {
                console.error('Error fetching birthdays:', err);
                setError('Failed to load team birthdays.');
            } finally {
                setLoading(false);
            }
        };

        fetchBirthdays();
    }, []);

    const todaysBirthdays = birthdays.filter((b) => b.isToday);
    const thisMonthBirthdays = birthdays.filter((b) => b.isThisMonth);
    const nextUp = birthdays.find((b) => !b.isToday) || birthdays[0] || null;

    const filteredBirthdays = birthdays.filter((b) => {
        const matchesSearch =
            !searchQuery.trim() ||
            `${b.first_name} ${b.last_name}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (b.group || '').toLowerCase().includes(searchQuery.toLowerCase());

        if (!matchesSearch) return false;
        if (monthFilter === 'all') return true;
        if (monthFilter === 'this_month') return b.isThisMonth;
        return b.month === monthFilter;
    });

    const displayedBirthdays =
        typeof monthFilter === 'number'
            ? [...filteredBirthdays].sort((a, b) => a.day - b.day)
            : filteredBirthdays;

    if (loading) {
        return (
            <div>
                <Navbar />
                <div className="loading-overlay">
                    <div className="spinner"></div>
                </div>
            </div>
        );
    }

    return (
        <div>
            <Navbar />
            <div className="container" style={styles.container}>
                {/* Header */}
                <div style={styles.header} className="fade-in">
                    <div>
                        <h1 style={styles.title}>🎂 Team Birthdays</h1>
                        <p style={styles.subtitle}>
                            Celebrate our Thusanang team — day &amp; month only
                        </p>
                    </div>
                    <div style={styles.headerBadge}>
                        <span style={styles.headerBadgeLabel}>Total Listed</span>
                        <span style={styles.headerBadgeValue}>{birthdays.length}</span>
                    </div>
                </div>

                {error && (
                    <div className="card" style={styles.errorBox}>
                        {error}
                    </div>
                )}

                {/* Today's Birthday Banner */}
                {todaysBirthdays.length > 0 && (
                    <div className="card fade-in" style={styles.todayBanner}>
                        <div style={styles.todayBannerIcon}>🎉</div>
                        <div>
                            <h2 style={styles.todayBannerTitle}>
                                Happy Birthday{todaysBirthdays.length > 1 ? 's' : ''} Today!
                            </h2>
                            <p style={styles.todayBannerText}>
                                {todaysBirthdays
                                    .map((b) => `${b.first_name} ${b.last_name} (${b.birthdayLabel})`)
                                    .join(' • ')}
                            </p>
                        </div>
                    </div>
                )}

                {/* Summary Cards */}
                <div style={styles.statsGrid} className="fade-in">
                    <div className="card" style={styles.statCard}>
                        <div style={styles.statEmoji}>🥳</div>
                        <div>
                            <h3 style={styles.statTitle}>Today</h3>
                            <p style={styles.statValue}>
                                {todaysBirthdays.length > 0
                                    ? `${todaysBirthdays.length} birthday${todaysBirthdays.length > 1 ? 's' : ''}`
                                    : 'None today'}
                            </p>
                        </div>
                    </div>

                    <div className="card" style={styles.statCard}>
                        <div style={styles.statEmoji}>📅</div>
                        <div>
                            <h3 style={styles.statTitle}>{currentMonthName || 'This Month'}</h3>
                            <p style={styles.statValue}>
                                {thisMonthBirthdays.length} birthday{thisMonthBirthdays.length !== 1 ? 's' : ''}
                            </p>
                        </div>
                    </div>

                    <div className="card" style={styles.statCard}>
                        <div style={styles.statEmoji}>🎈</div>
                        <div>
                            <h3 style={styles.statTitle}>Next Upcoming</h3>
                            <p style={styles.statValue}>
                                {nextUp ? `${nextUp.first_name} • ${nextUp.shortLabel}` : '—'}
                            </p>
                            {nextUp && (
                                <span style={styles.statSubtext}>
                                    {nextUp.isToday
                                        ? 'Today!'
                                        : nextUp.daysUntil === 1
                                            ? 'Tomorrow'
                                            : `In ${nextUp.daysUntil} days`}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="card fade-in" style={styles.filterCard}>
                    <div style={styles.filterTop}>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="Search by employee name or group (Exco, Management, Thusanang Team)..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            style={styles.searchInput}
                        />
                    </div>
                    <div style={styles.monthPills}>
                        {MONTHS.map((m) => (
                            <button
                                key={m.value}
                                type="button"
                                onClick={() => setMonthFilter(m.value)}
                                style={{
                                    ...styles.pill,
                                    ...(monthFilter === m.value ? styles.pillActive : {}),
                                }}
                            >
                                {m.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Birthdays Grid */}
                {displayedBirthdays.length === 0 ? (
                    <div className="card fade-in" style={styles.emptyState}>
                        <p style={{ margin: 0, color: '#6B7280' }}>
                            No birthdays match your current filter.
                        </p>
                    </div>
                ) : (
                    <div style={styles.grid} className="fade-in">
                        {displayedBirthdays.map((person) => (
                            <div
                                key={person.id}
                                className="card"
                                style={{
                                    ...styles.personCard,
                                    ...(person.isToday ? styles.personCardToday : {}),
                                }}
                            >
                                <div style={styles.personLeft}>
                                    <div
                                        style={{
                                            ...styles.avatar,
                                            ...(person.isToday ? styles.avatarToday : {}),
                                        }}
                                    >
                                        {person.first_name?.[0]}
                                        {person.last_name?.[0]}
                                    </div>
                                    <div>
                                        <div style={styles.personName}>
                                            {person.first_name} {person.last_name}
                                        </div>
                                        <div style={styles.personMeta}>
                                            {person.group || 'Thusanang Team'}
                                        </div>
                                    </div>
                                </div>

                                <div style={styles.personRight}>
                                    <span
                                        style={{
                                            ...styles.dateBadge,
                                            ...(person.isToday ? styles.dateBadgeToday : {}),
                                        }}
                                    >
                                        🎂 {person.birthdayLabel}
                                    </span>
                                    <span style={styles.countdown}>
                                        {person.isToday
                                            ? 'Today! 🎉'
                                            : person.daysUntil === 1
                                                ? 'Tomorrow'
                                                : `In ${person.daysUntil} days`}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

const styles = {
    container: {
        paddingTop: '2rem',
        paddingBottom: '3rem',
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '2rem',
        padding: '2rem',
        background: 'linear-gradient(135deg, #D4145A 0%, #A31047 100%)',
        borderRadius: '1rem',
        color: '#FFFFFF',
        boxShadow: '0 10px 15px -3px rgba(212, 20, 90, 0.3)',
    },
    title: {
        fontSize: '2rem',
        fontWeight: '700',
        margin: 0,
        color: '#FFFFFF',
    },
    subtitle: {
        fontSize: '1rem',
        margin: '0.5rem 0 0 0',
        opacity: 0.9,
    },
    headerBadge: {
        background: 'rgba(255, 255, 255, 0.2)',
        padding: '0.75rem 1.25rem',
        borderRadius: '0.5rem',
        textAlign: 'right',
    },
    headerBadgeLabel: {
        display: 'block',
        fontSize: '0.75rem',
        opacity: 0.9,
    },
    headerBadgeValue: {
        display: 'block',
        fontSize: '1.5rem',
        fontWeight: '700',
    },
    errorBox: {
        backgroundColor: '#FEE2E2',
        color: '#991B1B',
        border: '1px solid #FCA5A5',
        marginBottom: '1.5rem',
    },
    todayBanner: {
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        marginBottom: '1.5rem',
        background: 'linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%)',
        border: '2px solid #F59E0B',
    },
    todayBannerIcon: {
        fontSize: '2.5rem',
    },
    todayBannerTitle: {
        margin: 0,
        fontSize: '1.25rem',
        fontWeight: '700',
        color: '#92400E',
    },
    todayBannerText: {
        margin: '0.25rem 0 0 0',
        fontSize: '1rem',
        fontWeight: '600',
        color: '#78350F',
    },
    statsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.5rem',
        marginBottom: '1.5rem',
    },
    statCard: {
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
    },
    statEmoji: {
        fontSize: '2.25rem',
        width: '52px',
        height: '52px',
        borderRadius: '12px',
        backgroundColor: '#FDF2F8',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
    },
    statTitle: {
        fontSize: '0.8rem',
        color: '#6B7280',
        margin: '0 0 0.25rem 0',
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
    },
    statValue: {
        fontSize: '1.25rem',
        fontWeight: '700',
        color: '#111827',
        margin: 0,
    },
    statSubtext: {
        fontSize: '0.8rem',
        color: '#D4145A',
        fontWeight: '600',
    },
    filterCard: {
        marginBottom: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
    },
    filterTop: {
        display: 'flex',
        gap: '1rem',
    },
    searchInput: {
        maxWidth: '400px',
    },
    monthPills: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: '0.5rem',
    },
    pill: {
        padding: '0.4rem 0.85rem',
        borderRadius: '999px',
        border: '1px solid #E5E7EB',
        backgroundColor: '#F9FAFB',
        color: '#374151',
        fontSize: '0.85rem',
        fontWeight: '600',
        cursor: 'pointer',
    },
    pillActive: {
        backgroundColor: '#D4145A',
        borderColor: '#D4145A',
        color: '#FFFFFF',
    },
    emptyState: {
        textAlign: 'center',
        padding: '2.5rem',
    },
    grid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
        gap: '1rem',
    },
    personCard: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '1rem',
        padding: '1.1rem 1.25rem',
    },
    personCardToday: {
        backgroundColor: '#FFFBEB',
        border: '2px solid #F59E0B',
    },
    personLeft: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.85rem',
        minWidth: 0,
    },
    avatar: {
        width: '44px',
        height: '44px',
        borderRadius: '50%',
        backgroundColor: '#FCE7F3',
        color: '#D4145A',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: '700',
        fontSize: '0.95rem',
        flexShrink: 0,
    },
    avatarToday: {
        backgroundColor: '#F59E0B',
        color: '#FFFFFF',
    },
    personName: {
        fontWeight: '700',
        fontSize: '1rem',
        color: '#111827',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
    personMeta: {
        fontSize: '0.8rem',
        color: '#6B7280',
        marginTop: '2px',
    },
    personRight: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: '4px',
        flexShrink: 0,
    },
    dateBadge: {
        backgroundColor: '#FDF2F8',
        color: '#9D174D',
        border: '1px solid #FBCFE8',
        padding: '0.25rem 0.65rem',
        borderRadius: '999px',
        fontSize: '0.82rem',
        fontWeight: '700',
        whiteSpace: 'nowrap',
    },
    dateBadgeToday: {
        backgroundColor: '#FEF3C7',
        color: '#92400E',
        borderColor: '#F59E0B',
    },
    countdown: {
        fontSize: '0.75rem',
        color: '#6B7280',
        fontWeight: '500',
    },
};

export default Birthdays;
