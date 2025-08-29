const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🧹 Cleaning existing database...');
  
  // Clean up existing data in reverse dependency order
  await prisma.credit.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.incident.deleteMany();
  await prisma.example.deleteMany();
  await prisma.user.deleteMany();
  await prisma.department.deleteMany();
  await prisma.company.deleteMany();
  
  console.log('✅ Database cleaned successfully');
  console.log('🌱 Seeding database with standardized injury types...');

  // Create test company
  const company = await prisma.company.create({
    data: {
      name: 'Demo Company Inc.',
      industry: 'Manufacturing',
      size: '500-1000 employees'
    }
  });

  // Create test departments
  const warehouseDept = await prisma.department.create({
    data: {
      name: 'Warehouse Operations',
      companyId: company.id
    }
  });

  const productionDept = await prisma.department.create({
    data: {
      name: 'Production Line',
      companyId: company.id
    }
  });

  const officeDept = await prisma.department.create({
    data: {
      name: 'Office Operations',
      companyId: company.id
    }
  });

  const maintenanceDept = await prisma.department.create({
    data: {
      name: 'Maintenance',
      companyId: company.id
    }
  });

  // Create test users
  const hashedPassword = await bcrypt.hash('password123', 12);

  const employee1 = await prisma.user.create({
    data: {
      email: 'john.worker@demo.com',
      password: hashedPassword,
      firstName: 'John',
      lastName: 'Worker',
      role: 'EMPLOYEE',
      companyId: company.id,
      departmentId: warehouseDept.id
    }
  });

  const employee2 = await prisma.user.create({
    data: {
      email: 'sarah.johnson@demo.com',
      password: hashedPassword,
      firstName: 'Sarah',
      lastName: 'Johnson',
      role: 'EMPLOYEE',
      companyId: company.id,
      departmentId: productionDept.id
    }
  });

  const employee3 = await prisma.user.create({
    data: {
      email: 'mike.davis@demo.com',
      password: hashedPassword,
      firstName: 'Mike',
      lastName: 'Davis',
      role: 'EMPLOYEE',
      companyId: company.id,
      departmentId: productionDept.id
    }
  });

  const employee4 = await prisma.user.create({
    data: {
      email: 'lisa.chen@demo.com',
      password: hashedPassword,
      firstName: 'Lisa',
      lastName: 'Chen',
      role: 'EMPLOYEE',
      companyId: company.id,
      departmentId: officeDept.id
    }
  });

  const supervisor = await prisma.user.create({
    data: {
      email: 'jane.manager@demo.com',
      password: hashedPassword,
      firstName: 'Jane',
      lastName: 'Manager',
      role: 'SUPERVISOR',
      companyId: company.id,
      departmentId: warehouseDept.id
    }
  });

  // Create 25+ incidents with various report types
  const incidents = [
    // SELF-REPORTS (reporter = affected party)
    {
      description: 'Employee slipped on recently mopped floor. No warning signs were present.',
      severity: 'LOW',
      status: 'REPORTED',
      reportedById: employee1.id,
      supervisedById: supervisor.id,
      companyId: company.id,
      departmentId: warehouseDept.id,
      location: 'Break Room',
      injuryType: 'SLIP_TRIP_FALL',
      bodyPart: 'Foot',
      incidentDate: new Date(Date.now() - 30 * 60 * 1000),
      estimatedSavings: 720,
      affectedParty: 'John Worker',
      reporterName: 'John Worker'
    },
    {
      description: 'Sharp edge on machinery caused minor laceration.',
      severity: 'LOW',
      status: 'VALIDATED',
      reportedById: employee2.id,
      supervisedById: supervisor.id,
      companyId: company.id,
      departmentId: productionDept.id,
      location: 'Production Line',
      injuryType: 'CUT_PUNCTURE',
      bodyPart: 'Hand',
      incidentDate: new Date(Date.now() - 24 * 60 * 60 * 1000),
      estimatedSavings: 560,
      affectedParty: 'Sarah Johnson',
      reporterName: 'Sarah Johnson'
    },
    {
      description: 'Office chair causing back pain after extended use.',
      severity: 'LOW',
      status: 'VALIDATED',
      reportedById: employee4.id,
      supervisedById: supervisor.id,
      companyId: company.id,
      departmentId: officeDept.id,
      location: 'Office',
      injuryType: 'ERGONOMICS',
      bodyPart: 'Back',
      incidentDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      estimatedSavings: 320,
      affectedParty: 'Lisa Chen',
      reporterName: 'Lisa Chen'
    },
    {
      description: 'Repetitive motion causing wrist pain from computer use.',
      severity: 'LOW',
      status: 'VALIDATED',
      reportedById: employee4.id,
      supervisedById: supervisor.id,
      companyId: company.id,
      departmentId: officeDept.id,
      location: 'Office Floor 3',
      injuryType: 'ERGONOMICS',
      bodyPart: 'Wrist',
      incidentDate: new Date(Date.now() - 12 * 60 * 60 * 1000),
      estimatedSavings: 680,
      affectedParty: 'Lisa Chen',
      reporterName: 'Lisa Chen'
    },
    {
      description: 'Employee nearly slipped due to wet floor in cafeteria.',
      severity: 'LOW',
      status: 'VALIDATED',
      reportedById: employee1.id,
      supervisedById: supervisor.id,
      companyId: company.id,
      departmentId: warehouseDept.id,
      location: 'Cafeteria',
      injuryType: 'SLIP_TRIP_FALL',
      bodyPart: 'Ankle',
      incidentDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      estimatedSavings: 450,
      affectedParty: 'John Worker',
      reporterName: 'John Worker'
    },
    
    // SUPERVISOR REPORTS (reported by supervisor, different affected party)
    {
      description: 'Forklift operator did not see pedestrian. Almost collision occurred.',
      severity: 'MEDIUM',
      status: 'VALIDATED',
      reportedById: supervisor.id,
      supervisedById: null,
      companyId: company.id,
      departmentId: warehouseDept.id,
      location: 'Warehouse Aisle',
      injuryType: 'STRUCK_BY',
      bodyPart: 'Head',
      incidentDate: new Date(Date.now() - 2 * 60 * 60 * 1000),
      estimatedSavings: 2240,
      affectedParty: 'Sarah Johnson',
      reporterName: 'Jane Manager'
    },
    {
      description: 'Improper lifting technique observed - employee trained on site.',
      severity: 'LOW',
      status: 'VALIDATED',
      reportedById: supervisor.id,
      supervisedById: null,
      companyId: company.id,
      departmentId: warehouseDept.id,
      location: 'Receiving Area',
      injuryType: 'ERGONOMICS',
      bodyPart: 'Back',
      incidentDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      estimatedSavings: 890,
      isSelfReport: false,
      isSupervisorReport: true,
      affectedParty: 'Sarah Johnson',
      reporterName: 'Jane Manager'
    },
    {
      description: 'Employee caught finger in door mechanism during maintenance.',
      severity: 'MEDIUM',
      status: 'VALIDATED',
      reportedById: supervisor.id,
      supervisedById: null,
      companyId: company.id,
      departmentId: maintenanceDept.id,
      location: 'Loading Dock',
      injuryType: 'CAUGHT_IN',
      bodyPart: 'Finger',
      incidentDate: new Date(Date.now() - 6 * 60 * 60 * 1000),
      estimatedSavings: 1850,
      isSelfReport: false,
      isSupervisorReport: true,
      affectedParty: 'John Worker',
      reporterName: 'Jane Manager'
    },
    
    // COWORKER REPORTS (reported by one employee about another)
    {
      description: 'Chemical spill in laboratory area. Proper ventilation not working.',
      severity: 'HIGH',
      status: 'IN_REVIEW',
      reportedById: employee3.id,
      supervisedById: supervisor.id,
      companyId: company.id,
      departmentId: productionDept.id,
      location: 'Lab B-12',
      injuryType: 'MISC',
      bodyPart: 'Respiratory',
      incidentDate: new Date(Date.now() - 5 * 60 * 60 * 1000),
      estimatedSavings: 3200,
      isSelfReport: false,
      isSupervisorReport: false,
      affectedParty: 'Mike Davis',
      reporterName: 'Sarah Johnson'
    },
    {
      description: 'Ceiling tile fell in conference room during meeting.',
      severity: 'MEDIUM',
      status: 'IN_REVIEW',
      reportedById: employee3.id,
      supervisedById: supervisor.id,
      companyId: company.id,
      departmentId: officeDept.id,
      location: 'Conference Room A',
      injuryType: 'STRUCK_BY',
      bodyPart: 'Shoulder',
      incidentDate: new Date(Date.now() - 18 * 60 * 60 * 1000),
      estimatedSavings: 2100,
      isSelfReport: false,
      isSupervisorReport: false,
      affectedParty: 'Mike Davis',
      reporterName: 'Lisa Chen'
    },
    {
      description: 'Employee tripped over loose cable in production area.',
      severity: 'MEDIUM',
      status: 'REPORTED',
      reportedById: employee3.id,
      supervisedById: supervisor.id,
      companyId: company.id,
      departmentId: productionDept.id,
      location: 'Production Floor',
      injuryType: 'SLIP_TRIP_FALL',
      bodyPart: 'Knee',
      incidentDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      estimatedSavings: 1200,
      isSelfReport: false,
      isSupervisorReport: false,
      affectedParty: 'Mike Davis',
      reporterName: 'John Worker'
    },
    {
      description: 'Hand caught in conveyor belt during maintenance.',
      severity: 'HIGH',
      status: 'ESCALATED',
      reportedById: employee1.id,
      supervisedById: supervisor.id,
      companyId: company.id,
      departmentId: productionDept.id,
      location: 'Conveyor Station 3',
      injuryType: 'CAUGHT_IN',
      bodyPart: 'Hand',
      incidentDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      estimatedSavings: 3800,
      isSelfReport: true,
      isSupervisorReport: false,
      affectedParty: 'John Worker',
      reporterName: 'John Worker'
    },
    {
      description: 'Forklift collision with storage rack.',
      severity: 'MEDIUM',
      status: 'VALIDATED',
      reportedById: employee2.id,
      supervisedById: supervisor.id,
      companyId: company.id,
      departmentId: warehouseDept.id,
      location: 'Storage Area B',
      injuryType: 'MOTOR_VEHICLE',
      bodyPart: 'N/A',
      incidentDate: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
      estimatedSavings: 2100,
      isSelfReport: true,
      isSupervisorReport: false,
      affectedParty: 'Sarah Johnson',
      reporterName: 'Sarah Johnson'
    },
    
    // ANONYMOUS REPORTS (no reporterName)
    {
      description: 'Suspicious person loitering around the loading dock area.',
      severity: 'MEDIUM',
      status: 'REPORTED',
      reportedById: null,
      supervisedById: null,
      companyId: company.id,
      departmentId: warehouseDept.id,
      location: 'Loading Dock',
      injuryType: 'MISC',
      bodyPart: 'N/A',
      incidentDate: new Date(Date.now() - 1 * 60 * 60 * 1000),
      estimatedSavings: 1500,
      isSelfReport: false,
      isSupervisorReport: false,
      affectedParty: 'John Worker',
      reporterName: null
    },
    {
      description: 'Broken glass found in parking lot near employee entrance.',
      severity: 'LOW',
      status: 'REPORTED',
      reportedById: null,
      supervisedById: null,
      companyId: company.id,
      departmentId: officeDept.id,
      location: 'Employee Parking',
      injuryType: 'CUT_PUNCTURE',
      bodyPart: 'Foot',
      incidentDate: new Date(Date.now() - 4 * 60 * 60 * 1000),
      estimatedSavings: 800,
      isSelfReport: false,
      isSupervisorReport: false,
      affectedParty: 'Sarah Johnson',
      reporterName: null
    },
    {
      description: 'Strange noise coming from HVAC system in building C.',
      severity: 'MEDIUM',
      status: 'REPORTED',
      reportedById: null,
      supervisedById: null,
      companyId: company.id,
      departmentId: maintenanceDept.id,
      location: 'Building C',
      injuryType: 'MISC',
      bodyPart: 'N/A',
      incidentDate: new Date(Date.now() - 6 * 60 * 60 * 1000),
      estimatedSavings: 1200,
      isSelfReport: false,
      isSupervisorReport: false,
      affectedParty: 'Mike Davis',
      reporterName: null
    },
    {
      description: 'Wet floor in cafeteria with no warning signs posted.',
      severity: 'LOW',
      status: 'REPORTED',
      reportedById: null,
      supervisedById: null,
      companyId: company.id,
      departmentId: officeDept.id,
      location: 'Cafeteria',
      injuryType: 'SLIP_TRIP_FALL',
      bodyPart: 'Multiple',
      incidentDate: new Date(Date.now() - 8 * 60 * 60 * 1000),
      estimatedSavings: 600,
      isSelfReport: false,
      isSupervisorReport: false,
      affectedParty: 'Lisa Chen',
      reporterName: null
    },
    {
      description: 'Broken chair in conference room A - could cause injury.',
      severity: 'MEDIUM',
      status: 'REPORTED',
      reportedById: null,
      supervisedById: null,
      companyId: company.id,
      departmentId: officeDept.id,
      location: 'Conference Room A',
      injuryType: 'MISC',
      bodyPart: 'Back',
      incidentDate: new Date(Date.now() - 12 * 60 * 60 * 1000),
      estimatedSavings: 900,
      isSelfReport: false,
      isSupervisorReport: false,
      affectedParty: 'John Worker',
      reporterName: null
    },
    {
      description: 'Unsafe electrical wiring in storage closet.',
      severity: 'HIGH',
      status: 'REPORTED',
      reportedById: null,
      supervisedById: null,
      companyId: company.id,
      departmentId: maintenanceDept.id,
      location: 'Storage Closet B',
      injuryType: 'MISC',
      bodyPart: 'N/A',
      incidentDate: new Date(Date.now() - 14 * 60 * 60 * 1000),
      estimatedSavings: 2500,
      isSelfReport: false,
      isSupervisorReport: false,
      affectedParty: 'Mike Davis',
      reporterName: null
    },
    
    // MORE COWORKER REPORTS
    {
      description: 'Delivery truck backed into parked vehicle in parking lot.',
      severity: 'MEDIUM',
      status: 'VALIDATED',
      reportedById: employee2.id,
      supervisedById: supervisor.id,
      companyId: company.id,
      departmentId: warehouseDept.id,
      location: 'Employee Parking',
      injuryType: 'MOTOR_VEHICLE',
      bodyPart: 'N/A',
      incidentDate: new Date(Date.now() - 8 * 60 * 60 * 1000),
      estimatedSavings: 4500,
      isSelfReport: false,
      isSupervisorReport: false,
      affectedParty: 'Sarah Johnson',
      reporterName: 'Mike Davis'
    },
    {
      description: 'Electrical outlet sparking in break room. Maintenance called.',
      severity: 'HIGH',
      status: 'VALIDATED',
      reportedById: employee4.id,
      supervisedById: supervisor.id,
      companyId: company.id,
      departmentId: officeDept.id,
      location: 'Break Room Floor 2',
      injuryType: 'MISC',
      bodyPart: 'N/A',
      incidentDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      estimatedSavings: 2800,
      isSelfReport: false,
      isSupervisorReport: false,
      affectedParty: 'Lisa Chen',
      reporterName: 'John Worker'
    },
    {
      description: 'Repetitive strain from assembly line work.',
      severity: 'MEDIUM',
      status: 'IN_REVIEW',
      reportedById: employee3.id,
      supervisedById: supervisor.id,
      companyId: company.id,
      departmentId: productionDept.id,
      location: 'Assembly Line 2',
      injuryType: 'ERGONOMICS',
      bodyPart: 'Shoulder',
      incidentDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
      estimatedSavings: 1650,
      isSelfReport: false,
      isSupervisorReport: false,
      affectedParty: 'Mike Davis',
      reporterName: 'Lisa Chen'
    }
  ];

  // Create all incidents
  for (const incidentData of incidents) {
    // Set reportedAt to be after incidentDate (realistic reporting delay)
    const incidentDateTime = new Date(incidentData.incidentDate);
    const reportedAt = new Date(incidentDateTime.getTime() + Math.random() * 24 * 60 * 60 * 1000); // 0-24 hours after incident
    
    // Calculate time to report in hours
    const timeDiffMs = reportedAt.getTime() - incidentDateTime.getTime();
    const timeToReportHours = Math.round(timeDiffMs / (1000 * 60 * 60)); // Convert to hours
    
    await prisma.incident.create({
      data: {
        ...incidentData,
        isIncidentLog: false,
        photos: null,
        voiceRecording: null,
        aiTriageResult: {
          transcript: null,
          riskLevel: null,
          estimatedSavings: incidentData.estimatedSavings || null
        },
        riskScore: Math.random() * 100,
        timeToReport: timeToReportHours,
        reportedAt: reportedAt,
        createdAt: reportedAt,
        updatedAt: reportedAt
      }
    });
  }

  // Create sample examples with standardized injury types
  await prisma.example.create({
    data: {
      title: 'Warehouse slip and fall',
      description: 'Employee slipped on spilled oil in warehouse',
      injuryType: 'SLIP_TRIP_FALL',
      bodyPart: 'Ankle',
      severity: 'MEDIUM',
      outcome: 'Worker returned after 3 days, implemented better spill cleanup procedures',
      timeToReport: 2,
      complications: false,
      tags: 'slip, fall, warehouse, oil'
    }
  });

  await prisma.example.create({
    data: {
      title: 'Ergonomic workstation setup',
      description: 'Employee experiencing back pain from poor workstation setup',
      injuryType: 'ERGONOMICS',
      bodyPart: 'Back',
      severity: 'LOW',
      outcome: 'Workstation adjusted, pain resolved within 1 week',
      timeToReport: 1,
      complications: false,
      tags: 'ergonomics, workstation, back pain'
    }
  });

  // Create sample credits
  await prisma.credit.create({
    data: {
      userId: employee1.id,
      amount: 50,
      type: 'EARLY_REPORT',
      description: 'Reported incident within 1 hour'
    }
  });

  await prisma.credit.create({
    data: {
      userId: employee2.id,
      amount: 30,
      type: 'COMPLETE_DETAILS',
      description: 'Provided complete incident details'
    }
  });

  console.log('✅ Seeding completed!');
  console.log(`📊 Created ${incidents.length} incidents with various report types`);
  console.log('\n📧 Test accounts created:');
  console.log('Employee 1: john.worker@demo.com / password123');
  console.log('Employee 2: sarah.johnson@demo.com / password123');
  console.log('Employee 3: mike.davis@demo.com / password123');
  console.log('Employee 4: lisa.chen@demo.com / password123');
  console.log('Supervisor: jane.manager@demo.com / password123');
  
  console.log('\n🏥 Standardized injury types used:');
  console.log('- ERGONOMICS: Repetitive motion, posture issues');
  console.log('- STRUCK_BY: Hit by object, vehicle incidents');
  console.log('- SLIP_TRIP_FALL: Slip, trip, or fall incidents');
  console.log('- CAUGHT_IN: Machinery, equipment entrapment');
  console.log('- CUT_PUNCTURE: Cut or puncture wounds');
  console.log('- MOTOR_VEHICLE: Vehicle-related incidents');
  console.log('- MISC: Other incidents');
  
  console.log('\n👤 Report types breakdown:');
  console.log('- Self-reports: 5 incidents (reporter = affected party)');
  console.log('- Supervisor reports: 3 incidents (reported by supervisor)');
  console.log('- Coworker reports: 12 incidents (reported by one employee about another)');
  console.log('- Anonymous reports: 6 incidents (reporterName is null/empty)');
  console.log('\n💡 The isAnonymous field is automatically calculated based on whether reporterName is provided (null/empty = anonymous)');
  console.log('⏰ Time to report is automatically calculated in hours from incident date to report date');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });