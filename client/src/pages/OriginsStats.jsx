import { useState, useEffect } from 'react';
import { api } from '../apiClient';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    Cell,
    PieChart,
    Pie
} from 'recharts';

const COLORS = [
    '#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#0088fe',
    '#00c49f', '#ffbb28', '#ff8042', '#a4de6c', '#d0ed57'
];

export default function OriginsStats() {
    const [data, setData] = useState([]);
    const [originStats, setOriginStats] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadStats() {
            try {
                const stats = await api('/api/v1/families/stats');

                // Transform data for Recharts
                // Data from server: [{ city: 'Tunis', origin: 'Andalusian', family_count: 5 }, ...]
                // We want: [{ city: 'Tunis', Andalusian: 5, Tripoli: 2, ... }, ...]

                const cityMap = {};
                const origins = new Set();

                stats.forEach(item => {
                    if (!cityMap[item.city]) {
                        cityMap[item.city] = { city: item.city };
                    }
                    cityMap[item.city][item.origin] = parseInt(item.family_count);
                    origins.add(item.origin);
                });

                const chartData = Object.values(cityMap);

                // Also group for Pie Charts
                const grouped = {};
                stats.forEach(item => {
                    if (!grouped[item.origin]) grouped[item.origin] = [];
                    grouped[item.origin].push({ name: item.city, value: parseInt(item.family_count) });
                });

                setData({ chartData, origins: Array.from(origins) });
                setOriginStats(grouped);
                setLoading(false);
            } catch (err) {
                console.error('Failed to load stats:', err);
                setLoading(false);
            }
        }
        loadStats();
    }, []);

    if (loading) return <div className="p-8">Loading Statistics...</div>;

    return (
        <div className="p-8">
            <div className="page-header">
                <h1 className="page-title">Origins Distribution</h1>
                <p className="page-subtitle">Number of families from each origin across different cities</p>
            </div>

            <div className="card" style={{ height: '500px', marginTop: '2rem', padding: '1.5rem' }}>
                <h2 className="card-title" style={{ marginBottom: '1.5rem' }}>Families by Origin & City</h2>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={data.chartData}
                        margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                        <XAxis
                            dataKey="city"
                            stroke="#94a3b8"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis
                            stroke="#94a3b8"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                            label={{ value: 'Number of Families', angle: -90, position: 'insideLeft', fill: '#94a3b8', fontSize: 12 }}
                        />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                            itemStyle={{ fontSize: '12px' }}
                            cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                        />
                        <Legend />
                        {data.origins.map((origin, index) => (
                            <Bar
                                key={origin}
                                dataKey={origin}
                                stackId="a"
                                fill={COLORS[index % COLORS.length]}
                                radius={index === data.origins.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]}
                            />
                        ))}
                    </BarChart>
                </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                <div className="card p-6">
                    <h3 className="text-lg font-semibold mb-4">What this shows</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">
                        This chart visualizes the geographic distribution of Tunisian families based on their historical origins.
                        Each bar represents a city, and the stacked colors show the number of distinct families in that city originating from different backgrounds
                        (e.g., Andalusian, Tripoli, Berber).
                    </p>
                </div>
                <div className="card p-6">
                    <h3 className="text-lg font-semibold mb-4">Historical Context</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">
                        Tunisia has been a melting pot of Mediterranean civilizations. From the indigenous Berber tribes to the migrations of Andalusians,
                        Ottomans, and Tripolitanians, family names often carry the story of these migrations and the socio-economic evolution of the country.
                    </p>
                </div>
            </div>

            {/* Pie Charts Section */}
            <div className="card" style={{ marginTop: '2rem' }}>
                <div className="card-header">
                    <h2 className="card-title">🌍 Geographic Distribution by Origin</h2>
                </div>
                <div style={{ padding: '1.5rem' }}>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                        gap: '2rem'
                    }}>
                        {Object.entries(originStats).map(([origin, pieData]) => (
                            <div key={origin} className="stat-card" style={{ padding: '1rem', height: '350px', display: 'flex', flexDirection: 'column' }}>
                                <h3 style={{
                                    fontSize: '0.9rem',
                                    textAlign: 'center',
                                    marginBottom: '1rem',
                                    color: '#94a3b8',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.05em'
                                }}>
                                    {origin}
                                </h3>
                                <div style={{ flex: 1, minHeight: 0 }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={pieData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={80}
                                                paddingAngle={5}
                                                dataKey="value"
                                            >
                                                {pieData.map((entry, i) => (
                                                    <Cell key={`cell-${i}`} fill={['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899'][i % 6]} />
                                                ))}
                                            </Pie>
                                            <Tooltip
                                                contentStyle={{
                                                    backgroundColor: '#1e293b',
                                                    border: '1px solid #334155',
                                                    borderRadius: '8px',
                                                    fontSize: '12px'
                                                }}
                                            />
                                            <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
