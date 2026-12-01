import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CalendarRange,
  CheckCircle2,
  Download,
  Layers,
  PlusCircle,
  RefreshCw,
  ShieldAlert,
  UserMinus,
  Users,
} from 'lucide-react';
import {
  INITIAL_ASSIGNMENTS,
  INITIAL_BRANDS,
  INITIAL_EMPLOYEES,
  INITIAL_PODS,
  PROCESSES,
  PUBLIC_HOLIDAYS,
  RULE_TYPES,
} from './data/seedData';
import {
  exportRosterToCSV,
  generateMonthlyRoster,
  recommendBackups,
  validateRoster,
} from './utils/rosterEngine';

const MONTHS = [
  { label: 'December 2026', year: 2026, month: 11 },
  { label: 'January 2027', year: 2027, month: 0 },
  { label: 'February 2027', year: 2027, month: 1 },
];

const NEXT_STATUS = {
  WORK: 'WEEK_OFF',
  WEEK_OFF: 'LEAVE',
  LEAVE: 'WORK',
};

export default function App() {
  const [selectedMonthIdx, setSelectedMonthIdx] = useState(0);
  const [pods] = useState(INITIAL_PODS);
  const [brands, setBrands] = useState(INITIAL_BRANDS);
  const [employees, setEmployees] = useState(INITIAL_EMPLOYEES);
  const [assignments, setAssignments] = useState(INITIAL_ASSIGNMENTS);
  const [holidays] = useState(PUBLIC_HOLIDAYS);

  const [activeTab, setActiveTab] = useState('company');
  const [selectedPodId, setSelectedPodId] = useState('all');
  const [selectedBrandId, setSelectedBrandId] = useState('all');
  const [selectedProcess, setSelectedProcess] = useState('CS');
  const [selectedEmpId, setSelectedEmpId] = useState('emp-1');

  const [simEmpId, setSimEmpId] = useState('emp-1');
  const [simDate, setSimDate] = useState('2026-12-07');

  const [showAssignPanel, setShowAssignPanel] = useState(false);
  const [assignEmpId, setAssignEmpId] = useState('emp-8');
  const [assignBrandId, setAssignBrandId] = useState('brand-1');
  const [assignProcess, setAssignProcess] = useState('CS');

  // Dynamic Brand creation state
  const [showNewBrandPanel, setShowNewBrandPanel] = useState(false);
  const [newBrandName, setNewBrandName] = useState('');
  const [newBrandPodId, setNewBrandPodId] = useState('pod-1');
  const [newBrandRule, setNewBrandRule] = useState(RULE_TYPES.DAYS_365);
  const [newBrandMinStaff, setNewBrandMinStaff] = useState(1);
  const [newBrandOwnerId, setNewBrandOwnerId] = useState('emp-8');

  const monthConfig = MONTHS[selectedMonthIdx];

  const [rosterState, setRosterState] = useState(() =>
    generateMonthlyRoster({
      year: MONTHS[0].year,
      monthZeroIndexed: MONTHS[0].month,
      employees: INITIAL_EMPLOYEES,
      assignments: INITIAL_ASSIGNMENTS,
      brands: INITIAL_BRANDS,
      holidays: PUBLIC_HOLIDAYS,
    })
  );

  const handleRegenerate = (idx = selectedMonthIdx) => {
    const m = MONTHS[idx];
    setRosterState(
      generateMonthlyRoster({
        year: m.year,
        monthZeroIndexed: m.month,
        employees,
        assignments,
        brands,
        holidays,
      })
    );
  };

  const handleMonthChange = (e) => {
    const idx = Number(e.target.value);
    setSelectedMonthIdx(idx);
    const m = MONTHS[idx];
    setSimDate(`${m.year}-${String(m.month + 1).padStart(2, '0')}-07`);
    setRosterState(
      generateMonthlyRoster({
        year: m.year,
        monthZeroIndexed: m.month,
        employees,
        assignments,
        brands,
        holidays,
      })
    );
  };

  const handleCellClick = (empId, dateStr) => {
    setRosterState((prev) => {
      const current = prev.roster[empId]?.[dateStr]?.status;
      if (!current || current === 'HOLIDAY') return prev;
      const nextStatus = NEXT_STATUS[current] || 'WORK';
      return {
        ...prev,
        roster: {
          ...prev.roster,
          [empId]: {
            ...prev.roster[empId],
            [dateStr]: {
              status: nextStatus,
              reason: `Manually set to ${nextStatus}`,
            },
          },
        },
      };
    });
  };

  const handleSimulateLeave = () => {
    setEmployees((prev) =>
      prev.map((emp) =>
        emp.id === simEmpId && !emp.leaves.includes(simDate)
          ? { ...emp, leaves: [...emp.leaves, simDate] }
          : emp
      )
    );

    setRosterState((prev) => {
      if (!prev.roster[simEmpId]?.[simDate]) return prev;
      return {
        ...prev,
        roster: {
          ...prev.roster,
          [simEmpId]: {
            ...prev.roster[simEmpId],
            [simDate]: {
              status: 'LEAVE',
              reason: 'Simulated Sudden Leave',
            },
          },
        },
      };
    });
  };

  const handleAddAssignment = (e) => {
    e.preventDefault();
    setAssignments((prev) => {
      const existingIdx = prev.findIndex(
        (a) => a.employeeId === assignEmpId && a.brandId === assignBrandId
      );
      if (existingIdx >= 0) {
        const updated = [...prev];
        const currentProcs = updated[existingIdx].processes || [];
        if (!currentProcs.includes(assignProcess)) {
          updated[existingIdx] = {
            ...updated[existingIdx],
            processes: [...currentProcs, assignProcess],
          };
        }
        return updated;
      }
      return [
        ...prev,
        {
          id: `asg-${Date.now()}`,
          employeeId: assignEmpId,
          brandId: assignBrandId,
          processes: [assignProcess],
          isPrimaryOwner: false,
        },
      ];
    });
  };

  const handleCreateBrand = (e) => {
    e.preventDefault();
    if (!newBrandName.trim()) return;
    const brandId = `brand-${Date.now()}`;
    const createdBrand = {
      id: brandId,
      name: newBrandName.trim(),
      podId: newBrandPodId,
      ruleType: newBrandRule,
      minStaffPerDay: Number(newBrandMinStaff) || 1,
      processes: ['CS', 'ACC'],
    };

    setBrands((prev) => [...prev, createdBrand]);
    setAssignments((prev) => [
      ...prev,
      {
        id: `asg-${Date.now()}`,
        employeeId: newBrandOwnerId,
        brandId,
        processes: ['CS', 'ACC'],
        isPrimaryOwner: true,
      },
    ]);
    setNewBrandName('');
    setShowNewBrandPanel(false);
  };

  const updateBrandRule = (brandId, newRule) => {
    setBrands((prev) =>
      prev.map((b) => (b.id === brandId ? { ...b, ruleType: newRule } : b))
    );
  };

  const { conflicts, dailyBrandCoverage } = useMemo(
    () =>
      validateRoster({
        dates: rosterState.dates,
        roster: rosterState.roster,
        employees,
        assignments,
        brands,
        holidays,
      }),
    [rosterState, employees, assignments, brands, holidays]
  );

  const visibleEmployees = useMemo(() => {
    if (activeTab === 'pod' && selectedPodId !== 'all') {
      return employees.filter((e) => e.podId === selectedPodId);
    }
    if (activeTab === 'employee') {
      return employees.filter((e) => e.id === selectedEmpId);
    }
    return employees;
  }, [activeTab, selectedPodId, selectedEmpId, employees]);

  const visibleBrands = useMemo(() => {
    if (activeTab === 'brand' && selectedBrandId !== 'all') {
      return brands.filter((b) => b.id === selectedBrandId);
    }
    return brands;
  }, [activeTab, selectedBrandId, brands]);

  return (
    <div className="app-container">
      <header className="hero-header">
        <div className="brand-mark">
          <div className="brand-icon">
            <CalendarRange size={22} />
          </div>
          <div>
            <h1>RosterPulse Command</h1>
            <p>
              Multi-Brand Operations Scheduler • {employees.length} Staff • {brands.length} Brands • {pods.length} Pods
            </p>
          </div>
        </div>

        <div className="controls">
          <select value={selectedMonthIdx} onChange={handleMonthChange}>
            {MONTHS.map((m, i) => (
              <option key={m.label} value={i}>
                {m.label}
              </option>
            ))}
          </select>

          <button
            className="btn-secondary"
            onClick={() => {
              setShowNewBrandPanel((s) => !s);
              setShowAssignPanel(false);
            }}
          >
            <PlusCircle size={15} />
            New Brand
          </button>

          <button
            className="btn-secondary"
            onClick={() => {
              setShowAssignPanel((s) => !s);
              setShowNewBrandPanel(false);
            }}
          >
            <Layers size={15} />
            Assignments
          </button>

          <button
            className="btn-secondary"
            onClick={() =>
              exportRosterToCSV({
                monthLabel: monthConfig.label,
                dates: rosterState.dates,
                employees,
                roster: rosterState.roster,
                pods,
              })
            }
          >
            <Download size={15} />
            Export CSV
          </button>

          <button className="btn-primary" onClick={() => handleRegenerate(selectedMonthIdx)}>
            <RefreshCw size={15} />
            Generate Roster
          </button>
        </div>
      </header>

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            <span className="label">Active Workforce</span>
            <span className="stat-icon-box">
              <Users size={16} />
            </span>
          </div>
          <div className="value">{employees.length}</div>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span className="label">Client Brands</span>
            <span className="stat-icon-box">
              <Building2 size={16} />
            </span>
          </div>
          <div className="value">{brands.length}</div>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span className="label">Operational Pods</span>
            <span className="stat-icon-box">
              <Layers size={16} />
            </span>
          </div>
          <div className="value">{pods.length}</div>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span className="label">Coverage Gaps</span>
            <span
              className="stat-icon-box"
              style={{
                background: conflicts.length ? 'rgba(225, 29, 72, 0.12)' : 'rgba(5, 150, 105, 0.12)',
                color: conflicts.length ? '#e11d48' : '#059669',
              }}
            >
              <ShieldAlert size={16} />
            </span>
          </div>
          <div className="value" style={{ color: conflicts.length ? '#e11d48' : '#059669' }}>
            {conflicts.length}
          </div>
        </div>
      </section>

      {showNewBrandPanel && (
        <form className="assign-panel" onSubmit={handleCreateBrand}>
          <strong>Add Brand Dynamically:</strong>
          <input
            type="text"
            placeholder="Brand name (e.g. NovaD2C)"
            value={newBrandName}
            onChange={(e) => setNewBrandName(e.target.value)}
            required
          />
          <select value={newBrandPodId} onChange={(e) => setNewBrandPodId(e.target.value)}>
            {pods.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <select value={newBrandRule} onChange={(e) => setNewBrandRule(e.target.value)}>
            <option value={RULE_TYPES.DAYS_365}>365_DAYS</option>
            <option value={RULE_TYPES.NO_HOLIDAYS}>NO_HOLIDAYS</option>
            <option value={RULE_TYPES.NO_SUN_NO_HOLIDAY}>NO_SUN_NO_HOLIDAY</option>
          </select>
          <input
            type="number"
            min="1"
            max="5"
            value={newBrandMinStaff}
            onChange={(e) => setNewBrandMinStaff(e.target.value)}
            style={{ width: '70px' }}
          />
          <select value={newBrandOwnerId} onChange={(e) => setNewBrandOwnerId(e.target.value)}>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                Owner: {emp.name}
              </option>
            ))}
          </select>
          <button type="submit" className="btn-primary">
            Create Brand
          </button>
        </form>
      )}

      {showAssignPanel && (
        <form className="assign-panel" onSubmit={handleAddAssignment}>
          <strong>Assign Process:</strong>
          <select value={assignEmpId} onChange={(e) => setAssignEmpId(e.target.value)}>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.name}
              </option>
            ))}
          </select>
          <select value={assignBrandId} onChange={(e) => setAssignBrandId(e.target.value)}>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          <select value={assignProcess} onChange={(e) => setAssignProcess(e.target.value)}>
            {PROCESSES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <button type="submit" className="btn-primary">
            Save Assignment
          </button>
        </form>
      )}

      <div className="sim-bar">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#92400e' }}>
          <UserMinus size={16} />
          Change Simulator:
        </span>
        <select value={simEmpId} onChange={(e) => setSimEmpId(e.target.value)}>
          {employees.map((emp) => {
            const empAsg = assignments.filter((a) => a.employeeId === emp.id);
            const brandNames = empAsg
              .map((a) => brands.find((b) => b.id === a.brandId)?.name)
              .filter(Boolean)
              .join(', ');
            return (
              <option key={emp.id} value={emp.id}>
                {emp.name} ({brandNames || 'Unassigned'})
              </option>
            );
          })}
        </select>

        <input type="date" value={simDate} onChange={(e) => setSimDate(e.target.value)} />

        <button className="btn-danger" onClick={handleSimulateLeave}>
          Simulate Leave
        </button>
        <span style={{ color: '#78350f', fontSize: '12px', marginLeft: 'auto' }}>
          Click any roster cell to cycle <strong>W → WO → L</strong>
        </span>
      </div>

      {conflicts.length > 0 ? (
        <div className="conflict-box">
          <div className="conflict-header">
            <h3>
              <AlertTriangle size={17} />
              Active Scheduling Conflicts ({conflicts.length})
            </h3>
          </div>
          {conflicts.slice(0, 8).map((c) => {
            const backups = recommendBackups({
              conflict: c,
              employees,
              assignments,
              brands,
              pods,
              roster: rosterState.roster,
            });
            return (
              <div key={c.id} className="conflict-item">
                <div>
                  <strong>[{c.severity}]</strong> {c.message}
                </div>
                <div className="conflict-fix">Action: {c.suggestion}</div>
                {backups.length > 0 && (
                  <div className="conflict-fix">
                    Suggested Backups (Working):{' '}
                    {backups
                      .map(
                        (b) =>
                          `${b.name} (${b.podName}${b.samePod ? ', Same Pod' : ''}, ${b.currentBrandCount} brands)`
                      )
                      .join(' • ')}
                  </div>
                )}
              </div>
            );
          })}
          {conflicts.length > 8 && (
            <div className="conflict-item">
              +{conflicts.length - 8} additional gap(s) highlighted in <strong>Brand Coverage</strong>.
            </div>
          )}
        </div>
      ) : (
        <div className="ok-banner">
          <CheckCircle2 size={18} />
          All brand & process coverage rules are satisfied for {monthConfig.label}.
        </div>
      )}

      <div className="tabs-row">
        <div className="tabs">
          <button
            className={`tab-btn ${activeTab === 'company' ? 'active' : ''}`}
            onClick={() => setActiveTab('company')}
          >
            Company
          </button>
          <button
            className={`tab-btn ${activeTab === 'pod' ? 'active' : ''}`}
            onClick={() => setActiveTab('pod')}
          >
            Pod
          </button>
          <button
            className={`tab-btn ${activeTab === 'brand' ? 'active' : ''}`}
            onClick={() => setActiveTab('brand')}
          >
            Brand Coverage
          </button>
          <button
            className={`tab-btn ${activeTab === 'process' ? 'active' : ''}`}
            onClick={() => setActiveTab('process')}
          >
            Process
          </button>
          <button
            className={`tab-btn ${activeTab === 'employee' ? 'active' : ''}`}
            onClick={() => setActiveTab('employee')}
          >
            Employee
          </button>
        </div>

        <div className="legend">
          <span className="legend-item">
            <span className="dot" style={{ background: '#059669' }} /> W: Working
          </span>
          <span className="legend-item">
            <span className="dot" style={{ background: '#0284c7' }} /> WO: Weekly Off
          </span>
          <span className="legend-item">
            <span className="dot" style={{ background: '#e11d48' }} /> L: Leave
          </span>
          <span className="legend-item">
            <span className="dot" style={{ background: '#d97706' }} /> H: Holiday
          </span>
        </div>
      </div>

      {activeTab === 'pod' && (
        <div style={{ marginBottom: '12px' }}>
          <select value={selectedPodId} onChange={(e) => setSelectedPodId(e.target.value)}>
            <option value="all">All Operational Pods</option>
            {pods.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} • Lead: {p.leadName}
              </option>
            ))}
          </select>
        </div>
      )}

      {activeTab === 'brand' && (
        <div style={{ marginBottom: '12px' }}>
          <select value={selectedBrandId} onChange={(e) => setSelectedBrandId(e.target.value)}>
            <option value="all">All Brands ({brands.length})</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} — {b.ruleType}
              </option>
            ))}
          </select>
        </div>
      )}

      {activeTab === 'process' && (
        <div style={{ marginBottom: '12px' }}>
          <select value={selectedProcess} onChange={(e) => setSelectedProcess(e.target.value)}>
            <option value="CS">CS (Customer Support)</option>
            <option value="ACC">ACC (Abandoned Cart Conversions)</option>
            <option value="NDR">NDR (Non-Delivery Report)</option>
            <option value="RETENTION">RETENTION</option>
          </select>
        </div>
      )}

      {activeTab === 'employee' && (
        <div style={{ marginBottom: '12px' }}>
          <select value={selectedEmpId} onChange={(e) => setSelectedEmpId(e.target.value)}>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="card">
        {activeTab === 'brand' ? (
          <table>
            <thead>
              <tr>
                <th>Brand & Operating Rule</th>
                <th>Min</th>
                {rosterState.dates.map((d) => (
                  <th key={d.dateStr}>
                    {d.dayNum}
                    <div style={{ fontSize: '10px', fontWeight: 500, opacity: 0.75 }}>{d.label}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibleBrands.map((brand) => (
                <tr key={brand.id}>
                  <td>
                    <div className="emp-name">{brand.name}</div>
                    <select
                      value={brand.ruleType}
                      onChange={(e) => updateBrandRule(brand.id, e.target.value)}
                      style={{ marginTop: '5px', padding: '4px 7px', fontSize: '11px' }}
                    >
                      <option value="365_DAYS">365_DAYS</option>
                      <option value="NO_HOLIDAYS">NO_HOLIDAYS</option>
                      <option value="NO_SUN_NO_HOLIDAY">NO_SUN_NO_HOLIDAY</option>
                    </select>
                  </td>
                  <td style={{ fontWeight: 700 }}>{brand.minStaffPerDay}</td>
                  {rosterState.dates.map((d) => {
                    const cov = dailyBrandCoverage[brand.id]?.[d.dateStr];
                    if (!cov?.operating) {
                      return (
                        <td key={d.dateStr} className="cell-closed">
                          —
                        </td>
                      );
                    }
                    return (
                      <td
                        key={d.dateStr}
                        className={cov.ok ? 'cell-ok' : 'cell-gap'}
                        title={cov.workingNames.join(', ') || 'No one working'}
                      >
                        {cov.workingCount}/{cov.required}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Employee / Pod</th>
                {rosterState.dates.map((d) => (
                  <th key={d.dateStr}>
                    {d.dayNum}
                    <div style={{ fontSize: '10px', fontWeight: 500, opacity: 0.75 }}>{d.label}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibleEmployees
                .filter((emp) => {
                  if (activeTab !== 'process') return true;
                  return assignments.some(
                    (a) => a.employeeId === emp.id && a.processes.includes(selectedProcess)
                  );
                })
                .map((emp) => {
                  const pod = pods.find((p) => p.id === emp.podId);
                  return (
                    <tr key={emp.id}>
                      <td>
                        <div className="emp-name">{emp.name}</div>
                        <div className="emp-sub">{pod?.name}</div>
                      </td>
                      {rosterState.dates.map((d) => {
                        const cell = rosterState.roster[emp.id]?.[d.dateStr] || {
                          status: 'WORK',
                          reason: '',
                        };
                        const shortLabel =
                          cell.status === 'WORK'
                            ? 'W'
                            : cell.status === 'WEEK_OFF'
                            ? 'WO'
                            : cell.status === 'LEAVE'
                            ? 'L'
                            : 'H';
                        return (
                          <td
                            key={d.dateStr}
                            className={`badge-${cell.status}`}
                            title={`${emp.name} (${d.dateStr}): ${cell.status} — ${cell.reason}`}
                            onClick={() => handleCellClick(emp.id, d.dateStr)}
                          >
                            {shortLabel}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}