import React, { useEffect, useState, useCallback } from 'react';
import { studentsAPI } from '../api';
import { getInitials, formatDate, statusBadge, showToast } from '../components/utils';

const DEPTS = ['Computer Science','Information Technology','Electronics','Mechanical','Civil','Mathematics','Physics','Chemistry','Commerce','Arts'];
const EMPTY = { firstName:'',lastName:'',email:'',phone:'',dateOfBirth:'',gender:'',bloodGroup:'',department:'',year:'',semester:'',section:'',status:'Active',enrollmentDate:'',address:{street:'',city:'',state:'',pincode:''},parentName:'',parentPhone:'',parentEmail:'',parentRelation:'Father' };

export default function Students() {
  const [students, setStudents] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [modal, setModal] = useState(false);
  const [viewModal, setViewModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [viewData, setViewData] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 10 });
    if (search) params.append('search', search);
    if (filterDept) params.append('department', filterDept);
    if (filterYear) params.append('year', filterYear);
    if (filterStatus) params.append('status', filterStatus);
    const res = await studentsAPI.getAll(params.toString());
    if (res?.success) { setStudents(res.data); setTotal(res.total); setPages(res.pages); }
    setLoading(false);
  }, [page, search, filterDept, filterYear, filterStatus]);

  useEffect(() => { load(); }, [load]);

  const setF = (key, val) => setForm(f => ({ ...f, [key]: val }));
  const setAddr = (key, val) => setForm(f => ({ ...f, address: { ...f.address, [key]: val } }));

  const openAdd = () => { setForm(EMPTY); setEditId(null); setModal(true); };
  const openEdit = async (id) => {
    const res = await studentsAPI.getById(id);
    if (res?.success) {
      const s = res.data;
      setForm({ ...s, dateOfBirth: s.dateOfBirth?.split('T')[0]||'', enrollmentDate: s.enrollmentDate?.split('T')[0]||'', address: s.address||{street:'',city:'',state:'',pincode:''} });
      setEditId(id); setModal(true);
    }
  };
  const openView = async (id) => {
    const res = await studentsAPI.getById(id);
    if (res?.success) { setViewData(res.data); setViewModal(true); }
  };

  const save = async () => {
    const req = ['firstName','lastName','email','phone','dateOfBirth','gender','department','year','semester','parentName','parentPhone'];
    for (const f of req) { if (!form[f]) { showToast('Fill all required fields', 'error'); return; } }
    setSaving(true);
    const res = editId ? await studentsAPI.update(editId, form) : await studentsAPI.create(form);
    setSaving(false);
    if (res?.success) { showToast(res.message); setModal(false); load(); }
    else showToast(res?.message || 'Error', 'error');
  };

  const del = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    const res = await studentsAPI.delete(id);
    if (res?.success) { showToast('Student deleted'); load(); }
    else showToast(res?.message || 'Error', 'error');
  };

  return (
    <>
      <div className="topbar">
        <div><h1>Students</h1><p>Manage all student records</p></div>
        <div className="topbar-right">
          <button className="btn btn-primary" onClick={openAdd}>+ Add Student</button>
        </div>
      </div>

      <div className="page-content">
        <div className="card">
          <div className="filters-bar">
            <input placeholder="🔍  Search name, ID, email..." value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}} style={{width:220}} />
            <select value={filterDept} onChange={e=>{setFilterDept(e.target.value);setPage(1);}}>
              <option value="">All Departments</option>
              {DEPTS.map(d=><option key={d}>{d}</option>)}
            </select>
            <select value={filterYear} onChange={e=>{setFilterYear(e.target.value);setPage(1);}}>
              <option value="">All Years</option>
              {[1,2,3,4].map(y=><option key={y} value={y}>Year {y}</option>)}
            </select>
            <select value={filterStatus} onChange={e=>{setFilterStatus(e.target.value);setPage(1);}}>
              <option value="">All Status</option>
              {['Active','Inactive','Graduated','Suspended','On Leave'].map(s=><option key={s}>{s}</option>)}
            </select>
            <button className="btn btn-ghost" onClick={()=>{setSearch('');setFilterDept('');setFilterYear('');setFilterStatus('');setPage(1);}}>Reset</button>
          </div>

          <div className="table-wrap">
            {loading ? <div className="spinner-wrap"><div className="spinner"></div></div> : (
              <table className="data-table">
                <thead><tr><th>Student</th><th>ID</th><th>Department</th><th>Year/Sem</th><th>Phone</th><th>Status</th><th>Enrolled</th><th>Actions</th></tr></thead>
                <tbody>
                  {students.length === 0 ? (
                    <tr><td colSpan={8}><div className="empty-state"><div className="empty-icon">👥</div><h3>No students found</h3><button className="btn btn-primary" onClick={openAdd}>+ Add Student</button></div></td></tr>
                  ) : students.map(s => (
                    <tr key={s._id}>
                      <td><div className="student-cell"><div className="student-avatar">{getInitials(s.firstName+' '+s.lastName)}</div><div><div className="student-name">{s.firstName} {s.lastName}</div><div className="student-sub">{s.email}</div></div></div></td>
                      <td style={{fontFamily:'monospace',fontSize:11,color:'var(--accent)'}}>{s.studentId}</td>
                      <td style={{fontSize:12}}>{s.department}</td>
                      <td>Yr {s.year} · Sem {s.semester}</td>
                      <td>{s.phone}</td>
                      <td>{statusBadge(s.status)}</td>
                      <td style={{fontSize:12}}>{formatDate(s.enrollmentDate)}</td>
                      <td><div style={{display:'flex',gap:5}}>
                        <button className="btn-icon view" onClick={()=>openView(s._id)}>👁</button>
                        <button className="btn-icon edit" onClick={()=>openEdit(s._id)}>✏️</button>
                        <button className="btn-icon delete" onClick={()=>del(s._id,s.firstName+' '+s.lastName)}>🗑</button>
                      </div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <div className="pagination">
            <span className="pagination-info">Showing {Math.min((page-1)*10+1,total)}–{Math.min(page*10,total)} of {total}</span>
            <div className="pagination-btns">
              {Array.from({length:pages},(_,i)=>i+1).map(p=>(
                <button key={p} className={`page-btn ${p===page?'active':''}`} onClick={()=>setPage(p)}>{p}</button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modal && (
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
          <div className="modal modal-lg">
            <div className="modal-header">
              <h3>{editId ? 'Edit Student' : 'Add Student'}</h3>
              <button className="modal-close" onClick={()=>setModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-section-title">Personal Information</div>
                <div className="form-group"><label>First Name *</label><input value={form.firstName} onChange={e=>setF('firstName',e.target.value)} placeholder="Rahul" /></div>
                <div className="form-group"><label>Last Name *</label><input value={form.lastName} onChange={e=>setF('lastName',e.target.value)} placeholder="Sharma" /></div>
                <div className="form-group"><label>Email *</label><input type="email" value={form.email} onChange={e=>setF('email',e.target.value)} placeholder="rahul@college.edu" /></div>
                <div className="form-group"><label>Phone *</label><input value={form.phone} onChange={e=>setF('phone',e.target.value)} placeholder="9876543210" /></div>
                <div className="form-group"><label>Date of Birth *</label><input type="date" value={form.dateOfBirth} onChange={e=>setF('dateOfBirth',e.target.value)} /></div>
                <div className="form-group"><label>Gender *</label><select value={form.gender} onChange={e=>setF('gender',e.target.value)}><option value="">Select</option><option>Male</option><option>Female</option><option>Other</option></select></div>
                <div className="form-group"><label>Blood Group</label><select value={form.bloodGroup} onChange={e=>setF('bloodGroup',e.target.value)}><option value="">Select</option>{['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(b=><option key={b}>{b}</option>)}</select></div>

                <div className="form-section-title">Academic Information</div>
                <div className="form-group"><label>Department *</label><select value={form.department} onChange={e=>setF('department',e.target.value)}><option value="">Select</option>{DEPTS.map(d=><option key={d}>{d}</option>)}</select></div>
                <div className="form-group"><label>Year *</label><select value={form.year} onChange={e=>setF('year',e.target.value)}><option value="">Select</option>{[1,2,3,4].map(y=><option key={y} value={y}>Year {y}</option>)}</select></div>
                <div className="form-group"><label>Semester *</label><select value={form.semester} onChange={e=>setF('semester',e.target.value)}><option value="">Select</option>{[1,2,3,4,5,6,7,8].map(s=><option key={s} value={s}>Sem {s}</option>)}</select></div>
                <div className="form-group"><label>Section</label><select value={form.section} onChange={e=>setF('section',e.target.value)}><option value="">Select</option>{['A','B','C','D'].map(s=><option key={s}>{s}</option>)}</select></div>
                <div className="form-group"><label>Status</label><select value={form.status} onChange={e=>setF('status',e.target.value)}>{['Active','Inactive','On Leave','Suspended','Graduated'].map(s=><option key={s}>{s}</option>)}</select></div>
                <div className="form-group"><label>Enrollment Date</label><input type="date" value={form.enrollmentDate} onChange={e=>setF('enrollmentDate',e.target.value)} /></div>

                <div className="form-section-title">Address</div>
                <div className="form-group form-full"><label>Street</label><input value={form.address?.street||''} onChange={e=>setAddr('street',e.target.value)} placeholder="123 Main St" /></div>
                <div className="form-group"><label>City</label><input value={form.address?.city||''} onChange={e=>setAddr('city',e.target.value)} placeholder="Ahmedabad" /></div>
                <div className="form-group"><label>State</label><input value={form.address?.state||''} onChange={e=>setAddr('state',e.target.value)} placeholder="Gujarat" /></div>
                <div className="form-group"><label>Pincode</label><input value={form.address?.pincode||''} onChange={e=>setAddr('pincode',e.target.value)} placeholder="380001" /></div>

                <div className="form-section-title">Parent / Guardian</div>
                <div className="form-group"><label>Parent Name *</label><input value={form.parentName} onChange={e=>setF('parentName',e.target.value)} placeholder="Suresh Sharma" /></div>
                <div className="form-group"><label>Relation</label><select value={form.parentRelation} onChange={e=>setF('parentRelation',e.target.value)}><option>Father</option><option>Mother</option><option>Guardian</option></select></div>
                <div className="form-group"><label>Parent Phone *</label><input value={form.parentPhone} onChange={e=>setF('parentPhone',e.target.value)} placeholder="9876543200" /></div>
                <div className="form-group"><label>Parent Email</label><input type="email" value={form.parentEmail} onChange={e=>setF('parentEmail',e.target.value)} placeholder="parent@email.com" /></div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save Student'}</button>
            </div>
          </div>
        </div>
      )}

      {/* View Modal */}
      {viewModal && viewData && (
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setViewModal(false)}>
          <div className="modal modal-lg">
            <div className="modal-header"><h3>Student Profile</h3><button className="modal-close" onClick={()=>setViewModal(false)}>✕</button></div>
            <div className="modal-body">
              <div style={{display:'flex',alignItems:'center',gap:18,marginBottom:22,padding:18,background:'var(--bg-hover)',borderRadius:12}}>
                <div style={{width:60,height:60,borderRadius:14,background:'linear-gradient(135deg,#6366f1,#8b5cf6)',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'Syne,sans-serif',fontSize:20,fontWeight:800,color:'white'}}>{getInitials(viewData.firstName+' '+viewData.lastName)}</div>
                <div style={{flex:1}}><div style={{fontFamily:'Syne,sans-serif',fontSize:19,fontWeight:700,color:'var(--text-primary)'}}>{viewData.firstName} {viewData.lastName}</div><div style={{fontSize:12,color:'var(--text-muted)',marginTop:3}}>{viewData.studentId} · {viewData.department}</div></div>
                {statusBadge(viewData.status)}
              </div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
                {[['Email',viewData.email],['Phone',viewData.phone],['DOB',formatDate(viewData.dateOfBirth)],['Gender',viewData.gender],['Blood Group',viewData.bloodGroup||'—'],['Section',viewData.section||'—'],['Year',`Year ${viewData.year}`],['Semester',`Sem ${viewData.semester}`],['Enrolled',formatDate(viewData.enrollmentDate)],['Parent',`${viewData.parentName} (${viewData.parentRelation})`],['Parent Phone',viewData.parentPhone],['City',viewData.address?.city||'—']].map(([l,v])=>(
                  <div key={l} style={{background:'var(--bg-hover)',borderRadius:8,padding:'10px 14px'}}>
                    <div style={{fontSize:10,color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.5px',marginBottom:3}}>{l}</div>
                    <div style={{fontSize:13,color:'var(--text-primary)',fontWeight:500}}>{v}</div>
                  </div>
                ))}
              </div>
              <div style={{marginTop:16,display:'flex',gap:8,justifyContent:'flex-end'}}>
                <button className="btn btn-ghost" onClick={()=>setViewModal(false)}>Close</button>
                <button className="btn btn-primary" onClick={()=>{setViewModal(false);openEdit(viewData._id);}}>Edit Student</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
