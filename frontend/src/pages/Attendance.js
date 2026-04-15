import React, { useEffect, useState, useCallback } from 'react';
import { attendanceAPI, studentsAPI, coursesAPI } from '../api';
import { getInitials, formatDate, statusBadge, showToast } from '../components/utils';

export default function Attendance() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('records');
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);
  const [filterStatus, setFilterStatus] = useState('');
  const [markModal, setMarkModal] = useState(false);
  const [courses, setCourses] = useState([]);
  const [attCourse, setAttCourse] = useState('');
  const [attDate, setAttDate] = useState(new Date().toISOString().split('T')[0]);
  const [attStudents, setAttStudents] = useState([]);
  const [attMap, setAttMap] = useState({});
  const [submitting, setSubmitting] = useState(false);
  // Report tab
  const [reportStudents, setReportStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [report, setReport] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);

  const loadRecords = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filterDate) params.append('date', filterDate);
    if (filterStatus) params.append('status', filterStatus);
    const res = await attendanceAPI.getAll(params.toString());
    if (res?.success) setRecords(res.data);
    setLoading(false);
  }, [filterDate, filterStatus]);

  useEffect(() => { loadRecords(); }, [loadRecords]);

  const openMarkModal = async () => {
    const res = await coursesAPI.getAll();
    if (res?.success) setCourses(res.data.filter(c => c.isActive));
    setAttCourse(''); setAttStudents([]); setAttMap({});
    setMarkModal(true);
  };

  const loadCourseStudents = async (courseId) => {
    setAttCourse(courseId);
    if (!courseId) { setAttStudents([]); setAttMap({}); return; }
    const res = await studentsAPI.getAll('status=Active&limit=200');
    if (res?.success) {
      setAttStudents(res.data);
      const map = {};
      res.data.forEach(s => { map[s._id] = 'Present'; });
      setAttMap(map);
    }
  };

  const setStatus = (id, status) => setAttMap(m => ({ ...m, [id]: status }));
  const markAll = (status) => {
    const newMap = {};
    attStudents.forEach(s => { newMap[s._id] = status; });
    setAttMap(newMap);
  };

  const submitAttendance = async () => {
    if (!attCourse || !attDate) return showToast('Select course and date', 'error');
    if (!attStudents.length) return showToast('No students loaded', 'error');
    setSubmitting(true);
    const attendanceData = Object.entries(attMap).map(([studentId, status]) => ({ studentId, status }));
    const res = await attendanceAPI.markBulk({ courseId: attCourse, date: attDate, attendanceData });
    setSubmitting(false);
    if (res?.success) { showToast(res.message); setMarkModal(false); loadRecords(); }
    else showToast(res?.message || 'Error', 'error');
  };

  const loadStudentsForReport = async () => {
    const res = await studentsAPI.getAll('limit=200');
    if (res?.success) setReportStudents(res.data);
  };

  const loadReport = async () => {
    if (!selectedStudent) return showToast('Select a student', 'error');
    setReportLoading(true);
    const res = await attendanceAPI.getByStudent(selectedStudent);
    setReportLoading(false);
    if (res?.success) setReport(res.data);
    else showToast('Error loading report', 'error');
  };

  useEffect(() => { if (tab === 'report') loadStudentsForReport(); }, [tab]);

  return (
    <>
      <div className="topbar">
        <div><h1>Attendance</h1><p>Track and manage daily student attendance</p></div>
        <div className="topbar-right">
          <button className="btn btn-primary" onClick={openMarkModal}>📅 Mark Attendance</button>
        </div>
      </div>
      <div className="page-content">
        <div className="tab-row">
          <button className={`tab-btn ${tab==='records'?'active':''}`} onClick={()=>setTab('records')}>Records</button>
          <button className={`tab-btn ${tab==='report'?'active':''}`} onClick={()=>setTab('report')}>Student Report</button>
        </div>

        {tab === 'records' && (
          <div className="card">
            <div className="filters-bar">
              <input type="date" value={filterDate} onChange={e=>setFilterDate(e.target.value)}
                style={{background:'var(--bg-hover)',border:'1px solid var(--border)',borderRadius:8,padding:'7px 11px',color:'var(--text-primary)',fontFamily:'DM Sans,sans-serif',outline:'none'}} />
              <select value={filterStatus} onChange={e=>setFilterStatus(e.target.value)}>
                <option value="">All Status</option>
                <option>Present</option><option>Absent</option><option>Late</option><option>Excused</option>
              </select>
              <button className="btn btn-ghost" onClick={()=>{setFilterDate('');setFilterStatus('');}}>Reset</button>
            </div>
            <div className="table-wrap">
              {loading ? <div className="spinner-wrap"><div className="spinner"></div></div> : (
                <table className="data-table">
                  <thead><tr><th>Student</th><th>Student ID</th><th>Course</th><th>Department</th><th>Date</th><th>Status</th><th>Remarks</th></tr></thead>
                  <tbody>
                    {records.length === 0 ? (
                      <tr><td colSpan={7}><div className="empty-state"><div className="empty-icon">📅</div><h3>No records</h3><p>No attendance for this filter.</p><button className="btn btn-primary" onClick={openMarkModal}>Mark Now</button></div></td></tr>
                    ) : records.map(r => (
                      <tr key={r._id}>
                        <td><div className="student-cell">
                          <div className="student-avatar">{r.student ? getInitials(r.student.firstName+' '+r.student.lastName) : '?'}</div>
                          <div><div className="student-name">{r.student ? r.student.firstName+' '+r.student.lastName : 'Unknown'}</div><div className="student-sub">{r.student?.department||''}</div></div>
                        </div></td>
                        <td style={{fontFamily:'monospace',fontSize:11,color:'var(--accent)'}}>{r.student?.studentId||'—'}</td>
                        <td style={{fontSize:12}}>{r.course?.courseName||'—'}</td>
                        <td style={{fontSize:11}}>{r.student?.department||'—'}</td>
                        <td style={{fontSize:12}}>{formatDate(r.date)}</td>
                        <td>{statusBadge(r.status)}</td>
                        <td style={{fontSize:12,color:'var(--text-muted)'}}>{r.remarks||'—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {tab === 'report' && (
          <div className="card">
            <div className="card-header"><h3>Student Attendance Report</h3></div>
            <div className="card-body">
              <div style={{display:'flex',gap:10,marginBottom:20}}>
                <select value={selectedStudent} onChange={e=>setSelectedStudent(e.target.value)} style={{flex:1,background:'var(--bg-hover)',border:'1px solid var(--border)',borderRadius:8,padding:'9px 12px',color:'var(--text-primary)',fontSize:13,outline:'none',fontFamily:'DM Sans,sans-serif'}}>
                  <option value="">Select a student...</option>
                  {reportStudents.map(s=><option key={s._id} value={s._id}>{s.firstName} {s.lastName} ({s.studentId})</option>)}
                </select>
                <button className="btn btn-primary" onClick={loadReport}>View Report</button>
              </div>

              {reportLoading && <div className="spinner-wrap"><div className="spinner"></div></div>}

              {report && !reportLoading && (
                <>
                  <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:12,marginBottom:20}}>
                    {[
                      { label:'Attendance %', val:`${report.summary.percentage}%`, color: report.summary.percentage>=75?'var(--success)':report.summary.percentage>=50?'var(--warning)':'var(--danger)' },
                      { label:'Present', val:report.summary.present, color:'var(--success)' },
                      { label:'Absent', val:report.summary.absent, color:'var(--danger)' },
                      { label:'Late', val:report.summary.late, color:'var(--warning)' },
                    ].map(item=>(
                      <div key={item.label} style={{background:'var(--bg-hover)',borderRadius:10,padding:'14px 16px',textAlign:'center'}}>
                        <div style={{fontFamily:'Syne,sans-serif',fontSize:24,fontWeight:800,color:item.color}}>{item.val}</div>
                        <div style={{fontSize:11,color:'var(--text-muted)',marginTop:3}}>{item.label}</div>
                      </div>
                    ))}
                  </div>
                  {report.summary.percentage < 75 && (
                    <div style={{background:'var(--danger-light)',border:'1px solid rgba(239,68,68,0.3)',borderRadius:8,padding:'10px 14px',marginBottom:14,fontSize:13,color:'var(--danger)'}}>
                      ⚠️ Attendance below 75% — student may be barred from exams.
                    </div>
                  )}
                  <table className="data-table">
                    <thead><tr><th>Course</th><th>Date</th><th>Status</th><th>Remarks</th></tr></thead>
                    <tbody>
                      {report.records.length === 0 ? (
                        <tr><td colSpan={4}><div className="empty-state" style={{padding:20}}><p>No records yet</p></div></td></tr>
                      ) : report.records.map(r=>(
                        <tr key={r._id}>
                          <td style={{fontSize:12}}>{r.course?.courseName||'—'}</td>
                          <td style={{fontSize:12}}>{formatDate(r.date)}</td>
                          <td>{statusBadge(r.status)}</td>
                          <td style={{fontSize:12,color:'var(--text-muted)'}}>{r.remarks||'—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}

              {!report && !reportLoading && (
                <div className="empty-state"><div className="empty-icon">📊</div><p>Select a student to view their attendance report</p></div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Mark Attendance Modal */}
      {markModal && (
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setMarkModal(false)}>
          <div className="modal modal-lg">
            <div className="modal-header"><h3>Mark Attendance</h3><button className="modal-close" onClick={()=>setMarkModal(false)}>✕</button></div>
            <div className="modal-body">
              <div className="form-grid" style={{marginBottom:16}}>
                <div className="form-group">
                  <label>Course *</label>
                  <select value={attCourse} onChange={e=>loadCourseStudents(e.target.value)}>
                    <option value="">Select course...</option>
                    {courses.map(c=><option key={c._id} value={c._id}>{c.courseName} ({c.courseCode})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Date *</label>
                  <input type="date" value={attDate} onChange={e=>setAttDate(e.target.value)} />
                </div>
              </div>
              {attStudents.length > 0 && (
                <div style={{display:'flex',gap:8,marginBottom:12}}>
                  <button className="btn btn-ghost" style={{fontSize:12}} onClick={()=>markAll('Present')}>✓ All Present</button>
                  <button className="btn btn-ghost" style={{fontSize:12}} onClick={()=>markAll('Absent')}>✕ All Absent</button>
                </div>
              )}
              <div style={{border:'1px solid var(--border)',borderRadius:10,overflow:'hidden',maxHeight:360,overflowY:'auto'}}>
                {attStudents.length === 0 ? (
                  <div className="empty-state" style={{padding:30}}><p>{attCourse ? 'No active students found' : 'Select a course to load students'}</p></div>
                ) : attStudents.map(s => (
                  <div key={s._id} className="att-student-row">
                    <div className="student-avatar">{getInitials(s.firstName+' '+s.lastName)}</div>
                    <div style={{flex:1}}>
                      <div className="student-name">{s.firstName} {s.lastName}</div>
                      <div className="student-sub">{s.studentId} · {s.department}</div>
                    </div>
                    <div className="att-btn-group">
                      {['Present','Absent','Late'].map(st=>(
                        <button key={st} className={`att-btn ${st.toLowerCase()} ${attMap[s._id]===st?'selected':''}`} onClick={()=>setStatus(s._id,st)}>
                          {st[0]}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={()=>setMarkModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={submitAttendance} disabled={submitting}>{submitting?'Submitting…':'Submit Attendance'}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
