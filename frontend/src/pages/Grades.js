import React, { useEffect, useState, useCallback } from 'react';
import { gradesAPI, studentsAPI, coursesAPI } from '../api';
import { getInitials, gradeChip, showToast } from '../components/utils';

const EXAM_TYPES = ['Internal 1','Internal 2','Mid Term','Final','Assignment','Lab'];
const EMPTY = { student:'', course:'', examType:'', semester:'', marksObtained:'', totalMarks:100, remarks:'' };

export default function Grades() {
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('grades');
  const [filterExam, setFilterExam] = useState('');
  const [filterSem, setFilterSem] = useState('');
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [studentsList, setStudentsList] = useState([]);
  const [coursesList, setCoursesList] = useState([]);
  // Report
  const [reportStudents, setReportStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [report, setReport] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);

  const loadGrades = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filterExam) params.append('examType', filterExam);
    if (filterSem) params.append('semester', filterSem);
    const res = await gradesAPI.getAll(params.toString());
    if (res?.success) setGrades(res.data);
    setLoading(false);
  }, [filterExam, filterSem]);

  useEffect(() => { loadGrades(); }, [loadGrades]);

  const openAdd = async () => {
    setForm(EMPTY); setEditId(null);
    const [s, c] = await Promise.all([studentsAPI.getAll('limit=200'), coursesAPI.getAll()]);
    if (s?.success) setStudentsList(s.data);
    if (c?.success) setCoursesList(c.data);
    setModal(true);
  };

  const openEdit = async (grade) => {
    const [s, c] = await Promise.all([studentsAPI.getAll('limit=200'), coursesAPI.getAll()]);
    if (s?.success) setStudentsList(s.data);
    if (c?.success) setCoursesList(c.data);
    setForm({
      student: grade.student?._id || '',
      course: grade.course?._id || '',
      examType: grade.examType || '',
      semester: grade.semester || '',
      marksObtained: grade.marksObtained ?? '',
      totalMarks: grade.totalMarks ?? 100,
      remarks: grade.remarks || ''
    });
    setEditId(grade._id);
    setModal(true);
  };

  const setF = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const save = async () => {
    const { student, course, examType, semester, marksObtained, totalMarks } = form;
    if (!student || !course || !examType || !semester || marksObtained === '') return showToast('Fill all required fields', 'error');
    if (parseFloat(marksObtained) > parseFloat(totalMarks)) return showToast('Marks cannot exceed total marks', 'error');
    setSaving(true);
    const data = { ...form, semester: parseInt(semester), marksObtained: parseFloat(marksObtained), totalMarks: parseFloat(totalMarks) };
    const res = editId ? await gradesAPI.update(editId, data) : await gradesAPI.create(data);
    setSaving(false);
    if (res?.success) { showToast(res.message); setModal(false); loadGrades(); }
    else showToast(res?.message || 'Error', 'error');
  };

  const del = async (id) => {
    if (!window.confirm('Delete this grade record?')) return;
    const res = await gradesAPI.delete(id);
    if (res?.success) { showToast('Grade deleted'); loadGrades(); }
    else showToast(res?.message || 'Error', 'error');
  };

  const loadStudentsForReport = async () => {
    const res = await studentsAPI.getAll('limit=200');
    if (res?.success) setReportStudents(res.data);
  };

  const loadReport = async () => {
    if (!selectedStudent) return showToast('Select a student', 'error');
    setReportLoading(true);
    const res = await gradesAPI.getReport(selectedStudent);
    setReportLoading(false);
    if (res?.success) setReport(res.data);
    else showToast('Error loading report', 'error');
  };

  useEffect(() => { if (tab === 'report') loadStudentsForReport(); }, [tab]);

  const cgpaColor = (cgpa) => cgpa >= 8 ? 'var(--success)' : cgpa >= 6 ? 'var(--warning)' : 'var(--danger)';
  const cgpaLabel = (cgpa) => cgpa >= 8 ? '🏆 Distinction' : cgpa >= 6 ? '✅ First Class' : cgpa >= 4 ? '📋 Pass' : '❌ Fail';

  return (
    <>
      <div className="topbar">
        <div><h1>Grades</h1><p>Manage marks, grades, and report cards</p></div>
        <div className="topbar-right"><button className="btn btn-primary" onClick={openAdd}>+ Add Grade</button></div>
      </div>
      <div className="page-content">
        <div className="tab-row">
          <button className={`tab-btn ${tab==='grades'?'active':''}`} onClick={()=>setTab('grades')}>All Grades</button>
          <button className={`tab-btn ${tab==='report'?'active':''}`} onClick={()=>setTab('report')}>Report Card</button>
        </div>

        {tab === 'grades' && (
          <div className="card">
            <div className="filters-bar">
              <select value={filterExam} onChange={e=>setFilterExam(e.target.value)}>
                <option value="">All Exams</option>
                {EXAM_TYPES.map(e=><option key={e}>{e}</option>)}
              </select>
              <select value={filterSem} onChange={e=>setFilterSem(e.target.value)}>
                <option value="">All Semesters</option>
                {[1,2,3,4,5,6,7,8].map(s=><option key={s} value={s}>Sem {s}</option>)}
              </select>
            </div>
            <div className="table-wrap">
              {loading ? <div className="spinner-wrap"><div className="spinner"></div></div> : (
                <table className="data-table">
                  <thead><tr><th>Student</th><th>Course</th><th>Exam</th><th>Sem</th><th>Marks</th><th>%</th><th>Grade</th><th>Points</th><th>Actions</th></tr></thead>
                  <tbody>
                    {grades.length === 0 ? (
                      <tr><td colSpan={9}><div className="empty-state"><div className="empty-icon">🏆</div><h3>No grades yet</h3><button className="btn btn-primary" onClick={openAdd}>+ Add Grade</button></div></td></tr>
                    ) : grades.map(g => {
                      const pct = Math.round(g.marksObtained / g.totalMarks * 100);
                      return (
                        <tr key={g._id}>
                          <td><div className="student-cell">
                            <div className="student-avatar">{g.student ? getInitials(g.student.firstName+' '+g.student.lastName) : '?'}</div>
                            <div><div className="student-name">{g.student ? g.student.firstName+' '+g.student.lastName : '—'}</div><div className="student-sub">{g.student?.studentId||''}</div></div>
                          </div></td>
                          <td style={{fontSize:12}}>{g.course?.courseName||'—'}</td>
                          <td><span className="badge badge-purple" style={{fontSize:10}}>{g.examType}</span></td>
                          <td>Sem {g.semester}</td>
                          <td style={{fontWeight:500,color:'var(--text-primary)'}}>{g.marksObtained}/{g.totalMarks}</td>
                          <td>
                            <div style={{display:'flex',alignItems:'center',gap:7}}>
                              <div style={{width:46,height:4,background:'var(--bg-hover)',borderRadius:50,overflow:'hidden'}}>
                                <div style={{height:'100%',width:`${pct}%`,background:pct>=75?'var(--success)':pct>=50?'var(--warning)':'var(--danger)',borderRadius:50}}></div>
                              </div>
                              <span style={{fontSize:11}}>{pct}%</span>
                            </div>
                          </td>
                          <td>{gradeChip(g.grade)}</td>
                          <td style={{fontWeight:600,color:'var(--text-primary)'}}>{g.gradePoint}</td>
                          <td><div style={{display:'flex',gap:5}}>
                            <button className="btn-icon edit" onClick={()=>openEdit(g)}>✏️</button>
                            <button className="btn-icon delete" onClick={()=>del(g._id)}>🗑</button>
                          </div></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {tab === 'report' && (
          <div className="card">
            <div className="card-header"><h3>Student Report Card</h3></div>
            <div className="card-body">
              <div style={{display:'flex',gap:10,marginBottom:20}}>
                <select value={selectedStudent} onChange={e=>setSelectedStudent(e.target.value)} style={{flex:1,background:'var(--bg-hover)',border:'1px solid var(--border)',borderRadius:8,padding:'9px 12px',color:'var(--text-primary)',fontSize:13,outline:'none',fontFamily:'DM Sans,sans-serif'}}>
                  <option value="">Select a student...</option>
                  {reportStudents.map(s=><option key={s._id} value={s._id}>{s.firstName} {s.lastName} ({s.studentId})</option>)}
                </select>
                <button className="btn btn-primary" onClick={loadReport}>Generate Report</button>
              </div>

              {reportLoading && <div className="spinner-wrap"><div className="spinner"></div></div>}

              {report && !reportLoading && (
                <>
                  <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:22,padding:'18px 20px',background:'var(--bg-hover)',borderRadius:12}}>
                    <div>
                      <div style={{fontSize:11,color:'var(--text-muted)',letterSpacing:'0.5px',marginBottom:4}}>CUMULATIVE GRADE POINT AVERAGE</div>
                      <div style={{fontFamily:'Syne,sans-serif',fontSize:42,fontWeight:800,color:cgpaColor(report.cgpa)}}>{report.cgpa}</div>
                    </div>
                    <div style={{textAlign:'right'}}>
                      <div style={{fontSize:13,color:'var(--text-muted)'}}>{report.semesterReports.length} semester{report.semesterReports.length!==1?'s':''} completed</div>
                      <div style={{fontSize:13,color:cgpaColor(report.cgpa),marginTop:5}}>{cgpaLabel(report.cgpa)}</div>
                    </div>
                  </div>

                  {report.semesterReports.map(sem => (
                    <div key={sem.semester} style={{marginBottom:22}}>
                      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:10}}>
                        <div style={{fontFamily:'Syne,sans-serif',fontSize:14,fontWeight:700,color:'var(--text-primary)'}}>Semester {sem.semester}</div>
                        <div style={{display:'flex',alignItems:'center',gap:16}}>
                          <span style={{fontSize:12,color:'var(--text-muted)'}}>Credits: {sem.totalCredits}</span>
                          <span style={{fontFamily:'Syne,sans-serif',fontSize:16,fontWeight:700,color:'var(--accent)'}}>SGPA: {sem.sgpa}</span>
                        </div>
                      </div>
                      <table className="data-table">
                        <thead><tr><th>Course</th><th>Exam</th><th>Marks</th><th>%</th><th>Grade</th><th>Points</th></tr></thead>
                        <tbody>
                          {sem.grades.map(g => {
                            const pct = Math.round(g.marksObtained / g.totalMarks * 100);
                            return (
                              <tr key={g._id}>
                                <td style={{fontSize:12}}>{g.course?.courseName||'—'}</td>
                                <td><span className="badge badge-purple" style={{fontSize:10}}>{g.examType}</span></td>
                                <td>{g.marksObtained}/{g.totalMarks}</td>
                                <td>{pct}%</td>
                                <td>{gradeChip(g.grade)}</td>
                                <td style={{fontWeight:600}}>{g.gradePoint}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ))}
                </>
              )}

              {!report && !reportLoading && (
                <div className="empty-state"><div className="empty-icon">🏆</div><p>Select a student to generate their report card</p></div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Grade Modal */}
      {modal && (
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
          <div className="modal">
            <div className="modal-header"><h3>{editId?'Edit Grade':'Add Grade'}</h3><button className="modal-close" onClick={()=>setModal(false)}>✕</button></div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group form-full">
                  <label>Student *</label>
                  <select value={form.student} onChange={e=>setF('student',e.target.value)}>
                    <option value="">Select student...</option>
                    {studentsList.map(s=><option key={s._id} value={s._id}>{s.firstName} {s.lastName} ({s.studentId})</option>)}
                  </select>
                </div>
                <div className="form-group form-full">
                  <label>Course *</label>
                  <select value={form.course} onChange={e=>setF('course',e.target.value)}>
                    <option value="">Select course...</option>
                    {coursesList.map(c=><option key={c._id} value={c._id}>{c.courseName} ({c.courseCode})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Exam Type *</label>
                  <select value={form.examType} onChange={e=>setF('examType',e.target.value)}>
                    <option value="">Select</option>
                    {EXAM_TYPES.map(e=><option key={e}>{e}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Semester *</label>
                  <select value={form.semester} onChange={e=>setF('semester',e.target.value)}>
                    <option value="">Select</option>
                    {[1,2,3,4,5,6,7,8].map(s=><option key={s} value={s}>Sem {s}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Marks Obtained *</label>
                  <input type="number" value={form.marksObtained} onChange={e=>setF('marksObtained',e.target.value)} placeholder="78" min="0" />
                </div>
                <div className="form-group">
                  <label>Total Marks *</label>
                  <input type="number" value={form.totalMarks} onChange={e=>setF('totalMarks',e.target.value)} placeholder="100" min="1" />
                </div>
                <div className="form-group form-full">
                  <label>Remarks</label>
                  <input value={form.remarks} onChange={e=>setF('remarks',e.target.value)} placeholder="Good performance" />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={save} disabled={saving}>{saving?'Saving…':'Save Grade'}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
