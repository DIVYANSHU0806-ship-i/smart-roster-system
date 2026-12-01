export function getMonthDates(year, monthZeroIndexed) {
  const dates = [];
  const totalDays = new Date(year, monthZeroIndexed + 1, 0).getDate();
  for (let day = 1; day <= totalDays; day++) {
    const d = new Date(year, monthZeroIndexed, day);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    dates.push({
      dateStr: `${yyyy}-${mm}-${dd}`,
      dayNum: day,
      dayOfWeek: d.getDay(),
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
    });
  }
  return dates;
}

export function isBrandOperatingOnDate(brand, dateObj, holidays) {
  const isSunday = dateObj.dayOfWeek === 0;
  const isHoliday = holidays.includes(dateObj.dateStr);

  if (brand.ruleType === '365_DAYS') {
    return true;
  }
  if (brand.ruleType === 'NO_HOLIDAYS') {
    return !isHoliday;
  }
  if (brand.ruleType === 'NO_SUN_NO_HOLIDAY') {
    return !isSunday && !isHoliday;
  }
  return true;
}

export function generateMonthlyRoster({ year, monthZeroIndexed, employees, assignments, brands, holidays }) {
  const dates = getMonthDates(year, monthZeroIndexed);
  const roster = {};

  employees.forEach((emp) => {
    roster[emp.id] = {};
    const empAssignments = assignments.filter((a) => a.employeeId === emp.id);
    const assignedBrands = brands.filter((b) => empAssignments.some((a) => a.brandId === b.id));

    const isSole365Owner = assignedBrands.some((b) => {
      const brandEmpCount = assignments.filter((a) => a.brandId === b.id).length;
      return b.ruleType === '365_DAYS' && brandEmpCount === 1;
    });

    let daysSinceLastOff = 3;

    dates.forEach((dateObj) => {
      const { dateStr, dayOfWeek } = dateObj;

      if (emp.leaves.includes(dateStr)) {
        roster[emp.id][dateStr] = { status: 'LEAVE', reason: 'Planned Leave' };
        return;
      }

      const anyOperatingBrand = assignedBrands.some((b) => isBrandOperatingOnDate(b, dateObj, holidays));
      const isHoliday = holidays.includes(dateStr);

      if (!anyOperatingBrand && isHoliday) {
        roster[emp.id][dateStr] = { status: 'HOLIDAY', reason: 'Public Holiday' };
        return;
      }

      const wantsPreferredOff = dayOfWeek === emp.preferredOffDay;
      const mustTakeOff = daysSinceLastOff >= 6;
      const canTakeOff = daysSinceLastOff >= 5;

      if (mustTakeOff || (canTakeOff && wantsPreferredOff)) {
        roster[emp.id][dateStr] = {
          status: 'WEEK_OFF',
          reason: isSole365Owner
            ? 'Weekly Off (Sole owner on 365-day brand)'
            : wantsPreferredOff
            ? 'Preferred Weekly Off'
            : 'Weekly Off Rotation',
        };
        daysSinceLastOff = 0;
        return;
      }

      daysSinceLastOff += 1;
      roster[emp.id][dateStr] = {
        status: 'WORK',
        reason: 'Scheduled Working Day',
      };
    });
  });

  return { dates, roster };
}

export function validateRoster({ dates, roster, employees, assignments, brands, holidays }) {
  const conflicts = [];
  const dailyBrandCoverage = {};

  brands.forEach((brand) => {
    dailyBrandCoverage[brand.id] = {};
    const brandAssignments = assignments.filter((a) => a.brandId === brand.id);

    dates.forEach((dateObj) => {
      const operating = isBrandOperatingOnDate(brand, dateObj, holidays);
      const workingEmps = brandAssignments
        .map((a) => employees.find((e) => e.id === a.employeeId))
        .filter(Boolean)
        .filter((emp) => roster[emp.id]?.[dateObj.dateStr]?.status === 'WORK');

      const required = operating ? brand.minStaffPerDay : 0;
      const ok = workingEmps.length >= required;

      dailyBrandCoverage[brand.id][dateObj.dateStr] = {
        operating,
        workingCount: workingEmps.length,
        workingNames: workingEmps.map((e) => e.name),
        required,
        ok,
      };

      if (operating && !ok) {
        const assignedNames = brandAssignments
          .map((a) => employees.find((e) => e.id === a.employeeId)?.name)
          .filter(Boolean);

        const statuses = brandAssignments.map((a) => {
          const emp = employees.find((e) => e.id === a.employeeId);
          const st = roster[emp?.id]?.[dateObj.dateStr]?.status || 'NONE';
          return `${emp?.name}: ${st}`;
        });

        conflicts.push({
          id: `${brand.id}-${dateObj.dateStr}`,
          date: dateObj.dateStr,
          brandId: brand.id,
          brandName: brand.name,
          severity: workingEmps.length === 0 ? 'CRITICAL' : 'WARNING',
          message: `${brand.name} needs ${required} staff on ${dateObj.dateStr} (${dateObj.label}), but only ${workingEmps.length} working (${statuses.join(', ') || 'No assigned staff'}).`,
          suggestion:
            assignedNames.length === 1
              ? `Single-resource brand: reassign an available employee from the same pod or convert ${assignedNames[0]}'s Weekly Off/Leave if possible.`
              : `Reassign an available colleague from the same pod to cover ${brand.name} on ${dateObj.dateStr}.`,
        });
      }
    });
  });

  return { conflicts, dailyBrandCoverage };
}
export function recommendBackups({ conflict, employees, assignments, brands, pods, roster }) {
  const brand = brands.find((b) => b.id === conflict.brandId);
  if (!brand) return [];

  const assignedEmpIds = new Set(
    assignments.filter((a) => a.brandId === brand.id).map((a) => a.employeeId)
  );

  return employees
    .filter((emp) => {
      if (assignedEmpIds.has(emp.id)) return false;
      const status = roster[emp.id]?.[conflict.date]?.status;
      return status === 'WORK';
    })
    .map((emp) => {
      const pod = pods.find((p) => p.id === emp.podId);
      const samePod = emp.podId === brand.podId;
      const currentBrandCount = assignments.filter((a) => a.employeeId === emp.id).length;
      return {
        id: emp.id,
        name: emp.name,
        podName: pod?.name || 'Unassigned Pod',
        samePod,
        currentBrandCount,
      };
    })
    .sort((a, b) => {
      if (a.samePod !== b.samePod) return a.samePod ? -1 : 1;
      return a.currentBrandCount - b.currentBrandCount;
    })
    .slice(0, 3);
}

export function exportRosterToCSV({ monthLabel, dates, employees, roster, pods }) {
  const headers = [
    'Employee Name',
    'Pod',
    ...dates.map((d) => `${d.dateStr} (${d.label})`),
  ];

  const rows = employees.map((emp) => {
    const podName = pods.find((p) => p.id === emp.podId)?.name || '';
    const dayStatuses = dates.map((d) => roster[emp.id]?.[d.dateStr]?.status || 'WORK');
    return [emp.name, podName, ...dayStatuses];
  });

  const csvContent = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `roster-${monthLabel.toLowerCase().replace(/\s+/g, '-')}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}