import React, { useEffect, useState, useCallback } from 'react';
import { coursesAPI } from '../api';
import { showToast } from '../components/utils';

const DEPTS = ['Computer Science','Information Technology','Electronics','Mechanical','Civil','Mathematics','Physics','Chemistry'];
const EMPTY = { courseName:'',courseCode:'',department:'',semester:'',credits:'',maxStudents:60,instructor:'',instructorEmail:'',schedule:{days:'',time:'',room:''},isActive:true,description:'' };

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (filterDept) params.append('department', filterDept);
    const res = await coursesAPI.getAll(params.toString());
    if (res?.success) setCourses(res.data);
    setLoading(false);
  }, [search, filterDept]);

  useEffect(() => { load(); }, [load]);

  const setF = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const openAdd = () => { setForm(EMPTY); setEditId(null); setModal(true); };
  const openEdit = async (id) => {
    const res = await coursesAPI.getById(id);
    if (res?.success) {
      const c = res.data;
      setForm({ ...c, schedule: { days: c.schedule?.days?.join(', ')||'', time: c.schedule?.time||'', room: c.schedule?.room||'' } });
      setEditId(id); setModal(true);
    }
  };

  const save = async () => {
    if (!form.courseName || !form.courseCode || !form.department || !form.semester || !form.credits || !form.instructor) {
      return showToast('Fill all required fields', 'error');
    }
    setSaving(true);
    const data = { ...form, courseCode: form.courseCode.toUpperCase(), semester: parseInt(form.semester), credits: parseInt(form.credits), maxStudents: parseInt(form.maxStudents)||60,
      schedule: { days: form.schedule.days ? form.schedule.days.split(',').map(d=>d.trim()) : [], time: form.schedule.time, room: form.schedule.room }
    };
    const res = editId ? await coursesAPI.update(editId, data) : await coursesAPI.create(data);
    setSaving(false);
    if (res?.success) { showToast(res.message); setModal(false); load(); }
    else showToast(res?.message || 'Error', 'error');
  };

  const del = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    const res = await coursesAPI.delete(id);
    if (res?.success) { showToast('Course deleted'); load(); }
    else showToast(res?.message || 'Error', 'error');
  };

  const deptColors = { 'Computer Science':'#6366f1','Information Technology':'#8b5cf6','Electronics':'#f59e0b','Mechanical':'#10b981','Mathematics':'#3b82f6','Physics':'#ef4444','Chemistry':'#f97316','Civil':'#06b6d4' };

  return (
    <>
      <div className="topbar">
        <div><h1>Courses</h1><p>Manage course catalog and schedules</p></div>
        <div className="topbar-right"><button className="btn btn-primary" onClick={openAdd}>+ Add Course</button></div>
      </div>
      <div className="page-content">
        <div className="card">
          <div className="filters-bar">
            <input placeholder="🔍  Search courses..." value={search} onChange={e=>setSearch(e.target.value)} style={{width:200}} />
            <select value={filterDept} onChange={e=>setFilterDept(e.target.value)}>
              <option value="">All Departments</option>
              {DEPTS.map(d=><option key={d}>{d}</option>)}
            </select>
          </div>
          <div className="table-wrap">
            {loading ? <div className="spinner-wrap"><div className="spinner"></div></div> : (
              <table className="data-table">
                <thead><tr><th>Course</th><th>Code</th><th>Department</th><th>Sem</th><th>Credits</th><th>Instructor</th><th>Schedule</th><th>Enrolled</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {courses.length === 0 ? (
                    <tr><td colSpan={10}><div className="empty-state"><div className="empty-icon">📚</div><h3>No courses</h3><button className="btn btn-primary" onClick={openAdd}>+ Add Course</button></div></td></tr>
                  ) : courses.map(c => {
                    const col = deptColors[c.department] || '#6366f1';
                    const enrolled = c.enrolledStudents?.length || 0;
                    const pct = Math.round(enrolled / (c.maxStudents||60) * 100);
                    return (
                      <tr key={c._id}>
                        <td style={{fontWeight:500,color:'var(--text-primary)',fontSize:13}}>{c.courseName}</td>
                        <td><span style={{fontFamily:'monospace',fontSize:11,color:col,background:col+'22',padding:'2px 8px',borderRadius:4}}>{c.courseCode}</span></td>
                        <td style={{fontSize:11}}>{c.department}</td>
                        <td>Sem {c.semester}</td>
                        <td style={{fontWeight:600,color:'var(--text-primary)'}}>{c.credits} cr</td>
                        <td style={{fontSize:11}}>{c.instructor}</td>
                        <td style={{fontSize:11,color:'var(--text-muted)'}}>{c.schedule?.time||'—'}<br/>{c.schedule?.room||''}</td>
                        <td>
                          <div style={{fontSize:11,marginBottom:3}}>{enrolled}/{c.maxStudents||60}</div>
                          <div style={{width:50,height:4,background:'var(--bg-hover)',borderRadius:50,overflow:'hidden'}}><div style={{height:'100%',width:`${pct}%`,background:pct>80?'var(--danger)':'var(--success)',borderRadius:50}}></div></div>
                        </td>
                        <td><span className={`badge ${c.isActive ? 'badge-success' : 'badge-danger'}`}>{c.isActive ? 'Active' : 'Inactive'}</span></td>
                        <td><div style={{display:'flex',gap:5}}>
                          <button className="btn-icon edit" onClick={()=>openEdit(c._id)}>✏️</button>
                          <button className="btn-icon delete" onClick={()=>del(c._id,c.courseName)}>🗑</button>
                        </div></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
          <div className="modal modal-lg">
            <div className="modal-header"><h3>{editId ? 'Edit Course' : 'Add Course'}</h3><button className="modal-close" onClick={()=>setModal(false)}>✕</button></div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group form-full"><label>Course Name *</label><input value={form.courseName} onChange={e=>setF('courseName',e.target.value)} placeholder="Data Structures" /></div>
                <div className="form-group"><label>Course Code *</label><input value={form.courseCode} onChange={e=>setF('courseCode',e.target.value)} placeholder="CS301" /></div>
                <div className="form-group"><label>Department *</label><select value={form.department} onChange={e=>setF('department',e.target.value)}><option value="">Select</option>{DEPTS.map(d=><option key={d}>{d}</option>)}</select></div>
                <div className="form-group"><label>Semester *</label><select value={form.semester} onChange={e=>setF('semester',e.target.value)}><option value="">Select</option>{[1,2,3,4,5,6,7,8].map(s=><option key={s} value={s}>Sem {s}</option>)}</select></div>
                <div className="form-group"><label>Credits *</label><input type="number" value={form.credits} onChange={e=>setF('credits',e.target.value)} placeholder="3" min="1" max="6" /></div>
                <div className="form-group"><label>Max Students</label><input type="number" value={form.maxStudents} onChange={e=>setF('maxStudents',e.target.value)} placeholder="60" /></div>
                <div className="form-group"><label>Instructor *</label><input value={form.instructor} onChange={e=>setF('instructor',e.target.value)} placeholder="Prof. Ramesh Patel" /></div>
                <div className="form-group"><label>Instructor Email</label><input type="email" value={form.instructorEmail} onChange={e=>setF('instructorEmail',e.target.value)} placeholder="prof@college.edu" /></div>
                <div className="form-group"><label>Schedule Days</label><input value={form.schedule.days} onChange={e=>setF('schedule',{...form.schedule,days:e.target.value})} placeholder="Mon, Wed, Fri" /></div>
                <div className="form-group"><label>Time</label><input value={form.schedule.time} onChange={e=>setF('schedule',{...form.schedule,time:e.target.value})} placeholder="10:00 - 11:00 AM" /></div>
                <div className="form-group"><label>Room</label><input value={form.schedule.room} onChange={e=>setF('schedule',{...form.schedule,room:e.target.value})} placeholder="Room 301" /></div>
                <div className="form-group"><label>Status</label><select value={form.isActive} onChange={e=>setF('isActive',e.target.value==='true')}><option value="true">Active</option><option value="false">Inactive</option></select></div>
                <div className="form-group form-full"><label>Description</label><textarea rows={2} value={form.description} onChange={e=>setF('description',e.target.value)} placeholder="Brief description..." /></div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={save} disabled={saving}>{saving?'Saving…':'Save Course'}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
