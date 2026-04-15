import React, { useEffect, useState } from 'react';
import { studentsAPI, coursesAPI, attendanceAPI } from '../api';
import { getInitials, formatDate, statusBadge } from '../components/utils';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [courses, setCourses] = useState([]);
  const [att, setAtt] = useState({ present: 0, absent: 0, late: 0, total: 0 });
  const now = new Date();
  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  useEffect(() => {
    Promise.all([
      studentsAPI.getStats(),
      coursesAPI.getAll(),
      attendanceAPI.getTodayStats()
    ]).then(([s, c, a]) => {
      if (s?.success) setStats(s.data);
      if (c?.success) setCourses(c.data.filter(x => x.isActive));
      if (a?.success) setAtt(a.data);
    });
  }, []);

  const colors = ['#6366f1','#10b981','#f59e0b','#3b82f6','#ef4444','#8b5cf6'];

  return (
    <>
      <div className="topbar">
        <div>
          <h1>Dashboard</h1>
          <p>{days[now.getDay()]}, {months[now.getMonth()]} {now.getDate()}, {now.getFullYear()}</p>
        </div>
      </div>
      <div className="page-content">
        <div className="stats-grid">
          {[
            { label: 'Total Students', value: stats?.total ?? '—', icon: '👥', cls: 'purple', trend: 'Enrolled' },
            { label: 'Active Courses', value: courses.length || '—', icon: '📚', cls: 'green', trend: 'Running' },
            { label: 'Present Today', value: att.present, icon: '📅', cls: 'amber', trend: att.total > 0 ? Math.round(att.present/att.total*100)+'%' : 'Today' },
            { label: 'Active Students', value: stats?.active ?? '—', icon: '🎓', cls: 'blue', trend: 'Active' },
          ].map(s => (
            <div className="stat-card" key={s.label}>
              <div className="stat-card-top">
                <div className={`stat-card-icon ${s.cls}`}>{s.icon}</div>
                <span className="stat-trend">{s.trend}</span>
              </div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
          <div className="card">
            <div className="card-header">
              <h3>Recent Students</h3>
            </div>
            {!stats ? (
              <div className="spinner-wrap"><div className="spinner"></div></div>
            ) : stats.recentStudents?.length === 0 ? (
              <div className="empty-state"><p>No students yet. Run npm run seed.</p></div>
            ) : (
              stats.recentStudents?.map(s => (
                <div key={s._id} style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 18px', borderBottom:'1px solid var(--border)' }}>
                  <div className="student-avatar">{getInitials(s.firstName+' '+s.lastName)}</div>
                  <div style={{ flex:1 }}>
                    <div className="student-name">{s.firstName} {s.lastName}</div>
                    <div className="student-sub">{s.department} · Year {s.year}</div>
                  </div>
                  {statusBadge(s.status)}
                </div>
              ))
            )}
          </div>

          <div className="card">
            <div className="card-header"><h3>Students by Department</h3></div>
            <div className="card-body">
              {stats?.byDepartment?.map((d, i) => {
                const pct = stats.total > 0 ? Math.round(d.count / stats.total * 100) : 0;
                return (
                  <div key={d._id} style={{ marginBottom: 12 }}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
                      <span style={{ fontSize:12, color:'var(--text-secondary)' }}>{d._id}</span>
                      <span style={{ fontSize:12, fontWeight:600, color:'var(--text-primary)' }}>{d.count} <span style={{ color:'var(--text-muted)', fontWeight:400 }}>({pct}%)</span></span>
                    </div>
                    <div style={{ height:5, background:'var(--bg-hover)', borderRadius:50, overflow:'hidden' }}>
                      <div style={{ height:'100%', width:`${pct}%`, background:colors[i%colors.length], borderRadius:50, transition:'width 0.8s' }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="card" style={{ marginTop: 18 }}>
          <div className="card-header"><h3>Today's Attendance</h3></div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)' }}>
            {[
              { label:'Present', val:att.present, color:'var(--success)', pct: att.total>0?Math.round(att.present/att.total*100):0 },
              { label:'Absent', val:att.absent, color:'var(--danger)', pct: att.total>0?Math.round(att.absent/att.total*100):0 },
              { label:'Late', val:att.late, color:'var(--warning)', pct: att.total>0?Math.round(att.late/att.total*100):0 },
            ].map((a, i) => (
              <div key={a.label} style={{ padding:'18px 22px', textAlign:'center', borderRight: i < 2 ? '1px solid var(--border)' : 'none' }}>
                <div style={{ fontFamily:'Syne,sans-serif', fontSize:28, fontWeight:800, color:a.color }}>{a.val}</div>
                <div style={{ fontSize:11, color:'var(--text-muted)', marginTop:3 }}>{a.label} ({a.pct}%)</div>
                <div style={{ height:4, background:'var(--bg-hover)', borderRadius:50, overflow:'hidden', marginTop:8 }}>
                  <div style={{ height:'100%', width:`${a.pct}%`, background:a.color, borderRadius:50 }}></div>
                </div>
              </div>
            ))}
          </div>
          {att.total === 0 && (
            <div className="empty-state" style={{ padding:20 }}>
              <p>No attendance marked today.</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
